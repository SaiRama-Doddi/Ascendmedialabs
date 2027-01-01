// One place that decides what every employee's day was. Attendance, reports and payroll all use it,
// so they can never disagree. Nothing is stored as "absent": it is worked out from the records.
import { q, json, datesBetween, istDate, atIst, toMinutes, weekday, addDays } from './util.js';
import { getSettings } from './settings.js';

const inList = (csv, value) => !csv || csv.split(',').map(s => s.trim().toLowerCase()).includes(String(value ?? '').toLowerCase());

export const holidayApplies = (h, emp) => inList(h.departments, emp.department_id) &&
  inList(h.locations, json(emp.profile, {}).officeLocation) && inList(h.employees, emp.id);

export const shiftTimes = (shift, date) => {
  const start = atIst(date, toMinutes(shift.start_time));
  let end = atIst(date, toMinutes(shift.end_time));
  if (end <= start) end += 86400000; // overnight shift
  return { start, end };
};

// Loads everything needed for many employees and a date range in a few queries
export const loadContext = async (employeeIds, from, to, conn) => {
  const ids = employeeIds.length ? employeeIds : [0];
  const range = [ids, from, to];
  const [shifts, assignments, records, leaves, holidays, corrections, settings] = await Promise.all([
    q('SELECT * FROM hrm_shifts', [], conn),
    q('SELECT employee_id, shift_id, from_date FROM hrm_shift_assignments WHERE employee_id IN (?) ORDER BY from_date', [ids], conn),
    q('SELECT * FROM hrm_attendance WHERE employee_id IN (?) AND work_date BETWEEN ? AND ?', range, conn),
    q(`SELECT l.employee_id, l.status, l.half, l.dates, t.code, t.paid FROM hrm_leaves l JOIN hrm_leave_types t ON t.id = l.leave_type_id
      WHERE l.employee_id IN (?) AND l.to_date >= ? AND l.from_date <= ? AND l.status IN ('Approved','Pending','Cancellation Requested')`, range, conn),
    q('SELECT * FROM hrm_holidays WHERE date BETWEEN ? AND ?', [from, to], conn),
    q(`SELECT employee_id, work_date FROM hrm_corrections WHERE employee_id IN (?) AND status = 'Pending' AND work_date BETWEEN ? AND ?`, range, conn),
    getSettings(conn),
  ]);
  const record = new Map(records.map(r => [`${r.employee_id}|${r.work_date}`, r]));
  const leave = new Map();
  for (const l of leaves) {
    for (const d of json(l.dates, [])) {
      const key = `${l.employee_id}|${d.date}`;
      const approved = l.status !== 'Pending';
      // a paid leave type can carry unpaid days: those asked for beyond the balance
      const unpaid = l.paid ? Math.min(d.unpaid || 0, d.units) : d.units;
      if (!leave.has(key) || approved) leave.set(key, { date: d.date, units: d.units, unpaid, code: l.code, paid: unpaid < d.units, approved });
    }
  }
  return { shifts: new Map(shifts.map(s => [s.id, s])), shiftList: shifts, assignments, record, leave, holidays, settings,
    pending: new Set(corrections.map(c => `${c.employee_id}|${c.work_date}`)) };
};

export const shiftFor = (ctx, emp, date) => {
  const assigned = ctx.assignments.filter(a => a.employee_id === emp.id && a.from_date <= date).pop();
  return ctx.shifts.get(assigned?.shift_id) || ctx.shifts.get(emp.shift_id) ||
    ctx.shifts.get(Number(ctx.settings.attendance.defaultShiftId)) || ctx.shiftList[0] ||
    { start_time: '09:30', end_time: '18:30', grace_minutes: 10, half_day_minutes: 240, full_day_minutes: 480, weekly_offs: '0', saturdays_off: '' };
};

export const isWeeklyOff = (shift, emp, date) => {
  const config = json(emp.config, {});
  const offs = String(config.weeklyOffs ?? shift.weekly_offs).split(',').filter(Boolean).map(Number);
  const day = weekday(date);
  if (offs.includes(day)) return true;
  // alternate Saturdays, e.g. "2,4" = 2nd and 4th Saturday off
  return day === 6 && String(shift.saturdays_off || '').split(',').map(Number).includes(Math.ceil(Number(date.slice(8)) / 7));
};

export const dayStatus = (ctx, emp, date, now = Date.now()) => {
  const key = `${emp.id}|${date}`;
  const rec = ctx.record.get(key);
  const shift = json(rec?.shift, null) || shiftFor(ctx, emp, date);
  const leave = ctx.leave.get(key);
  const holiday = ctx.holidays.find(h => h.date === date && holidayApplies(h, emp));
  const off = isWeeklyOff(shift, emp, date);
  const base = { date, code: '-', leavePaid: null, holiday: holiday?.name || null, weeklyOff: off, pendingLeave: !!leave && !leave.approved,
    worked: rec?.worked_minutes || 0, breaks: rec?.break_minutes || 0, late: rec?.late_minutes || 0, early: rec?.early_minutes || 0,
    overtime: rec?.overtime_minutes || 0, lateState: null, coverBy: null, firstIn: rec?.first_in || null, lastOut: rec?.last_out || null, remarks: rec?.remarks || '',
    // pay effect of the day
    lop: 0, halfDay: 0, paidLeave: 0, unpaidLeave: 0, employed: true, issue: null };
  if (date < emp.joining_date || (emp.last_working_date && date > emp.last_working_date)) return { ...base, employed: false };
  const out = (code, extra = {}) => ({ ...base, code, ...extra });
  const approved = leave?.approved ? leave : null;
  if (approved) Object.assign(base, { paidLeave: approved.units - approved.unpaid, unpaidLeave: approved.unpaid });
  const today = istDate(now);
  const { end } = shiftTimes(shift, date);
  const dayOver = now > end + 2 * 3600000;
  // late and early marks that may cost salary: not on off days, leave days or days set by HR,
  // and leaving early is judged only once the day is over
  const excused = !!approved || !!holiday || off || !!rec?.manual_status;
  // a late start is made up by working that much longer after the shift ends (and completing the day's hours)
  let stillOpen = false;
  if (ctx.settings.payroll.lateCover && base.late && !excused) {
    base.coverBy = end + base.late * 60000;
    const covered = base.lastOut >= base.coverBy && base.worked >= shift.full_day_minutes - (shift.grace_minutes || 0);
    stillOpen = !covered && date === today && (!dayOver || now < base.coverBy);
    base.lateState = covered ? 'covered' : stillOpen ? 'open' : 'short';
  }
  base.lateMark = excused || base.lateState === 'covered' || stillOpen ? 0 : base.late;
  base.earlyMark = excused || (date === today && !dayOver) ? 0 : base.early;

  if (rec?.manual_status) {
    const m = rec.manual_status;
    return out(m, { lop: m === 'A' || m === 'LOP' ? 1 : 0, halfDay: m === 'HD' ? 0.5 : 0 });
  }
  if (approved && approved.units === 1) return out(approved.paid ? approved.code : 'LOP', { leavePaid: approved.paid, lop: approved.unpaid });

  const unpaidPart = approved?.unpaid || 0;
  if (rec?.first_in) {
    const open = !rec.last_out;
    if (open && dayOver) return out(ctx.pending.has(key) ? 'PR' : 'MC', { issue: 'Missing check-out' });
    const present = emp.work_mode === 'Work From Home' ? 'WFH' : 'P';
    if (open || (date === today && !dayOver)) return out(present, { lop: unpaidPart });
    if (holiday || off) return out(present);
    if (approved) { // half day leave: the other half must be worked
      const worked = rec.worked_minutes >= shift.half_day_minutes * 0.9;
      return out(worked ? 'HD' : 'A', { leavePaid: approved.paid, lop: unpaidPart + (worked ? 0 : 0.5) });
    }
    // the shift's grace minutes also forgive a slightly short day
    if (rec.worked_minutes >= shift.full_day_minutes - (shift.grace_minutes || 0)) return out(present);
    if (rec.worked_minutes >= shift.half_day_minutes) return out('HD', { halfDay: 0.5, short: (shift.full_day_minutes - rec.worked_minutes) / shift.full_day_minutes });
    if (ctx.pending.has(key)) return out('PR', { issue: 'Correction pending' });
    return out('A', { lop: 1 });
  }
  if (holiday) return out('H', { lop: holiday.paid ? 0 : 1 });
  if (off) return out('WO');
  if (date > today || (date === today && !dayOver)) return out(approved ? approved.code : '-', { lop: unpaidPart });
  // nothing recorded before attendance tracking began: not absent, no deduction
  if (date < ctx.settings.attendance.trackFrom) return out(approved ? approved.code : '-', { lop: unpaidPart });
  if (ctx.pending.has(key)) return out('PR', { issue: 'Correction pending' });
  if (approved) return out(approved.code, { leavePaid: approved.paid, lop: unpaidPart + 0.5 });
  return out('A', { lop: 1 });
};

export const calendarFor = async (emp, from, to, conn) => {
  const ctx = await loadContext([emp.id], from, to, conn);
  return datesBetween(from, to).map(date => dayStatus(ctx, emp, date));
};

export const summarise = days => {
  const count = code => days.filter(d => d.code === code).length;
  const sum = key => Math.round(days.reduce((s, d) => s + d[key], 0) * 100) / 100;
  return { present: count('P') + count('WFH') + count('OD'), wfh: count('WFH'), halfDays: count('HD'), absent: count('A'),
    paidLeave: sum('paidLeave'), unpaidLeave: sum('unpaidLeave'), holidays: count('H'), weeklyOffs: count('WO'),
    lateCount: days.filter(d => d.late > 0).length, earlyCount: days.filter(d => d.early > 0).length,
    workedMinutes: sum('worked'), breakMinutes: sum('breaks'), overtimeMinutes: sum('overtime'),
    issues: days.filter(d => d.issue).map(d => `${d.date}: ${d.issue}`), lopDays: sum('lop') + sum('halfDay'),
    scheduled: days.filter(d => d.employed && !d.weeklyOff && !d.holiday).length };
};
export { addDays };
