// HRM management: /admin/hrm (website admin) and /employee/manage (HR, payroll and department staff).
import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation, Link } from 'react-router-dom';
import { hrm } from './api';
import { FeedbackProvider, Skeleton } from './ui';
import { StaffContext, Staff } from './admin/context';
import Overview from './admin/Overview';
import Employees from './admin/Employees';
import Attendance from './admin/Attendance';
import Leave from './admin/Leave';
import Payroll from './admin/Payroll';
import { Holidays, Shifts, Departments } from './admin/Org';
import { Logins, AllDocuments, IdCards, Announcements, Reports, Settings } from './admin/Misc';
import NotificationBell from './NotificationBell';
import AdminSidebar from '../components/admin/AdminSidebar';
import { auth, signOut } from '../services/auth';
import '../admin.css';

const TABS: [string, string, string, React.ReactNode][] = [
  ['overview', 'Overview', 'overview.view', <Overview />], ['employees', 'Employees', 'employees.view', <Employees />], ['logins', 'Login Data', 'logins.view', <Logins />],
  ['attendance', 'Attendance', 'attendance.view', <Attendance />], ['leave', 'Leave Management', 'leave.view', <Leave />], ['payroll', 'Payroll', 'payroll.view', <Payroll key="p" mode="payroll" />],
  ['salary', 'Salary Calculation', 'payroll.view', <Payroll key="s" mode="calculate" />], ['holidays', 'Holiday Calendar', 'holidays.view', <Holidays />], ['shifts', 'Work Shifts', 'shifts.view', <Shifts />],
  ['departments', 'Departments', 'departments.view', <Departments />], ['documents', 'Documents', 'documents.view', <AllDocuments />], ['idcards', 'ID Cards', 'idcards.view', <IdCards />],
  ['announcements', 'Announcements', 'announcements.view', <Announcements />], ['reports', 'Reports', 'reports.view', <Reports />], ['settings', 'Settings', 'settings.view', <Settings />],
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

  const can = (p: string) => !!who && (who.actor.permissions.includes('*') || who.actor.permissions.includes(p));
  const tabs = TABS.filter(t => can(t[2]));
  const current = tabs.find(t => t[0] === tab) || tabs[0];

  return (
    <FeedbackProvider>
      <div className="admin-shell h-screen w-screen overflow-hidden flex flex-col md:flex-row">
        {isAdmin && <AdminSidebar active="hrm" badges={{}} email={who?.actor.name} locked={false} siteUrl="/" onSelect={id => go(id === 'hrm' ? '/admin/hrm' : `/admin?tab=${id}`)}
          onLogout={() => signOut(auth).then(() => go('/admin/login'))} />}
        <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <header className="bg-white border-b border-ink/8 px-4 md:px-6 pt-3 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <div><h1 className="text-xl font-bold">HRM</h1><p className="text-xs text-ink/50">{who?.actor.name}</p></div>
              <div className="flex items-center gap-3">
                {!isAdmin && <Link to="/employee/dashboard" className="text-[13px] font-bold text-maroon">My dashboard</Link>}
                <NotificationBell api="/admin/comms" base={base} />
              </div>
            </div>
            <nav aria-label="HRM sections" className="flex gap-1 overflow-x-auto md:flex-wrap mt-2">
              {tabs.map(([key, label]) => <Link key={key} to={`${base}/${key}`} aria-current={current?.[0] === key ? 'page' : undefined}
                className={`px-3 py-2.5 text-[13px] font-bold whitespace-nowrap border-b-2 ${current?.[0] === key ? 'border-maroon text-maroon' : 'border-transparent text-ink/55 hover:text-maroon'}`}>{label}</Link>)}
            </nav>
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
