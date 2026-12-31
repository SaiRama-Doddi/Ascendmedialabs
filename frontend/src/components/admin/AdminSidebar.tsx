import React, { useState } from 'react';
import { Menu, X, LogOut, ExternalLink, LayoutDashboard, Briefcase, Sparkles, Mail, GraduationCap, User, Settings, Lock, Users } from 'lucide-react';

const GROUPS = [
  { label: 'Workspace', items: [{ id: 'overview', name: 'Overview', Icon: LayoutDashboard }] },
  { label: 'Website content', items: [{ id: 'projects', name: 'Projects', Icon: Briefcase }, { id: 'brands', name: 'Partner Brands', Icon: Sparkles }] },
  { label: 'People', items: [{ id: 'inquiries', name: 'Leads & Inquiries', Icon: Mail }, { id: 'edutech_reg', name: 'Registrations', Icon: GraduationCap }] },
  { label: 'Business', items: [{ id: 'hrm', name: 'HRM', Icon: Users }, { id: 'account', name: 'Accounts', Icon: User }, { id: 'settings', name: 'Settings', Icon: Settings }] },
];

export const PAGE_META: Record<string, { title: string; hint: string }> = {
  overview: { title: 'Overview', hint: 'Your agency at a glance' },
  projects: { title: 'Projects', hint: 'Portfolio shown on the website' },
  brands: { title: 'Partner Brands', hint: 'Logos shown on the website' },
  inquiries: { title: 'Leads & Inquiries', hint: 'Messages from the contact form' },
  edutech_reg: { title: 'Course Registrations', hint: 'Edutech student signups' },
  account: { title: 'Accounts', hint: 'Ledger, expenses, income and invoices' },
  settings: { title: 'Settings', hint: 'Agency details' },
};

interface Props {
  active: string;
  badges: Record<string, number>;
  email?: string | null;
  locked: boolean;
  siteUrl: string;
  onSelect: (id: string) => void;
  onLogout: () => void;
}

const AdminSidebar = ({ active, badges, email, locked, siteUrl, onSelect, onLogout }: Props) => {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div className="md:hidden flex items-center justify-between bg-[#1C1412] text-white px-4 py-3 shrink-0">
        <span className="text-sm font-bold">Ascend Media Labs</span>
        <button onClick={() => setOpen(true)} aria-label="Open menu" className="p-2 cursor-pointer"><Menu size={20} /></button>
      </div>

      {open && <div onClick={() => setOpen(false)} className="md:hidden fixed inset-0 bg-black/50 z-30" />}

      <aside
        className={`fixed md:static inset-y-0 left-0 z-40 w-64 h-full shrink-0 bg-[#1C1412] text-white flex-col ${open ? 'flex' : 'hidden md:flex'}`}
      >
        <div className="flex items-center gap-3 px-5 py-5 border-b border-white/10">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#D07A6C] to-[#8F4338] flex items-center justify-center font-bold text-lg shrink-0">A</div>
          <div className="flex-1">
            <p className="text-sm font-bold leading-tight">Ascend</p>
            <p className="text-[11px] text-white/55 leading-tight">Media Labs · Admin</p>
          </div>
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="md:hidden p-1 cursor-pointer"><X size={18} /></button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 flex flex-col gap-5">
          {GROUPS.map(group => (
            <div key={group.label}>
              <p className="px-3 mb-1.5 text-[11px] font-semibold text-white/40">{group.label}</p>
              <div className="flex flex-col gap-1">
                {group.items.map(({ id, name, Icon }) => {
                  const isActive = active === id;
                  return (
                    <button
                      key={id}
                      onClick={() => { setOpen(false); onSelect(id); }}
                      aria-current={isActive ? 'page' : undefined}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-left transition-colors cursor-pointer ${
                        isActive ? 'bg-maroon text-white shadow-lg shadow-black/30' : 'text-white/70 hover:bg-white/8 hover:text-white'
                      }`}
                    >
                      <Icon size={17} className="shrink-0" />
                      <span className="flex-1 truncate">{name}</span>
                      {id === 'account' && locked && <Lock size={13} className="text-white/40" />}
                      {badges[id] > 0 && (
                        <span className={`min-w-6 text-center text-[11px] font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white text-maroon' : 'bg-maroon text-white'}`}>
                          {badges[id]}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-white/10 flex flex-col gap-2">
          <a href={siteUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-white/70 hover:bg-white/8 hover:text-white">
            <ExternalLink size={16} /> View live website
          </a>
          <div className="flex items-center gap-3 rounded-xl bg-white/6 p-3">
            <div className="w-9 h-9 rounded-full bg-white/10 flex items-center justify-center text-sm font-bold shrink-0">
              {email ? email[0].toUpperCase() : 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold">Administrator</p>
              <p className="text-[11px] text-white/50 truncate" title={email || ''}>{email}</p>
            </div>
            <button onClick={onLogout} title="Sign out" aria-label="Sign out" className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/10 cursor-pointer">
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default AdminSidebar;
