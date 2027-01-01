// Employee records, unique AMLEMP ids, credentials and documents.
import express from 'express';
import { hashPassword } from '../db.js';
import { allow, can, inScope, scopeSql, ACTIONS, MODULES, ROLES } from './access.js';
import { endSessions, passwordProblem } from './employeeAuth.js';
import { rawBody, saveUpload, DOC_KINDS } from './files.js';
import { getSettings } from './settings.js';
import { cropFor } from './idcards.js';
import { creditLeaves } from './leave.js';
import { q, one, insert, update, route, fail, need, text, oneOf, isDate, json, audit, transaction, notify, istDate } from './util.js';

export const EMPLOYMENT_TYPES = ['Full Time', 'Part Time', 'Internship', 'Contract', 'Freelancer', 'Trainee'];
export const WORK_MODES = ['Work From Office', 'Work From Home', 'Hybrid', 'Field Work'];
export const STATUSES = ['Active', 'Inactive', 'Probation', 'Notice Period', 'Resigned', 'Terminated', 'Relieved'];
const BLOOD = ['', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];
const PROFILE = ['firstName', 'middleName', 'lastName', 'gender', 'bloodGroup', 'personalEmail', 'altMobile', 'emergencyName', 'emergencyNumber',
  'emergencyRelation', 'currentAddress', 'permanentAddress', 'city', 'state', 'country', 'pin', 'officeLocation', 'probationMonths',
  'probationEnd', 'confirmationDate', 'remarks'];
const BANK = ['holder', 'bankName', 'accountNumber', 'ifsc', 'branch', 'upi'];
export const SELF_EDITABLE = ['personalEmail', 'altMobile', 'emergencyName', 'emergencyNumber', 'emergencyRelation', 'currentAddress', 'permanentAddress', 'city', 'state', 'pin'];

const prefix = async () => (await getSettings()).company.idPrefix;
const codePattern = p => new RegExp(`^${p}(\\d{3,})$`);
const formatCode = (p, n) => `${p}${String(n).padStart(3, '0')}`;

// Suggestion only. The number is reserved when the employee is saved.
export const nextCode = async () => {
  const p = await prefix();
  const row = await one('SELECT value FROM hrm_sequence WHERE name = ?', [p]);
  let n = (row?.value || 0) + 1;
  while (await one('SELECT id FROM hrm_employees WHERE code = ?', [formatCode(p, n)])) n++;
  return formatCode(p, n);
};

// Inside the create transaction. The sequence row lock makes simultaneous requests wait for each other,
// and the sequence only grows, so an id is never handed out twice.
const reserveCode = async (conn, requested) => {
  const p = await prefix();
  // takes an exclusive lock straight away, which avoids deadlocks between simultaneous requests
  await q('INSERT INTO hrm_sequence (name, value) VALUES (?, 0) ON DUPLICATE KEY UPDATE value = value', [p], conn);
  const { value } = await one('SELECT value FROM hrm_sequence WHERE name = ? FOR UPDATE', [p], conn);
  let code = text(requested, 20).toUpperCase();
  let n;
  if (code) {
    const match = code.match(codePattern(p));
    if (!match) fail('Please enter a valid Employee ID.');
    n = Number(match[1]);
    if (code !== formatCode(p, n)) fail('Please enter a valid Employee ID.');
    if (await one('SELECT id FROM hrm_employees WHERE code = ?', [code], conn)) fail('This Employee ID is already assigned.', 409);
  } else {
    n = value + 1;
    while (await one('SELECT id FROM hrm_employees WHERE code = ?', [formatCode(p, n)], conn)) n++;
    code = formatCode(p, n);
  }
  if (n > value) await q('UPDATE hrm_sequence SET value = ? WHERE name = ?', [n, p], conn);
  return code;
};

const email = v => (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v) ? v.toLowerCase() : fail('Please enter a valid email address.'));
const phone = (v, label) => (!v || /^\+?[\d\s-]{7,16}$/.test(v) ? v : fail(`Please enter a valid ${label}.`));
const date = (v, label) => (!v ? null : isDate(v) ? v : fail(`Please enter a valid ${label}.`));
const ref = v => (v ? Number(v) : null);

// Turn the form into database columns
const columns = async (body, old) => {
  const profile = { ...json(old?.profile, {}) };
  for (const key of PROFILE) if (body[key] !== undefined) profile[key] = text(body[key]);
  if (!profile.firstName || !profile.lastName) fail('First name and last name are required.');
  oneOf(profile.bloodGroup || '', BLOOD, 'blood group');
  if (profile.personalEmail) profile.personalEmail = email(profile.personalEmail);
  phone(profile.altMobile, 'alternate mobile number');
  phone(profile.emergencyNumber, 'emergency contact number');
  const pick = (key, column) => (body[key] !== undefined ? body[key] : old?.[column]);
  const data = {
    email: email(text(pick('email', 'email'), 191)),
    username: text(pick('username', 'username'), 60).toLowerCase(),
    full_name: [profile.firstName, profile.middleName, profile.lastName].filter(Boolean).join(' '),
    mobile: phone(text(pick('mobile', 'mobile'), 20), 'mobile number'),
    dob: date(pick('dob', 'dob'), 'date of birth'),
    department_id: ref(pick('departmentId', 'department_id')),
    designation_id: ref(pick('designationId', 'designation_id')),
    manager_id: ref(pick('managerId', 'manager_id')),
    shift_id: ref(pick('shiftId', 'shift_id')),
    joining_date: date(pick('joiningDate', 'joining_date'), 'joining date') || fail('Date of joining is required.'),
    last_working_date: date(pick('lastWorkingDate', 'last_working_date'), 'last working date'),
    employment_type: oneOf(pick('employmentType', 'employment_type') || 'Full Time', EMPLOYMENT_TYPES, 'employment type'),
    work_mode: oneOf(pick('workMode', 'work_mode') || 'Work From Office', WORK_MODES, 'work mode'),
    status: oneOf(pick('status', 'status') || 'Active', STATUSES, 'employment status'),
    login_enabled: pick('loginEnabled', 'login_enabled') === false || pick('loginEnabled', 'login_enabled') === 0 ? 0 : 1,
  };
  // dates are checked when they are entered or changed, so an older record can still be edited
  const changed = column => data[column] && data[column] !== old?.[column];
  if (changed('dob') && data.dob > istDate()) fail('Date of birth cannot be a future date.');
  if (changed('joining_date') && data.joining_date > istDate()) fail('Date of joining cannot be a future date.');
  if ((changed('last_working_date') || changed('joining_date')) && data.last_working_date && data.last_working_date < data.joining_date) fail('Last working date cannot be before the joining date.');
  if (!/^[a-z0-9._-]{3,60}$/.test(data.username)) fail('Username: 3 or more letters, numbers, dot, dash or underscore.');
  if (body.bank) {
    const bank = json(old?.bank, {});
    for (const key of BANK) if (body.bank[key] !== undefined) bank[key] = text(body.bank[key], 100);
    if (body.bank.confirmAccountNumber !== undefined && bank.accountNumber !== text(body.bank.confirmAccountNumber, 100)) fail('Account numbers do not match.');
    if (bank.ifsc) { bank.ifsc = bank.ifsc.toUpperCase(); if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bank.ifsc)) fail('Please enter a valid IFSC code.'); }
    data.bank = JSON.stringify(bank);
  }
  if (body.config) data.config = JSON.stringify(body.config);
  data.profile = JSON.stringify(profile);
  return data;
};

const checkUnique = async (data, id = 0, conn) => {
  if (await one('SELECT id FROM hrm_employees WHERE username = ? AND id <> ?', [data.username, id], conn)) fail('This username is already taken.', 409);
  if (await one('SELECT id FROM hrm_employees WHERE email = ? AND id <> ?', [data.email, id], conn)) fail('This email address is already used by another employee.', 409);
};

const checkManager = async (managerId, id) => {
  const seen = new Set([id]);
  for (let next = managerId; next;) {
    if (seen.has(next)) fail('This reporting manager would create a circular reporting line.');
    seen.add(next);
    next = (await one('SELECT manager_id FROM hrm_employees WHERE id = ?', [next]))?.manager_id;
  }
};

const mask = v => (v ? `••••${String(v).slice(-4)}` : '');
export const present = (row, { bank = false } = {}) => {
  const { password_hash, bank: rawBank, profile, config, permissions, sid, last_seen, expires_at, ...rest } = row;
  const b = json(rawBank, {});
  return { ...rest, profile: json(profile, {}), config: json(config, {}), extraPermissions: json(permissions, []),
    bank: bank ? b : { ...b, accountNumber: mask(b.accountNumber), upi: mask(b.upi) } };
};

const LIST = `SELECT e.id, e.code, e.full_name, e.email, e.mobile, e.photo_id, e.profile, e.joining_date, e.employment_type, e.work_mode, e.status, e.archived,
  e.role, e.login_enabled, e.department_id, e.designation_id, d.name AS department, g.name AS designation
  FROM hrm_employees e LEFT JOIN hrm_departments d ON d.id = e.department_id LEFT JOIN hrm_designations g ON g.id = e.designation_id`;
const SORT = { code: 'CHAR_LENGTH(e.code), e.code', name: 'e.full_name', joining: 'e.joining_date', department: 'd.name', status: 'e.status' };

export const listEmployees = async (actor, query) => {
  let where = ` WHERE e.archived = ?${scopeSql(actor, 'e.id')}`;
  const params = [query.archived === '1' ? 1 : 0];
  const filter = (value, sql, times = 1) => { if (value) { where += ` AND ${sql}`; params.push(...Array(times).fill(value)); } };
  filter(query.search && `%${text(query.search, 100)}%`, '(e.full_name LIKE ? OR e.code LIKE ? OR e.email LIKE ? OR e.mobile LIKE ?)', 4);
  filter(query.department, 'e.department_id = ?');
  filter(query.designation, 'e.designation_id = ?');
  filter(query.status, 'e.status = ?');
  filter(query.workMode, 'e.work_mode = ?');
  filter(query.from, 'e.joining_date >= ?');
  filter(query.to, 'e.joining_date <= ?');
  const size = Math.min(1000, Math.max(1, Number(query.size) || 20));
  const page = Math.max(1, Number(query.page) || 1);
  const { total } = await one(`SELECT COUNT(*) AS total FROM hrm_employees e${where}`, params);
  const rows = await q(`${LIST}${where} ORDER BY ${SORT[query.sort] || SORT.code} ${query.dir === 'desc' ? 'DESC' : 'ASC'} LIMIT ${size} OFFSET ${(page - 1) * size}`, params);
  // only the photo framing leaves the profile
  return { rows: rows.map(({ profile, ...row }) => ({ ...row, photo_crop: cropFor(json(profile, {}), row.photo_id) })), total, page, size };
};

const router = express.Router();
const id = req => { const n = Number(req.params.id); inScope(req.actor, n); return n; };
const load = async n => (await one('SELECT * FROM hrm_employees WHERE id = ?', [n])) || fail('Employee not found.', 404);

router.get('/next-code', allow('employees.create'), route(async () => ({ code: await nextCode() })));

router.get('/check', allow('employees.view'), route(async req => {
  if (req.query.code !== undefined) {
    const code = text(req.query.code, 20).toUpperCase();
    const match = code.match(codePattern(await prefix()));
    if (!match || code !== formatCode(await prefix(), Number(match[1]))) return { ok: false, message: 'Please enter a valid Employee ID.' };
    const used = await one('SELECT id FROM hrm_employees WHERE code = ?', [code]);
    return { ok: !used, message: used ? 'This Employee ID is already assigned.' : 'Employee ID is available.' };
  }
  const field = req.query.username !== undefined ? 'username' : 'email';
  const used = await one(`SELECT id FROM hrm_employees WHERE ${field} = ? AND id <> ?`, [String(req.query[field] || '').toLowerCase(), Number(req.query.exclude) || 0]);
  return { ok: !used, message: used ? `This ${field} is already used.` : 'Available.' };
}));

router.get('/', allow('employees.view'), route(req => listEmployees(req.actor, req.query)));

router.post('/', allow('employees.create'), route(async req => {
  const body = req.body || {};
  const data = await columns(body);
  if (passwordProblem(body.password || '')) fail(passwordProblem(body.password || ''));
  if (body.password !== body.confirmPassword) fail('Passwords do not match.');
  if (data.manager_id) await checkManager(data.manager_id, 0);
  const now = Date.now();
  const created = await transaction(async conn => {
    const code = await reserveCode(conn, body.code);
    await checkUnique(data, 0, conn);
    const newId = await insert('hrm_employees', { ...data, code, password_hash: hashPassword(body.password),
      must_change: 0, created_at: now, updated_at: now, created_by: req.actor.name }, conn);
    if (data.shift_id) await insert('hrm_shift_assignments', { employee_id: newId, shift_id: data.shift_id, from_date: data.joining_date }, conn);
    if (body.salary && can(req.actor, 'payroll.manage') && Number(body.salary.gross) > 0) {
      const { saveSalary } = await import('./payroll.js');
      await saveSalary(req, newId, { ...body.salary, effectiveFrom: body.salary.effectiveFrom || data.joining_date }, conn);
    }
    await audit(req, 'employee.create', 'employee', newId, null, { code, name: data.full_name }, null, conn);
    return { id: newId, code };
  });
  await notify(0, 'employee', 'New employee added', `${data.full_name} (${created.code})`, 'employees');
  await creditLeaves();
  return created;
}));

router.get('/:id', allow('employees.view'), route(async req => {
  const row = await load(id(req));
  const sections = {
    employee: present(row, { bank: can(req.actor, 'bank.view') }),
    documents: can(req.actor, 'documents.view') ? await q('SELECT id, kind, name, size, created_at FROM hrm_files WHERE employee_id = ? AND kind IN (?) ORDER BY id DESC', [row.id, DOC_KINDS]) : null,
    sessions: can(req.actor, 'logins.view') ? await q('SELECT login_at, logout_at, last_seen, device, browser, os, status, reason FROM hrm_sessions WHERE employee_id = ? ORDER BY id DESC LIMIT 50', [row.id]) : null,
    activity: await q(`SELECT at, actor, action, reason FROM hrm_audit WHERE entity = 'employee' AND entity_id = ? ORDER BY id DESC LIMIT 50`, [String(row.id)]),
  };
  if (!can(req.actor, 'bank.view')) delete sections.employee.bank;
  return sections;
}));

router.put('/:id', allow('employees.edit'), route(async req => {
  const n = id(req);
  const old = await load(n);
  const body = { ...req.body };
  delete body.code; // the Employee ID never changes
  if (body.bank && !can(req.actor, 'bank.view')) delete body.bank;
  if (body.bank?.accountNumber?.startsWith('•')) delete body.bank.accountNumber;
  if (body.bank?.upi?.startsWith('•')) delete body.bank.upi;
  if (old.role !== 'employee' && !can(req.actor, 'permissions.manage') && req.actor.employeeId !== n) fail('Only the Super Admin can edit a privileged account.', 403);
  const data = await columns(body, old);
  await checkUnique(data, n);
  if (data.manager_id) await checkManager(data.manager_id, n);
  await update('hrm_employees', { ...data, updated_at: Date.now(), updated_by: req.actor.name }, n);
  if (data.shift_id && data.shift_id !== old.shift_id) {
    // applies from today, so earlier attendance keeps the old shift
    await q('INSERT INTO hrm_shift_assignments (employee_id, shift_id, from_date) VALUES (?,?,?) ON DUPLICATE KEY UPDATE shift_id = VALUES(shift_id)', [n, data.shift_id, istDate()]);
    await notify(n, 'shift', 'Your shift has changed', '', 'attendance');
  }
  if (!data.login_enabled || ['Inactive', 'Terminated', 'Relieved'].includes(data.status)) await endSessions(n, 'Admin Revoked', 'Account disabled');
  if (['Inactive', 'Terminated', 'Relieved', 'Resigned'].includes(data.status) && data.status !== old.status) {
    await q('UPDATE hrm_idcards SET revoked_at = ? WHERE employee_id = ? AND revoked_at IS NULL', [Date.now(), n]);
  }
  await creditLeaves();
  const changed = Object.keys(data).filter(k => !['profile', 'bank', 'config'].includes(k) && String(data[k] ?? '') !== String(old[k] ?? ''));
  await audit(req, 'employee.update', 'employee', n, Object.fromEntries(changed.map(k => [k, old[k]])),
    { ...Object.fromEntries(changed.map(k => [k, data[k]])), sections: ['profile', 'bank', 'config'].filter(k => data[k] && data[k] !== old[k]) });
  return { ok: true };
}));

router.post('/:id/archive', allow('employees.archive'), route(async req => {
  const n = id(req);
  await load(n);
  const archived = req.body?.archived === false ? 0 : 1;
  await update('hrm_employees', { archived, updated_at: Date.now(), updated_by: req.actor.name }, n);
  if (archived) {
    await endSessions(n, 'Admin Revoked', 'Account archived');
    await q('UPDATE hrm_idcards SET revoked_at = ? WHERE employee_id = ? AND revoked_at IS NULL', [Date.now(), n]);
  }
  await audit(req, archived ? 'employee.archive' : 'employee.restore', 'employee', n);
  return { ok: true };
}));

router.post('/:id/reset-password', allow('employees.edit'), route(async req => {
  const n = id(req);
  const emp = await load(n);
  if (emp.role !== 'employee' && !can(req.actor, 'permissions.manage')) fail('Only the Super Admin can reset a privileged account.', 403);
  const password = String(req.body?.password || '');
  if (passwordProblem(password)) fail(passwordProblem(password));
  await update('hrm_employees', { password_hash: hashPassword(password), must_change: 0 }, n);
  await endSessions(n, 'Admin Revoked', 'Password reset');
  await audit(req, 'password.reset', 'employee', n);
  return { ok: true };
}));

router.put('/:id/access', allow('permissions.manage'), route(async req => {
  const n = id(req);
  const old = await load(n);
  const role = oneOf(req.body?.role, Object.keys(ROLES).filter(r => r !== 'super_admin'), 'role');
  const extra = (req.body?.permissions || []).filter(p => { const [m, a] = String(p).split('.'); return MODULES.includes(m) && ACTIONS.includes(a) && m !== 'permissions'; });
  await update('hrm_employees', { role, permissions: JSON.stringify(extra) }, n);
  await audit(req, 'access.change', 'employee', n, { role: old.role }, { role, permissions: extra });
  return { ok: true };
}));

router.post('/:id/files', allow('documents.create'), rawBody, route(async req => {
  const n = id(req);
  await load(n);
  const kind = oneOf(req.query.kind, [...DOC_KINDS, 'photo'], 'document type');
  const file = await saveUpload(req, { employeeId: n, kind });
  if (kind === 'photo') {
    if (!file.mime.startsWith('image/')) fail('The profile photo must be a JPG or PNG image.');
    await update('hrm_employees', { photo_id: file.id }, n);
  }
  await audit(req, 'file.upload', 'employee', n, null, { kind, name: file.name });
  return file;
}));

router.delete('/:id/files/:fileId', allow('documents.archive'), route(async req => {
  const n = id(req);
  await q('DELETE FROM hrm_files WHERE id = ? AND employee_id = ?', [Number(req.params.fileId), n]);
  await audit(req, 'file.delete', 'employee', n);
  return { ok: true };
}));

export default router;
