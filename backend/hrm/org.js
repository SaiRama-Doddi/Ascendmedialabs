// Departments, designations, shifts, holidays and settings.
import express from 'express';
import { allow } from './access.js';
import { rawBody, saveUpload, sendFile } from './files.js';
import { DEFAULTS, getSettings, saveSettings } from './settings.js';
import { q, one, insert, update, route, fail, need, text, num, isDate, istDate, audit, notify, datesBetween, weekday, dmy } from './util.js';

const csv = v => [].concat(v || []).flatMap(x => String(x).split(',')).map(x => x.trim()).filter(Boolean).join(',');

export const adminRouter = express.Router();

// Lists used by dropdowns, available to any staff member
adminRouter.get('/lookups', route(async () => ({
  departments: await q(`SELECT d.*, e.full_name AS head, (SELECT COUNT(*) FROM hrm_employees x WHERE x.department_id = d.id AND x.archived = 0) AS employees
    FROM hrm_departments d LEFT JOIN hrm_employees e ON e.id = d.head_id ORDER BY d.name`),
  designations: await q('SELECT * FROM hrm_designations ORDER BY name'),
  shifts: await q('SELECT * FROM hrm_shifts ORDER BY id'),
  leaveTypes: await q('SELECT * FROM hrm_leave_types WHERE active = 1 ORDER BY id'),
  employees: await q('SELECT id, code, full_name, department_id FROM hrm_employees WHERE archived = 0 ORDER BY full_name'),
})));

const simple = (path, table, permission, build) => {
  adminRouter.post(path, allow(`${permission}.create`), route(async req => {
    const id = await insert(table, build(req.body || {}));
    await audit(req, `${table}.create`, table, id, null, req.body);
    return { id };
  }));
  adminRouter.put(`${path}/:id`, allow(`${permission}.edit`), route(async req => {
    const before = await one(`SELECT * FROM ${table} WHERE id = ?`, [req.params.id]);
    await update(table, build(req.body || {}), Number(req.params.id));
    await audit(req, `${table}.update`, table, req.params.id, before, req.body);
    return { ok: true };
  }));
};

simple('/departments', 'hrm_departments', 'departments', b => {
  need(b, { name: 'Department name' });
  return { name: text(b.name, 120), head_id: b.head_id || null, active: b.active === 0 || b.active === false ? 0 : 1 };
});
simple('/designations', 'hrm_designations', 'departments', b => {
  need(b, { name: 'Designation name' });
  return { name: text(b.name, 120), department_id: b.department_id || null, responsibilities: text(b.responsibilities, 2000), active: b.active === 0 || b.active === false ? 0 : 1 };
});
const time = (v, label) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(v || '') ? v : fail(`Enter a valid ${label}.`));
simple('/shifts', 'hrm_shifts', 'shifts', b => {
  need(b, { name: 'Shift name', code: 'Shift code', start_time: 'Start time', end_time: 'End time' });
  const half = num(b.half_day_minutes || 240, 'Half day minutes');
  const full = num(b.full_day_minutes || 480, 'Full day minutes');
  if (half > full) fail('Half day threshold cannot be more than full day threshold.');
  return { code: text(b.code, 30).toUpperCase(), name: text(b.name, 120), start_time: time(b.start_time, 'start time'), end_time: time(b.end_time, 'end time'),
    break_minutes: num(b.break_minutes, 'Break'), grace_minutes: num(b.grace_minutes, 'Grace period'), half_day_minutes: half, full_day_minutes: full,
    weekly_offs: csv(b.weekly_offs), saturdays_off: csv(b.saturdays_off), overtime_eligible: b.overtime_eligible ? 1 : 0, flexible: b.flexible ? 1 : 0,
    effective_date: isDate(b.effective_date) ? b.effective_date : null, active: b.active === 0 || b.active === false ? 0 : 1 };
});
// A new assignment starts on the chosen date, so earlier days keep the old shift
adminRouter.post('/shifts/assign', allow('shifts.edit'), route(async req => {
  const { shiftId, from } = req.body || {};
  const ids = [].concat(req.body?.employeeIds || []).map(Number).filter(Boolean);
  if (!shiftId || !ids.length || !isDate(from) || from < istDate()) fail('Choose employees, a shift and a date from today onwards.');
  for (const id of ids) {
    await q('INSERT INTO hrm_shift_assignments (employee_id, shift_id, from_date) VALUES (?,?,?) ON DUPLICATE KEY UPDATE shift_id = VALUES(shift_id)', [id, shiftId, from]);
    if (from === istDate()) await update('hrm_employees', { shift_id: shiftId }, id);
    await notify(id, 'shift', 'Your shift has changed', `From ${dmy(from)}`, 'attendance');
  }
  await audit(req, 'shift.assign', 'shift', shiftId, null, { ids, from });
  return { ok: true };
}));

const holidayData = b => {
  need(b, { name: 'Holiday name', date: 'Holiday date' });
  if (!isDate(b.date)) fail('Choose a valid holiday date.');
  return { name: text(b.name, 150), date: b.date, type: text(b.type, 40) || 'Company', description: text(b.description, 300),
    paid: b.paid === false || b.paid === 0 ? 0 : 1, departments: csv(b.departments), locations: csv(b.locations), employees: csv(b.employees) };
};
adminRouter.get('/holidays', route(async req => {
  const year = /^\d{4}$/.test(req.query.year) ? req.query.year : istDate().slice(0, 4);
  return { rows: await q('SELECT * FROM hrm_holidays WHERE date LIKE ? ORDER BY date', [`${year}-%`]) };
}));
adminRouter.post('/holidays', allow('holidays.create'), route(async req => {
  const list = [].concat(req.body?.holidays || req.body).map(holidayData);
  for (const h of list) {
    await insert('hrm_holidays', h);
    await notify(0, 'holiday', 'New holiday added', `${h.name}, ${dmy(h.date)}`, 'holidays');
    for (const e of await q('SELECT id FROM hrm_employees WHERE archived = 0')) await notify(e.id, 'holiday', 'New holiday added', `${h.name}, ${dmy(h.date)}`, 'holidays');
  }
  await audit(req, 'holiday.create', 'holiday', list.length, null, list);
  return { ok: true };
}));
adminRouter.put('/holidays/:id', allow('holidays.edit'), route(async req => { await update('hrm_holidays', holidayData(req.body), Number(req.params.id)); return { ok: true }; }));
adminRouter.delete('/holidays/:id', allow('holidays.archive'), route(async req => {
  const h = (await one('SELECT * FROM hrm_holidays WHERE id = ?', [req.params.id])) || fail('Holiday not found.', 404);
  if (h.date <= istDate()) fail('Only future holidays can be removed.');
  await q('DELETE FROM hrm_holidays WHERE id = ?', [h.id]);
  await audit(req, 'holiday.delete', 'holiday', h.id, h);
  return { ok: true };
}));

adminRouter.get('/settings', allow('settings.view'), route(async () => ({ settings: await getSettings() })));
adminRouter.put('/settings/:key', allow('settings.manage'), route(async req => {
  const key = Object.hasOwn(DEFAULTS, req.params.key) ? req.params.key : fail('Unknown settings group.');
  const before = (await getSettings())[key];
  const value = { ...before };
  // only known fields, converted to the same type as the default
  for (const [field, fallback] of Object.entries(DEFAULTS[key])) {
    if (req.body?.[field] === undefined) continue;
    const v = req.body[field];
    value[field] = typeof fallback === 'boolean' ? v === true || v === 'true' : typeof fallback === 'number' ? num(v, field) : v === '' ? null : text(v, 500);
  }
  if (!/^[A-Z]{2,10}$/.test(value.idPrefix ?? 'OK')) fail('Employee ID prefix must be 2 to 10 capital letters.');
  if (key === 'payroll' && (!['calendar', 'working', 'fixed30', 'fixed26', 'custom'].includes(value.divisor) || value.cycleStartDay < 1 || value.cycleStartDay > 28)) fail('Check the salary method and cycle start day (1 to 28).');
  if (key === 'payroll' && (!['half', 'minutes'].includes(value.shortMode) || ![value.lateCutType, value.earlyCutType].every(t => ['days', 'amount'].includes(t)))) fail('Check the salary cut rules.');
  if (value.trackFrom && !isDate(value.trackFrom)) fail('Enter a valid attendance start date.');
  await saveSettings(key, value);
  await audit(req, 'settings.update', 'settings', key, before, value);
  return { ok: true };
}));
// company logo and authorised signature
adminRouter.post('/brand/:kind', allow('settings.manage'), rawBody, route(async req => {
  const field = { logo: 'logoId', signature: 'signatureId' }[req.params.kind] || fail('Unknown file type.');
  const file = await saveUpload(req, { kind: 'brand' });
  if (!file.mime.startsWith('image/')) fail('Upload a PNG or JPG image.');
  await saveSettings('company', { ...(await getSettings()).company, [field]: file.id });
  return file;
}));
adminRouter.get('/brand/:id', route(async (req, res) => { await sendFile(res, req.params.id, f => f.kind === 'brand'); }));
export { datesBetween, weekday };
