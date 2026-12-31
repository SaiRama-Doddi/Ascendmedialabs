// Admin login with a signed cookie, plus the email OTP for the Account section.
import crypto from 'node:crypto';
import nodemailer from 'nodemailer';
import { getPool, hashPassword, checkPassword } from './db.js';
import { safe } from './safe.js';

const HOURS = 12;
const COOKIE = 'aml_session';
export const primaryEmail = () => (process.env.ADMIN_EMAIL || '').toLowerCase();

const secret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const sign = text => crypto.createHmac('sha256', secret).update(text).digest('base64url');
const same = (a, b) => a.length === b.length && crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
const sha = text => crypto.createHash('sha256').update(text).digest('hex');

const setCookie = (req, res, session) => {
  const payload = session ? Buffer.from(JSON.stringify(session)).toString('base64url') : '';
  const value = session ? `${payload}.${sign(payload)}` : '';
  const secure = req.secure ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${session ? HOURS * 3600 : 0}${secure}`);
};

export const readSession = req => {
  const raw = (req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(`${COOKIE}=`));
  const [payload, mac] = (raw?.slice(COOKIE.length + 1) || '').split('.');
  if (!payload || !mac || !same(mac, sign(payload))) return null;
  const session = JSON.parse(Buffer.from(payload, 'base64url').toString());
  return session.exp > Date.now() ? session : null;
};

// Simple per-address limit against password guessing and form spam
const hits = new Map();
export const limit = (name, max, minutes) => (req, res, next) => {
  const key = `${name}:${req.ip}`;
  const now = Date.now();
  const entry = hits.get(key)?.until > now ? hits.get(key) : { count: 0, until: now + minutes * 60000 };
  entry.count++;
  hits.set(key, entry);
  if (entry.count > max) return res.status(429).json({ error: 'Too many attempts. Please try again later.' });
  next();
};

// A valid cookie is not enough: a password change raises session_version and ends every older login
export const currentSession = async req => {
  const session = readSession(req);
  if (!session) return null;
  const db = await getPool();
  const [rows] = await db.query('SELECT session_version FROM admin_users WHERE email = ?', [session.email]);
  return rows.length && rows[0].session_version === (session.v || 0) ? session : null;
};

export const requireAdmin = safe(async (req, res, next) => {
  req.session = await currentSession(req);
  if (!req.session) return res.status(401).json({ error: 'Missing or insufficient permissions. Please log in again.' });
  next();
});

export const isPrimaryWithOtp = session => !!session && session.otp === true && session.email === primaryEmail();

const userView = s => ({ email: s.email, uid: s.email, metadata: { lastSignInTime: s.since } });

export const authRoutes = app => {
  app.post('/api/auth/login', limit('login', 10, 15), safe(async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const db = await getPool();
    const [rows] = await db.query('SELECT password_hash, session_version FROM admin_users WHERE email = ?', [email]);
    if (!checkPassword(password, rows[0]?.password_hash) || !rows.length) return res.status(401).json({ error: 'Invalid email or password credentials.' });
    const since = new Date().toUTCString();
    await db.query('UPDATE admin_users SET last_login = ? WHERE email = ?', [since, email]);
    const session = { email, since, v: rows[0].session_version, otp: false, exp: Date.now() + HOURS * 3600000 };
    setCookie(req, res, session);
    res.json({ user: userView(session) });
  }));

  app.get('/api/auth/me', safe(async (req, res) => {
    const session = await currentSession(req);
    res.json({ user: session ? userView(session) : null });
  }));

  app.post('/api/auth/password', requireAdmin, limit('password', 5, 15), safe(async (req, res) => {
    const current = String(req.body?.currentPassword || '');
    const next = String(req.body?.newPassword || '');
    if (next.length < 8) return res.status(400).json({ error: 'New password must be at least 8 characters.' });
    const db = await getPool();
    const [rows] = await db.query('SELECT password_hash FROM admin_users WHERE email = ?', [req.session.email]);
    if (!checkPassword(current, rows[0]?.password_hash)) return res.status(400).json({ error: 'Current password is wrong.' });
    if (current === next) return res.status(400).json({ error: 'New password must be different from the current one.' });
    await db.query('UPDATE admin_users SET password_hash = ?, session_version = session_version + 1 WHERE email = ?',
      [hashPassword(next), req.session.email]);
    setCookie(req, res, null);
    res.json({ success: true });
  }));

  app.post('/api/auth/logout', (req, res) => { setCookie(req, res, null); res.json({ ok: true }); });

  app.post('/api/otp/send', requireAdmin, limit('otp', 5, 15), safe(async (req, res) => {
    if (req.session.email !== primaryEmail()) return res.status(403).json({ error: 'Only the primary administrator can open Account.' });
    const { GMAIL_USER, GMAIL_APP_PASSWORD } = process.env;
    if (!GMAIL_USER || !GMAIL_APP_PASSWORD) return res.status(500).json({ error: 'GMAIL_USER / GMAIL_APP_PASSWORD are not set on the server.' });
    const otp = String(crypto.randomInt(100000, 1000000));
    const db = await getPool();
    await db.query('UPDATE admin_users SET otp_hash = ?, otp_expires = ?, otp_tries = 0 WHERE email = ?',
      [sha(otp), Date.now() + 10 * 60000, req.session.email]);
    const mailer = nodemailer.createTransport({ service: 'gmail', auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD } });
    const mail = {
      from: `"Ascend Media Labs Security" <${GMAIL_USER}>`,
      to: req.session.email,
      subject: 'Security OTP - Admin Access',
      text: `Your one-time code for the Account section is ${otp}. It is valid for 10 minutes. Do not share it.`,
    };
    try {
      await mailer.sendMail(mail);
    } catch (err) {
      console.error('OTP mail failed:', err.message);
      const reason = err.code === 'EAUTH' ? 'Gmail rejected GMAIL_APP_PASSWORD. Create a new app password.' : 'The mail could not be sent.';
      return res.status(502).json({ error: reason });
    }
    res.json({ success: true });
  }));

  app.post('/api/otp/verify', requireAdmin, safe(async (req, res) => {
    const db = await getPool();
    const [rows] = await db.query('SELECT otp_hash, otp_expires, otp_tries FROM admin_users WHERE email = ?', [req.session.email]);
    const row = rows[0];
    if (!row?.otp_hash || Number(row.otp_expires) < Date.now() || row.otp_tries >= 5) {
      return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
    }
    if (sha(String(req.body?.otp || '')) !== row.otp_hash) {
      await db.query('UPDATE admin_users SET otp_tries = otp_tries + 1 WHERE email = ?', [req.session.email]);
      return res.status(400).json({ error: 'Invalid OTP. Please try again.' });
    }
    await db.query('UPDATE admin_users SET otp_hash = NULL WHERE email = ?', [req.session.email]);
    setCookie(req, res, { ...req.session, otp: true });
    res.json({ success: true });
  }));

  app.post('/api/otp/lock', requireAdmin, (req, res) => {
    setCookie(req, res, { ...req.session, otp: false });
    res.json({ ok: true });
  });
};
