// /employee: login and the self-service pages.
import React, { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Home as HomeIcon, User, CreditCard, Clock, History, CalendarDays, Wallet, FileText, PartyPopper, FolderOpen, Megaphone, Bell, LogOut, Menu, X, Briefcase, Eye, EyeOff } from 'lucide-react';
import { hrm } from '../api';
import { onLive } from '../live';
import { Button, FeedbackProvider, Skeleton } from '../ui';
import NotificationBell from '../NotificationBell';
import { LOGO } from '../../constants';
import * as P from './pages';
import Home from './Home';
import Photo from '../Photo';
import '../../admin.css';

type Page = [string, string, any, (me: P.Me) => React.ReactNode];
const GROUPS: [string, Page[]][] = [
  ['', [['dashboard', 'Home', HomeIcon, () => <Home />]]],
  ['Time', [['attendance', 'Attendance', Clock, () => <P.MyAttendance />], ['leaves', 'Leave', CalendarDays, me => <P.MyLeaves me={me} />], ['holidays', 'Holidays', PartyPopper, () => <P.MyHolidays />]]],
  ['Pay', [['salary', 'My Salary', Wallet, () => <P.MySalary />], ['payslips', 'Payslips', FileText, () => <P.MyPayslips />]]],
  ['Me', [['profile', 'My Profile', User, () => <P.MyProfile />], ['idcard', 'ID Card', CreditCard, () => <P.MyIdCard />], ['documents', 'Documents', FolderOpen, () => <P.MyDocuments />], ['logins', 'Login History', History, () => <P.MyLogins />]]],
  ['Company', [['announcements', 'Announcements', Megaphone, () => <P.MyAnnouncements />], ['notifications', 'Notifications', Bell, () => <P.MyNotifications />]]],
];
const PAGES = GROUPS.flatMap(g => g[1]);
const BOTTOM = ['dashboard', 'attendance', 'leaves', 'payslips']; // the phone's bottom bar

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
        <label className="text-[12px] font-semibold text-ink/60">User ID<input autoFocus required autoComplete="username" value={identifier} onChange={e => setIdentifier(e.target.value)} className="w-full px-3 py-2.5 text-sm mt-1" /></label>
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
    const off = onLive(refresh); // a changed name, role or disabled login applies at once
    return () => { off(); clearInterval(timer); window.removeEventListener('focus', refresh); };
  }, []);
  const logout = () => hrm('/auth/logout', 'POST', {}).finally(() => { setMe(null); go('/employee'); });

  if (me === undefined) return <div className="p-6"><Skeleton /></div>;
  if (!me) return <Login onLogin={user => { setMe(user); go('/employee/dashboard'); }} />;
  const current = PAGES.find(p => p[0] === page) || PAGES[0];
  return (
    <FeedbackProvider>
      <div className="admin-shell h-screen flex overflow-hidden">
        {open && <div className="lg:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setOpen(false)} />}
        <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-60 bg-white border-r border-ink/8 flex-col ${open ? 'flex' : 'hidden lg:flex'}`}>
          <div className="flex items-center justify-between gap-2 px-4 h-16 border-b border-ink/8">
            <Link to="/employee/dashboard" className="min-w-0 flex items-center gap-2.5"><img src={LOGO} alt="" className="h-10 object-contain" /><span className="leading-tight"><span className="block text-[13px] font-bold">Ascend Media Labs</span><span className="block text-[11px] text-ink/45">Employee Portal</span></span></Link>
            <button type="button" aria-label="Close menu" className="lg:hidden cursor-pointer" onClick={() => setOpen(false)}><X size={18} /></button>
          </div>
          <nav className="flex-1 overflow-y-auto p-3 flex flex-col gap-0.5">
            {GROUPS.map(([group, pages]) => (
              <React.Fragment key={group}>
                {group && <p className="px-3 pt-4 pb-1 text-[11px] font-bold uppercase tracking-wider text-ink/35">{group}</p>}
                {pages.map(([key, label, Icon]) => <Link key={key} to={`/employee/${key}`} onClick={() => setOpen(false)} aria-current={current[0] === key ? 'page' : undefined}
                  className={`flex items-center gap-3 px-3 py-2 rounded-xl text-[13px] font-semibold ${current[0] === key ? 'bg-maroon/10 text-maroon' : 'text-ink/65 hover:bg-ink/4'}`}><Icon size={17} />{label}</Link>)}
              </React.Fragment>
            ))}
            {me.permissions.length > 0 && <Link to="/employee/manage" className="flex items-center gap-3 px-3 py-2 mt-3 rounded-xl text-[13px] font-semibold bg-amber-50 text-amber-800"><Briefcase size={17} />HRM management</Link>}
          </nav>
          <button type="button" onClick={logout} className="flex items-center gap-3 px-6 py-4 text-[13px] font-semibold text-ink/60 border-t border-ink/8 cursor-pointer hover:text-maroon"><LogOut size={16} />Logout</button>
        </aside>
        <main className="flex-1 min-w-0 flex flex-col overflow-hidden">
          <header className="bg-white border-b border-ink/8 px-4 h-16 flex items-center gap-3 shrink-0">
            <button type="button" aria-label="Open menu" className="lg:hidden cursor-pointer" onClick={() => setOpen(true)}><Menu size={22} /></button>
            <h1 className="text-lg font-bold flex-1">{current[1]}</h1>
            <NotificationBell api="/me" base="/employee" />
            <Link to="/employee/profile" className="flex items-center gap-2.5 min-w-0">
              {me.photoId ? <Photo src={`/api/hrm/me/files/${me.photoId}`} width={34} /> : <span className="w-9 h-9 rounded-full bg-maroon text-white font-bold flex items-center justify-center">{me.name[0]}</span>}
              <span className="hidden md:block leading-tight"><span className="block text-[13px] font-bold">{me.name}</span><span className="block text-[11px] text-ink/50">{me.code}</span></span>
            </Link>
          </header>
          <div className="flex-1 overflow-y-auto p-3 md:p-6" key={current[0]}><div className="max-w-6xl mx-auto">{current[3](me)}</div></div>
          <nav aria-label="Main" className="lg:hidden grid grid-cols-5 bg-white border-t border-ink/8 shrink-0">
            {PAGES.filter(p => BOTTOM.includes(p[0])).map(([key, label, Icon]) => <Link key={key} to={`/employee/${key}`} className={`flex flex-col items-center gap-0.5 py-2 text-[10px] font-bold ${current[0] === key ? 'text-maroon' : 'text-ink/45'}`}><Icon size={19} />{label}</Link>)}
            <button type="button" onClick={() => setOpen(true)} className="flex flex-col items-center gap-0.5 py-2 text-[10px] font-bold text-ink/45 cursor-pointer"><Menu size={19} />More</button>
          </nav>
        </main>
      </div>
    </FeedbackProvider>
  );
}
