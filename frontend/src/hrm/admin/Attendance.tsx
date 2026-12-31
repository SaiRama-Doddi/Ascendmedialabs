import React, { useState } from 'react';
import { hrm, query, dmy, time, hm, today, thisMonth, codeColor, CODE_NAMES } from '../api';
import { Button, Badge, Load, useLoad, useFeedback, DataTable, FormModal, Field, StatCard, Values } from '../ui';
import MonthCalendar from '../MonthCalendar';
import { useStaff } from './context';

const MARK: Field[] = [
  { name: 'date', label: 'Date', type: 'date', required: true },
  { name: 'status', label: 'Status', type: 'select', options: ['P', 'A', 'HD', 'WFH', 'OD', 'PL', 'SL', 'CL', 'LOP', 'H', 'WO'].map(c => [c, CODE_NAMES[c]]), hint: 'Leave empty to calculate from the times' },
  { name: 'inTime', label: 'Check-in time', type: 'time' }, { name: 'outTime', label: 'Check-out time', type: 'time' },
  { name: 'remarks', label: 'Remarks', full: true }, { name: 'reason', label: 'Reason for this change', required: true, full: true },
];
const mark = (ids: number[], v: Values) => hrm('/admin/attendance/mark', 'POST', { ...v, employeeIds: ids });

export const AttendanceMonth = ({ employeeId }: { employeeId: number }) => {
  const { can } = useStaff();
  const [month, setMonth] = useState(thisMonth());
  const [edit, setEdit] = useState<any>(null);
  const state = useLoad<any>(() => hrm(`/admin/attendance/employee/${employeeId}?month=${month}`), [employeeId, month]);
  return (
    <div className="flex flex-col gap-3">
      <input type="month" aria-label="Month" value={month} onChange={e => e.target.value && setMonth(e.target.value)} className="self-start px-3 py-1.5 text-sm" />
      <Load state={state}>{d => <>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          <StatCard label="Present" value={d.summary.present} /><StatCard label="Absent" value={d.summary.absent} /><StatCard label="Half days" value={d.summary.halfDays} />
          <StatCard label="Paid leave" value={d.summary.paidLeave} /><StatCard label="Unpaid leave" value={d.summary.unpaidLeave} /><StatCard label="Late" value={d.summary.lateCount} /><StatCard label="Hours" value={hm(d.summary.workedMinutes)} />
        </div>
        <MonthCalendar days={d.days} onPick={can('attendance.edit') ? day => day.date <= today() && setEdit(day) : undefined} />
      </>}</Load>
      {edit && <FormModal title={`Attendance for ${dmy(edit.date)}`} fields={MARK} initial={{ date: edit.date, remarks: edit.remarks }} onClose={() => setEdit(null)} submit={async v => { await mark([employeeId], v); state.reload(); }} />}
    </div>
  );
};

const Attendance = () => {
  const { can, departmentOptions, employeeOptions } = useStaff();
  const { run, confirm } = useFeedback();
  const [view, setView] = useState<'day' | 'corrections' | 'employee'>('day');
  const [date, setDate] = useState(today());
  const [department, setDepartment] = useState('');
  const [employee, setEmployee] = useState('');
  const [picked, setPicked] = useState<number[]>([]);
  const [editing, setEditing] = useState<number[] | null>(null);
  const day = useLoad<any>(() => hrm(`/admin/attendance/day${query({ date, department })}`), [date, department]);
  const corrections = useLoad<any>(() => hrm('/admin/attendance/corrections'), []);

  const decide = async (c: any, decision: 'approve' | 'reject') => {
    const comment = await confirm(`${decision === 'approve' ? 'Approve' : 'Reject'} correction for ${c.name}?`, decision === 'reject');
    if (comment) run(async () => { await hrm(`/admin/attendance/corrections/${c.id}`, 'POST', { decision, comment: comment === 'yes' ? '' : comment }); corrections.reload(); day.reload(); }, 'Done');
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {([['day', 'Daily register'], ['employee', 'Employee calendar'], ['corrections', `Correction requests (${corrections.data?.rows.filter((r: any) => r.status === 'Pending').length || 0})`]] as const)
          .map(([k, l]) => <Button key={k} small kind={view === k ? 'primary' : 'ghost'} onClick={() => setView(k)}>{l}</Button>)}
      </div>

      {view === 'day' && <Load state={day}>{d => <DataTable exportAs={`Attendance ${dmy(date)}`} rows={d.rows} pageSize={50}
        toolbar={<>
          <input type="date" aria-label="Date" value={date} max={today()} onChange={e => { if (e.target.value) { setDate(e.target.value); setPicked([]); } }} className="px-3 py-1.5 text-sm" />
          <select aria-label="Department" value={department} onChange={e => setDepartment(e.target.value)} className="px-2 py-1.5 text-sm"><option value="">All departments</option>{departmentOptions.map(([i, n]) => <option key={i} value={i}>{n}</option>)}</select>
          {can('attendance.edit') && <>
            <Button small kind="ghost" onClick={() => setPicked(picked.length === d.rows.length ? [] : d.rows.map((r: any) => r.id))}>Select all</Button>
            <Button small disabled={!picked.length} onClick={() => setEditing(picked)}>Mark selected ({picked.length})</Button>
          </>}
        </>}
        columns={[
          ...(can('attendance.edit') ? [{ label: '✓', value: (r: any) => (picked.includes(r.id) ? 'Yes' : ''), render: (r: any) => <input type="checkbox" aria-label={`Select ${r.name}`} checked={picked.includes(r.id)} onChange={e => setPicked(e.target.checked ? [...picked, r.id] : picked.filter(i => i !== r.id))} /> }] : []),
          { label: 'Employee ID', value: (r: any) => r.code }, { label: 'Name', value: (r: any) => r.name },
          { label: 'Status', value: (r: any) => CODE_NAMES[r.dayCode] || r.dayCode, render: (r: any) => <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold whitespace-nowrap ${codeColor(r.dayCode)}`}>{CODE_NAMES[r.dayCode] || r.dayCode}</span> },
          { label: 'Check in', value: (r: any) => time(r.firstIn) }, { label: 'Check out', value: (r: any) => time(r.lastOut) }, { label: 'Worked', value: (r: any) => hm(r.worked) },
          { label: 'Break', value: (r: any) => hm(r.breaks) }, { label: 'Late (min)', value: (r: any) => r.late }, { label: 'Early (min)', value: (r: any) => r.early }, { label: 'Overtime', value: (r: any) => hm(r.overtime) }, { label: 'Remarks', value: (r: any) => r.remarks },
        ]}
        actions={can('attendance.edit') ? (r: any) => <Button small kind="ghost" onClick={() => setEditing([r.id])}>Edit</Button> : undefined} />}</Load>}

      {view === 'employee' && <>
        <select aria-label="Employee" value={employee} onChange={e => setEmployee(e.target.value)} className="self-start px-3 py-1.5 text-sm"><option value="">Choose an employee…</option>{employeeOptions.map(([i, n]) => <option key={i} value={i}>{n}</option>)}</select>
        {employee && <AttendanceMonth employeeId={Number(employee)} />}
      </>}

      {view === 'corrections' && <Load state={corrections}>{d => <DataTable exportAs="Attendance corrections" empty="No correction requests." rows={d.rows}
        columns={[{ label: 'Employee', value: (c: any) => `${c.code} ${c.name}` }, { label: 'Date', value: (c: any) => dmy(c.work_date) }, { label: 'Requested in', value: (c: any) => c.in_time }, { label: 'Requested out', value: (c: any) => c.out_time }, { label: 'Reason', value: (c: any) => c.reason },
          { label: 'Evidence', value: (c: any) => (c.file_id ? 'Attached' : ''), render: (c: any) => c.file_id ? <a className="text-maroon font-bold" href={`/api/hrm/admin/files/${c.file_id}`} target="_blank" rel="noreferrer">View</a> : '—' },
          { label: 'Status', value: (c: any) => c.status, render: (c: any) => <Badge>{c.status}</Badge> }]}
        actions={(c: any) => c.status === 'Pending' ? <><Button small kind="success" onClick={() => decide(c, 'approve')}>Approve</Button><Button small kind="danger" onClick={() => decide(c, 'reject')}>Reject</Button></> : null} />}</Load>}

      {editing && <FormModal title={`Mark attendance (${editing.length} employee${editing.length > 1 ? 's' : ''})`} fields={MARK} initial={{ date }} onClose={() => setEditing(null)} submit={async v => { await mark(editing, v); day.reload(); setPicked([]); }} />}
    </div>
  );
};
export default Attendance;
