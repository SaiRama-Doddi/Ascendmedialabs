import React from 'react';
import { Briefcase, Mail, GraduationCap, Sparkles, ArrowRight, ExternalLink, AlertCircle } from 'lucide-react';

interface Props {
  projects: any[];
  brands: any[];
  inquiries: any[];
  registrations: any[];
  clientProjects: any[];
  categories: { name: string; count: number; percentage: number }[];
  go: (tab: any) => void;
}

const card = 'bg-white rounded-2xl border border-ink/8 shadow-[0_1px_3px_rgba(28,20,18,0.06)]';
const shortDate = (value: string) => new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

const AdminOverview = ({ projects, brands, inquiries, registrations, clientProjects, categories, go }: Props) => {
  const newLeads = inquiries.filter(i => i.status === 'new').length;
  const newStudents = registrations.filter(r => r.status === 'new').length;
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const limit = new Date(today);
  limit.setDate(limit.getDate() + 30);
  const renewals = clientProjects.filter(p => p.renewalDate && new Date(p.renewalDate) >= today && new Date(p.renewalDate) <= limit);

  const sorted = [...categories].sort((a, b) => b.count - a.count);
  const rest = sorted.slice(8).reduce((sum, c) => sum + c.count, 0);
  const bars = sorted.slice(0, 8).map(c => ({ name: c.name, count: c.count }));
  if (rest) bars.push({ name: `Other (${sorted.length - 8} categories)`, count: rest });
  const max = Math.max(1, ...bars.map(b => b.count));

  const stats = [
    { tab: 'projects', label: 'Portfolio projects', value: projects.length, sub: `${categories.length} categories`, Icon: Briefcase },
    { tab: 'brands', label: 'Partner brands', value: brands.length, sub: 'Logos on the website', Icon: Sparkles },
    { tab: 'inquiries', label: 'Inquiries', value: inquiries.length, sub: newLeads ? `${newLeads} awaiting reply` : 'All replied', Icon: Mail },
    { tab: 'edutech_reg', label: 'Course registrations', value: registrations.length, sub: newStudents ? `${newStudents} not contacted` : 'None pending', Icon: GraduationCap },
  ];

  return (
    <div className="flex flex-col gap-5">
      <section className="rounded-2xl bg-gradient-to-br from-[#2A1C19] via-[#4A2A25] to-[#A8574B] text-white p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <p className="text-[13px] text-white/65">{new Date().toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
          <h2 className="text-2xl md:text-3xl font-bold mt-1">{greeting}, Admin</h2>
          <p className="text-sm text-white/75 mt-2">
            {newLeads + newStudents > 0 ? `${newLeads} leads and ${newStudents} students are waiting to hear from you.` : 'You are all caught up.'}
          </p>
        </div>
        <button onClick={() => go('inquiries')} className="self-start md:self-auto flex items-center gap-2 bg-white text-ink rounded-xl px-5 py-3 text-[13px] font-bold hover:bg-cream cursor-pointer">
          Review leads <ArrowRight size={16} />
        </button>
      </section>

      <section className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {stats.map(({ tab, label, value, sub, Icon }) => (
          <button key={tab} onClick={() => go(tab)} className={`${card} p-5 text-left cursor-pointer transition-all hover:-translate-y-0.5 hover:shadow-md group`}>
            <div className="flex items-start justify-between gap-2">
              <span className="text-[13px] font-semibold text-ink/55">{label}</span>
              <span className="w-9 h-9 rounded-xl bg-maroon/10 text-maroon flex items-center justify-center shrink-0 group-hover:bg-maroon group-hover:text-white transition-colors"><Icon size={17} /></span>
            </div>
            <p className="text-3xl font-bold mt-1">{value}</p>
            <p className="text-xs text-ink/45 mt-1">{sub}</p>
          </button>
        ))}
      </section>

      {renewals.length > 0 && (
        <section className="rounded-2xl border border-amber-300/60 bg-amber-50 p-5">
          <h3 className="flex items-center gap-2 text-sm font-bold text-amber-900 mb-3"><AlertCircle size={16} /> Renewals due in the next 30 days</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {renewals.map(p => {
              const days = Math.max(0, Math.ceil((new Date(p.renewalDate).getTime() - today.getTime()) / 86400000));
              return (
                <div key={p.id} className="bg-white rounded-xl border border-amber-200 p-3 flex justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[13px] font-bold truncate">{p.domainName || 'No domain name'}</p>
                    <p className="text-xs text-ink/55 truncate">{p.clientName}{p.projectName ? ` · ${p.projectName}` : ''}</p>
                    <p className="text-xs font-semibold mt-1">₹{Number(p.serverAmount || 0).toLocaleString('en-IN')}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-amber-800">{days === 0 ? 'Today' : `In ${days} days`}</p>
                    <p className="text-[11px] text-ink/45 mt-1">{p.renewalDate}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className={`${card} p-6 lg:col-span-7`}>
          <h3 className="text-base font-bold">Projects by category</h3>
          <p className="text-xs text-ink/45 mb-5">Number of portfolio projects</p>
          {bars.length === 0 && <p className="py-10 text-center text-sm text-ink/45">No projects yet.</p>}
          <ul className="flex flex-col gap-3">
            {bars.map(bar => (
              <li key={bar.name} className="grid grid-cols-[minmax(0,10rem)_1fr_2rem] items-center gap-3 text-[13px]" title={`${bar.name}: ${bar.count}`}>
                <span className="truncate text-ink/70">{bar.name}</span>
                <span className="h-3"><span className="block h-full bg-maroon rounded-r" style={{ width: `${(bar.count / max) * 100}%` }} /></span>
                <span className="text-right font-bold tabular-nums">{bar.count}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${card} p-6 lg:col-span-5`}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-bold">Recent inquiries</h3>
            <button onClick={() => go('inquiries')} className="text-xs font-bold text-maroon hover:underline cursor-pointer">View all</button>
          </div>
          {inquiries.length === 0 && <p className="py-10 text-center text-sm text-ink/45">No inquiries yet.</p>}
          <div className="flex flex-col divide-y divide-ink/8">
            {inquiries.slice(0, 6).map(inq => (
              <button key={inq.id} onClick={() => go('inquiries')} className="flex items-center gap-3 py-3 text-left cursor-pointer hover:bg-cream/50 -mx-2 px-2 rounded-lg">
                <span className="w-10 h-10 rounded-full bg-maroon/10 text-maroon flex items-center justify-center font-bold shrink-0">{(inq.name || '?')[0].toUpperCase()}</span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-[13px] font-bold">
                    <span className="truncate">{inq.name}</span>
                    {inq.status === 'new' && <span className="text-[10px] bg-maroon/10 text-maroon rounded-full px-2 py-0.5">New</span>}
                  </span>
                  <span className="block text-xs text-ink/50 truncate">{inq.message}</span>
                </span>
                <span className="text-[11px] text-ink/40 shrink-0">{shortDate(inq.createdAt)}</span>
              </button>
            ))}
          </div>
        </section>
      </div>

      <section className={`${card} p-6`}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-bold">Project links</h3>
          <button onClick={() => go('projects')} className="text-xs font-bold text-maroon hover:underline cursor-pointer">Manage projects</button>
        </div>
        {projects.length === 0 && <p className="py-6 text-center text-sm text-ink/45">No projects yet.</p>}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {projects.map(p => (
            <a key={p.id} href={p.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-ink/8 p-2.5 hover:border-maroon/40 hover:bg-cream/40 group">
              <img src={p.image} alt="" loading="lazy" referrerPolicy="no-referrer" className="w-11 h-11 rounded-lg object-cover object-top bg-cream shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-[13px] font-bold truncate">{p.title}</span>
                <span className="block text-[11px] text-ink/45 truncate">{p.category}</span>
              </span>
              <ExternalLink size={13} className="text-ink/30 group-hover:text-maroon shrink-0" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
};

export default AdminOverview;
