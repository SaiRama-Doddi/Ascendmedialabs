// Login History > Day view: one card per employee with the day's times, and the details in a popup.
import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { hrm, query, dmy, time, hm, today, thisMonth, CODE_NAMES, upTo } from '../api';
import { Button, Badge, Load, useLoad, useFeedback, DataTable, Modal, ExportButtons, Empty, card } from '../ui';
import { Avatar } from './Employees';
import { useStaff } from './context';

const shift = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
const status = (code: string) => (code === '-' ? 'Not marked' : CODE_NAMES[code] || code);
const tone = (code: string) => (['P', 'WFH', 'OD'].includes(code) ? 'bg-emerald-100 text-emerald-800' : code === 'A' ? 'bg-red-100 text-red-700' : ['HD', 'MC', 'PR'].includes(code) ? 'bg-amber-100 text-amber-800' : 'bg-stone-100 text-stone-600');
const signIn = (day: any) => day.sessions[0]?.login_at;
const signedIn = (day: any) => day.sessions.some((s: any) => s.status === 'Active');
const signOut = (day: any) => (signedIn(day) ? 'Still signed in' : time(Math.max(0, ...day.sessions.map((s: any) => s.logout_at || s.last_seen)) || null));
const totals = (days: any[]) => ({
  present: days.filter(d => d.checkIn).length, worked: days.reduce((s, d) => s + d.worked, 0), breaks: days.reduce((s, d) => s + d.breaks, 0),
  late: days.filter(d => d.late > 0).length, early: days.filter(d => d.early > 0).length, signIns: days.reduce((s, d) => s + d.sessions.length, 0),
});
const Tile = ({ label, value }: { label: string; value: React.ReactNode }) => <div className="rounded-xl bg-[#F7F4F2] p-3"><p className="text-lg font-bold whitespace-nowrap">{value}</p><p className="text-[11px] text-ink/50">{label}</p></div>;

const Details = ({ person, onRevoke }: { person: any; onRevoke?: (s: any) => void }) => {
  const t = totals(person.days);
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
        <Tile label="Days checked in" value={t.present} /><Tile label="Total worked" value={hm(t.worked)} /><Tile label="Total break" value={hm(t.breaks)} />
        <Tile label="Late days" value={t.late} /><Tile label="Early days" value={t.early} /><Tile label="Portal logins" value={t.signIns} />
      </div>
      <DataTable search={false} exportAs={`${person.code} login details`} empty="No days in this period." rows={[...person.days].reverse()} columns={[
        { label: 'Date', value: (d: any) => dmy(d.date), render: (d: any) => <span className="font-semibold whitespace-nowrap">{dmy(d.date)}</span> },
        { label: 'Status', value: (d: any) => status(d.code), render: (d: any) => <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${tone(d.code)}`}>{status(d.code)}</span> },
        { label: 'In – Out', value: (d: any) => `${time(d.checkIn)} – ${time(d.checkOut)}`, render: (d: any) => <span className="whitespace-nowrap">{time(d.checkIn)} – {time(d.checkOut)}</span> },
        { label: 'Worked', value: (d: any) => hm(d.worked), render: (d: any) => <span className="whitespace-nowrap">{hm(d.worked)}</span> },
        { label: 'Late / Early', value: (d: any) => [d.late && `Late ${d.late} min`, d.early && `Early ${d.early} min`].filter(Boolean).join(', ') },
        { label: 'Portal login – logout', value: (d: any) => (d.sessions.length ? `${time(signIn(d))} – ${signOut(d)}` : '—') },
      ]} />
      {person.days.some((d: any) => d.sessions.length) && (
        <div className="flex flex-col gap-2">
          <h3 className="text-sm font-bold">Devices used</h3>
          {person.days.flatMap((d: any) => d.sessions).reverse().map((s: any) => (
            <div key={s.id} className="flex flex-wrap items-center gap-3 rounded-xl border border-ink/8 px-3 py-2 text-[12px]">
              <b>{dmy(s.login_at)} {time(s.login_at)}</b><span className="text-ink/60" title={`IP address: ${s.ip}`}>{s.browser} · {s.os} · {s.device}</span>
              <span className="ml-auto flex items-center gap-2"><Badge>{s.status}</Badge>{onRevoke && s.status === 'Active' && <Button small kind="danger" onClick={() => onRevoke(s)}>Revoke</Button>}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default function DayLogins() {
  const { can, departmentOptions } = useStaff();
  const { run, confirm } = useFeedback();
  const [mode, setMode] = useState<'day' | 'range'>('day');
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [department, setDepartment] = useState('');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<number | null>(null);
  const end = mode === 'day' ? from : to;
  const state = useLoad<any>(() => hrm(`/admin/logins/days${query({ from, to: end, department })}`), [from, end, department]);
  const quick: [string, 'day' | 'range', string, string][] = [['Today', 'day', today(), today()], ['Yesterday', 'day', shift(today(), -1), shift(today(), -1)],
    ['This week', 'range', shift(today(), -((new Date(`${today()}T00:00:00Z`).getUTCDay() + 6) % 7)), today()], ['This month', 'range', `${thisMonth()}-01`, today()]];
  const pick = (m: 'day' | 'range', f: string, t: string) => { setMode(m); setFrom(f); setTo(t); };
  const revoke = async (s: any) => { if (await confirm('Sign this employee out of that device?')) run(async () => { await hrm(`/admin/logins/${s.id}/revoke`, 'POST', {}); state.reload(); }, 'Signed out'); };
  const tab = (on: boolean) => `rounded-lg px-3 py-1.5 text-[12px] font-bold cursor-pointer ${on ? 'bg-white text-maroon shadow-sm' : 'text-ink/55'}`;
  return (
    <div className="flex flex-col gap-3">
      <div className={`${card} p-3 flex flex-wrap items-center gap-2`}>
        <div className="flex gap-1 bg-[#F6F4F2] rounded-xl p-1">
          <button type="button" className={tab(mode === 'day')} onClick={() => { setMode('day'); setTo(from); }}>Single date</button>
          <button type="button" className={tab(mode === 'range')} onClick={() => setMode('range')}>Date to date</button>
        </div>
        {mode === 'day' ? (
          <div className="flex items-center gap-1">
            <Button small kind="ghost" aria-label="Previous day" onClick={() => setFrom(shift(from, -1))}><ChevronLeft size={14} /></Button>
            <input type="date" aria-label="Date" value={from} max={today()} onChange={e => e.target.value && setFrom(upTo(e.target.value))} className="px-2 py-1.5 text-sm" />
            <Button small kind="ghost" aria-label="Next day" disabled={from >= today()} onClick={() => setFrom(shift(from, 1))}><ChevronRight size={14} /></Button>
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <input type="date" aria-label="From date" value={from} max={to} onChange={e => e.target.value && setFrom(upTo(e.target.value))} className="px-2 py-1.5 text-sm" />
            <span className="text-xs text-ink/45">to</span>
            <input type="date" aria-label="To date" value={to} min={from} max={today()} onChange={e => e.target.value && setTo(upTo(e.target.value))} className="px-2 py-1.5 text-sm" />
          </div>
        )}
        {quick.map(([label, m, f, t]) => <Button key={label} small kind={mode === m && from === f && end === t ? 'primary' : 'ghost'} onClick={() => pick(m, f, t)}>{label}</Button>)}
        <select aria-label="Department" value={department} onChange={e => setDepartment(e.target.value)} className="px-2 py-1.5 text-sm">
          <option value="">All departments</option>{departmentOptions.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
        <input aria-label="Search employee" placeholder="Search name or ID" value={search} onChange={e => setSearch(e.target.value)} className="px-3 py-1.5 text-sm" />
      </div>
      <Load state={state}>{d => {
        const rows = d.rows.filter((r: any) => `${r.name} ${r.code}`.toLowerCase().includes(search.toLowerCase()));
        const single = d.from === d.to;
        const person = d.rows.find((r: any) => r.id === open);
        return (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-bold">{single ? dmy(d.from) : `${dmy(d.from)} to ${dmy(d.to)}`} · {rows.filter((r: any) => r.days.some((x: any) => x.checkIn || x.sessions.length)).length} of {rows.length} employees logged in</p>
              <ExportButtons title={`Login details ${d.from} ${d.to}`} columns={['Employee ID', 'Name', 'Date', 'Status', 'Check in', 'Check out', 'Worked', 'Portal login', 'Portal logout']}
                rows={rows.flatMap((r: any) => r.days.map((x: any) => [r.code, r.name, dmy(x.date), status(x.code), time(x.checkIn), time(x.checkOut), hm(x.worked), time(signIn(x)), x.sessions.length ? signOut(x) : '—']))} />
            </div>
            {!rows.length && <div className={card}><Empty text="No employees found." /></div>}
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
              {rows.map((r: any) => {
                const day = single ? r.days[0] : null;
                const t = totals(r.days);
                return (
                  <button key={r.id} type="button" onClick={() => setOpen(r.id)} className={`${card} p-4 text-left flex flex-col gap-3 cursor-pointer hover:border-maroon/50`}>
                    <div className="flex items-center gap-3">
                      <Avatar id={r.photoId} crop={r.photoCrop} name={r.name} size={44} />
                      <div className="min-w-0 flex-1"><p className="font-bold truncate">{r.name}</p><p className="text-[11px] text-ink/50 truncate">{[r.code, r.designation].filter(Boolean).join(' · ')}</p></div>
                      {day && <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${tone(day.code)}`}>{status(day.code)}</span>}
                    </div>
                    {single ? (day ? (
                      <>
                        <div className="grid grid-cols-3 gap-2"><Tile label="Check in" value={time(day.checkIn)} /><Tile label="Check out" value={time(day.checkOut)} /><Tile label="Worked" value={hm(day.worked)} /></div>
                        <p className="text-[12px] text-ink/55">{day.sessions.length ? <>Portal login <b className="text-ink">{time(signIn(day))}</b> · logout <b className={signedIn(day) ? 'text-emerald-700' : 'text-ink'}>{signOut(day)}</b></> : 'Did not log in to the portal'}</p>
                      </>
                    ) : <p className="text-[12px] text-ink/45">Not joined yet, or a future date.</p>) : (
                      <div className="grid grid-cols-3 gap-2"><Tile label="Days checked in" value={t.present} /><Tile label="Total worked" value={hm(t.worked)} /><Tile label="Late days" value={t.late} /></div>
                    )}
                  </button>
                );
              })}
            </div>
            {person && <Modal wide title={`${person.name} (${person.code})`} onClose={() => setOpen(null)}><Details person={person} onRevoke={can('logins.manage') ? revoke : undefined} /></Modal>}
          </>
        );
      }}</Load>
    </div>
  );
}
