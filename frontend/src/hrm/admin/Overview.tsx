import React from 'react';
import { useNavigate } from 'react-router-dom';
import { hrm, money, dmy, dateTime } from '../api';
import { Load, useLoad, Bars, card, Empty } from '../ui';
import { UserPlus, CalendarCheck, CheckCircle2, Calculator, PartyPopper, Megaphone, BarChart3, ChevronRight } from 'lucide-react';
import { useStaff } from './context';

const List = ({ title, items }: { title: string; items: [string, string][] }) => (
  !items.length ? null : <section className={`${card} p-5`}>
    <h3 className="text-sm font-bold mb-2">{title}</h3>
    <ul className="divide-y divide-ink/6">{items.map(([a, b], i) => <li key={i} className="flex justify-between gap-3 py-2 text-[13px]"><span className="font-semibold truncate">{a}</span><span className="text-ink/50 shrink-0">{b}</span></li>)}</ul>
  </section>
);

const Overview = () => {
  const { base, can } = useStaff();
  const go = useNavigate();
  const state = useLoad<any>(() => hrm('/admin/overview'), []);
  const open = (tab: string) => () => go(`${base}/${tab}`);
  return (
    <Load state={state}>{d => {
      const c = d.cards;
      const actions = ([['Add employee', 'employees/new', 'employees.create', UserPlus], ['Mark attendance', 'attendance', 'attendance.edit', CalendarCheck], ['Approve leave', 'leave', 'leave.approve', CheckCircle2],
        ['Generate payroll', 'salary', 'payroll.manage', Calculator], ['Add holiday', 'holidays', 'holidays.create', PartyPopper], ['Create announcement', 'announcements', 'announcements.create', Megaphone], ['Download reports', 'reports', 'reports.view', BarChart3]] as [string, string, string, any][])
        .filter(a => can(a[2]));
      const Tile = ({ label, value, tab }: { label: string; value: React.ReactNode; tab: string }) => (
        <button type="button" onClick={open(tab)} className="rounded-xl bg-[#F7F4F2] p-3 text-left cursor-pointer hover:bg-maroon/10">
          <p className="text-xl font-bold">{value}</p><p className="text-[11px] text-ink/55">{label}</p>
        </button>
      );
      const Block = ({ title, className = '', cols, items }: { title: string; className?: string; cols: string; items: [string, React.ReactNode, string][] }) => (
        <section className={`${card} p-4 md:p-5 flex flex-col gap-3 ${className}`}><h3 className="text-sm font-bold">{title}</h3>
          <div className={`grid gap-2 ${cols}`}>{items.map(([label, value, tab]) => <Tile key={label} label={label} value={value} tab={tab} />)}</div></section>
      );
      const waiting: [string, number, string][] = [['Leave requests', c.pendingLeaves, 'leave'], ['Attendance corrections', c.pendingCorrections, 'attendance']];
      return (
        <div className="flex flex-col gap-4">
          <nav aria-label="Quick actions" className="grid grid-cols-2 sm:grid-cols-4 xl:grid-cols-7 gap-2">
            {actions.map(([label, to, , Icon]) => (
              <button key={to} type="button" onClick={open(to)} className="bg-white rounded-2xl border border-ink/8 p-3 flex flex-col items-center gap-2 text-center cursor-pointer hover:border-maroon/50">
                <span className="w-10 h-10 rounded-xl bg-maroon/10 text-maroon flex items-center justify-center"><Icon size={19} /></span><span className="text-[12px] font-bold">{label}</span>
              </button>
            ))}
          </nav>
          <div className="grid lg:grid-cols-3 gap-4">
            <Block title="Today" className="lg:col-span-2" cols="grid-cols-2 sm:grid-cols-4" items={[['Present', c.present, 'attendance'], ['Absent', c.absent, 'attendance'], ['Not checked in', c.notIn, 'attendance'], ['Checked in now', c.checkedIn, 'attendance'],
              ['On leave', c.onLeave, 'leave'], ['Work from home', c.wfh, 'attendance'], ['Late check-ins', c.late, 'attendance'], ['Early check-outs', c.early, 'attendance']]} />
            <section className={`${card} p-4 md:p-5 flex flex-col gap-2`}><h3 className="text-sm font-bold">Waiting for your approval</h3>
              {waiting.map(([label, n, tab]) => (
                <button key={label} type="button" onClick={open(tab)} className="flex items-center gap-3 rounded-xl bg-[#F7F4F2] p-3 text-left cursor-pointer hover:bg-maroon/10">
                  <span className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold ${n ? 'bg-maroon text-white' : 'bg-white text-ink/40'}`}>{n}</span>
                  <span className="flex-1 text-[13px] font-bold">{label}</span><ChevronRight size={16} className="text-ink/35" />
                </button>
              ))}
            </section>
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <Block title="Employees" cols="grid-cols-2 sm:grid-cols-4" items={[['Total', c.total, 'employees'], ['Active', c.active, 'employees'], ['Inactive', c.inactive, 'employees'], ['Under probation', c.probation, 'employees']]} />
            {d.payroll && <Block title="Salary this month" cols="grid-cols-3" items={[['Total', money(d.payroll.total), 'payroll'], ['Paid', money(d.payroll.paid), 'payroll'], ['Pending', money(d.payroll.pending), 'payroll']]} />}
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <Bars title="Attendance: present per day (last 14 days)" data={d.daily.map((x: any) => ({ label: `${dmy(x.date).slice(0, 5)}`, value: x.present }))} />
            <Bars title="Monthly attendance percentage" format={n => `${n}%`} data={d.monthly.map((x: any) => ({ label: x.month, value: x.percent }))} />
            <Bars title="Employees by department" data={d.departments.map((x: any) => ({ label: x.name, value: x.count }))} />
            {d.payroll && <Bars title="Monthly salary expense" format={money} data={d.payroll.expense.map((x: any) => ({ label: x.month, value: x.total }))} />}
            <Bars title="Approved leave days this year" data={d.leaves.map((x: any) => ({ label: x.name, value: Number(x.days) }))} />
            <Bars title="Employees joined per month" data={d.monthly.map((x: any) => ({ label: x.month, value: x.joined }))} />
          </div>
          <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
            <List title="Today's birthdays" items={d.birthdays.filter((x: any) => x.date === new Date().toLocaleDateString('en-CA')).map((x: any) => [x.name, x.code])} />
            <List title="Upcoming birthdays" items={d.birthdays.map((x: any) => [x.name, dmy(x.date)])} />
            <List title="Work anniversaries" items={d.anniversaries.map((x: any) => [x.name, dmy(x.date)])} />
            <List title="Upcoming holidays" items={d.holidays.map((x: any) => [x.name, dmy(x.date)])} />
            <List title="Recently joined" items={d.recent.map((x: any) => [x.name, dmy(x.date)])} />
            <List title="Probation ending soon" items={d.probationEnding.map((x: any) => [x.name, dmy(x.date)])} />
            {d.activity.length > 0 && <List title="Recent activity" items={d.activity.map((a: any) => [`${a.action}`, dateTime(a.at)])} />}
          </div>
          {!d.cards.total && <Empty text="Add your first employee to see statistics." />}
        </div>
      );
    }}</Load>
  );
};
export default Overview;
