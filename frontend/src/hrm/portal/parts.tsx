// Shared pieces of the employee portal: section cards, leave rings and the check-in card.
import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Play, Square, Coffee } from 'lucide-react';
import { hrm, time, hm, CODE_NAMES, lateNote, LATE_TONE } from '../api';
import { useFeedback, card } from '../ui';

export const Section = ({ title, to, link = 'View all', className = '', children }: { title: string; to?: string; link?: string; className?: string; children: React.ReactNode }) => (
  <section className={`${card} p-4 md:p-5 flex flex-col gap-3 ${className}`}>
    <div className="flex items-center justify-between gap-2">
      <h3 className="text-sm font-bold">{title}</h3>
      {to && <Link to={to} className="text-[12px] font-bold text-maroon hover:underline">{link}</Link>}
    </div>
    {children}
  </section>
);

// share of the allotted days still available
export const Ring = ({ value, total, size = 76, children }: { value: number; total: number; size?: number; children: React.ReactNode }) => {
  const part = total > 0 ? Math.max(0, Math.min(1, value / total)) * 360 : 0;
  return (
    <div className="rounded-full flex items-center justify-center shrink-0" style={{ width: size, height: size, background: `conic-gradient(var(--color-maroon) ${part}deg, #EFE7E3 0deg)` }}>
      <div className="rounded-full bg-white flex flex-col items-center justify-center leading-none" style={{ width: size - 14, height: size - 14 }}>{children}</div>
    </div>
  );
};

export const LeaveRings = ({ balances }: { balances: any[] }) => {
  const list = balances.filter(b => b.paid && (b.perMonth || b.credited || b.used));
  if (!list.length) return <p className="text-sm text-ink/45">No leave has been allotted yet. Please contact HR.</p>;
  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
      {list.map(b => (
        <div key={b.typeId} className="rounded-2xl border border-ink/8 p-3 flex flex-col items-center text-center gap-2">
          <Ring value={b.available} total={b.credited}><b className="text-xl">{b.available}</b><span className="text-[10px] text-ink/45">of {b.credited}</span></Ring>
          <p className="text-[12px] font-bold">{b.name}</p>
          <p className="text-[11px] text-ink/50">Used {b.used}{b.pending ? ` · Pending ${b.pending}` : ''}</p>
          {!!b.perMonth && <p className="text-[10px] text-ink/45">{b.perMonth} per month · unused carry forward</p>}
        </div>
      ))}
    </div>
  );
};

export const AttendanceCard = ({ initial, onChange }: { initial: any; onChange?: () => void }) => {
  const [t, setT] = useState(initial);
  const [offset, setOffset] = useState(initial.now - Date.now()); // the clock follows the server, not the device
  const [now, setNow] = useState(initial.now);
  const [busy, setBusy] = useState(false);
  const { run } = useFeedback();
  // newer figures from the server replace what the card holds
  useEffect(() => { setT(initial); setOffset(initial.now - Date.now()); }, [initial]);
  useEffect(() => { const i = setInterval(() => setNow(Date.now() + offset), 1000); return () => clearInterval(i); }, [offset]);
  const span = (list: any[], a: string, b: string) => list.reduce((s, x) => s + ((x[b] || now) - x[a]), 0);
  const breakMs = span(t.breaks, 'start_at', 'end_at');
  const worked = Math.max(0, span(t.punches, 'in_at', 'out_at') - Math.max(0, breakMs - t.paidBreakMinutes * 60000));
  const first = t.punches[0]?.in_at;
  const lastOut = t.state === 'out' ? t.punches.at(-1)?.out_at : null;
  const clock = async (action: string, done: string) => {
    setBusy(true);
    await run(async () => { const next = await hrm(`/me/attendance/clock/${action}`, 'POST', {}); setT(next); setOffset(next.now - Date.now()); onChange?.(); }, done);
    setBusy(false);
  };
  // the whole shift (work plus its break) from check-in, never before the shift ends; long breaks and late cover push it further
  const expected = first ? Math.max(t.shift.end, first + (t.shift.end - t.shift.start), first + t.shift.fullDayMinutes * 60000 + breakMs, t.day.coverBy || 0) : t.shift.end;
  const overtime = Math.max(0, worked / 60000 - t.shift.fullDayMinutes);
  const done = t.shift.fullDayMinutes ? Math.min(100, worked / 600 / t.shift.fullDayMinutes) : 0;
  const state = t.state === 'in' ? 'Working' : t.state === 'break' ? 'On break' : CODE_NAMES[t.day.code] || (t.day.code === '-' ? 'Not checked in' : t.day.code);
  const Item = ({ k, v }: { k: string; v: React.ReactNode }) => <div className="rounded-xl bg-[#F7F4F2] px-3 py-2"><p className="text-[11px] text-ink/50">{k}</p><p className="font-bold text-[13px]">{v}</p></div>;
  const action = 'flex justify-center gap-2 items-center rounded-xl py-3 font-bold text-sm cursor-pointer disabled:opacity-50';
  return (
    <section className={`${card} p-4 md:p-5 flex flex-col gap-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[12px] text-ink/50">{new Date(now).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Kolkata' })}</p>
          <p className="text-3xl font-bold tabular-nums">{new Date(now).toLocaleTimeString('en-IN', { hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase()}</p>
          <p className="text-[12px] text-ink/55">Shift {time(t.shift.start)} – {time(t.shift.end)}</p>
        </div>
        <span className={`rounded-full px-3 py-1 text-[12px] font-bold ${t.state === 'in' ? 'bg-emerald-100 text-emerald-800' : t.state === 'break' ? 'bg-amber-100 text-amber-800' : 'bg-stone-100 text-stone-600'}`}>{state}</span>
      </div>
      <div>
        <div className="flex justify-between text-[12px] mb-1"><span className="text-ink/55">Working time today</span><b className="tabular-nums">{new Date(worked).toISOString().slice(11, 19)}</b></div>
        <div className="h-2 rounded-full bg-[#EFE7E3] overflow-hidden"><div className="h-full bg-maroon rounded-full" style={{ width: `${done}%` }} /></div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        <Item k="Check in" v={time(first)} /><Item k="Check out" v={time(lastOut)} /><Item k="Expected check out" v={time(expected)} />
        <Item k="Break" v={hm(breakMs / 60000)} /><Item k="Late by" v={t.day.late ? `${t.day.late} min` : 'On time'} /><Item k="Overtime" v={hm(overtime)} />
      </div>
      {t.day.lateState && <p className={`rounded-xl text-[12px] font-semibold px-3 py-2 ${LATE_TONE[t.day.lateState as keyof typeof LATE_TONE]}`}>{lateNote(t.day)}</p>}
      <div className="grid grid-cols-2 gap-2">
        {t.state === 'out'
          ? <button type="button" disabled={busy} onClick={() => clock('check-in', 'Checked in')} className={`${action} col-span-2 bg-maroon text-white`}><Play size={17} />Check In</button>
          : <>
            <button type="button" disabled={busy} onClick={() => clock(t.state === 'break' ? 'break-end' : 'break-start', t.state === 'break' ? 'Break ended' : 'Break started')} className={`${action} border border-ink/12 bg-white`}><Coffee size={17} />{t.state === 'break' ? 'End Break' : 'Start Break'}</button>
            <button type="button" disabled={busy} onClick={() => clock('check-out', 'Checked out')} className={`${action} bg-maroon text-white`}><Square size={15} />Check Out</button>
          </>}
      </div>
    </section>
  );
};
