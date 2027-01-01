// Payroll > Live salary and Salary rules.
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { hrm, money, thisMonth, upTo } from '../api';
import { Load, useLoad, useFeedback, DataTable, Fields, Field, Values, Button, Modal, card } from '../ui';
import SalaryMonth from '../SalaryMonth';
import { useStaff } from './context';

const MonthDetail = ({ id, month }: { id: number; month: string }) => {
  const state = useLoad<any>(() => hrm(`/admin/payroll/live/${id}?month=${month}`), [id, month]);
  return <Load state={state}>{d => <SalaryMonth data={d} />}</Load>;
};

export const LiveSalary = () => {
  const [month, setMonth] = useState(thisMonth());
  const [open, setOpen] = useState<any>(null);
  const state = useLoad<any>(() => hrm(`/admin/payroll/live?month=${month}`), [month]);
  const n = (key: string) => (r: any) => (r.live ? money(r.live[key]) : '—');
  const c = (key: string) => (r: any) => (r.live ? r.live[key] : '—');
  return (
    <div className="flex flex-col gap-3">
      <input type="month" aria-label="Salary month" value={month} max={thisMonth()} onChange={e => e.target.value && setMonth(upTo(e.target.value, thisMonth()))} className="self-start px-3 py-1.5 text-sm" />
      <Load state={state}>{d => <DataTable exportAs={`Live salary ${month}`} empty="No employees yet." rows={d.rows}
        columns={[{ label: 'Employee', value: (r: any) => `${r.name} (${r.code})` }, { label: 'Monthly', value: n('monthly') }, { label: 'Per day', value: n('perDay') }, { label: 'Present', value: c('present') }, { label: 'Absent', value: c('absent') },
          { label: 'Late', value: c('lateCount') }, { label: 'Early', value: c('earlyCount') }, { label: 'Cut', value: n('cut') }, { label: 'Earned so far', value: n('earned') }, { label: 'Still to earn', value: n('remaining') }, { label: 'Expected', value: n('expected') }]}
        actions={(r: any) => <Button small kind="ghost" onClick={() => setOpen(r)}>Day-wise</Button>} />}</Load>
      {open && <Modal wide title={`${open.name} (${open.code})`} onClose={() => setOpen(null)}><MonthDetail id={open.id} month={month} /></Modal>}
    </div>
  );
};

const cutFields = (v: Values, who: 'late' | 'early', title: string, every: string, days: string): Field[] => [
  { name: `h_${who}`, label: title, type: 'heading' },
  { name: `${who}Enabled`, label: `Cut salary for ${who === 'late' ? 'late coming' : 'leaving early'}`, type: 'checkbox', full: true },
  ...(v[`${who}Enabled`] ? [
    { name: `${who}Free`, label: 'Free times per month (no cut)', type: 'number' },
    { name: every, label: 'After that, for every how many times', type: 'number' },
    { name: `${who}CutType`, label: 'Cut', type: 'select', options: [['days', 'Days of salary'], ['amount', 'Fixed amount ₹']] },
    v[`${who}CutType`] === 'amount' ? { name: `${who}CutAmount`, label: 'Amount to cut (₹)', type: 'number' } : { name: days, label: 'Days to cut (0.5 = half day)', type: 'number' },
  ] as Field[] : []),
];

export const SalaryRules = () => {
  const { can, lookups, base } = useStaff();
  const { run } = useFeedback();
  const [draft, setDraft] = useState<Values>({});
  const state = useLoad<any>(() => hrm('/admin/org/settings'), []);
  return (
    <Load state={state}>{d => {
      const v: Values = { ...d.settings.payroll, ...draft };
      const fields: Field[] = [
        { name: 'h_day', label: 'Per day salary', type: 'heading' },
        { name: 'divisor', label: 'Monthly salary is divided by', type: 'select', options: [['calendar', 'Days in that month (28 / 30 / 31)'], ['working', 'Working days'], ['fixed30', 'Always 30'], ['fixed26', 'Always 26'], ['custom', 'Custom number']] },
        ...(v.divisor === 'custom' ? [{ name: 'customDivisor', label: 'Custom number', type: 'number' } as Field] : []),
        { name: 'h_hours', label: 'Absent and short days', type: 'heading' },
        { name: 'lopEnabled', label: 'Cut salary for absent days and unpaid leave', type: 'checkbox', full: true },
        { name: 'halfDayEnabled', label: 'Cut salary when full working hours are not completed', type: 'checkbox', full: true },
        ...(v.halfDayEnabled ? [{ name: 'shortMode', label: 'A short day cuts', type: 'select', options: [['half', 'Half day salary'], ['minutes', 'Only the missing time']], hint: 'Below the half-day hours it is always a full-day cut' } as Field] : []),
        { name: 'h_cover', label: 'Making up a late login', type: 'heading' },
        { name: 'lateCover', label: 'A late login is covered if the employee works that many minutes after the shift ends', type: 'checkbox', full: true },
        ...cutFields(v, 'late', 'Late login', 'latesPerDeduction', 'lateDeductionDays'),
        ...cutFields(v, 'early', 'Early logout', 'earliesPerDeduction', 'earlyDeductionDays'),
        ...(v.earlyEnabled ? [{ name: 'earlyGraceMinutes', label: 'Ignore leaving early up to (minutes)', type: 'number' } as Field] : []),
      ];
      const shifts = lookups.shifts.filter(s => s.active);
      return (
        <div className="grid lg:grid-cols-3 gap-4 items-start">
          <form className={`${card} p-5 lg:col-span-2 flex flex-col gap-4`} onSubmit={e => { e.preventDefault(); run(async () => { await hrm('/admin/org/settings/payroll', 'PUT', v); setDraft({}); state.reload(); }, 'Salary rules saved'); }}>
            <Fields fields={fields} values={v} onChange={(n, x) => setDraft(o => ({ ...o, [n]: x }))} />
            {can('settings.manage') && <Button type="submit" className="self-start">Save rules</Button>}
          </form>
          <section className={`${card} p-5 flex flex-col gap-3 text-[13px]`}>
            <h3 className="text-sm font-bold">Working hours</h3>
            {shifts.map(s => (
              <div key={s.id} className="rounded-xl bg-[#F7F4F2] p-3"><p className="font-bold">{s.name}: {s.start_time} – {s.end_time}</p>
                <p className="text-ink/60">Full day {Number(s.full_day_minutes) / 60}h work + {s.break_minutes} min break</p>
                <p className="text-ink/60">Late after {s.grace_minutes} min · half day below {Number(s.full_day_minutes) / 60}h, absent below {Number(s.half_day_minutes) / 60}h</p></div>
            ))}
            <Link to={`${base}/shifts`} className="font-bold text-maroon">Change timings and grace time</Link>
            <p className="text-xs text-ink/50">The {shifts[0]?.grace_minutes ?? 10} minutes of grace also forgives a slightly short day. Approved or finalized payroll keeps its old figures.</p>
          </section>
        </div>
      );
    }}</Load>
  );
};
