// Leave types, balances, applications and approvals.
import express from 'express';
import { allow, can, inScope, scopeSql } from './access.js';
import { rawBody, saveUpload } from './files.js';
import { loadContext, dayStatus } from './calendar.js';
import { getSettings } from './settings.js';
import { q, one, insert, update, route, fail, need, text, num, json, isDate, istDate, addDays, datesBetween, audit, notify, transaction, dmy } from './util.js';

export const leaveYear = async date => {
  const { leave } = await getSettings();
  const year = Number(date.slice(0, 4));
  return leave.cycle === 'financial' && Number(date.slice(5, 7)) < 4 ? year - 1 : year;
};

export const balances = async (emp, year, conn) => {
  const types = await q('SELECT * FROM hrm_leave_types WHERE active = 1 ORDER BY id', [], conn);
  const ledger = await q(`SELECT leave_type_id, SUM(IF(kind IN ('used','restore'), 0, days)) AS credited, -SUM(IF(kind IN ('used','restore'), days, 0)) AS used
    FROM hrm_leave_ledger WHERE employee_id = ? AND year = ? GROUP BY leave_type_id`, [emp.id, year], conn);
  const pending = await q(`SELECT leave_type_id, from_date, days FROM hrm_leaves WHERE employee_id = ? AND status = 'Pending'`, [emp.id], conn);
  const rows = [];
  for (const t of types) {
    if (t.employment_types && !t.employment_types.split(',').includes(emp.employment_type)) continue;
    const l = ledger.find(x => x.leave_type_id === t.id);
    let waiting = 0;
    for (const p of pending.filter(x => x.leave_type_id === t.id)) if (await leaveYear(p.from_date) === year) waiting += Number(p.days);
    const credited = Number(l?.credited || 0);
    const used = Number(l?.used || 0);
    rows.push({ typeId: t.id, code: t.code, name: t.name, paid: !!t.paid, halfDay: !!t.half_day, documentRequired: !!t.document_required,
      credited, used, pending: waiting, available: Math.round((credited - used - waiting) * 100) / 100 });
  }
  return rows;
};

const addLedger = (employeeId, typeId, year, kind, days, ref, note, by, conn) => q(
  'INSERT IGNORE INTO hrm_leave_ledger (employee_id, leave_type_id, year, kind, days, ref, note, created_at, created_by) VALUES (?,?,?,?,?,?,?,?,?)',
  [employeeId, typeId, year, kind, days, ref, note, Date.now(), by], conn);

// Yearly allocation, monthly accrual and carry forward. Safe to run any number of times.
// The yearly allocation follows the current policy; adjustments made by an admin are separate entries and stay.
// For a coming year only the yearly allocation is credited: accrual and carry forward are not known yet.
export const creditLeaves = async (date = istDate(), onlyId = 0) => {
  const year = await leaveYear(date);
  const month = date.slice(0, 7);
  const today = istDate();
  const future = year > await leaveYear(today);
  const employees = await q(`SELECT * FROM hrm_employees WHERE archived = 0 AND status IN ('Active','Probation','Notice Period') AND joining_date <= ?${onlyId ? ' AND id = ?' : ''}`, onlyId ? [date, onlyId] : [date]);
  const types = await q('SELECT * FROM hrm_leave_types WHERE active = 1');
  let added = 0;
  for (const e of employees) {
    const overrides = json(e.config, {}).leave || {};
    for (const t of types) {
      if (t.employment_types && !t.employment_types.split(',').includes(e.employment_type)) continue;
      const override = overrides[t.code];
      const annual = override === undefined || override === '' ? Number(t.annual_days) : Number(override);
      const ref = `alloc:${e.id}:${t.id}:${year}`;
      let r;
      if (Number(t.monthly_accrual) > 0 && (override === undefined || override === '')) {
        // a type earns either month by month or once a year, never both
        await q('DELETE FROM hrm_leave_ledger WHERE ref = ?', [ref]);
        if (!future && e.joining_date <= today) r = await addLedger(e.id, t.id, year, 'accrual', t.monthly_accrual, `accrual:${e.id}:${t.id}:${month}`, month, 'system');
      } else {
        if (Number(t.monthly_accrual) > 0) await q(`DELETE FROM hrm_leave_ledger WHERE employee_id = ? AND leave_type_id = ? AND year = ? AND kind = 'accrual'`, [e.id, t.id, year]);
        if (annual > 0) await addLedger(e.id, t.id, year, 'allocation', annual, ref, `Year ${year}`, 'system');
        r = await q('UPDATE hrm_leave_ledger SET days = ? WHERE ref = ? AND days <> ?', [annual, ref, annual]);
      }
      added += r?.affectedRows || 0;
      if (t.carry_forward && !future) { // unused days of last year, up to the limit; the rest lapses
        const { left } = await one('SELECT COALESCE(SUM(days), 0) AS `left` FROM hrm_leave_ledger WHERE employee_id = ? AND leave_type_id = ? AND year = ?', [e.id, t.id, year - 1]);
        const carry = Math.min(Number(left), Number(t.max_carry));
        if (carry > 0) added += (await addLedger(e.id, t.id, year, 'carry', carry, `carry:${e.id}:${t.id}:${year}`, `From ${year - 1}`, 'system')).affectedRows;
      }
    }
  }
  return added;
};

// The year to show: the current one, or the first year of an employee who has not joined yet
export const balanceYear = emp => leaveYear(emp.joining_date > istDate() ? emp.joining_date : istDate());

// Bring one employee's credits up to date before they are read, so balances never wait for the daily job
export const creditFor = async (emp, year) => {
  const current = await leaveYear(istDate());
  if (year < current || year > current + 1) return;
  let date = emp.joining_date > istDate() ? emp.joining_date : istDate();
  const first = await leaveYear(date);
  if (first > year) return; // joins after that year
  if (first < year) date = `${year}-04-01`; // inside the year for both calendar and financial cycles
  await creditLeaves(date, emp.id);
};

export const currentBalances = async (emp, year) => {
  const y = year || await balanceYear(emp);
  await creditFor(emp, y);
  return balances(emp, y);
};

const apply = async (req, emp, body) => {
  need(body, { leaveTypeId: 'Leave type', from: 'From date', to: 'To date', reason: 'Reason' });
  const { from, to } = body;
  if (!isDate(from) || !isDate(to) || to < from) fail('Choose a valid date range.');
  const half = ['first', 'second'].includes(body.half) ? body.half : '';
  if (half && from !== to) fail('Half day leave must be a single date.');
  const type = (await one('SELECT * FROM hrm_leave_types WHERE id = ? AND active = 1', [body.leaveTypeId])) || fail('Leave type not found.');
  if (type.employment_types && !type.employment_types.split(',').includes(emp.employment_type)) fail('This leave type is not available for your employment type.');
  if (half && !type.half_day) fail('Half day is not allowed for this leave type.');
  if (type.notice_days && from < addDays(istDate(), type.notice_days)) fail(`Apply at least ${type.notice_days} days in advance.`);
  if (from < emp.joining_date) fail('Dates are before the joining date.');
  const year = await leaveYear(from);
  if (year !== await leaveYear(to)) fail('Please apply separately for each leave year.');
  const span = datesBetween(from, to);
  if (span.length > 366) fail('Date range is too long.');
  const file = body.fileId && await one('SELECT id FROM hrm_files WHERE id = ? AND employee_id = ?', [body.fileId, emp.id]);
  if (type.document_required && !file) fail('A supporting document is required for this leave type.');

  await creditFor(emp, year);

  return transaction(async conn => {
    await q('SELECT id FROM hrm_employees WHERE id = ? FOR UPDATE', [emp.id], conn); // one request at a time per employee
    const ctx = await loadContext([emp.id], from, to, conn);
    const dates = span.filter(d => {
      if (type.count_off_days) return true;
      const day = dayStatus(ctx, emp, d);
      return !day.weeklyOff && !day.holiday;
    }).map(date => ({ date, units: half ? 0.5 : 1 }));
    if (!dates.length) fail('The selected dates are weekly offs or holidays.');
    const days = dates.reduce((s, d) => s + d.units, 0);
    if (type.max_consecutive && days > type.max_consecutive) fail(`At most ${type.max_consecutive} days can be taken at a time.`);

    const others = await q(`SELECT half, dates FROM hrm_leaves WHERE employee_id = ? AND status IN ('Pending','Approved','Cancellation Requested') AND to_date >= ? AND from_date <= ?`, [emp.id, from, to], conn);
    const clash = others.some(o => json(o.dates, []).some(a => dates.some(b => a.date === b.date && !(o.half && half && o.half !== half))));
    if (clash) fail('You already have a leave request for these dates.', 409);

    if (Number(type.monthly_limit)) {
      const month = from.slice(0, 7);
      const taken = (await q(`SELECT dates FROM hrm_leaves WHERE employee_id = ? AND leave_type_id = ? AND status IN ('Pending','Approved')`, [emp.id, type.id], conn))
        .flatMap(r => json(r.dates, [])).concat(dates).filter(d => d.date.startsWith(month)).reduce((s, d) => s + d.units, 0);
      if (taken > Number(type.monthly_limit)) fail(`Only ${Number(type.monthly_limit)} days of this leave are allowed per month.`);
    }
    if (type.paid) {
      const row = (await balances(emp, year, conn)).find(b => b.typeId === type.id);
      if (!row || row.available < days) fail(`Not enough leave balance (available ${row?.available || 0}). Choose Unpaid Leave instead.`);
    }
    const leaveId = await insert('hrm_leaves', { employee_id: emp.id, leave_type_id: type.id, from_date: from, to_date: to, half,
      days, dates: JSON.stringify(dates), reason: text(body.reason), file_id: file?.id || null, created_at: Date.now() }, conn);
    await notify(0, 'leave', 'Leave request submitted', `${emp.full_name}: ${type.name}, ${days} day(s) from ${dmy(from)}`, 'leave', null, conn);
    if (emp.manager_id) await notify(emp.manager_id, 'leave', 'Leave request from your team', `${emp.full_name}, ${days} day(s)`, 'manage/leave', null, conn);
    return { id: leaveId, days };
  });
};

const listSql = `SELECT l.*, t.code AS type_code, t.name AS type_name, t.paid, e.code, e.full_name AS name
  FROM hrm_leaves l JOIN hrm_leave_types t ON t.id = l.leave_type_id JOIN hrm_employees e ON e.id = l.employee_id`;
const shape = rows => rows.map(r => ({ ...r, dates: json(r.dates, []) }));

const decide = async (req, leaveId, decision, comment, onlyDates) => {
  const leave = (await one('SELECT * FROM hrm_leaves WHERE id = ?', [leaveId])) || fail('Request not found.', 404);
  inScope(req.actor, leave.employee_id);
  if (leave.employee_id === req.actor.employeeId) fail('You cannot decide your own request.', 403);
  if (!can(req.actor, `leave.${decision === 'approve' ? 'approve' : 'reject'}`)) fail('You do not have permission for this action.', 403);
  await transaction(async conn => {
    const emp = await one('SELECT * FROM hrm_employees WHERE id = ? FOR UPDATE', [leave.employee_id], conn);
    const current = await one('SELECT * FROM hrm_leaves WHERE id = ? FOR UPDATE', [leaveId], conn);
    const cancelling = current.status === 'Cancellation Requested';
    if (current.status !== 'Pending' && !cancelling) fail('This request was already decided.', 409);
    const year = await leaveYear(current.from_date);
    const change = { comment: text(comment), decided_by: req.actor.name, decided_at: Date.now() };
    if (cancelling) {
      change.status = decision === 'approve' ? 'Cancelled' : 'Approved';
      if (decision === 'approve') await addLedger(emp.id, current.leave_type_id, year, 'restore', current.days, `restore:${leaveId}`, 'Leave cancelled', req.actor.name, conn);
    } else if (decision === 'approve') {
      let dates = json(current.dates, []);
      if (onlyDates?.length) dates = dates.filter(d => onlyDates.includes(d.date));
      if (!dates.length) fail('Select at least one date to approve.');
      const days = dates.reduce((s, d) => s + d.units, 0);
      const type = await one('SELECT * FROM hrm_leave_types WHERE id = ?', [current.leave_type_id], conn);
      if (type.paid) {
        const row = (await balances(emp, year, conn)).find(b => b.typeId === type.id);
        // "available" already subtracts this pending request
        if (!row || row.available + Number(current.days) < days) fail('Not enough leave balance to approve.');
      }
      Object.assign(change, { status: 'Approved', days, dates: JSON.stringify(dates), from_date: dates[0].date, to_date: dates.at(-1).date });
      await addLedger(emp.id, current.leave_type_id, year, 'used', -days, `leave:${leaveId}`, 'Approved leave', req.actor.name, conn);
    } else change.status = 'Rejected';
    await update('hrm_leaves', change, leaveId, conn);
    await audit(req, `leave.${decision}`, 'leave', leaveId, { status: current.status, days: current.days }, { status: change.status, days: change.days ?? current.days }, change.comment, conn);
    await notify(emp.id, 'leave', `Leave ${change.status.toLowerCase()}`, `${dmy(current.from_date)} to ${dmy(current.to_date)}`, 'leaves', null, conn);
  });
};

const TYPE_NUMBERS = ['annual_days', 'monthly_accrual', 'monthly_limit', 'max_carry', 'notice_days', 'max_consecutive'];
const TYPE_FLAGS = ['paid', 'carry_forward', 'half_day', 'document_required', 'count_off_days', 'active'];
const typeData = body => {
  need(body, { code: 'Leave code', name: 'Leave name' });
  return { code: text(body.code, 20).toUpperCase(), name: text(body.name, 100), employment_types: text([].concat(body.employment_types || []).join(','), 255),
    ...Object.fromEntries(TYPE_NUMBERS.map(k => [k, num(body[k], k.replace(/_/g, ' '))])),
    ...Object.fromEntries(TYPE_FLAGS.map(k => [k, body[k] ? 1 : 0])) };
};

export const adminRouter = express.Router();
adminRouter.get('/types', allow('leave.view'), route(async () => ({ rows: await q('SELECT * FROM hrm_leave_types ORDER BY id') })));
adminRouter.post('/types', allow('leave.manage'), route(async req => { const id = await insert('hrm_leave_types', typeData(req.body)); await creditLeaves(); return { id }; }));
adminRouter.put('/types/:id', allow('leave.manage'), route(async req => { await update('hrm_leave_types', typeData(req.body), Number(req.params.id)); await creditLeaves(); return { ok: true }; }));

adminRouter.get('/', allow('leave.view'), route(async req => {
  const params = [];
  let where = ` WHERE 1 = 1${scopeSql(req.actor, 'l.employee_id')}`;
  if (req.query.status) { where += ' AND l.status = ?'; params.push(req.query.status); }
  if (req.query.employee) { where += ' AND l.employee_id = ?'; params.push(req.query.employee); }
  return { rows: shape(await q(`${listSql}${where} ORDER BY (l.status IN ('Pending','Cancellation Requested')) DESC, l.id DESC LIMIT 500`, params)) };
}));

adminRouter.get('/balances/:employeeId', allow('leave.view'), route(async req => {
  inScope(req.actor, req.params.employeeId);
  const emp = (await one('SELECT * FROM hrm_employees WHERE id = ?', [req.params.employeeId])) || fail('Employee not found.', 404);
  const year = Number(req.query.year) || await balanceYear(emp);
  return { year, rows: await currentBalances(emp, year) };
}));

adminRouter.post('/adjust', allow('leave.manage'), route(async req => {
  const b = req.body || {};
  need(b, { employeeId: 'Employee', leaveTypeId: 'Leave type', days: 'Days', reason: 'Reason' });
  inScope(req.actor, b.employeeId);
  const days = Number(b.days);
  if (!days || Math.abs(days) > 365) fail('Enter the days to add (or a negative number to reduce).');
  const year = Number(b.year) || await leaveYear(istDate());
  await addLedger(Number(b.employeeId), Number(b.leaveTypeId), year, 'adjust', days, `adjust:${b.employeeId}:${Date.now()}`, text(b.reason, 300), req.actor.name);
  await audit(req, 'leave.adjust', 'employee', b.employeeId, null, { days, typeId: b.leaveTypeId, year }, text(b.reason));
  return { ok: true };
}));

adminRouter.post('/:id/decide', route(async req => {
  const decision = req.body?.decision === 'approve' ? 'approve' : 'reject';
  await decide(req, Number(req.params.id), decision, req.body?.comment, req.body?.dates);
  return { ok: true };
}));

export const selfRouter = express.Router();
selfRouter.get('/', route(async req => {
  // ?date= gives the balances of the leave year that date falls in
  const year = isDate(req.query.date) ? await leaveYear(req.query.date) : await balanceYear(req.emp);
  return { year, balances: await currentBalances(req.emp, year), rows: shape(await q(`${listSql} WHERE l.employee_id = ? ORDER BY l.id DESC LIMIT 200`, [req.emp.id])) };
}));
selfRouter.post('/', route(req => apply(req, req.emp, req.body || {})));
selfRouter.post('/document', rawBody, route(req => saveUpload(req, { employeeId: req.emp.id, kind: 'evidence' })));
selfRouter.post('/:id/cancel', route(async req => {
  const leave = (await one('SELECT * FROM hrm_leaves WHERE id = ? AND employee_id = ?', [req.params.id, req.emp.id])) || fail('Request not found.', 404);
  const next = leave.status === 'Pending' ? 'Cancelled' : leave.status === 'Approved' ? 'Cancellation Requested' : fail('This request cannot be cancelled.');
  const r = await q('UPDATE hrm_leaves SET status = ? WHERE id = ? AND status = ?', [next, leave.id, leave.status]);
  if (!r.affectedRows) fail('The request changed. Please refresh.', 409);
  if (next === 'Cancellation Requested') await notify(0, 'leave', 'Leave cancellation requested', req.emp.full_name, 'leave');
  return { status: next };
}));
