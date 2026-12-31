// Who is calling and what they may do. The website admin is Super Admin; employees get rights from their role.
import crypto from 'node:crypto';
import { currentSession, primaryEmail } from '../auth.js';
import { safe } from '../safe.js';
import { q, one, json } from './util.js';

export const COOKIE = 'aml_emp';
export const sha = v => crypto.createHash('sha256').update(v).digest('hex');
export const readCookie = req => (req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(`${COOKIE}=`))?.slice(COOKIE.length + 1) || '';
export const setCookie = (req, res, value, hours) => res.append('Set-Cookie',
  `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${value ? hours * 3600 : 0}${req.secure ? '; Secure' : ''}`);

export const MODULES = ['overview', 'employees', 'logins', 'attendance', 'leave', 'payroll', 'holidays', 'shifts', 'departments', 'documents', 'idcards', 'announcements', 'reports', 'settings', 'bank', 'permissions'];
export const ACTIONS = ['view', 'create', 'edit', 'archive', 'approve', 'reject', 'export', 'download', 'manage'];

const all = module => ACTIONS.map(a => `${module}.${a}`);
export const ROLES = {
  super_admin: ['*'],
  hr_admin: ['overview.view', 'reports.view', 'reports.export', 'logins.view', 'logins.manage',
    ...['employees', 'attendance', 'leave', 'documents', 'holidays', 'shifts', 'departments', 'idcards', 'announcements'].flatMap(all)],
  payroll_manager: ['overview.view', 'employees.view', 'attendance.view', 'leave.view', 'holidays.view', 'reports.view', 'reports.export', 'bank.view', ...all('payroll')],
  department_manager: ['overview.view', 'employees.view', 'attendance.view', 'attendance.approve', 'attendance.reject', 'leave.view', 'leave.approve', 'leave.reject', 'holidays.view', 'reports.view', 'reports.export'],
  employee: [],
};

export const permissionsFor = emp => [...new Set([...(ROLES[emp.role] || []), ...json(emp.permissions, [])])];
export const can = (actor, permission) => actor.permissions.includes('*') || actor.permissions.includes(permission);

export const employeeFromRequest = async req => {
  const token = readCookie(req);
  if (!token) return null;
  const row = await one(`SELECT e.*, s.id AS sid, s.last_seen, s.expires_at FROM hrm_sessions s JOIN hrm_employees e ON e.id = s.employee_id
    WHERE s.token_hash = ? AND s.status = 'Active'`, [sha(token)]);
  if (!row) return null;
  const now = Date.now();
  if (row.expires_at < now) {
    await q(`UPDATE hrm_sessions SET status = 'Session Expired', reason = 'Expired' WHERE id = ?`, [row.sid]);
    return null;
  }
  if (!row.login_enabled || row.archived) return null;
  if (now - row.last_seen > 60000) await q('UPDATE hrm_sessions SET last_seen = ? WHERE id = ?', [now, row.sid]);
  return row;
};

// Staff = anyone allowed into HRM management
export const staff = safe(async (req, res, next) => {
  const admin = await currentSession(req);
  if (admin && admin.email === primaryEmail()) {
    req.actor = { name: admin.email, employeeId: 0, role: 'super_admin', permissions: ['*'], scope: null };
    return next();
  }
  const emp = await employeeFromRequest(req);
  if (!emp) return res.status(401).json({ error: 'Please log in again.' });
  const permissions = permissionsFor(emp);
  if (!permissions.length || emp.must_change) return res.status(403).json({ error: 'You do not have access to HRM management.' });
  let scope = null; // null = everyone
  if (emp.role === 'department_manager') {
    const team = await q(`SELECT id FROM hrm_employees WHERE manager_id = ? OR department_id IN (SELECT id FROM hrm_departments WHERE head_id = ?)`, [emp.id, emp.id]);
    scope = team.map(r => r.id).filter(id => id !== emp.id);
  }
  req.actor = { name: `${emp.code} ${emp.full_name}`, employeeId: emp.id, role: emp.role, permissions, scope };
  next();
});

export const allow = permission => (req, res, next) =>
  (can(req.actor, permission) ? next() : res.status(403).json({ error: 'You do not have permission for this action.' }));

export const inScope = (actor, employeeId) => {
  if (actor.scope && !actor.scope.includes(Number(employeeId))) {
    const err = new Error('This employee is not in your team.');
    err.status = 403;
    throw err;
  }
};
// SQL condition limiting rows to the manager's team
export const scopeSql = (actor, column) => (actor.scope ? ` AND ${column} IN (${actor.scope.length ? actor.scope.join(',') : 0})` : '');

// The signed-in employee, for self-service routes
export const self = safe(async (req, res, next) => {
  const emp = await employeeFromRequest(req);
  if (!emp) return res.status(401).json({ error: 'Please log in again.' });
  if (emp.must_change && !['/password', '/me'].includes(req.path)) return res.status(403).json({ error: 'Change your temporary password first.' });
  req.emp = emp;
  req.actor = { name: `${emp.code} ${emp.full_name}`, employeeId: emp.id, role: emp.role, permissions: permissionsFor(emp) };
  next();
});
