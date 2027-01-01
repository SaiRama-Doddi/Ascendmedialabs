// One employee's salary for a month, worked out up to today. Used by the employee and by the admin.
import React from 'react';
import { money, dmy, time, hm, monthName, CODE_NAMES } from './api';
import { DataTable, Empty, card } from './ui';

export default function SalaryMonth({ data }: { data: { live: any; payroll: any } }) {
  const m = data.live;
  if (!m) return <div className={card}><Empty text="Salary is not set for this month. Ask HR to add the salary." /></div>;
  const whole = Math.max(1, m.periodGross);
  const parts: [string, number, string][] = [['Earned so far', m.earned, 'bg-emerald-600'], ['Cut so far', m.cut, 'bg-red-500'], ['Still to earn', m.remaining, 'bg-stone-300']];
  const Box = ({ label, value, note }: { label: string; value: React.ReactNode; note?: string }) => (
    <div className={`${card} p-4`}><p className="text-[12px] text-ink/50">{label}</p><p className="text-xl font-bold tabular-nums">{value}</p>{note && <p className="text-[11px] text-ink/45">{note}</p>}</div>
  );
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Box label="Monthly salary" value={money(m.monthly)} />
        <Box label="Per day" value={money(m.perDay)} note={`${m.periodDays} days in this salary month`} />
        <Box label="Earned so far" value={money(m.earned)} note={`${m.countedDays} days counted`} />
        <Box label="Expected at month end" value={money(m.expected)} note="If the remaining days are attended" />
      </div>
      <div className={`${card} p-4 flex flex-col gap-3`}>
        <div className="flex h-3 rounded-full overflow-hidden gap-0.5 bg-white">{parts.map(([label, v, color]) => v > 0 && <div key={label} className={color} style={{ width: `${v / whole * 100}%` }} title={`${label}: ${money(v)}`} />)}</div>
        <div className="flex flex-wrap gap-x-6 gap-y-1 text-[13px]">{parts.map(([label, v, color]) => <span key={label} className="flex items-center gap-2"><i className={`w-2.5 h-2.5 rounded-full ${color}`} />{label} <b>{money(v)}</b></span>)}</div>
        {m.cut > 0 && <p className="text-[12px] text-ink/60">Cut: absent / short days {money(m.cuts.absent)} · late coming {money(m.cuts.late)} · leaving early {money(m.cuts.early)}</p>}
        {data.payroll && <p className="text-[13px] border-t border-ink/8 pt-2">{monthName(m.month)} payroll: <b>{data.payroll.status}</b> · Net <b>{money(data.payroll.net)}</b> · Paid <b>{money(data.payroll.paid)}</b> · Balance to pay <b>{money(Math.max(0, data.payroll.net - data.payroll.paid))}</b></p>}
      </div>
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        {([['Present', m.present], ['Half days', m.halfDays], ['Absent', m.absent], ['Leave', m.leave], ['Late days', m.lateCount], ['Early days', m.earlyCount]] as [string, number][])
          .map(([label, v]) => <div key={label} className="rounded-xl bg-white border border-ink/8 p-3"><p className="text-lg font-bold">{v}</p><p className="text-[11px] text-ink/50">{label}</p></div>)}
      </div>
      {m.trackFrom > m.from && <p className="text-[12px] text-ink/50">Attendance is counted from {dmy(m.trackFrom)}. Earlier days with no record are paid.</p>}
      <DataTable search={false} pageSize={31} exportAs={`Salary days ${m.month}`} empty="No days counted yet." rows={[...m.days].reverse()} columns={[
        { label: 'Date', value: (d: any) => dmy(d.date) }, { label: 'Status', value: (d: any) => CODE_NAMES[d.code] || (d.code === '-' ? 'Not tracked' : d.code) },
        { label: 'Check in', value: (d: any) => time(d.firstIn) }, { label: 'Check out', value: (d: any) => time(d.lastOut) }, { label: 'Worked', value: (d: any) => hm(d.worked) },
        { label: 'Late (min)', value: (d: any) => d.late || (d.lateCovered ? `${d.lateCovered} covered` : '') }, { label: 'Early (min)', value: (d: any) => d.early || '' }, { label: 'Day cut', value: (d: any) => (d.cut ? money(d.cut) : '') }]} />
    </div>
  );
}
