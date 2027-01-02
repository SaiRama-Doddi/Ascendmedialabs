import React, { useState } from 'react';
import { CheckCircle2, Clock, Eye, IndianRupee, Search } from 'lucide-react';
import type { ClientProjectFinancial } from '../../services/portfolioService';

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;
const dmy = (d?: string) => (d ? d.split('-').reverse().join('-') : '');

interface Props {
  projects: ClientProjectFinancial[];
  onView: (p: ClientProjectFinancial) => void;
  onPay: (p: ClientProjectFinancial) => void;
}

/** A project is completed when nothing is left to collect; until then it is pending. */
const ProjectStatus = ({ projects, onView, onPay }: Props) => {
  const [tab, setTab] = useState<'pending' | 'completed'>('pending');
  const [search, setSearch] = useState('');

  const today = new Date().toLocaleDateString('en-CA'); // local YYYY-MM-DD
  const rows = projects.map(p => {
    const agreed = Number(p.agreedAmount) || 0;
    const paid = (Number(p.advanceReceived) || 0) + (Number(p.balancePaymentReceived) || 0);
    const paidOn = [p.advanceReceivedDate, ...(p.installments || []).map(i => i.date)].filter(Boolean).sort().pop();
    return { p, agreed, paid, due: Math.max(0, agreed - paid), paidOn };
  });
  const pending = rows.filter(r => r.due > 0).sort((a, b) => b.due - a.due);
  const completed = rows.filter(r => r.due === 0).sort((a, b) => (b.paidOn || '').localeCompare(a.paidOn || ''));

  const s = search.trim().toLowerCase();
  const list = (tab === 'pending' ? pending : completed).filter(({ p }) =>
    [p.clientName, p.projectName, p.requirement, p.clientNumber].some(v => (v || '').toLowerCase().includes(s)));

  const boxes = [
    { id: 'pending' as const, label: 'Pending projects', count: pending.length, note: `${inr(pending.reduce((n, r) => n + r.due, 0))} balance due`, Icon: Clock, tone: 'text-maroon' },
    { id: 'completed' as const, label: 'Completed projects', count: completed.length, note: `${inr(completed.reduce((n, r) => n + r.paid, 0))} collected`, Icon: CheckCircle2, tone: 'text-green-700' },
  ];

  return (
    <div className="flex flex-col gap-5 no-print">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {boxes.map(({ id, label, count, note, Icon, tone }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            aria-pressed={tab === id}
            className={`text-left bg-white rounded-2xl p-5 border-2 shadow-sm cursor-pointer transition-colors ${tab === id ? 'border-maroon' : 'border-transparent hover:border-maroon/30'}`}
          >
            <span className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${tone}`}><Icon size={16} /> {label}</span>
            <span className="block text-3xl font-bold mt-2">{count}</span>
            <span className="block text-xs text-ink/55 mt-1">{note}</span>
          </button>
        ))}
      </div>

      <div className="relative w-full md:w-80">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/30" />
        <input
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search client or project..."
          className="w-full bg-white border border-ink/10 rounded-xl pl-9 pr-3 py-2.5 text-xs focus:outline-none focus:border-maroon"
        />
      </div>

      {list.length === 0 ? (
        <p className="bg-white rounded-2xl p-10 text-center text-sm text-ink/45">
          {s ? 'No project matches your search.' : tab === 'pending' ? 'No pending projects. Everything is paid.' : 'No completed projects yet.'}
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {list.map(({ p, agreed, paid, due, paidOn }) => {
            const overdue = due > 0 && !!p.expectedClosureDate && p.expectedClosureDate < today;
            const percent = agreed > 0 ? Math.min(100, Math.round((paid / agreed) * 100)) : 100;
            return (
              <article key={p.id} data-card className="bg-white rounded-2xl p-5 border border-ink/5 shadow-sm flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold truncate" title={p.projectName || p.requirement}>{p.projectName || p.requirement || 'Project'}</h3>
                    <p className="text-xs text-ink/55 truncate">{p.clientName}{p.clientNumber ? ` · ${p.clientNumber}` : ''}</p>
                  </div>
                  <span className={`shrink-0 text-[11px] font-bold px-2 py-1 rounded-full ${due === 0 ? 'bg-green-50 text-green-700' : overdue ? 'bg-red-50 text-red-600' : 'bg-amber-50 text-amber-700'}`}>
                    {due === 0 ? 'Completed' : overdue ? 'Overdue' : 'Pending'}
                  </span>
                </div>

                <div className="h-2 rounded-full bg-ink/8 overflow-hidden" title={`${percent}% paid`}>
                  <div className={`h-full rounded-full ${due === 0 ? 'bg-green-600' : 'bg-maroon'}`} style={{ width: `${percent}%` }} />
                </div>

                <dl className="grid grid-cols-3 gap-2 text-xs">
                  <div><dt className="text-ink/45">Total</dt><dd className="font-bold">{inr(agreed)}</dd></div>
                  <div><dt className="text-ink/45">Paid</dt><dd className="font-bold text-green-700">{inr(paid)}</dd></div>
                  <div><dt className="text-ink/45">Balance</dt><dd className={`font-bold ${due > 0 ? 'text-maroon' : 'text-green-700'}`}>{inr(due)}</dd></div>
                </dl>

                <p className="text-[11px] text-ink/50">
                  {due === 0
                    ? (paidOn ? `Last payment ${dmy(paidOn)}` : 'Fully paid')
                    : (p.expectedClosureDate ? `Due by ${dmy(p.expectedClosureDate)}` : 'No end date set')}
                </p>

                <div className="flex gap-2 mt-auto">
                  <button onClick={() => onView(p)} className="flex-1 flex items-center justify-center gap-1.5 border border-ink/10 rounded-xl py-2 text-xs font-semibold hover:bg-cream cursor-pointer">
                    <Eye size={13} /> View
                  </button>
                  {due > 0 && (
                    <button onClick={() => onPay(p)} className="flex-1 flex items-center justify-center gap-1.5 bg-maroon text-white rounded-xl py-2 text-xs font-semibold hover:bg-maroon/90 cursor-pointer">
                      <IndianRupee size={13} /> Add payment
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default ProjectStatus;
