// Overview statistics, all worked out from the records.
import { can, scopeSql } from './access.js';
import { loadContext, dayStatus, summarise } from './calendar.js';
import { q, one, istDate, addDays, datesBetween, json } from './util.js';

const nextDate = (date, today) => { // next anniversary of a month and day
  const thisYear = `${today.slice(0, 4)}${date.slice(4)}`;
  return thisYear >= today ? thisYear : `${Number(today.slice(0, 4)) + 1}${date.slice(4)}`;
};

export const dashboard = async actor => {
  const today = istDate();
  const month = today.slice(0, 7);
  const scope = scopeSql(actor, 'id');
  const employees = await q(`SELECT * FROM hrm_employees WHERE archived = 0${scope}`);
  const working = employees.filter(e => !['Inactive', 'Resigned', 'Terminated', 'Relieved'].includes(e.status));
  const from = addDays(today, -179);
  const ctx = await loadContext(working.map(e => e.id), from, today);
  const todays = working.map(e => ({ e, d: dayStatus(ctx, e, today) }));
  const count = fn => todays.filter(fn).length;
  const open = new Set((await q('SELECT DISTINCT employee_id FROM hrm_punches WHERE out_at IS NULL AND in_at > ?', [Date.now() - 20 * 3600000])).map(r => r.employee_id));

  const trend = dates => dates.map(date => {
    const days = working.map(e => dayStatus(ctx, e, date)).filter(d => d.employed);
    const s = summarise(days);
    return { date, present: s.present + s.halfDays, absent: s.absent, leave: days.filter(d => d.paidLeave + d.unpaidLeave > 0).length };
  });
  const months = [...new Set(datesBetween(from, today).map(d => d.slice(0, 7)))].slice(-6);
  const monthly = months.map(m => {
    const days = working.flatMap(e => datesBetween(`${m}-01`, today).filter(d => d.startsWith(m)).map(d => dayStatus(ctx, e, d)));
    const s = summarise(days);
    const base = s.present + s.halfDays + s.absent;
    return { month: m, percent: base ? Math.round((s.present + s.halfDays * 0.5) / base * 100) : 0,
      joined: employees.filter(e => e.joining_date.startsWith(m)).length };
  });
  const departments = await q(`SELECT COALESCE(d.name, 'No department') AS name, COUNT(*) AS count FROM hrm_employees e
    LEFT JOIN hrm_departments d ON d.id = e.department_id WHERE e.archived = 0${scopeSql(actor, 'e.id')} GROUP BY d.name ORDER BY count DESC`);

  let payroll = null;
  if (can(actor, 'payroll.view')) {
    const thisMonth = await one('SELECT COALESCE(SUM(net),0) AS total, COALESCE(SUM(paid),0) AS paid FROM hrm_payroll WHERE month = ?', [month]);
    const expense = await q('SELECT month, SUM(net) AS total FROM hrm_payroll GROUP BY month ORDER BY month DESC LIMIT 6');
    payroll = { total: Number(thisMonth.total), paid: Number(thisMonth.paid), pending: Math.max(0, thisMonth.total - thisMonth.paid),
      expense: expense.reverse().map(r => ({ month: r.month, total: Number(r.total) })) };
  }
  const upcoming = (field, limit = 30) => working.filter(e => e[field]).map(e => ({ id: e.id, name: e.full_name, code: e.code, date: nextDate(e[field], today), from: e[field] }))
    .filter(x => x.date <= addDays(today, limit) && x.from < today).sort((a, b) => a.date.localeCompare(b.date));
  const pendingLeaves = (await one(`SELECT COUNT(*) AS n FROM hrm_leaves WHERE status IN ('Pending','Cancellation Requested')${scopeSql(actor, 'employee_id')}`)).n;
  const pendingCorrections = (await one(`SELECT COUNT(*) AS n FROM hrm_corrections WHERE status = 'Pending'${scopeSql(actor, 'employee_id')}`)).n;

  return {
    cards: {
      total: employees.length, active: working.length, inactive: employees.length - working.length,
      present: count(x => x.d.firstIn || ['P', 'WFH', 'OD'].includes(x.d.code)), absent: count(x => x.d.code === 'A'),
      notIn: count(x => !x.d.firstIn && x.d.code === '-' && x.d.employed),
      onLeave: count(x => x.d.paidLeave + x.d.unpaidLeave > 0), wfh: count(x => x.d.code === 'WFH'), late: count(x => x.d.late > 0),
      early: count(x => x.d.early > 0), checkedIn: working.filter(e => open.has(e.id)).length, pendingLeaves, pendingCorrections,
      probation: employees.filter(e => e.status === 'Probation').length,
    },
    payroll, daily: trend(datesBetween(addDays(today, -13), today)), monthly, departments,
    leaves: await q(`SELECT t.name, SUM(l.days) AS days FROM hrm_leaves l JOIN hrm_leave_types t ON t.id = l.leave_type_id
      WHERE l.status = 'Approved' AND l.from_date LIKE ?${scopeSql(actor, 'l.employee_id')} GROUP BY t.name ORDER BY days DESC`, [`${today.slice(0, 4)}-%`]),
    birthdays: upcoming('dob'), anniversaries: upcoming('joining_date'),
    holidays: await q('SELECT name, date, type FROM hrm_holidays WHERE date >= ? ORDER BY date LIMIT 5', [today]),
    recent: [...working].sort((a, b) => b.joining_date.localeCompare(a.joining_date)).slice(0, 5).map(e => ({ id: e.id, name: e.full_name, code: e.code, date: e.joining_date })),
    activity: actor.scope ? [] : await q(`SELECT at, actor, action, entity FROM hrm_audit ORDER BY id DESC LIMIT 10`),
    probationEnding: working.map(e => ({ name: e.full_name, code: e.code, date: json(e.profile, {}).probationEnd })).filter(x => x.date && x.date >= today && x.date <= addDays(today, 30)),
  };
};
