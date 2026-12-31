// Employee login. Sessions are kept in the database so they can be listed and revoked.
import crypto from 'node:crypto';
import express from 'express';
import { checkPassword, hashPassword } from '../db.js';
import { limit } from '../auth.js';
import { COOKIE, sha, readCookie, setCookie, permissionsFor, employeeFromRequest, self } from './access.js';
import { q, one, insert, route, fail, audit } from './util.js';
import { getSettings } from './settings.js';
import { autoCheckIn } from './attendance.js';

export const passwordProblem = p => (String(p).length < 8 || !/[A-Za-z]/.test(p) || !/\d/.test(p)
  ? 'Password needs at least 8 characters with letters and numbers.' : null);

const agent = ua => ({
  device: /iPad|Tablet/i.test(ua) ? 'Tablet' : /Mobi|Android|iPhone/i.test(ua) ? 'Mobile' : 'Desktop',
  browser: /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Other',
  os: /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad/.test(ua) ? 'iOS' : /Mac OS/.test(ua) ? 'macOS' : /Linux/.test(ua) ? 'Linux' : 'Other',
});

export const view = emp => ({ id: emp.id, code: emp.code, name: emp.full_name, photoId: emp.photo_id, role: emp.role,
  mustChange: !!emp.must_change, permissions: permissionsFor(emp) });

export const endSessions = (employeeId, status, reason, exceptId = 0, conn) => q(
  `UPDATE hrm_sessions SET status = ?, reason = ?, logout_at = ? WHERE employee_id = ? AND status = 'Active' AND id <> ?`,
  [status, reason, Date.now(), employeeId, exceptId], conn);

const router = express.Router();

router.post('/login', limit('emp-login', 15, 15), route(async (req, res) => {
  const id = String(req.body?.identifier || '').trim();
  const emp = await one('SELECT * FROM hrm_employees WHERE code = ? OR username = ? OR email = ?', [id.toUpperCase(), id.toLowerCase(), id.toLowerCase()]);
  const ok = checkPassword(String(req.body?.password || ''), emp?.password_hash);
  if (!emp || !ok) fail('Wrong Employee ID / username or password.', 401);
  if (!emp.login_enabled || emp.archived || ['Terminated', 'Relieved', 'Inactive'].includes(emp.status)) fail('Your login is disabled. Please contact HR.', 403);
  const { attendance } = await getSettings();
  const token = crypto.randomBytes(32).toString('base64url');
  const now = Date.now();
  await insert('hrm_sessions', { token_hash: sha(token), employee_id: emp.id, login_at: now, last_seen: now,
    expires_at: now + attendance.sessionHours * 3600000, ...agent(req.headers['user-agent'] || ''), ip: req.ip });
  setCookie(req, res, token, attendance.sessionHours);
  if (attendance.autoCheckIn && !emp.must_change) await autoCheckIn(emp);
  return { user: view(emp) };
}));

router.get('/me', route(async req => {
  const emp = await employeeFromRequest(req);
  return { user: emp ? view(emp) : null };
}));

router.post('/logout', route(async (req, res) => {
  const token = readCookie(req);
  if (token) await q(`UPDATE hrm_sessions SET status = 'Logged Out', reason = 'User logout', logout_at = ? WHERE token_hash = ? AND status = 'Active'`, [Date.now(), sha(token)]);
  setCookie(req, res, '', 0);
  return { ok: true };
}));

router.post('/password', self, limit('emp-password', 10, 15), route(async req => {
  const current = String(req.body?.currentPassword || '');
  const next = String(req.body?.newPassword || '');
  if (!checkPassword(current, req.emp.password_hash)) fail('Current password is wrong.');
  if (passwordProblem(next)) fail(passwordProblem(next));
  if (current === next) fail('Choose a password different from the current one.');
  await q('UPDATE hrm_employees SET password_hash = ?, must_change = 0 WHERE id = ?', [hashPassword(next), req.emp.id]);
  await endSessions(req.emp.id, 'Logged Out', 'Password changed', req.emp.sid);
  await audit(req, 'password.change', 'employee', req.emp.id);
  return { ok: true };
}));

export default router;
export { COOKIE };
