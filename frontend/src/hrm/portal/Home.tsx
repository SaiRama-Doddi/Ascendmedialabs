// Employee home page.
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarPlus, ClockAlert, FileText, CreditCard, PartyPopper, FolderOpen, Eye, EyeOff, Megaphone } from 'lucide-react';
import { hrm, dmy, time, hm, money, today, monthName } from '../api';
import { Badge, Load, useLoad } from '../ui';
import MonthCalendar from '../MonthCalendar';
import Photo from '../Photo';
import { Section, LeaveRings, AttendanceCard } from './parts';

const ACTIONS: [string, string, any][] = [
  ['leaves', 'Apply leave', CalendarPlus], ['attendance', 'Fix attendance', ClockAlert], ['payslips', 'Payslips', FileText],
  ['idcard', 'ID card', CreditCard], ['holidays', 'Holidays', PartyPopper], ['documents', 'Documents', FolderOpen],
];

export default function Home() {
  const state = useLoad<any>(() => Promise.all([hrm('/me/home'), hrm('/me/attendance/calendar'), hrm('/me/payslips'), hrm('/me/payslips/month')]), []);
  const [showPay, setShowPay] = useState(false);
  const hour = new Date().getHours();
  return (
    <Load state={state}>{([d, cal, pay, month]) => {
      const left = d.balances.filter((b: any) => b.paid).reduce((s: number, b: any) => s + Math.max(0, b.available), 0);
      const lateDays = cal.days.filter((x: any) => x.late > 0).length;
      const nextPay = () => { const [y, m, day] = today().split('-').map(Number); return dmy(new Date(Date.UTC(y, day <= pay.paymentDay ? m - 1 : m, pay.paymentDay)).toISOString()); };
      const Stat = ({ label, value }: { label: string; value: React.ReactNode }) => <div className="rounded-xl bg-[#F7F4F2] p-3"><p className="text-xl font-bold">{value}</p><p className="text-[11px] text-ink/50">{label}</p></div>;
      return (
        <div className="flex flex-col gap-4">
          <div className="rounded-2xl bg-gradient-to-r from-[#2A1C19] to-[#B45F52] text-white p-5 flex flex-wrap items-center gap-4">
            {d.employee.photoId ? <Photo src={`/api/hrm/me/files/${d.employee.photoId}`} crop={d.employee.photoCrop} width={68} />
              : <span className="w-16 h-16 rounded-full bg-white/15 text-2xl font-bold flex items-center justify-center">{d.employee.name[0]}</span>}
            <div className="flex-1 min-w-48">
              <h2 className="text-xl font-bold">{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}, {d.employee.name.split(' ')[0]}</h2>
              <p className="text-[13px] text-white/75">{[d.employee.code, d.employee.designation || 'Team member', d.employee.department].filter(Boolean).join(' · ')}</p>
            </div>
            <div className="flex gap-6 text-right">
              <div><p className="text-2xl font-bold">{left}</p><p className="text-[11px] text-white/70">Paid leaves left</p></div>
              <div><p className="text-2xl font-bold">{d.pendingLeaves}</p><p className="text-[11px] text-white/70">Pending requests</p></div>
            </div>
          </div>

          <nav aria-label="Quick actions" className="grid grid-cols-3 md:grid-cols-6 gap-2">
            {ACTIONS.map(([key, label, Icon]) => (
              <Link key={key} to={`/employee/${key}`} className="bg-white rounded-2xl border border-ink/8 p-3 flex flex-col items-center gap-2 text-center hover:border-maroon/50">
                <span className="w-10 h-10 rounded-xl bg-maroon/10 text-maroon flex items-center justify-center"><Icon size={19} /></span>
                <span className="text-[12px] font-bold">{label}</span>
              </Link>
            ))}
          </nav>

          <div className="grid lg:grid-cols-3 gap-4 items-start">
            <div className="lg:col-span-2 flex flex-col gap-4">
              <AttendanceCard initial={d.today} />
              <Section title="This month" to="/employee/attendance" link="Attendance details">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <Stat label="Present days" value={cal.summary.present} /><Stat label="Absent days" value={cal.summary.absent} />
                  <Stat label="Late days" value={lateDays} /><Stat label="Hours worked" value={hm(cal.summary.workedMinutes)} />
                </div>
                <MonthCalendar days={cal.days} />
              </Section>
              <Section title="Leave balance" to="/employee/leaves" link="Apply leave"><LeaveRings balances={d.balances} /></Section>
            </div>

            <div className="flex flex-col gap-4">
              <Section title="Salary" to="/employee/salary" link="Details">
                {month.live && (
                  <div className="rounded-xl bg-[#F7F4F2] p-3 text-[12px] flex justify-between gap-3">
                    <div><p className="text-ink/50">Earned this month</p><p className="text-lg font-bold tabular-nums">{showPay ? money(month.live.earned) : '₹ ••••••'}</p></div>
                    <div className="text-right"><p className="text-ink/50">Still to earn</p><p className="text-lg font-bold tabular-nums">{showPay ? money(month.live.remaining) : '₹ ••••••'}</p></div>
                  </div>
                )}
                {!d.payslip && month.live && <button type="button" onClick={() => setShowPay(!showPay)} className="self-start text-[12px] font-bold text-maroon cursor-pointer">{showPay ? 'Hide amounts' : 'Show amounts'}</button>}
                {d.payslip ? (
                  <div className="flex items-center justify-between gap-3">
                    <div><p className="text-[11px] text-ink/50">Net pay, {monthName(d.payslip.month)}</p><p className="text-2xl font-bold tabular-nums">{showPay ? money(d.payslip.net) : '₹ ••••••'}</p></div>
                    <button type="button" aria-label={showPay ? 'Hide salary' : 'Show salary'} onClick={() => setShowPay(!showPay)} className="p-2 rounded-xl border border-ink/10 cursor-pointer">{showPay ? <EyeOff size={17} /> : <Eye size={17} />}</button>
                  </div>
                ) : <p className="text-sm text-ink/45">No payslip published yet.</p>}
                <p className="text-[12px] text-ink/55">Next salary date: <b className="text-ink">{nextPay()}</b></p>
              </Section>
              <Section title="Upcoming holidays" to="/employee/holidays">
                {d.holidays.length ? d.holidays.map((h: any) => (
                  <div key={h.id} className="flex items-center gap-3">
                    <span className="w-11 h-11 rounded-xl bg-maroon/10 text-maroon flex flex-col items-center justify-center leading-none shrink-0">
                      <b className="text-sm">{h.date.slice(8)}</b><span className="text-[10px]">{new Date(`${h.date}T00:00:00Z`).toLocaleDateString('en-IN', { month: 'short', timeZone: 'UTC' })}</span>
                    </span>
                    <div className="min-w-0"><p className="text-[13px] font-bold truncate">{h.name}</p><p className="text-[11px] text-ink/50">{new Date(`${h.date}T00:00:00Z`).toLocaleDateString('en-IN', { weekday: 'long', timeZone: 'UTC' })}</p></div>
                  </div>
                )) : <p className="text-sm text-ink/45">No holidays coming up.</p>}
              </Section>
              <Section title="Announcements" to="/employee/announcements">
                {d.announcements.length ? d.announcements.map((a: any) => (
                  <div key={a.id} className="flex items-start gap-3"><Megaphone size={16} className="text-maroon shrink-0 mt-0.5" />
                    <div className="min-w-0"><p className="text-[13px] font-bold">{a.title}</p><p className="text-[11px] text-ink/50">{dmy(a.publish_date)}</p></div>
                    {a.priority !== 'Normal' && <span className="ml-auto"><Badge>{a.priority}</Badge></span>}</div>
                )) : <p className="text-sm text-ink/45">No announcements.</p>}
              </Section>
              <Section title="Recent attendance">
                {d.recent.length ? d.recent.map((r: any) => (
                  <div key={r.work_date} className="flex justify-between gap-2 text-[12px]">
                    <span className="font-bold">{dmy(r.work_date).slice(0, 5)}</span><span className="text-ink/55">{time(r.first_in)} – {time(r.last_out)}</span><span className="font-bold tabular-nums">{hm(r.worked_minutes)}</span>
                  </div>
                )) : <p className="text-sm text-ink/45">No records yet.</p>}
              </Section>
            </div>
          </div>
        </div>
      );
    }}</Load>
  );
}
