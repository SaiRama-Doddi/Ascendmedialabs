// Small shared helpers. All business dates are India time (Asia/Kolkata, no daylight saving).
import { safe } from '../safe.js';
import { getPool } from '../db.js';

export class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
export const fail = (message, status = 400) => { throw new HttpError(status, message); };

const IST = 19800000; // +05:30
export const DAY = 86400000;
export const istDate = (ms = Date.now()) => new Date(ms + IST).toISOString().slice(0, 10);
export const istMinutes = (ms = Date.now()) => { const d = new Date(ms + IST); return d.getUTCHours() * 60 + d.getUTCMinutes(); };
export const atIst = (date, minutes) => Date.parse(`${date}T00:00:00Z`) - IST + minutes * 60000;
export const addDays = (date, n) => new Date(Date.parse(`${date}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
export const weekday = date => new Date(`${date}T00:00:00Z`).getUTCDay();
export const toMinutes = hhmm => { const [h, m] = String(hhmm).split(':').map(Number); return h * 60 + (m || 0); };
export const isDate = v => /^\d{4}-\d{2}-\d{2}$/.test(v || '') && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
export const isMonth = v => /^\d{4}-(0[1-9]|1[0-2])$/.test(v || '');
export const datesBetween = (from, to) => {
  const out = [];
  for (let d = from; d <= to && out.length < 800; d = addDays(d, 1)) out.push(d);
  return out;
};
export const monthRange = month => {
  const [y, m] = month.split('-').map(Number);
  return [`${month}-01`, `${month}-${String(new Date(Date.UTC(y, m, 0)).getUTCDate()).padStart(2, '0')}`];
};
export const dmy = date => (date ? String(date).split('-').reverse().join('-') : '');

export const need = (body, fields) => {
  for (const [key, label] of Object.entries(fields)) {
    if (body?.[key] === undefined || body[key] === null || String(body[key]).trim() === '') fail(`${label} is required.`);
  }
};
export const text = (v, max = 500) => String(v ?? '').trim().slice(0, max);
export const num = (v, label = 'Value', min = 0) => {
  if (v === '' || v === undefined || v === null) return 0;
  const n = Number(v);
  if (!Number.isFinite(n) || n < min) fail(`${label} must be a number of at least ${min}.`);
  return n;
};
export const oneOf = (v, list, label) => (list.includes(v) ? v : fail(`Please choose a valid ${label}.`));
export const json = (v, fallback) => { try { return v ? JSON.parse(v) : fallback; } catch { return fallback; } };

export const q = async (sql, params = [], conn) => (await (conn || await getPool()).query(sql, params))[0];
export const one = async (sql, params, conn) => (await q(sql, params, conn))[0] || null;

export const insert = async (table, data, conn) => {
  const keys = Object.keys(data);
  const r = await q(`INSERT INTO ${table} (${keys.map(k => `\`${k}\``).join(',')}) VALUES (${keys.map(() => '?').join(',')})`, keys.map(k => data[k]), conn);
  return r.insertId;
};
export const update = (table, data, id, conn) => {
  const keys = Object.keys(data);
  if (!keys.length) return null;
  return q(`UPDATE ${table} SET ${keys.map(k => `\`${k}\` = ?`).join(',')} WHERE id = ?`, [...keys.map(k => data[k]), id], conn);
};

// The pool has 5 connections. Work inside a transaction also runs queries outside it, so if every
// connection were held by a transaction they would all wait for each other forever. Only let a few in.
const MAX_TRANSACTIONS = 2;
let running = 0;
const queue = [];
const enter = () => (running < MAX_TRANSACTIONS ? void running++ : new Promise(resolve => queue.push(resolve)));
const leave = () => { const next = queue.shift(); if (next) next(); else running--; };

export const transaction = async work => {
  await enter();
  let conn;
  try {
    conn = await (await getPool()).getConnection();
    await conn.beginTransaction();
    const result = await work(conn);
    await conn.commit();
    return result;
  } catch (err) {
    await conn?.rollback();
    throw err;
  } finally {
    conn?.release();
    leave();
  }
};

// Route wrapper: the handler returns the JSON to send
export const route = handler => safe(async (req, res) => {
  try {
    const result = await handler(req, res);
    if (result !== undefined && !res.headersSent) res.json(result);
  } catch (err) {
    if (err.status && err.status < 500) return res.status(err.status).json({ error: err.message });
    if (err.code === 'ER_DUP_ENTRY') return res.status(409).json({ error: 'This record already exists.' });
    throw err;
  }
});

export const audit = (req, action, entity, entityId, before, after, reason, conn) => insert('hrm_audit', {
  at: Date.now(), actor: req?.actor?.name || 'system', action, entity, entity_id: String(entityId ?? ''),
  before_data: before ? JSON.stringify(before) : null, after_data: after ? JSON.stringify(after) : null, reason: reason || null,
}, conn);

// employeeId 0 = the admin. `dedupe` makes repeated jobs harmless.
export const notify = (employeeId, type, title, body = '', link = '', dedupe = null, conn) => q(
  'INSERT IGNORE INTO hrm_notifications (employee_id, type, title, body, link, dedupe, created_at) VALUES (?,?,?,?,?,?,?)',
  [employeeId, type, title, body, link, dedupe, Date.now()], conn);
