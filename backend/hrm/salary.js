// The salary calculation. Money is handled in whole paise, so there are no floating point errors.
import { datesBetween, monthRange, addDays } from './util.js';

export const EARNINGS = { basic: 'Basic Salary', hra: 'House Rent Allowance', special: 'Special Allowance', travel: 'Travel Allowance',
  medical: 'Medical Allowance', other: 'Other Allowances', incentive: 'Incentives', bonus: 'Bonus' };
export const DEDUCTIONS = { pf: 'Provident Fund', esi: 'ESI', pt: 'Professional Tax', tds: 'TDS', otherDeduction: 'Other Deductions' };

export const paise = v => Math.round(Number(v || 0) * 100);
export const rupees = p => p / 100;

// Components must add up to the gross salary. Any remainder goes to Special Allowance.
export const normaliseStructure = input => {
  const gross = paise(input.gross);
  if (!(gross > 0)) return { error: 'Monthly gross salary is required.' };
  const parts = {};
  for (const key of Object.keys(EARNINGS)) {
    parts[key] = paise(input[key]);
    if (!(parts[key] >= 0)) return { error: `${EARNINGS[key]} must be a positive amount.` };
  }
  const total = Object.values(parts).reduce((a, b) => a + b, 0);
  if (total > gross) return { error: 'Salary components add up to more than the gross salary.' };
  parts.special += gross - total;
  const deductions = {};
  for (const key of Object.keys(DEDUCTIONS)) {
    const d = input.deductions?.[key];
    const value = Number(d?.value || 0);
    if (!(value >= 0) || (d?.type === 'percent' && value > 100)) return { error: `${DEDUCTIONS[key]} has an invalid value.` };
    if (value) deductions[key] = { type: d.type === 'percent' ? 'percent' : 'fixed', value, of: d.of === 'gross' ? 'gross' : 'basic' };
  }
  return { data: { gross: rupees(gross), ...Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, rupees(v)])),
    deductions, paymentMethod: input.paymentMethod || 'Bank Transfer' } };
};

export const periodFor = (month, cycleStartDay) => {
  if (!(cycleStartDay > 1)) return monthRange(month);
  const start = String(cycleStartDay).padStart(2, '0');
  const previous = addDays(`${month}-01`, -1).slice(0, 7);
  return [`${previous}-${start}`, addDays(`${month}-${start}`, -1)];
};

const round = (p, mode) => (mode === 'none' ? Math.round(p) : (mode === 'down' ? Math.floor : mode === 'up' ? Math.ceil : Math.round)(p / 100) * 100);

// structures: [{effective_from, ...data}] sorted by date. days: calendar days of the salary period.
export const calculate = ({ structures, days, settings, adjustments = [], advances = [], partial = false }) => {
  const total = days.length;
  const at = date => structures.filter(s => s.effective_from <= date).at(-1) || structures[0];
  const employed = days.filter(d => d.employed);
  const working = days.filter(d => !d.weeklyOff && !d.holiday).length;
  const divisor = { calendar: total, working, fixed30: 30, fixed26: 26, custom: Number(settings.customDivisor) || 30 }[settings.divisor] || total;

  // earnings are added day by day, which handles joining, leaving and mid-month salary revisions
  const earned = Object.fromEntries(Object.keys(EARNINGS).map(k => [k, 0]));
  let lop = 0;
  let lopDays = 0;
  const dayUnits = {};
  for (const day of employed) {
    const s = at(day.date);
    for (const key of Object.keys(EARNINGS)) earned[key] += paise(s[key]) / total;
    // a short day costs half a day, or only the missing time when the company chooses that
    const short = settings.halfDayEnabled && day.halfDay ? (settings.shortMode === 'minutes' && day.short !== undefined ? day.short : day.halfDay) : 0;
    const units = settings.lopEnabled ? Math.min(1, day.lop + short) : 0;
    if (units) dayUnits[day.date] = units;
    lopDays += units;
    lop += units * paise(s.gross) / divisor;
  }
  for (const key of Object.keys(earned)) earned[key] = Math.round(earned[key]);
  const earnedGross = Object.values(earned).reduce((a, b) => a + b, 0);
  const due = employed.filter(d => !d.weeklyOff && !d.holiday).length;
  // a short divisor (26/30) must never deduct more than was earned, and a fully unpaid period pays nothing
  lop = !partial && due > 0 && lopDays >= due ? earnedGross : Math.min(Math.round(lop), earnedGross);

  const latest = employed.length ? at(employed.at(-1).date) : structures.at(-1);
  const daily = paise(latest.gross) / divisor;
  // after the free ones, every N late (or early) days cost some days of salary or a fixed amount
  const penalty = (enabled, count, free, every, type, cutDays, amount) => (enabled && every > 0
    ? Math.round(Math.floor(Math.max(0, count - (free || 0)) / every) * (type === 'amount' ? paise(amount) : cutDays * daily)) : 0);
  const lateCount = employed.filter(d => (d.lateMark ?? d.late) > 0).length;
  const earlyCount = employed.filter(d => (d.earlyMark ?? d.early ?? 0) > (settings.earlyGraceMinutes || 0)).length;
  const late = Math.min(penalty(settings.lateEnabled, lateCount, settings.lateFree, settings.latesPerDeduction, settings.lateCutType, settings.lateDeductionDays, settings.lateCutAmount), earnedGross - lop);
  const early = Math.min(penalty(settings.earlyEnabled, earlyCount, settings.earlyFree, settings.earliesPerDeduction, settings.earlyCutType, settings.earlyDeductionDays, settings.earlyCutAmount), earnedGross - lop - late);
  const overtimeMinutes = employed.reduce((s, d) => s + d.overtime, 0);
  const autoOvertime = settings.overtimeEnabled
    ? Math.round(overtimeMinutes / 60 * (daily / (settings.hoursPerDay || 8)) * settings.overtimeMultiplier) : 0;

  const extra = type => adjustments.filter(a => a.type === type).reduce((s, a) => s + paise(a.amount), 0);
  const additions = { Overtime: autoOvertime + extra('overtime'), 'Additional Incentive': extra('incentive'),
    'Performance Bonus': extra('bonus'), Reimbursements: extra('reimbursement') };

  const ratio = earnedGross ? (earnedGross - lop) / earnedGross : 0;
  const deductions = {};
  if (lop) deductions['Loss of Pay'] = lop;
  if (late) deductions['Late Coming'] = late;
  if (early) deductions['Early Leaving'] = early;
  for (const [key, label] of Object.entries(DEDUCTIONS)) {
    const rule = latest.deductions?.[key];
    if (!rule || !employed.length || !ratio) continue;
    const base = rule.of === 'gross' ? earnedGross : earned.basic;
    deductions[label] = rule.type === 'percent' ? Math.round(base * ratio * rule.value / 100) : paise(rule.value);
  }
  const otherAdjust = extra('deduction');
  if (otherAdjust) deductions.Adjustments = otherAdjust;

  const sum = o => Object.values(o).reduce((a, b) => a + b, 0);
  const recovery = {};
  let available = Math.max(0, earnedGross + sum(additions) - sum(deductions));
  for (const a of advances) {
    const take = Math.min(paise(a.installment), paise(a.remaining), available);
    if (take > 0) { recovery[a.id] = rupees(take); available -= take; }
  }
  const advanceTotal = Object.values(recovery).reduce((s, v) => s + paise(v), 0);
  if (advanceTotal) deductions['Salary Advance Recovery'] = advanceTotal;

  const net = round(earnedGross + sum(additions) - sum(deductions), settings.rounding);
  const toList = entries => entries.filter(([, v]) => v).map(([label, v]) => ({ label, amount: rupees(v) }));
  return {
    monthlyGross: latest.gross, divisor, dailyRate: rupees(Math.round(daily)), calendarDays: total, employedDays: employed.length,
    lopDays, payableDays: Math.max(0, employed.length - lopDays), lateCount, earlyCount, overtimeMinutes, dayUnits,
    cuts: { absent: rupees(lop), late: rupees(late), early: rupees(early) },
    earnings: toList([...Object.entries(EARNINGS).map(([k, label]) => [label, earned[k]]), ...Object.entries(additions)]),
    deductions: toList(Object.entries(deductions)),
    gross: rupees(earnedGross), additions: rupees(sum(additions)), totalDeductions: rupees(sum(deductions)), net: rupees(net),
    advances: recovery, paymentMethod: latest.paymentMethod,
  };
};
export { datesBetween };
