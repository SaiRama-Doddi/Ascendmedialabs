// The 28 reports. Each returns plain columns and rows; the browser turns them into Excel, CSV, PDF or print.
import express from 'express';
import { allow, can, scopeSql } from './access.js';
import { loadContext, dayStatus, summarise, shiftFor } from './calendar.js';
import { balances, leaveYear } from './leave.js';
import { listPayroll } from './payroll.js';
import { q, one, route, fail, json, isDate, istDate, datesBetween, dmy, addDays } from './util.js';

const hm = m => `${Math.floor(m / 60)}h ${String(Math.round(m % 60)).padStart(2, '0')}m`;
const clockTime = ms => (ms ? new Date(ms).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: 'Asia/Kolkata' }) : '');
const money = n => Math.round(Number(n || 0) * 100) / 100;
const total = (rows, i) => money(rows.reduce((s, r) => s + Number(r[i] || 0), 0));

export const REPORTS = {
  daily: ['Daily Attendance Report', 'attendance'], monthly: ['Monthly Attendance Matrix', 'attendance'], employee: ['Employee-wise Attendance Report', 'attendance'],
  department: ['Department-wise Attendance Report', 'attendance'], logins: ['Login and Logout Report', 'logins'], hours: ['Total Working Hours Report', 'attendance'],
  breaks: ['Break Duration Report', 'attendance'], late: ['Late Arrival Report', 'attendance'], early: ['Early Departure Report', 'attendance'],
  absent: ['Absentee Report', 'attendance'], halfday: ['Half Day Report', 'attendance'], overtime: ['Overtime Report', 'attendance'],
  leaveBalance: ['Leave Balance Report', 'leave'], leaveHistory: ['Leave History Report', 'leave'], lwp: ['Leave Without Pay Report', 'leave'],
  payroll: ['Monthly Payroll Report', 'payroll'], payments: ['Salary Payment Report', 'payroll'], pending: ['Pending Salary Report', 'payroll'],
  deductions: ['Salary Deduction Report', 'payroll'], increments: ['Salary Increment Report', 'payroll'], master: ['Employee Master Report', 'employees'],
  joining: ['Employee Joining Report', 'employees'], resigned: ['Resigned Employee Report', 'employees'], wfh: ['Work From Home Report', 'attendance'],
  holidays: ['Holiday Report', 'holidays'], corrections: ['Attendance Correction Report', 'attendance'], annual: ['Annual Salary Expense Report', 'payroll'],
  advances: ['Salary Advance Report', 'payroll'],
};

const employeesFor = async (actor, f) => {
  const params = [];
  let where = `WHERE 1 = 1${scopeSql(actor, 'e.id')}`;
  const add = (v, column) => { if (v) { where += ` AND e.${column} = ?`; params.push(v); } };
  add(f.employee, 'id'); add(f.department, 'department_id'); add(f.designation, 'designation_id');
  add(f.employmentType, 'employment_type'); add(f.workMode, 'work_mode');
  return q(`SELECT e.*, d.name AS department, g.name AS designation FROM hrm_employees e LEFT JOIN hrm_departments d ON d.id = e.department_id
    LEFT JOIN hrm_designations g ON g.id = e.designation_id ${where} ORDER BY CHAR_LENGTH(e.code), e.code`, params);
};

const attendanceDays = async (employees, from, to, f) => {
  const ctx = await loadContext(employees.map(e => e.id), from, to);
  const dates = datesBetween(from, to);
  return employees.filter(e => !f.shift || String(shiftFor(ctx, e, to).id) === String(f.shift))
    .map(e => ({ e, days: dates.map(d => dayStatus(ctx, e, d)) }))
    .filter(x => x.days.some(d => d.employed));
};

export const build = async (actor, key, f) => {
  const [title, module] = REPORTS[key] || fail('Unknown report.', 404);
  if (!can(actor, `${module}.view`)) fail('You do not have permission for this report.', 403);
  const today = istDate();
  let from = isDate(f.from) ? f.from : `${today.slice(0, 7)}-01`;
  let to = isDate(f.to) ? f.to : today;
  if (key === 'daily') to = from;
  if (to < from) fail('The From date must be before the To date.');
  if (datesBetween(from, to).length > 370) fail('Choose a range of at most one year.');
  const employees = await employeesFor(actor, f);
  const ids = employees.map(e => e.id);
  const byId = new Map(employees.map(e => [e.id, e]));
  const who = e => [e.code, e.full_name, e.department || ''];
  const base = ['Employee ID', 'Name', 'Department'];
  let columns = [];
  let rows = [];
  let totals = null;

  if (module === 'attendance' && key !== 'corrections') {
    const data = await attendanceDays(employees, from, to, f);
    const each = data.flatMap(({ e, days }) => days.filter(d => d.employed && d.code !== '-' && (!f.attendanceStatus || d.code === f.attendanceStatus)).map(d => ({ e, d })));
    const detail = (filter, extra, value) => {
      columns = [...base, 'Date', ...extra];
      rows = each.filter(filter).map(({ e, d }) => [...who(e), dmy(d.date), ...value(d)]);
    };
    const all = d => [d.code, clockTime(d.firstIn), clockTime(d.lastOut), hm(d.worked), hm(d.breaks), d.late, d.early, hm(d.overtime), d.remarks];
    const allColumns = ['Status', 'Check in', 'Check out', 'Worked', 'Break', 'Late (min)', 'Early (min)', 'Overtime', 'Remarks'];
    if (key === 'daily' || key === 'employee') detail(() => true, allColumns, all);
    if (key === 'late') detail(x => x.d.late > 0, ['Check in', 'Late (min)', 'Check out', 'Covered'], d => [clockTime(d.firstIn), d.late, clockTime(d.lastOut), d.lateState === 'covered' ? 'Yes' : 'No']);
    if (key === 'early') detail(x => x.d.early > 0, ['Check out', 'Early (min)'], d => [clockTime(d.lastOut), d.early]);
    if (key === 'absent') detail(x => x.d.code === 'A', ['Status'], () => ['A']);
    if (key === 'halfday') detail(x => x.d.code === 'HD', ['Check in', 'Check out', 'Worked'], d => [clockTime(d.firstIn), clockTime(d.lastOut), hm(d.worked)]);
    if (key === 'overtime') detail(x => x.d.overtime > 0, ['Worked', 'Overtime (min)'], d => [hm(d.worked), d.overtime]);
    if (key === 'breaks') detail(x => x.d.breaks > 0, ['Break (min)', 'Worked'], d => [d.breaks, hm(d.worked)]);
    if (key === 'wfh') detail(x => x.d.code === 'WFH', ['Check in', 'Check out', 'Worked'], d => [clockTime(d.firstIn), clockTime(d.lastOut), hm(d.worked)]);
    if (key === 'hours') {
      columns = [...base, 'Days worked', 'Total hours', 'Average per day', 'Break time', 'Overtime'];
      rows = data.map(({ e, days }) => {
        const s = summarise(days);
        const worked = days.filter(d => d.worked > 0).length;
        return [...who(e), worked, hm(s.workedMinutes), hm(worked ? s.workedMinutes / worked : 0), hm(s.breakMinutes), hm(s.overtimeMinutes)];
      });
    }
    if (key === 'department') {
      columns = ['Department', 'Employees', 'Present', 'Absent', 'Half days', 'Paid leave', 'Unpaid leave', 'Late', 'Attendance %'];
      const groups = new Map();
      for (const { e, days } of data) {
        const g = groups.get(e.department || 'No department') || { n: 0, days: [] };
        g.n++; g.days.push(...days);
        groups.set(e.department || 'No department', g);
      }
      rows = [...groups].map(([name, g]) => {
        const s = summarise(g.days);
        const base2 = s.present + s.halfDays + s.absent;
        return [name, g.n, s.present, s.absent, s.halfDays, s.paidLeave, s.unpaidLeave, s.lateCount, base2 ? Math.round((s.present + s.halfDays * 0.5) / base2 * 100) : 0];
      });
    }
    if (key === 'monthly') {
      const dates = datesBetween(from, to);
      columns = ['Employee ID', 'Name', ...dates.map(d => (from.slice(0, 7) === to.slice(0, 7) ? d.slice(8) : dmy(d).slice(0, 5))), 'Present', 'Absent', 'Leave', 'Hours', 'Payable days'];
      rows = data.map(({ e, days }) => {
        const s = summarise(days);
        const payable = days.filter(d => d.employed && d.date <= today).length - s.lopDays;
        return [e.code, e.full_name, ...days.map(d => d.code), s.present + s.halfDays * 0.5, s.absent, s.paidLeave + s.unpaidLeave, hm(s.workedMinutes), Math.max(0, payable)];
      });
    }
  } else if (key === 'logins') {
    columns = [...base, 'Login date', 'Login time', 'Logout date', 'Logout time', 'Duration', 'Device', 'Browser', 'OS', 'IP', 'Status', 'Reason'];
    const start = Date.parse(`${from}T00:00:00+05:30`);
    const end = Date.parse(`${addDays(to, 1)}T00:00:00+05:30`);
    const list = ids.length ? await q('SELECT * FROM hrm_sessions WHERE employee_id IN (?) AND login_at >= ? AND login_at < ? ORDER BY login_at DESC LIMIT 5000', [ids, start, end]) : [];
    // no logout time is invented: an abandoned session shows its last activity only in the duration
    rows = list.map(s => [...who(byId.get(s.employee_id)), dmy(istDate(s.login_at)), clockTime(s.login_at), s.logout_at ? dmy(istDate(s.logout_at)) : '',
      clockTime(s.logout_at), hm(((s.logout_at || s.last_seen) - s.login_at) / 60000), s.device, s.browser, s.os, s.ip, s.status, s.reason || '']);
  } else if (key === 'corrections') {
    columns = [...base, 'Date', 'Requested in', 'Requested out', 'Reason', 'Status', 'Decided by', 'Comment'];
    const list = ids.length ? await q('SELECT * FROM hrm_corrections WHERE employee_id IN (?) AND work_date BETWEEN ? AND ? ORDER BY work_date', [ids, from, to]) : [];
    rows = list.map(c => [...who(byId.get(c.employee_id)), dmy(c.work_date), c.in_time, c.out_time, c.reason, c.status, c.decided_by || '', c.comment || '']);
  } else if (key === 'leaveBalance') {
    columns = [...base, 'Leave type', 'Credited', 'Used', 'Pending', 'Available'];
    const year = await leaveYear(to);
    for (const e of employees.filter(x => !x.archived)) {
      for (const b of await balances(e, year)) if (!f.leaveType || String(b.typeId) === String(f.leaveType)) rows.push([...who(e), b.name, b.credited, b.used, b.pending, b.available]);
    }
  } else if (module === 'leave') {
    columns = [...base, 'Leave type', 'From', 'To', 'Days', 'Status', 'Reason'];
    const list = ids.length ? await q(`SELECT l.*, t.name AS type, t.paid FROM hrm_leaves l JOIN hrm_leave_types t ON t.id = l.leave_type_id
      WHERE l.employee_id IN (?) AND l.to_date >= ? AND l.from_date <= ? ORDER BY l.from_date`, [ids, from, to]) : [];
    rows = list.filter(l => (!f.leaveType || String(l.leave_type_id) === String(f.leaveType)) && (key !== 'lwp' || (!l.paid && l.status === 'Approved')))
      .map(l => [...who(byId.get(l.employee_id)), l.type, dmy(l.from_date), dmy(l.to_date), Number(l.days), l.status, l.reason]);
    totals = ['Total', '', '', '', '', '', total(rows, 6), '', ''];
  } else if (['payroll', 'pending', 'deductions', 'annual', 'payments'].includes(key)) {
    const all = (await listPayroll({})).filter(p => byId.has(p.employeeId) && p.month >= from.slice(0, 7) && p.month <= to.slice(0, 7) && (!f.paymentStatus || p.status === f.paymentStatus));
    const person = p => who(byId.get(p.employeeId));
    if (key === 'payroll') {
      columns = [...base, 'Month', 'Gross', 'Additions', 'Deductions', 'Net', 'Paid', 'Status'];
      rows = all.map(p => [...person(p), p.month, p.data.gross, p.data.additions, p.data.totalDeductions, p.net, p.paid, p.status]);
      totals = ['Total', '', '', '', total(rows, 4), total(rows, 5), total(rows, 6), total(rows, 7), total(rows, 8), ''];
    } else if (key === 'pending') {
      columns = [...base, 'Month', 'Net', 'Paid', 'Remaining', 'Status'];
      rows = all.filter(p => p.status !== 'Paid' && p.net > p.paid).map(p => [...person(p), p.month, p.net, p.paid, money(p.net - p.paid), p.status]);
      totals = ['Total', '', '', '', total(rows, 4), total(rows, 5), total(rows, 6), ''];
    } else if (key === 'deductions') {
      columns = [...base, 'Month', 'Deduction', 'Amount'];
      rows = all.flatMap(p => p.data.deductions.map(d => [...person(p), p.month, d.label, d.amount]));
      totals = ['Total', '', '', '', '', total(rows, 5)];
    } else if (key === 'annual') {
      columns = ['Month', 'Employees', 'Gross', 'Deductions', 'Net', 'Paid'];
      const months = [...new Set(all.map(p => p.month))].sort();
      rows = months.map(m => {
        const list = all.filter(p => p.month === m);
        const sum = fn => money(list.reduce((s, p) => s + fn(p), 0));
        return [m, list.length, sum(p => p.data.gross), sum(p => p.data.totalDeductions), sum(p => p.net), sum(p => p.paid)];
      });
      totals = ['Total', '', total(rows, 2), total(rows, 3), total(rows, 4), total(rows, 5)];
    } else {
      columns = [...base, 'Salary month', 'Payment date', 'Method', 'Reference', 'Amount'];
      const list = await q('SELECT y.*, p.employee_id, p.month FROM hrm_payments y JOIN hrm_payroll p ON p.id = y.payroll_id WHERE y.date BETWEEN ? AND ? ORDER BY y.date', [from, to]);
      rows = list.filter(y => byId.has(y.employee_id)).map(y => [...who(byId.get(y.employee_id)), y.month, dmy(y.date), y.method, y.reference || '', Number(y.amount)]);
      totals = ['Total', '', '', '', '', '', '', total(rows, 7)];
    }
  } else if (key === 'increments') {
    columns = [...base, 'Effective from', 'Previous gross', 'New gross', 'Change', 'Change %'];
    const list = ids.length ? await q('SELECT employee_id, effective_from, data FROM hrm_salaries WHERE employee_id IN (?) ORDER BY employee_id, effective_from', [ids]) : [];
    let previous = null;
    for (const s of list) {
      const gross = json(s.data, {}).gross;
      const old = previous?.employee_id === s.employee_id ? previous.gross : null;
      if (old !== null && s.effective_from >= from && s.effective_from <= to) rows.push([...who(byId.get(s.employee_id)), dmy(s.effective_from), old, gross, money(gross - old), money((gross - old) / old * 100)]);
      previous = { employee_id: s.employee_id, gross };
    }
  } else if (key === 'advances') {
    columns = [...base, 'Date', 'Advance', 'Monthly recovery', 'Recovered', 'Remaining', 'Note'];
    const list = ids.length ? await q('SELECT * FROM hrm_advances WHERE employee_id IN (?) AND date BETWEEN ? AND ? ORDER BY date', [ids, from, to]) : [];
    const locked = (await listPayroll({})).filter(p => ['Approved', 'Finalized', 'Partially Paid', 'Paid', 'On Hold'].includes(p.status));
    rows = list.map(a => {
      const done = money(locked.filter(p => p.employeeId === a.employee_id).reduce((s, p) => s + Number(p.data.advances?.[a.id] || 0), 0));
      return [...who(byId.get(a.employee_id)), dmy(a.date), Number(a.amount), Number(a.installment), done, money(a.amount - done), a.note || ''];
    });
  } else if (module === 'employees') {
    columns = [...base, 'Designation', 'Email', 'Mobile', 'Joining date', 'Employment type', 'Work mode', 'Status', 'Last working date'];
    const list = employees.filter(e => (key === 'joining' ? e.joining_date >= from && e.joining_date <= to
      : key === 'resigned' ? ['Resigned', 'Terminated', 'Relieved', 'Notice Period'].includes(e.status) : !e.archived));
    rows = list.map(e => [...who(e), e.designation || '', e.email, e.mobile || '', dmy(e.joining_date), e.employment_type, e.work_mode, e.status, dmy(e.last_working_date)]);
  } else if (key === 'holidays') {
    columns = ['Date', 'Holiday', 'Type', 'Paid', 'Description'];
    rows = (await q('SELECT * FROM hrm_holidays WHERE date BETWEEN ? AND ? ORDER BY date', [from, to])).map(h => [dmy(h.date), h.name, h.type, h.paid ? 'Yes' : 'No', h.description || '']);
  }
  return { key, title, from, to, columns, rows, totals };
};

export const adminRouter = express.Router();
adminRouter.get('/list', allow('reports.view'), route(async req => ({ rows: Object.entries(REPORTS).filter(([, [, m]]) => can(req.actor, `${m}.view`)).map(([key, [title]]) => ({ key, title })) })));
adminRouter.get('/:key', allow('reports.view'), route(req => build(req.actor, req.params.key, req.query)));
export { one };
