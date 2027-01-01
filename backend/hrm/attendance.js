// Check in / out, breaks, corrections and manual changes. Times always come from the server clock.
import express from 'express';
import { allow, inScope, scopeSql } from './access.js';
import { rawBody, saveUpload } from './files.js';
import { loadContext, dayStatus, shiftFor, shiftTimes, calendarFor, summarise } from './calendar.js';
import { q, one, insert, update, route, fail, need, text, isDate, isMonth, monthRange, istDate, istMinutes, atIst, addDays, toMinutes, json, audit, notify, transaction, dmy } from './util.js';
import { cropFor } from './idcards.js';

const MANUAL = ['P', 'A', 'HD', 'WFH', 'OD', 'H', 'WO', 'PL', 'SL', 'CL', 'LOP'];

// The working date of "now": a night shift after midnight still belongs to the previous day
const workDate = async (emp, conn) => {
  const open = await one('SELECT work_date FROM hrm_punches WHERE employee_id = ? AND out_at IS NULL AND in_at > ? ORDER BY id DESC LIMIT 1', [emp.id, Date.now() - 20 * 3600000], conn);
  if (open) return open.work_date;
  const today = istDate();
  const yesterday = addDays(today, -1);
  const ctx = await loadContext([emp.id], yesterday, today, conn);
  const shift = shiftFor(ctx, emp, yesterday);
  const { end } = shiftTimes(shift, yesterday);
  return istDate(end) === today && Date.now() < end ? yesterday : today;
};

export const recompute = async (emp, date, conn) => {
  const punches = await q('SELECT * FROM hrm_punches WHERE employee_id = ? AND work_date = ? ORDER BY in_at', [emp.id, date], conn);
  const breaks = await q('SELECT * FROM hrm_breaks WHERE employee_id = ? AND work_date = ?', [emp.id, date], conn);
  const ctx = await loadContext([emp.id], date, date, conn);
  const old = ctx.record.get(`${emp.id}|${date}`);
  const shift = json(old?.shift, null) || shiftFor(ctx, emp, date);
  const firstIn = punches[0]?.in_at ?? null;
  const open = punches.some(p => !p.out_at);
  const lastOut = !open && punches.length ? Math.max(...punches.map(p => p.out_at)) : null;
  // only time inside completed sessions counts, so nothing is counted twice
  let gross = 0;
  let breakMs = 0;
  for (const p of punches.filter(x => x.out_at)) {
    gross += p.out_at - p.in_at;
    for (const b of breaks) if (b.end_at) breakMs += Math.max(0, Math.min(b.end_at, p.out_at) - Math.max(b.start_at, p.in_at));
  }
  const unpaid = Math.max(0, breakMs - ctx.settings.attendance.paidBreakMinutes * 60000);
  const worked = Math.floor((gross - unpaid) / 60000);
  const { start, end } = shiftTimes(shift, date);
  const late = !shift.flexible && firstIn && firstIn > start + shift.grace_minutes * 60000 ? Math.floor((firstIn - start) / 60000) : 0;
  const early = !shift.flexible && lastOut && lastOut < end ? Math.floor((end - lastOut) / 60000) : 0;
  const overtime = shift.overtime_eligible ? Math.max(0, worked - shift.full_day_minutes) : 0;
  const row = { first_in: firstIn, last_out: lastOut, worked_minutes: worked, break_minutes: Math.floor(breakMs / 60000),
    late_minutes: late, early_minutes: early, overtime_minutes: overtime };
  if (old) await update('hrm_attendance', row, old.id, conn);
  else await insert('hrm_attendance', { ...row, employee_id: emp.id, work_date: date, shift: JSON.stringify(shift) }, conn);
};

// Every clock action locks the employee row, so double clicks cannot create two records
const clock = (emp, work) => transaction(async conn => {
  await q('SELECT id FROM hrm_employees WHERE id = ? FOR UPDATE', [emp.id], conn);
  const date = await workDate(emp, conn);
  const open = await one('SELECT * FROM hrm_punches WHERE employee_id = ? AND work_date = ? AND out_at IS NULL', [emp.id, date], conn);
  const onBreak = await one('SELECT * FROM hrm_breaks WHERE employee_id = ? AND work_date = ? AND end_at IS NULL', [emp.id, date], conn);
  await work({ conn, date, open, onBreak, now: Date.now() });
  await recompute(emp, date, conn);
});

export const actions = {
  'check-in': emp => clock(emp, async ({ conn, date, open, now }) => {
    if (open) fail('You are already checked in.', 409);
    await insert('hrm_punches', { employee_id: emp.id, work_date: date, in_at: now }, conn);
  }),
  'check-out': emp => clock(emp, async ({ conn, open, onBreak, now }) => {
    if (!open) fail('You are not checked in.', 409);
    if (onBreak) await update('hrm_breaks', { end_at: now }, onBreak.id, conn);
    await update('hrm_punches', { out_at: now }, open.id, conn);
  }),
  'break-start': emp => clock(emp, async ({ conn, date, open, onBreak, now }) => {
    if (!open) fail('Check in before starting a break.', 409);
    if (onBreak) fail('You are already on a break.', 409);
    await insert('hrm_breaks', { employee_id: emp.id, work_date: date, start_at: now }, conn);
  }),
  'break-end': emp => clock(emp, async ({ conn, onBreak, now }) => {
    if (!onBreak) fail('You are not on a break.', 409);
    await update('hrm_breaks', { end_at: now }, onBreak.id, conn);
  }),
};

// Optional setting: first login of the day checks the employee in (only if no record exists yet)
export const autoCheckIn = async emp => {
  const date = await workDate(emp);
  if (await one('SELECT id FROM hrm_punches WHERE employee_id = ? AND work_date = ?', [emp.id, date])) return;
  const [day] = await calendarFor(emp, date, date);
  if (day.weeklyOff || day.holiday || day.paidLeave === 1 || day.unpaidLeave === 1) return;
  await actions['check-in'](emp).catch(() => {});
};

export const todayFor = async emp => {
  const date = await workDate(emp);
  const ctx = await loadContext([emp.id], date, date);
  const shift = shiftFor(ctx, emp, date);
  const punches = await q('SELECT in_at, out_at FROM hrm_punches WHERE employee_id = ? AND work_date = ? ORDER BY in_at', [emp.id, date]);
  const breaks = await q('SELECT start_at, end_at FROM hrm_breaks WHERE employee_id = ? AND work_date = ? ORDER BY start_at', [emp.id, date]);
  const { start, end } = shiftTimes(shift, date);
  return { date, now: Date.now(), shift: { name: shift.name, start, end, fullDayMinutes: shift.full_day_minutes }, punches, breaks,
    paidBreakMinutes: ctx.settings.attendance.paidBreakMinutes, day: dayStatus(ctx, emp, date),
    state: breaks.some(b => !b.end_at) ? 'break' : punches.some(p => !p.out_at) ? 'in' : 'out' };
};

// Replace a day's sessions with the given times
const setTimes = async (emp, date, inTime, outTime, conn) => {
  const inAt = atIst(date, toMinutes(inTime));
  let outAt = outTime ? atIst(date, toMinutes(outTime)) : null;
  if (outAt !== null && outAt <= inAt) outAt += 86400000;
  if (inAt > Date.now() || (outAt || 0) > Date.now()) fail('Times cannot be in the future.');
  await q('DELETE FROM hrm_punches WHERE employee_id = ? AND work_date = ?', [emp.id, date], conn);
  await insert('hrm_punches', { employee_id: emp.id, work_date: date, in_at: inAt, out_at: outAt }, conn);
  if (outAt) await q('UPDATE hrm_breaks SET end_at = ? WHERE employee_id = ? AND work_date = ? AND end_at IS NULL', [outAt, emp.id, date], conn);
};
const isTime = v => /^([01]\d|2[0-3]):[0-5]\d$/.test(v || '');

export const markAttendance = async (req, emp, { date, status, inTime, outTime, remarks, reason }) => {
  if (!isDate(date) || date > istDate()) fail('Choose today or a past date.');
  if (status && !MANUAL.includes(status)) fail('Invalid attendance status.');
  if ((inTime && !isTime(inTime)) || (outTime && !isTime(outTime))) fail('Invalid time.');
  if (outTime && !inTime) fail('Enter the check-in time also.');
  if (!text(reason)) fail('A reason is required for manual changes.');
  await transaction(async conn => {
    const find = () => one('SELECT manual_status, first_in, last_out, worked_minutes, remarks FROM hrm_attendance WHERE employee_id = ? AND work_date = ?', [emp.id, date], conn);
    const before = await find();
    if (inTime) await setTimes(emp, date, inTime, outTime, conn);
    await recompute(emp, date, conn);
    await q('UPDATE hrm_attendance SET manual_status = ?, remarks = ? WHERE employee_id = ? AND work_date = ?', [status || null, text(remarks), emp.id, date], conn);
    await audit(req, 'attendance.manual', 'attendance', `${emp.id}:${date}`, before, await find(), text(reason), conn);
  });
};

const employeeRow = async id => (await one('SELECT * FROM hrm_employees WHERE id = ?', [Number(id)])) || fail('Employee not found.', 404);
export const teamEmployees = (actor, query = {}) => {
  const params = [];
  let where = `WHERE archived = 0${scopeSql(actor, 'id')}`;
  if (query.department) { where += ' AND department_id = ?'; params.push(query.department); }
  if (query.employee) { where += ' AND id = ?'; params.push(query.employee); }
  return q(`SELECT * FROM hrm_employees ${where} ORDER BY CHAR_LENGTH(code), code`, params);
};

export const adminRouter = express.Router();

adminRouter.get('/day', allow('attendance.view'), route(async req => {
  const date = isDate(req.query.date) ? req.query.date : istDate();
  const employees = await teamEmployees(req.actor, req.query);
  const ctx = await loadContext(employees.map(e => e.id), date, date);
  // the day's status is dayCode, so it cannot overwrite the Employee ID
  return { date, rows: employees.map(e => {
    const { code: dayCode, ...day } = dayStatus(ctx, e, date);
    // someone who checked in before their joining date is shown with a warning, never silently hidden
    const joinsOn = !day.employed && day.firstIn && date < e.joining_date ? e.joining_date : null;
    return { ...day, dayCode: joinsOn ? 'P' : dayCode, joinsOn, id: e.id, code: e.code, name: e.full_name, workMode: e.work_mode, photoId: e.photo_id, photoCrop: cropFor(json(e.profile, {}), e.photo_id) };
  }).filter(r => r.employed || r.joinsOn) };
}));

adminRouter.get('/employee/:id', allow('attendance.view'), route(async req => {
  inScope(req.actor, req.params.id);
  const emp = await employeeRow(req.params.id);
  const month = isMonth(req.query.month) ? req.query.month : istDate().slice(0, 7);
  const days = await calendarFor(emp, ...monthRange(month));
  return { month, days, summary: summarise(days), name: emp.full_name, code: emp.code };
}));

adminRouter.post('/mark', allow('attendance.edit'), route(async req => {
  const ids = [].concat(req.body?.employeeIds || []).map(Number).slice(0, 500);
  if (!ids.length) fail('Select at least one employee.');
  for (const n of ids) { inScope(req.actor, n); await markAttendance(req, await employeeRow(n), req.body); }
  return { ok: true, count: ids.length };
}));

adminRouter.get('/corrections', allow('attendance.view'), route(async req => ({
  rows: await q(`SELECT c.*, e.code, e.full_name AS name FROM hrm_corrections c JOIN hrm_employees e ON e.id = c.employee_id
    WHERE 1 = 1${scopeSql(req.actor, 'c.employee_id')} ORDER BY (c.status = 'Pending') DESC, c.id DESC LIMIT 200`),
})));

adminRouter.post('/corrections/:id', route(async (req, res) => {
  const approve = req.body?.decision === 'approve';
  if (!req.actor.permissions.includes('*') && !req.actor.permissions.includes(`attendance.${approve ? 'approve' : 'reject'}`)) fail('You do not have permission for this action.', 403);
  const c = await one('SELECT * FROM hrm_corrections WHERE id = ?', [Number(req.params.id)]);
  if (!c) fail('Request not found.', 404);
  inScope(req.actor, c.employee_id);
  if (c.employee_id === req.actor.employeeId) fail('You cannot decide your own request.', 403);
  const emp = await employeeRow(c.employee_id);
  await transaction(async conn => {
    const r = await q(`UPDATE hrm_corrections SET status = ?, comment = ?, decided_by = ?, decided_at = ? WHERE id = ? AND status = 'Pending'`,
      [approve ? 'Approved' : 'Rejected', text(req.body?.comment), req.actor.name, Date.now(), c.id], conn);
    if (!r.affectedRows) fail('This request was already decided.', 409);
    if (approve) {
      const before = await one('SELECT first_in, last_out, worked_minutes FROM hrm_attendance WHERE employee_id = ? AND work_date = ?', [emp.id, c.work_date], conn);
      await setTimes(emp, c.work_date, c.in_time, c.out_time, conn);
      await recompute(emp, c.work_date, conn);
      await q('UPDATE hrm_attendance SET manual_status = NULL WHERE employee_id = ? AND work_date = ?', [emp.id, c.work_date], conn);
      await audit(req, 'attendance.correction', 'attendance', `${emp.id}:${c.work_date}`, before, { in: c.in_time, out: c.out_time }, c.reason, conn);
    }
    await notify(emp.id, 'correction', `Attendance correction ${approve ? 'approved' : 'rejected'}`, dmy(c.work_date), 'attendance', null, conn);
  });
  return { ok: true };
}));

export const selfRouter = express.Router();

selfRouter.get('/today', route(req => todayFor(req.emp)));

selfRouter.post('/clock/:action', route(async req => {
  const action = actions[req.params.action] || fail('Unknown action.', 404);
  await action(req.emp);
  return todayFor(req.emp);
}));

selfRouter.get('/calendar', route(async req => {
  const month = isMonth(req.query.month) ? req.query.month : istDate().slice(0, 7);
  const days = await calendarFor(req.emp, ...monthRange(month));
  return { month, days, summary: summarise(days) };
}));

selfRouter.get('/corrections', route(async req => ({ rows: await q('SELECT * FROM hrm_corrections WHERE employee_id = ? ORDER BY id DESC LIMIT 100', [req.emp.id]) })));

selfRouter.post('/corrections', route(async req => {
  const b = req.body || {};
  need(b, { date: 'Date', inTime: 'Check-in time', outTime: 'Check-out time', reason: 'Reason' });
  const { attendance } = (await loadContext([], b.date, b.date)).settings;
  if (!isDate(b.date) || b.date > istDate() || b.date < addDays(istDate(), -attendance.correctionDays)) fail(`Corrections are allowed for the last ${attendance.correctionDays} days.`);
  if (!isTime(b.inTime) || !isTime(b.outTime)) fail('Invalid time.');
  if (await one(`SELECT id FROM hrm_corrections WHERE employee_id = ? AND work_date = ? AND status = 'Pending'`, [req.emp.id, b.date])) fail('A request for this date is already pending.', 409);
  const fileId = b.fileId && (await one('SELECT id FROM hrm_files WHERE id = ? AND employee_id = ?', [b.fileId, req.emp.id]))?.id;
  await insert('hrm_corrections', { employee_id: req.emp.id, work_date: b.date, in_time: b.inTime, out_time: b.outTime, reason: text(b.reason), file_id: fileId || null, created_at: Date.now() });
  await notify(0, 'correction', 'Attendance correction requested', `${req.emp.full_name}: ${dmy(b.date)}`, 'attendance');
  return { ok: true };
}));

selfRouter.post('/evidence', rawBody, route(req => saveUpload(req, { employeeId: req.emp.id, kind: 'evidence' })));
export { istMinutes };
