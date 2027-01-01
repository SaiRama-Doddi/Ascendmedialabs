import React, { useState } from 'react';
import { dmy } from '../api';
import { Button, Badge, card } from '../ui';
import { Avatar } from './Employees';

const WAITING = ['Pending', 'Cancellation Requested'];
const Box = ({ label, value, tone = '' }: { label: string; value: React.ReactNode; tone?: 'red' | 'maroon' | '' }) => (
  <div className={`rounded-xl px-2 py-2 text-center ${tone === 'red' ? 'bg-red-50 text-red-700' : tone === 'maroon' ? 'bg-maroon/10 text-maroon' : 'bg-[#F7F4F2]'}`}>
    <p className="text-lg font-bold leading-tight">{value}</p><p className="text-[10px] opacity-60">{label}</p>
  </div>
);

// One card per request, with the employee's leave balance on it
const RequestCards = ({ rows, actions }: { rows: any[]; actions: (r: any) => React.ReactNode }) => {
  const waiting = rows.filter(r => WAITING.includes(r.status));
  const [filter, setFilter] = useState(waiting.length ? 'Waiting' : 'All');
  const [search, setSearch] = useState('');
  const groups: Record<string, any[]> = {
    Waiting: waiting, Approved: rows.filter(r => r.status === 'Approved'),
    'Rejected / cancelled': rows.filter(r => ['Rejected', 'Cancelled'].includes(r.status)), All: rows,
  };
  const list = groups[filter].filter(r => `${r.code} ${r.name}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2 items-center">
        {Object.entries(groups).map(([name, items]) => <Button key={name} small kind={filter === name ? 'primary' : 'ghost'} onClick={() => setFilter(name)}>{name} ({items.length})</Button>)}
        <input aria-label="Search employee" placeholder="Search name or ID…" value={search} onChange={e => setSearch(e.target.value)} className="px-3 py-1.5 text-sm" />
      </div>
      {!list.length && <p className="text-sm text-ink/45">{filter === 'Waiting' ? 'No requests are waiting for you.' : 'No leave requests.'}</p>}
      <div className="grid xl:grid-cols-2 gap-3 items-start">
        {list.map(r => {
          const days = Number(r.days);
          const b = r.balance;
          return (
            <article key={r.id} data-card className={`${card} p-4 flex flex-col gap-3`}>
              <div className="flex items-center gap-3">
                <Avatar id={r.photo_id} crop={r.photo_crop} name={r.name} size={44} />
                <div className="flex-1 min-w-0"><p className="font-bold truncate">{r.name}</p><p className="text-xs text-ink/50">{r.code}</p></div>
                <Badge>{r.status}</Badge>
              </div>
              <div>
                <p className="text-sm font-bold">{r.type_name} · {days} day(s){r.half ? ` (${r.half} half)` : ''}</p>
                <p className="text-[13px] text-ink/70">{dmy(r.from_date)}{r.to_date !== r.from_date && ` to ${dmy(r.to_date)}`}</p>
                <p className="text-[13px] text-ink/55 break-words">Reason: {r.reason}</p>
                {r.comment && <p className="text-[12px] text-ink/45">Comment: {r.comment}</p>}
                {!!r.file_id && <a className="text-[12px] font-bold text-maroon" href={`/api/hrm/admin/files/${r.file_id}`} target="_blank" rel="noreferrer">View document</a>}
              </div>
              {b ? (
                <div className="flex flex-col gap-2">
                  <p className="text-[11px] font-bold text-ink/50">{r.type_name} balance {b.year}{b.perMonth !== null && ` · ${b.perMonth} per month`}</p>
                  <div className="grid grid-cols-3 gap-2">
                    <Box label="Total given" value={b.total} />
                    <Box label="Already used" value={b.used} />
                    {r.status === 'Pending' ? <>
                      <Box label="Has now" value={b.have} tone="maroon" />
                      <Box label="Asking" value={days} />
                      <Box label="Left if approved" value={Math.max(0, Math.round((b.have - days) * 100) / 100)} />
                      <Box label="Unpaid (salary cut)" value={r.unpaid} tone={r.unpaid ? 'red' : ''} />
                    </> : <>
                      <Box label="Left now" value={b.left} tone="maroon" />
                      {!!r.unpaid && <Box label="Unpaid (salary cut)" value={r.unpaid} tone="red" />}
                    </>}
                  </div>
                  {r.status === 'Pending' && r.unpaid > 0 && <p className="text-[12px] font-semibold text-red-700">Asking for more than the balance: {r.unpaid} day(s) will be cut from salary.</p>}
                  {r.status === 'Pending' && waiting.some(o => o.id !== r.id && o.status === 'Pending' && o.employee_id === r.employee_id && o.leave_type_id === r.leave_type_id) &&
                    <p className="text-[12px] font-semibold text-amber-700">This employee has another waiting request for the same leave. The balance goes to whichever you approve first.</p>}
                  {b.otherPending > 0 && <p className="text-[11px] text-ink/50">{b.otherPending} more day(s) are held by other waiting requests.</p>}
                </div>
              ) : <p className="rounded-xl bg-red-50 text-red-700 text-[12px] font-semibold px-3 py-2">Unpaid leave: all {days} day(s) are cut from salary.</p>}
              {r.others.length > 0 && <p className="text-[11px] text-ink/50">Other balances: {r.others.map((o: any) => `${o.name} ${o.available}`).join(' · ')}</p>}
              {WAITING.includes(r.status) && <div className="flex flex-wrap gap-2">{actions(r)}</div>}
            </article>
          );
        })}
      </div>
    </div>
  );
};
export default RequestCards;
