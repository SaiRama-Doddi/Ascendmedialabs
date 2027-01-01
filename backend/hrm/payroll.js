// Salary structures, payroll runs, approval workflow, payments and payslips.
import express from 'express';
import { allow, can, inScope, scopeSql } from './access.js';
import { rawBody, saveUpload, sendFile } from './files.js';
import { calendarFor, summarise } from './calendar.js';
import { calculate, normaliseStructure, periodFor, paise } from './salary.js';
import { getSettings } from './settings.js';
import { q, one, insert, update, route, fail, need, text, num, json, isDate, isMonth, istDate, oneOf, audit, notify, transaction } from './util.js';

const METHODS = ['Bank Transfer', 'UPI', 'Cash', 'Cheque', 'Other'];
const ADJUSTMENTS = ['incentive', 'bonus', 'reimbursement', 'overtime', 'deduction'];
const EDITABLE = ['Draft', 'Pending Review'];
export const PUBLISHED = ['Finalized', 'Partially Paid', 'Paid'];
const LOCKED_SQL = `'Approved','Finalized','Partially Paid','Paid','On Hold'`;

export const saveSalary = async (req, employeeId, body, conn) => {
  if (!isDate(body.effectiveFrom)) fail('Salary effective date is required.');
  const { data, error } = normaliseStructure(body);
  if (error) fail(error);
  // history is kept: a revision is a new row with its own effective date
  const same = await one('SELECT id, data FROM hrm_salaries WHERE employee_id = ? AND effective_from = ?', [employeeId, body.effectiveFrom], conn);
  if (same && !body.replace) fail('A salary with this effective date already exists. Choose another date.', 409);
  if (same) { // a correction from the edit form; the old figure stays in the audit log
    await q('UPDATE hrm_salaries SET data = ?, created_at = ?, created_by = ? WHERE id = ?', [JSON.stringify(data), Date.now(), req.actor.name, same.id], conn);
    return audit(req, 'salary.correction', 'employee', employeeId, { gross: json(same.data, {}).gross }, { effectiveFrom: body.effectiveFrom, gross: data.gross }, text(body.reason), conn);
  }
  await insert('hrm_salaries', { employee_id: employeeId, effective_from: body.effectiveFrom, data: JSON.stringify(data), created_at: Date.now(), created_by: req.actor.name }, conn);
  await audit(req, 'salary.revision', 'employee', employeeId, null, { effectiveFrom: body.effectiveFrom, gross: data.gross }, text(body.reason), conn);
};

export const structuresFor = async (employeeId, conn) => (await q('SELECT effective_from, data FROM hrm_salaries WHERE employee_id = ? ORDER BY effective_from', [employeeId], conn))
  .map(r => ({ effective_from: r.effective_from, ...json(r.data, {}) }));

const advancesFor = async (employeeId, month, until) => {
  const advances = await q('SELECT * FROM hrm_advances WHERE employee_id = ? AND date <= ? ORDER BY date', [employeeId, until]);
  const taken = await q(`SELECT data FROM hrm_payroll WHERE employee_id = ? AND month <> ? AND status IN (${LOCKED_SQL})`, [employeeId, month]);
  return advances.map(a => ({ ...a, remaining: (paise(a.amount) - taken.reduce((s, p) => s + paise(json(p.data, {}).advances?.[a.id]), 0)) / 100 }));
};

export const computeEntry = async (emp, month) => {
  const { payroll } = await getSettings();
  const structures = await structuresFor(emp.id);
  const [from, to] = periodFor(month, payroll.cycleStartDay);
  if (!structures.length || emp.joining_date > to || (emp.last_working_date && emp.last_working_date < from)) return null;
  const days = await calendarFor(emp, from, to);
  const adjustments = await q('SELECT type, amount, note FROM hrm_adjustments WHERE employee_id = ? AND month = ?', [emp.id, month]);
  const result = calculate({ structures, days, settings: payroll, adjustments, advances: await advancesFor(emp.id, month, to) });
  const attendance = summarise(days);
  const issues = [...attendance.issues];
  if (to >= istDate()) issues.push('The salary period has not ended yet.');
  if (result.net < 0) issues.push('Net salary is negative.');
  const [dept, desig] = [await one('SELECT name FROM hrm_departments WHERE id = ?', [emp.department_id]), await one('SELECT name FROM hrm_designations WHERE id = ?', [emp.designation_id])];
  const account = json(emp.bank, {}).accountNumber;
  return { ...result, month, from, to, issues, attendance, rules: payroll,
    days: days.map(d => ({ date: d.date, code: d.employed ? d.code : '-', lop: d.lop, halfDay: d.halfDay })),
    employee: { code: emp.code, name: emp.full_name, department: dept?.name || '', designation: desig?.name || '', joiningDate: emp.joining_date,
      account: account ? `••••${account.slice(-4)}` : '' } };
};

// The month as it stands today: what has been earned, what was cut and what is still to come
export const liveMonth = async (emp, month) => {
  const { payroll } = await getSettings();
  const structures = await structuresFor(emp.id);
  const [from, to] = periodFor(month, payroll.cycleStartDay);
  if (!structures.length || emp.joining_date > to || (emp.last_working_date && emp.last_working_date < from)) return null;
  const days = await calendarFor(emp, from, to);
  const today = istDate();
  const counted = d => d.date < today || (d.date === today && d.code !== '-');
  const input = { structures, settings: payroll };
  const full = calculate({ ...input, days, adjustments: await q('SELECT type, amount, note FROM hrm_adjustments WHERE employee_id = ? AND month = ?', [emp.id, month]),
    advances: await advancesFor(emp.id, month, to) });
  const sofar = calculate({ ...input, days: days.map(d => (counted(d) ? d : { ...d, employed: false })), partial: true });
  const cut = paise(sofar.cuts.absent) + paise(sofar.cuts.late) + paise(sofar.cuts.early);
  const passed = days.filter(d => d.employed && counted(d));
  const count = (...codes) => passed.filter(d => codes.includes(d.code)).length;
  return {
    month, from, to, monthly: full.monthlyGross, perDay: full.dailyRate, periodDays: full.calendarDays, countedDays: passed.length,
    periodGross: full.gross, gross: sofar.gross, cuts: sofar.cuts, cut: cut / 100, earned: (paise(sofar.gross) - cut) / 100,
    remaining: (paise(full.gross) - paise(sofar.gross)) / 100, expected: full.net, deductions: full.deductions,
    present: count('P', 'WFH', 'OD'), halfDays: count('HD'), absent: count('A'), leave: passed.reduce((s, d) => s + d.paidLeave + d.unpaidLeave, 0),
    lateCount: sofar.lateCount, earlyCount: sofar.earlyCount, lopDays: sofar.lopDays,
    trackFrom: (await getSettings()).attendance.trackFrom,
    rules: payroll,
    days: passed.map(d => ({ date: d.date, code: d.code, firstIn: d.firstIn, lastOut: d.lastOut, worked: d.worked, late: d.lateMark, lateCovered: d.lateState === 'covered' ? d.late : 0, early: d.earlyMark,
      cut: Math.round((sofar.dayUnits[d.date] || 0) * full.dailyRate * 100) / 100 })),
  };
};

const payState = (emp, month, published) => one(`SELECT status, net, paid FROM hrm_payroll WHERE employee_id = ? AND month = ?${published ? " AND status IN ('Finalized','Partially Paid','Paid')" : ''}`, [emp.id, month]);
const monthOf = req => (isMonth(req.query.month) ? req.query.month : istDate().slice(0, 7));

export const generate = async (month, filter = {}) => {
  const params = [];
  let where = 'WHERE archived = 0';
  if (filter.department) { where += ' AND department_id = ?'; params.push(filter.department); }
  if (filter.employee) { where += ' AND id = ?'; params.push(filter.employee); }
  const done = { generated: 0, locked: 0, noSalary: [] };
  for (const emp of await q(`SELECT * FROM hrm_employees ${where}`, params)) {
    const existing = await one('SELECT id, status, paid FROM hrm_payroll WHERE employee_id = ? AND month = ?', [emp.id, month]);
    if (existing && !EDITABLE.includes(existing.status)) { done.locked++; continue; }
    const data = await computeEntry(emp, month);
    if (!data) { done.noSalary.push(emp.code); continue; }
    const row = { status: data.issues.length ? 'Pending Review' : 'Draft', data: JSON.stringify(data), net: data.net, updated_at: Date.now() };
    if (existing) await update('hrm_payroll', row, existing.id);
    // the unique (employee, month) key makes a duplicate payroll impossible
    else await q('INSERT IGNORE INTO hrm_payroll (employee_id, month, status, data, net, updated_at) VALUES (?,?,?,?,?,?)', [emp.id, month, row.status, row.data, row.net, row.updated_at]);
    done.generated++;
  }
  return done;
};

export const entryView = row => ({ id: row.id, employeeId: row.employee_id, month: row.month, status: row.status, version: row.version,
  net: Number(row.net), paid: Number(row.paid), data: json(row.data, {}) });

const entry = async (id, conn, lock) => (await one(`SELECT * FROM hrm_payroll WHERE id = ?${lock ? ' FOR UPDATE' : ''}`, [Number(id)], conn)) || fail('Payroll record not found.', 404);
const paymentStatus = (net, paid) => (paise(paid) >= paise(net) ? 'Paid' : paise(paid) > 0 ? 'Partially Paid' : 'Finalized');

const transition = async (req, id, action, reason) => transaction(async conn => {
  const row = await entry(id, conn, true);
  const data = json(row.data, {});
  const history = json(row.history, []);
  const change = { updated_at: Date.now() };
  const must = (list, what) => { if (!list.includes(row.status)) fail(`Cannot ${what} a ${row.status} payroll.`, 409); };
  if (action === 'approve') {
    must(EDITABLE, 'approve');
    if (data.issues?.length && !reason) fail(`Review these first, or give a reason to approve anyway: ${data.issues.slice(0, 3).join('; ')}`);
    change.status = 'Approved';
  } else if (action === 'finalize') {
    must(['Approved'], 'finalize');
    change.status = paymentStatus(row.net, row.paid);
    await notify(row.employee_id, 'payslip', 'Payslip published', row.month, 'payslips', `payslip:${row.id}:${row.version}`, conn);
  } else if (action === 'hold') {
    must([...EDITABLE, 'Approved', 'Finalized', 'Partially Paid'], 'hold');
    change.status = 'On Hold';
    history.push({ at: Date.now(), by: req.actor.name, action, reason, previousStatus: row.status });
    change.history = JSON.stringify(history);
  } else if (action === 'release') {
    must(['On Hold'], 'release');
    change.status = history.filter(h => h.action === 'hold').at(-1)?.previousStatus || 'Draft';
  } else if (action === 'reopen') {
    must(['Approved', 'Finalized', 'Partially Paid', 'Paid', 'On Hold'], 'reopen');
    if (!reason) fail('A reason is required to reopen a payroll.');
    history.push({ at: Date.now(), by: req.actor.name, action, reason, version: row.version, net: Number(row.net), snapshot: { ...data, days: undefined } });
    Object.assign(change, { status: 'Draft', version: row.version + 1, history: JSON.stringify(history) });
  } else fail('Unknown action.');
  await update('hrm_payroll', change, row.id, conn);
  await audit(req, `payroll.${action}`, 'payroll', row.id, { status: row.status }, { status: change.status }, reason, conn);
  return { status: change.status };
});

export const adminRouter = express.Router();
const view = allow('payroll.view');
const manage = allow('payroll.manage');

adminRouter.get('/salary/:employeeId', view, route(async req => ({
  rows: await structuresFor(req.params.employeeId),
  advances: await q('SELECT * FROM hrm_advances WHERE employee_id = ? ORDER BY date DESC', [req.params.employeeId]),
})));
adminRouter.post('/salary/:employeeId', manage, route(async req => {
  if (!await one('SELECT id FROM hrm_employees WHERE id = ?', [req.params.employeeId])) fail('Employee not found.', 404);
  await saveSalary(req, Number(req.params.employeeId), req.body || {});
  return { ok: true };
}));

adminRouter.post('/advances', manage, route(async req => {
  const b = req.body || {};
  need(b, { employeeId: 'Employee', date: 'Date', amount: 'Amount', installment: 'Monthly recovery' });
  if (!isDate(b.date) || !(Number(b.amount) > 0) || !(Number(b.installment) > 0)) fail('Enter a valid date and amounts.');
  if (b.date > istDate()) fail('Advance date cannot be a future date.');
  await insert('hrm_advances', { employee_id: b.employeeId, date: b.date, amount: num(b.amount), installment: num(b.installment), note: text(b.note, 300) });
  await audit(req, 'salary.advance', 'employee', b.employeeId, null, { amount: b.amount });
  return { ok: true };
}));

adminRouter.post('/adjustments', manage, route(async req => {
  const b = req.body || {};
  need(b, { employeeId: 'Employee', month: 'Month', type: 'Type', amount: 'Amount' });
  if (!isMonth(b.month) || !(Number(b.amount) > 0)) fail('Enter a valid month and amount.');
  await insert('hrm_adjustments', { employee_id: b.employeeId, month: b.month, type: oneOf(b.type, ADJUSTMENTS, 'type'), amount: num(b.amount), note: text(b.note, 300), created_by: req.actor.name });
  await audit(req, 'salary.adjustment', 'employee', b.employeeId, null, { month: b.month, type: b.type, amount: b.amount });
  await generate(b.month, { employee: b.employeeId });
  return { ok: true };
}));

export const listPayroll = async query => {
  const params = [];
  let where = ' WHERE 1 = 1';
  const add = (value, sql) => { if (value) { where += ` AND ${sql}`; params.push(value); } };
  add(query.month, 'p.month = ?');
  add(query.department, 'e.department_id = ?');
  add(query.employee, 'p.employee_id = ?');
  add(query.status, 'p.status = ?');
  const rows = await q(`SELECT p.* FROM hrm_payroll p JOIN hrm_employees e ON e.id = p.employee_id${where} ORDER BY p.month DESC, CHAR_LENGTH(e.code), e.code LIMIT 2000`, params);
  return rows.map(entryView);
};

adminRouter.get('/', view, route(async req => ({ rows: await listPayroll(req.query) })));

adminRouter.post('/generate', manage, route(async req => {
  if (!isMonth(req.body?.month)) fail('Choose the salary month.');
  const result = await generate(req.body.month, req.body);
  await audit(req, 'payroll.generate', 'payroll', req.body.month, null, result);
  if (result.generated) await notify(0, 'payroll', 'Salary generated', `${result.generated} employees for ${req.body.month}`, 'salary');
  return result;
}));

adminRouter.post('/action', route(async req => {
  const action = String(req.body?.action || '');
  const needed = action === 'approve' ? 'payroll.approve' : 'payroll.manage';
  if (!can(req.actor, needed)) fail('You do not have permission for this action.', 403);
  const results = [];
  for (const id of [].concat(req.body?.ids || []).slice(0, 1000)) {
    try {
      await transition(req, id, action, text(req.body.reason));
      results.push({ id, ok: true });
    } catch (err) {
      if (!err.status) throw err;
      results.push({ id, ok: false, error: err.message });
    }
  }
  return { results };
}));

adminRouter.get('/:id/payments', view, route(async req => ({ rows: await q('SELECT * FROM hrm_payments WHERE payroll_id = ? ORDER BY id', [req.params.id]) })));
adminRouter.post('/proof', manage, rawBody, route(req => saveUpload(req, { kind: 'payment-proof' })));
adminRouter.get('/proof/:fileId', view, route(async (req, res) => { await sendFile(res, req.params.fileId, f => f.kind === 'payment-proof'); }));

// Records a payment made outside this system. No money is transferred.
adminRouter.post('/:id/payments', manage, route(async req => {
  const b = req.body || {};
  need(b, { amount: 'Amount', date: 'Payment date', method: 'Payment method', requestKey: 'Request key' });
  if (!isDate(b.date)) fail('Choose a valid payment date.');
  if (b.date > istDate()) fail('Payment date cannot be a future date.');
  const amount = paise(b.amount);
  if (!(amount > 0)) fail('Amount must be more than zero.');
  return transaction(async conn => {
    const row = await entry(req.params.id, conn, true);
    if (!['Finalized', 'Partially Paid'].includes(row.status)) fail('Finalize the payroll before recording a payment.', 409);
    if (amount > paise(row.net) - paise(row.paid)) fail('Amount is more than the remaining salary.');
    await insert('hrm_payments', { payroll_id: row.id, amount: amount / 100, date: b.date, method: oneOf(b.method, METHODS, 'payment method'),
      reference: text(b.reference, 120), remarks: text(b.remarks, 300), file_id: b.fileId || null, request_key: text(b.requestKey, 80), created_by: req.actor.name, created_at: Date.now() }, conn);
    const paid = (paise(row.paid) + amount) / 100;
    const status = paymentStatus(row.net, paid);
    await update('hrm_payroll', { paid, status, updated_at: Date.now() }, row.id, conn);
    await audit(req, 'payroll.payment', 'payroll', row.id, { paid: row.paid }, { paid }, b.reference, conn);
    await notify(row.employee_id, 'payment', status === 'Paid' ? 'Salary paid' : 'Part of your salary was paid', row.month, 'payslips', null, conn);
    return { status, paid };
  });
}));

export const payslip = async (id, employeeId) => {
  const row = await entry(id);
  if (employeeId && (row.employee_id !== employeeId || !PUBLISHED.includes(row.status))) fail('Payslip not found.', 404);
  const payments = await q('SELECT amount, date, method, reference FROM hrm_payments WHERE payroll_id = ? ORDER BY id', [row.id]);
  const { company } = await getSettings();
  return { ...entryView(row), payments, company };
};
adminRouter.get('/live', view, route(async req => {
  const month = monthOf(req);
  const employees = await q(`SELECT * FROM hrm_employees WHERE archived = 0 AND status IN ('Active','Probation','Notice Period')${scopeSql(req.actor, 'id')} ORDER BY CHAR_LENGTH(code), code`);
  const rows = [];
  for (const emp of employees) {
    const live = await liveMonth(emp, month);
    rows.push({ id: emp.id, code: emp.code, name: emp.full_name, live: live && { ...live, days: undefined, rules: undefined } });
  }
  return { month, rows };
}));
adminRouter.get('/:id', view, route(req => payslip(req.params.id)));
adminRouter.get('/live/:employeeId', view, route(async req => {
  inScope(req.actor, req.params.employeeId);
  const emp = (await one('SELECT * FROM hrm_employees WHERE id = ?', [req.params.employeeId])) || fail('Employee not found.', 404);
  const month = monthOf(req);
  return { live: await liveMonth(emp, month), payroll: await payState(emp, month) };
}));

export const selfRouter = express.Router();
selfRouter.get('/', route(async req => {
  const rows = await q(`SELECT * FROM hrm_payroll WHERE employee_id = ? AND status IN ('Finalized','Partially Paid','Paid') ORDER BY month DESC`, [req.emp.id]);
  const current = (await structuresFor(req.emp.id)).filter(s => s.effective_from <= istDate()).at(-1);
  const { payroll } = await getSettings();
  return { salary: current || null, paymentDay: payroll.paymentDay, rows: rows.map(entryView).map(({ data, ...r }) => ({ ...r, gross: data.gross })) };
}));
selfRouter.get('/month', route(async req => {
  const month = monthOf(req);
  return { live: await liveMonth(req.emp, month), payroll: await payState(req.emp, month, true) };
}));
selfRouter.get('/:id', route(req => payslip(req.params.id, req.emp.id)));
export { METHODS };
