// /employee: login, forced password change and the self-service pages.
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { LayoutDashboard, User, CreditCard, Clock, History, CalendarDays, Wallet, FileText, PartyPopper, FolderOpen, Megaphone, Bell, KeyRound, LogOut, Menu, X, Briefcase, Eye, EyeOff } from 'lucide-react';
import { hrm } from '../api';
import { Button, FeedbackProvider, Skeleton } from '../ui';
import NotificationBell from '../NotificationBell';
import { LOGO } from '../../constants';
import * as P from './pages';
import '../../admin.css';

const PAGES: [string, string, any, (me: P.Me, refresh: () => void) => React.ReactNode][] = [
  ['dashboard', 'Dashboard', LayoutDashboard, () => <P.Dashboard />], ['profile', 'My Profile', User, () => <P.MyProfile />], ['idcard', 'My ID Card', CreditCard, () => <P.MyIdCard />],
  ['attendance', 'My Attendance', Clock, () => <P.MyAttendance />], ['logins', 'My Login History', History, () => <P.MyLogins />], ['leaves', 'My Leaves', CalendarDays, me => <P.MyLeaves me={me} />],
  ['salary', 'My Salary', Wallet, () => <P.MySalary />], ['payslips', 'My Payslips', FileText, () => <P.MyPayslips />], ['holidays', 'Holiday Calendar', PartyPopper, () => <P.MyHolidays />],
  ['documents', 'My Documents', FolderOpen, () => <P.MyDocuments />], ['announcements', 'Announcements', Megaphone, () => <P.MyAnnouncements />], ['notifications', 'Notifications', Bell, () => <P.MyNotifications />],
  ['password', 'Change Password', KeyRound, (_m, refresh) => <P.PasswordForm onDone={refresh} />],
];

const Login = ({ onLogin }: { onLogin: (me: P.Me) => void }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <div className="admin-shell min-h-screen flex items-center justify-center p-4">
      <form className="w-full max-w-sm bg-white rounded-3xl border border-ink/8 shadow-xl p-7 flex flex-col gap-4" onSubmit={async e => {
        e.preventDefault(); setBusy(true); setError('');
        try { onLogin((await hrm('/auth/login', 'POST', { identifier, password })).user); } catch (err: any) { setError(err.message); setBusy(false); }
      }}>
        <div className="text-center"><img src={LOGO} alt="Ascend Media Labs" className="h-14 mx-auto mb-2 object-contain" /><h1 className="text-2xl font-bold">Employee Login</h1><p className="text-sm text-ink/50">Ascend Media Labs</p></div>
        {error && <p role="alert" className="bg-red-50 text-red-700 text-sm rounded-xl p-3">{error}</p>}
        <label className="text-[12px] font-semibold text-ink/60">Employee ID, username or official email<input autoFocus required autoComplete="username" value={identifier} onChange={e => setIdentifier(e.target.value)} className="w-full px-3 py-2.5 text-sm mt-1" /></label>
        <label className="text-[12px] font-semibold text-ink/60">Password
          <span className="relative block mt-1"><input required type={show ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-3 py-2.5 pr-10 text-sm" />
            <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/40 cursor-pointer">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button></span>
        </label>
        <Button type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}</Button>
        <p className="text-xs text-center text-ink/45">Forgot your password? Ask HR to reset it.</p>
      </form>
    </div>
  );
};

export default function Portal() {
  const { page = 'dashboard' } = useParams();
  const go = useNavigate();
  const [me, setMe] = useState<P.Me | null | undefined>(undefined);
  const [open, setOpen] = useState(false);
  const refresh = useCallback(() => { hrm('/auth/me').then(r => setMe(r.user)).catch(() => setMe(null)); }, []);
  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 60000); // notices revoked or expired sessions
    window.addEventListener('focus', refresh);
    return () => { clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, []);
  const logout = () => hrm('/auth/logout', 'POST', {}).finally(() => { setMe(null); go('/employee'); });

  if (me === undefined) return <div className="p-6"><Skeleton /></div>;
  if (!me) return <Login onLogin={user => { setMe(user); go('/employee/dashboard'); }} />;
  if (me.mustChange) return (
    <FeedbackProvider>
      <div className="admin-shell min-h-screen flex flex-col items-center justify-center gap-3 p-4">
        <h1 className="text-xl font-bold">Set your own password</h1><p className="text-sm text-ink/55">Your temporary password must be changed before you continue.</p>
        <P.PasswordForm onDone={refresh} />
        <Button kind="ghost" small onClick={logout}>Log out</Button>
      </div>
    </FeedbackProvider>
  );

  const current = PAGES.find(p => p[0] === page) || PAGES[0];
  return (
    <FeedbackProvider>
      <div className="admin-shell h-screen flex overflow-hidden">
        {open && <div className="lg:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setOpen(false)} />}
        <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-60 bg-[#1C1412] text-white flex-col ${open ? 'flex' : 'hidden lg:flex'}`}>
          <div className="flex items-center justify-between p-4 border-b border-white/10"><div><p className="font-bold text-sm">{me.name}</p><p className="text-[11px] text-white/50">{me.code}</p></div>
            <button type="button" aria-label="Close menu" className="lg:hidden cursor-pointer" onClick={() => setOpen(false)}><X size={18} /></button></div>
          <nav className="flex-1 overflow-y-auto p-2 flex flex-col gap-0.5">
            {PAGES.map(([key, label, Icon]) => <Link key={key} to={`/employee/${key}`} onClick={() => setOpen(false)} className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold ${current[0] === key ? 'bg-maroon text-white' : 'text-white/70 hover:bg-white/10'}`}><Icon size={16} />{label}</Link>)}
            {me.permissions.length > 0 && <Link to="/employee/manage" className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-semibold text-amber-300"><Briefcase size={16} />HRM management</Link>}
          </nav>
          <button type="button" onClick={logout} className="flex items-center gap-3 px-5 py-4 text-[13px] font-semibold text-white/70 border-t border-white/10 cursor-pointer"><LogOut size={16} />Logout</button>
        </aside>
        <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <header className="bg-white border-b border-ink/8 px-4 py-3 flex items-center gap-3">
            <button type="button" aria-label="Open menu" className="lg:hidden cursor-pointer" onClick={() => setOpen(true)}><Menu size={22} /></button>
            <h1 className="text-lg font-bold flex-1">{current[1]}</h1>
            <NotificationBell api="/me" base="/employee" />
          </header>
          <div className="flex-1 overflow-y-auto p-3 md:p-6" key={current[0]}><div className="max-w-6xl mx-auto">{current[3](me, refresh)}</div></div>
        </main>
      </div>
    </FeedbackProvider>
  );
}
