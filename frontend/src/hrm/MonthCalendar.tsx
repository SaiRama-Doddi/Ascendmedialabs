import React from 'react';
import { CODE_NAMES, codeColor, hm, time, dmy } from './api';
import { card } from './ui';

export default function MonthCalendar({ days, onPick }: { days: any[]; onPick?: (day: any) => void }) {
  if (!days.length) return null;
  const pad = new Date(`${days[0].date}T00:00:00Z`).getUTCDay();
  return (
    <div className={`${card} p-3`}>
      <div className="grid grid-cols-7 gap-1 text-center">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => <span key={d} className="text-[11px] font-bold text-ink/40">{d}</span>)}
        {Array.from({ length: pad }, (_, i) => <span key={`p${i}`} />)}
        {days.map(d => (
          <button key={d.date} type="button" onClick={onPick ? () => onPick(d) : undefined}
            title={`${dmy(d.date)}: ${CODE_NAMES[d.code] || d.code}${d.holiday ? ` (${d.holiday})` : ''}${d.firstIn ? `, in ${time(d.firstIn)}, out ${time(d.lastOut)}, ${hm(d.worked)}` : ''}${d.pendingLeave ? ', leave pending' : ''}`}
            className={`min-h-12 rounded-lg border p-1 flex flex-col items-center justify-center ${codeColor(d.code)} ${d.pendingLeave ? 'border-dashed border-amber-500' : 'border-transparent'} ${onPick ? 'cursor-pointer' : 'cursor-default'}`}>
            <span className="text-[11px] opacity-70">{Number(d.date.slice(8))}</span>
            <span className="text-[11px] font-bold">{d.code === '-' ? (d.pendingLeave ? 'Req' : '·') : d.code}</span>
          </button>
        ))}
      </div>
      <p className="text-[11px] text-ink/50 mt-2">P present · A absent · HD half day · WFH home · H holiday · WO weekly off · MC missing check-out · PR pending · CL/SL/PL/LOP leave · dashed border = leave requested</p>
    </div>
  );
}
