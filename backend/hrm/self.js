// The signed-in employee's own data. Every query is limited to req.emp.id.
import express from 'express';
import { rawBody, saveUpload, sendFile, DOC_KINDS } from './files.js';
import { present, SELF_EDITABLE } from './employees.js';
import { cardData, cropFor } from './idcards.js';
import { publishedFor, notificationList, markRead } from './comms.js';
import { holidayApplies } from './calendar.js';
import { todayFor, selfRouter as attendance } from './attendance.js';
import { selfRouter as leave, currentBalances } from './leave.js';
import { selfRouter as payslips } from './payroll.js';
import { q, one, update, route, fail, text, json, istDate, audit } from './util.js';

const router = express.Router();

const holidaysFor = async (emp, year) => (await q('SELECT * FROM hrm_holidays WHERE date LIKE ? ORDER BY date', [`${year}-%`])).filter(h => holidayApplies(h, emp));

router.get('/home', route(async req => {
  const e = req.emp;
  const names = await one('SELECT (SELECT name FROM hrm_departments WHERE id = ?) AS department, (SELECT name FROM hrm_designations WHERE id = ?) AS designation', [e.department_id, e.designation_id]);
  const today = istDate();
  return {
    employee: { id: e.id, code: e.code, name: e.full_name, photoId: e.photo_id, photoCrop: cropFor(json(e.profile, {}), e.photo_id), ...names },
    today: await todayFor(e),
    balances: await currentBalances(e),
    pendingLeaves: (await one(`SELECT COUNT(*) AS n FROM hrm_leaves WHERE employee_id = ? AND status = 'Pending'`, [e.id])).n,
    holidays: [...await holidaysFor(e, today.slice(0, 4)), ...await holidaysFor(e, Number(today.slice(0, 4)) + 1)].filter(h => h.date >= today).slice(0, 4),
    announcements: (await publishedFor(e)).slice(0, 3),
    recent: await q('SELECT work_date, first_in, last_out, worked_minutes FROM hrm_attendance WHERE employee_id = ? ORDER BY work_date DESC LIMIT 7', [e.id]),
    payslip: await one(`SELECT id, month, net, status FROM hrm_payroll WHERE employee_id = ? AND status IN ('Finalized','Partially Paid','Paid') ORDER BY month DESC LIMIT 1`, [e.id]),
  };
}));

router.get('/profile', route(async req => {
  const e = req.emp;
  const names = await one(`SELECT (SELECT name FROM hrm_departments WHERE id = ?) AS department, (SELECT name FROM hrm_designations WHERE id = ?) AS designation,
    (SELECT full_name FROM hrm_employees WHERE id = ?) AS manager`, [e.department_id, e.designation_id, e.manager_id]);
  const { sid, last_seen, expires_at, ...row } = e;
  const data = present(row, { bank: false });
  delete data.extraPermissions;
  return { employee: { ...data, ...names } };
}));

// Only personal contact details can be changed by the employee
router.put('/profile', route(async req => {
  const profile = json(req.emp.profile, {});
  const changed = {};
  for (const key of SELF_EDITABLE) if (req.body?.[key] !== undefined && text(req.body[key]) !== (profile[key] || '')) changed[key] = profile[key] = text(req.body[key]);
  const mobile = req.body?.mobile === undefined ? req.emp.mobile : text(req.body.mobile, 20);
  if (mobile && !/^\+?[\d\s-]{7,16}$/.test(mobile)) fail('Please enter a valid mobile number.');
  if (changed.personalEmail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(changed.personalEmail)) fail('Please enter a valid email address.');
  await update('hrm_employees', { profile: JSON.stringify(profile), mobile, updated_at: Date.now(), updated_by: req.actor.name }, req.emp.id);
  await audit(req, 'profile.self-update', 'employee', req.emp.id, null, { ...changed, mobile });
  return { ok: true };
}));

router.post('/photo', rawBody, route(async req => {
  const file = await saveUpload(req, { employeeId: req.emp.id, kind: 'photo' });
  if (!file.mime.startsWith('image/')) fail('Upload a JPG or PNG image.');
  await update('hrm_employees', { photo_id: file.id }, req.emp.id);
  return file;
}));

router.get('/documents', route(async req => ({ rows: await q('SELECT id, kind, name, size, created_at FROM hrm_files WHERE employee_id = ? AND kind IN (?) ORDER BY id DESC', [req.emp.id, DOC_KINDS]) })));
router.get('/logins', route(async req => ({ rows: await q('SELECT login_at, logout_at, last_seen, device, browser, os, status, reason FROM hrm_sessions WHERE employee_id = ? ORDER BY id DESC LIMIT 100', [req.emp.id]) })));
router.get('/idcard', route(req => cardData(req.emp.id)));
router.get('/holidays', route(async req => ({ rows: await holidaysFor(req.emp, /^\d{4}$/.test(req.query.year) ? req.query.year : istDate().slice(0, 4)) })));
router.get('/announcements', route(async req => ({ rows: await publishedFor(req.emp) })));
router.get('/attachment/:id', route(async (req, res) => {
  const allowed = new Set((await publishedFor(req.emp)).map(a => a.file_id));
  await sendFile(res, req.params.id, f => f.kind === 'announcement' && allowed.has(f.id));
}));
// own files only
router.get('/files/:id', route(async (req, res) => { await sendFile(res, req.params.id, f => f.employee_id === req.emp.id); }));
router.get('/notifications', route(req => notificationList(req.emp.id)));
router.post('/notifications/read', route(async req => { await markRead(req.emp.id, req.body?.id); return { ok: true }; }));

router.use('/attendance', attendance);
router.use('/leaves', leave);
router.use('/payslips', payslips);
export default router;
export { rawBody };
