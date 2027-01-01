// The HRM API, mounted at /api/hrm
import express from 'express';
import { staff, self, allow, can, inScope, scopeSql, ROLES, MODULES, ACTIONS } from './access.js';
import { ensureSchema } from './schema.js';
import employeeAuth, { endSessions } from './employeeAuth.js';
import employees, { EMPLOYMENT_TYPES, WORK_MODES, STATUSES } from './employees.js';
import selfRoutes from './self.js';
import { adminRouter as attendance } from './attendance.js';
import { adminRouter as leave } from './leave.js';
import { adminRouter as payroll } from './payroll.js';
import { adminRouter as org } from './org.js';
import { adminRouter as comms } from './comms.js';
import { adminRouter as reports } from './reports.js';
import { adminRouter as idcards, publicRouter } from './idcards.js';
import { sendFile, DOC_KINDS } from './files.js';
import { dashboard } from './dashboard.js';
import { runJobs } from './jobs.js';
import { safe } from '../safe.js';
import { q, one, route, fail, audit, json, isDate, istDate, atIst, datesBetween } from './util.js';
import { loadContext, dayStatus } from './calendar.js';
import { trackChanges, version } from './live.js';
import { cropFor } from './idcards.js';

const router = express.Router();

// Changing requests must come from our own pages (protection against cross-site requests)
router.use((req, res, next) => {
  const origin = req.headers.origin;
  if (req.method !== 'GET' && origin && new URL(origin).host !== req.headers.host) return res.status(403).json({ error: 'Request blocked.' });
  res.set('Cache-Control', 'no-store');
  next();
});
router.use(safe(async (req, res, next) => { await ensureSchema(); next(); }));
router.use(express.json({ limit: '1mb' }));
router.get('/version', version); // a bare counter, so pages know when to fetch again
router.use(trackChanges);

router.use('/auth', employeeAuth);
router.use('/public', publicRouter);
router.use('/me', self, selfRoutes);

const admin = express.Router();
admin.use(staff);
admin.get('/whoami', (req, res) => res.json({ actor: req.actor, roles: ROLES, modules: MODULES, actions: ACTIONS,
  options: { employmentTypes: EMPLOYMENT_TYPES, workModes: WORK_MODES, statuses: STATUSES, documentKinds: DOC_KINDS } }));
admin.get('/overview', allow('overview.view'), route(req => dashboard(req.actor)));
admin.use('/employees', employees);
admin.use('/attendance', attendance);
admin.use('/leave', leave);
admin.use('/payroll', payroll);
admin.use('/org', org);
admin.use('/comms', comms);
admin.use('/reports', reports);
admin.use('/idcards', idcards);

admin.get('/logins', allow('logins.view'), route(async req => {
  const { from, to, employee, department, status } = req.query;
  const params = [];
  let where = ` WHERE 1 = 1${scopeSql(req.actor, 's.employee_id')}`;
  const add = (v, sql) => { if (v) { where += ` AND ${sql}`; params.push(v); } };
  add(from && Date.parse(`${from}T00:00:00+05:30`), 's.login_at >= ?');
  add(to && Date.parse(`${to}T23:59:59+05:30`), 's.login_at <= ?');
  add(employee, 's.employee_id = ?');
  add(department, 'e.department_id = ?');
  add(status, 's.status = ?');
  await q(`UPDATE hrm_sessions SET status = 'Session Expired', reason = 'Expired' WHERE status = 'Active' AND expires_at < ?`, [Date.now()]);
  return { rows: await q(`SELECT s.id, s.employee_id, e.code, e.full_name AS name, s.login_at, s.logout_at, s.last_seen, s.device, s.browser, s.os, s.ip, s.status, s.reason
    FROM hrm_sessions s JOIN hrm_employees e ON e.id = s.employee_id${where} ORDER BY s.id DESC LIMIT 1000`, params) };
}));
// Every employee with their check-in, check-out and sign-ins for a day or a range of days
admin.get('/logins/days', allow('logins.view'), route(async req => {
  const today = istDate();
  const from = isDate(req.query.from) ? req.query.from : today;
  const to = isDate(req.query.to) ? req.query.to : from;
  if (to < from) fail('The "to" date is before the "from" date.');
  if (datesBetween(from, to).length > 93) fail('Choose 3 months or less.');
  const params = [];
  let where = ` WHERE e.archived = 0 AND e.status IN ('Active','Probation','Notice Period')${scopeSql(req.actor, 'e.id')}`;
  if (req.query.department) { where += ' AND e.department_id = ?'; params.push(req.query.department); }
  const people = await q(`SELECT e.*, g.name AS designation FROM hrm_employees e LEFT JOIN hrm_designations g ON g.id = e.designation_id${where} ORDER BY CHAR_LENGTH(e.code), e.code`, params);
  const ids = people.length ? people.map(e => e.id) : [0];
  await q(`UPDATE hrm_sessions SET status = 'Session Expired', reason = 'Expired' WHERE status = 'Active' AND expires_at < ?`, [Date.now()]);
  const sessions = await q(`SELECT id, employee_id, login_at, logout_at, last_seen, device, browser, os, ip, status FROM hrm_sessions
    WHERE employee_id IN (?) AND login_at >= ? AND login_at < ? ORDER BY login_at`, [ids, atIst(from, 0), atIst(to, 0) + 86400000]);
  // work times are part of attendance, so they need that permission too
  const ctx = can(req.actor, 'attendance.view') ? await loadContext(ids, from, to) : null;
  const dates = datesBetween(from, to).filter(d => d <= today);
  return { from, to, rows: people.map(e => ({
    id: e.id, code: e.code, name: e.full_name, designation: e.designation, photoId: e.photo_id, photoCrop: cropFor(json(e.profile, {}), e.photo_id),
    days: dates.filter(d => d >= e.joining_date).map(date => {
      const day = ctx && dayStatus(ctx, e, date);
      return { date, code: day?.code || '-', checkIn: day?.firstIn || null, checkOut: day?.lastOut || null, worked: day?.worked || 0, breaks: day?.breaks || 0,
        late: day?.late || 0, early: day?.early || 0, sessions: sessions.filter(s => s.employee_id === e.id && istDate(s.login_at) === date) };
    }),
  })) };
}));
admin.post('/logins/:id/revoke', allow('logins.manage'), route(async req => {
  const session = (await one('SELECT * FROM hrm_sessions WHERE id = ?', [req.params.id])) || fail('Session not found.', 404);
  inScope(req.actor, session.employee_id);
  await q(`UPDATE hrm_sessions SET status = 'Admin Revoked', reason = 'Revoked by admin', logout_at = ? WHERE id = ? AND status = 'Active'`, [Date.now(), session.id]);
  await audit(req, 'session.revoke', 'employee', session.employee_id);
  return { ok: true };
}));

admin.get('/documents', allow('documents.view'), route(async req => ({
  rows: await q(`SELECT f.id, f.kind, f.name, f.size, f.created_at, f.employee_id, e.code, e.full_name FROM hrm_files f JOIN hrm_employees e ON e.id = f.employee_id
    WHERE f.kind IN (?)${scopeSql(req.actor, 'f.employee_id')} ORDER BY f.id DESC LIMIT 1000`, [DOC_KINDS]),
})));

// Files are checked against the permission that matches their kind
admin.get('/files/:id', route(async (req, res) => {
  await sendFile(res, req.params.id, f => {
    if (f.kind === 'photo') return can(req.actor, 'employees.view') || can(req.actor, 'attendance.view');
    if (req.actor.scope && !req.actor.scope.includes(f.employee_id)) return false;
    if (DOC_KINDS.includes(f.kind)) return can(req.actor, 'documents.download') || can(req.actor, 'documents.view');
    if (f.kind === 'evidence') return can(req.actor, 'attendance.view') || can(req.actor, 'leave.view');
    return false;
  });
}));

admin.get('/jobs', allow('settings.view'), route(async () => ({ rows: await q('SELECT * FROM hrm_jobs ORDER BY id DESC LIMIT 40') })));
admin.post('/jobs/run', allow('settings.manage'), route(async () => { await runJobs(true); return { ok: true }; }));
admin.get('/audit', allow('settings.view'), route(async () => ({ rows: await q('SELECT at, actor, action, entity, entity_id, reason FROM hrm_audit ORDER BY id DESC LIMIT 200') })));

router.use('/admin', admin);
export default router;
export { endSessions };
