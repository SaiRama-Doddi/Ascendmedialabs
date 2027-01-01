// HRM management: /admin/hrm (website admin) and /employee/manage (HR, payroll and department staff).
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import { hrm } from './api';
import { onLive } from './live';
import { FeedbackProvider, Skeleton } from './ui';
import { LayoutDashboard, Users, Clock, Wallet, Megaphone, BarChart3, Settings as Cog } from 'lucide-react';
import { StaffContext, Staff } from './admin/context';
import Overview from './admin/Overview';
import Employees from './admin/Employees';
import Attendance from './admin/Attendance';
import Leave from './admin/Leave';
import Payroll from './admin/Payroll';
import { LiveSalary, SalaryRules } from './admin/SalaryAdmin';
import { Holidays, Shifts, Departments } from './admin/Org';
import { Logins, AllDocuments, IdCards, Announcements, Reports, Settings } from './admin/Misc';
import NotificationBell from './NotificationBell';
import AdminSidebar from '../components/admin/AdminSidebar';
import { auth, signOut } from '../services/auth';
import '../admin.css';

const TABS: [string, string, string, React.ReactNode][] = [
  ['overview', 'Overview', 'overview.view', <Overview />], ['employees', 'Employees', 'employees.view', <Employees />], ['logins', 'Login History', 'logins.view', <Logins />],
  ['attendance', 'Attendance', 'attendance.view', <Attendance />], ['leave', 'Leave', 'leave.view', <Leave />], ['payroll', 'Approve & Pay', 'payroll.view', <Payroll key="p" mode="payroll" />],
  ['live', 'Live Salary', 'payroll.view', <LiveSalary />], ['rules', 'Salary Rules', 'settings.view', <SalaryRules />],
  ['salary', 'Calculate Salary', 'payroll.view', <Payroll key="s" mode="calculate" />], ['holidays', 'Holidays', 'holidays.view', <Holidays />], ['shifts', 'Shifts', 'shifts.view', <Shifts />],
  ['departments', 'Departments', 'departments.view', <Departments />], ['documents', 'Documents', 'documents.view', <AllDocuments />], ['idcards', 'ID Cards', 'idcards.view', <IdCards />],
  ['announcements', 'Announcements', 'announcements.view', <Announcements />], ['reports', 'Reports', 'reports.view', <Reports />], ['settings', 'Settings', 'settings.view', <Settings />],
];

// Main menu; a section with several pages shows them in a second row
const GROUPS: [string, any, string[]][] = [
  ['Dashboard', LayoutDashboard, ['overview']],
  ['Employees', Users, ['employees', 'departments', 'documents', 'idcards', 'logins']],
  ['Time & Leave', Clock, ['attendance', 'leave', 'holidays', 'shifts']],
  ['Payroll', Wallet, ['live', 'salary', 'payroll', 'rules']],
  ['Announcements', Megaphone, ['announcements']],
  ['Reports', BarChart3, ['reports']],
  ['Settings', Cog, ['settings']],
];

export default function HrmApp() {
  const { tab = 'overview' } = useParams();
  const { pathname } = useLocation();
  const go = useNavigate();
  const isAdmin = pathname.startsWith('/admin');
  const base = isAdmin ? '/admin/hrm' : '/employee/manage';
  const [who, setWho] = useState<Omit<Staff, 'lookups' | 'reloadLookups' | 'base'> | null>(null);
  const [lookups, setLookups] = useState<Staff['lookups'] | null>(null);
  const [error, setError] = useState('');
  const reloadLookups = useCallback(() => { hrm('/admin/org/lookups').then(setLookups).catch(e => setError(e.message)); }, []);

  useEffect(() => {
    hrm('/admin/whoami').then(w => {
      // the website admin always uses /admin/hrm
      if (!isAdmin && w.actor.role === 'super_admin') return go('/admin/hrm', { replace: true });
      setWho(w);
      reloadLookups();
    }).catch(e => (/log in/i.test(e.message) ? go(isAdmin ? '/admin/login' : '/employee', { replace: true }) : setError(e.message)));
  }, [isAdmin]);

  useEffect(() => onLive(() => { hrm('/admin/org/lookups').then(setLookups).catch(() => {}); }), []);

  const can = (p: string) => !!who && (who.actor.permissions.includes('*') || who.actor.permissions.includes(p));
  const tabs = TABS.filter(t => can(t[2]));
  const current = tabs.find(t => t[0] === tab) || tabs[0];
  const groups = GROUPS.map(([label, icon, keys]) => ({ label, icon, pages: keys.map(k => tabs.find(t => t[0] === k)).filter(Boolean) as typeof tabs })).filter(g => g.pages.length);
  const group = groups.find(g => g.pages.some(p => p[0] === current?.[0]));

  return (
    <FeedbackProvider>
      <div className="admin-shell h-screen w-screen overflow-hidden flex flex-col md:flex-row">
        {isAdmin && <AdminSidebar active="hrm" badges={{}} email={who?.actor.name} locked={false} siteUrl="/" onSelect={id => go(id === 'hrm' ? '/admin/hrm' : `/admin?tab=${id}`)}
          onLogout={() => signOut(auth).then(() => go('/admin/login'))} />}
        <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <header className="bg-white border-b border-ink/8 px-4 md:px-6 py-3 flex flex-col gap-3 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0"><h1 className="text-lg font-bold leading-tight">HR Management</h1><p className="text-xs text-ink/50 truncate">{who?.actor.name}</p></div>
              <div className="flex items-center gap-3">
                {!isAdmin && <Link to="/employee/dashboard" className="text-[13px] font-bold text-maroon">My dashboard</Link>}
                <NotificationBell api="/admin/comms" base={base} />
              </div>
            </div>
            <nav aria-label="HRM sections" className="flex gap-1.5 overflow-x-auto">
              {groups.map(g => <Link key={g.label} to={`${base}/${g.pages[0][0]}`} aria-current={g === group ? 'true' : undefined}
                className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-[13px] font-bold whitespace-nowrap ${g === group ? 'bg-maroon text-white' : 'text-ink/60 hover:bg-maroon/8 hover:text-maroon'}`}><g.icon size={15} />{g.label}</Link>)}
            </nav>
            {group && group.pages.length > 1 && (
              <nav aria-label={`${group.label} pages`} className="flex gap-1 overflow-x-auto bg-[#F6F4F2] rounded-xl p-1 self-start max-w-full">
                {group.pages.map(([key, label]) => <Link key={key} to={`${base}/${key}`} aria-current={current?.[0] === key ? 'page' : undefined}
                  className={`rounded-lg px-3 py-1.5 text-[12px] font-bold whitespace-nowrap ${current?.[0] === key ? 'bg-white text-maroon shadow-sm' : 'text-ink/55 hover:text-maroon'}`}>{label}</Link>)}
              </nav>
            )}
          </header>
          <div className="flex-1 overflow-y-auto p-3 md:p-6">
            {error ? <p role="alert" className="text-red-600 text-sm">{error}</p> : !who || !lookups ? <Skeleton /> : (
              <StaffContext.Provider value={{ ...who, lookups, reloadLookups, base }}>{current?.[3]}</StaffContext.Provider>
            )}
          </div>
        </main>
      </div>
    </FeedbackProvider>
  );
}
