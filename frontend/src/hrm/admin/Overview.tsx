import React from 'react';
import { useNavigate } from 'react-router-dom';
import { hrm, money, dmy, dateTime } from '../api';
import { Load, useLoad, StatCard, Bars, Button, card, Empty } from '../ui';
import { useStaff } from './context';

const List = ({ title, items }: { title: string; items: [string, string][] }) => (
  <section className={`${card} p-5`}>
    <h3 className="text-sm font-bold mb-2">{title}</h3>
    {!items.length && <p className="text-sm text-ink/40 py-3">None.</p>}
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
      const cards: [string, React.ReactNode, string][] = [
        ['Total employees', c.total, 'employees'], ['Active', c.active, 'employees'], ['Inactive', c.inactive, 'employees'], ['Present today', c.present, 'attendance'],
        ['Absent today', c.absent, 'attendance'], ['Not checked in yet', c.notIn, 'attendance'], ['On leave', c.onLeave, 'leave'], ['Work from home', c.wfh, 'attendance'],
        ['Late check-ins', c.late, 'attendance'], ['Early check-outs', c.early, 'attendance'], ['Checked in now', c.checkedIn, 'attendance'], ['Pending leaves', c.pendingLeaves, 'leave'],
        ['Pending corrections', c.pendingCorrections, 'attendance'], ['Under probation', c.probation, 'employees'],
        ...(d.payroll ? [['Salary this month', money(d.payroll.total), 'payroll'], ['Salary paid', money(d.payroll.paid), 'payroll'], ['Salary pending', money(d.payroll.pending), 'payroll']] as [string, string, string][] : []),
      ];
      const actions = [['Add employee', 'employees/new', 'employees.create'], ['Mark attendance', 'attendance', 'attendance.edit'], ['Approve leave', 'leave', 'leave.approve'],
        ['Generate payroll', 'salary', 'payroll.manage'], ['Add holiday', 'holidays', 'holidays.create'], ['Create announcement', 'announcements', 'announcements.create'], ['Download reports', 'reports', 'reports.view']]
        .filter(([, , p]) => can(p));
      return (
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap gap-2">{actions.map(([label, to]) => <Button key={to} small kind="ghost" onClick={open(to)}>{label}</Button>)}</div>
          <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-6 gap-3">{cards.map(([label, value, tab]) => <StatCard key={label} label={label} value={value} onClick={open(tab)} />)}</div>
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
            <List title="Pending approvals" items={[['Leave requests', String(c.pendingLeaves)], ['Attendance corrections', String(c.pendingCorrections)]]} />
            {d.activity.length > 0 && <List title="Recent activity" items={d.activity.map((a: any) => [`${a.action}`, dateTime(a.at)])} />}
          </div>
          {!d.cards.total && <Empty text="Add your first employee to see statistics." />}
        </div>
      );
    }}</Load>
  );
};
export default Overview;
