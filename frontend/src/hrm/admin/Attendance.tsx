import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Pencil } from 'lucide-react';
import { hrm, query, dmy, time, hm, today, thisMonth, codeColor, CODE_NAMES, lateNote, LATE_TONE, upTo } from '../api';
import { Button, Badge, Load, useLoad, useFeedback, DataTable, FormModal, Field, StatCard, Values, ExportButtons, Empty, card } from '../ui';
import MonthCalendar from '../MonthCalendar';
import { Avatar } from './Employees';
import { useStaff } from './context';

const MARK: Field[] = [
  { name: 'date', label: 'Date', type: 'date', required: true, get max() { return today(); } },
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
      <input type="month" aria-label="Month" value={month} max={thisMonth()} onChange={e => e.target.value && setMonth(upTo(e.target.value, thisMonth()))} className="self-start px-3 py-1.5 text-sm" />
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

const statusName = (code: string) => (code === '-' ? 'Not marked' : CODE_NAMES[code] || code);
const shiftDay = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
// the tiles above the cards; clicking one shows only those employees
const GROUPS: Record<string, (r: any) => boolean> = {
  All: () => true,
  Present: r => ['P', 'WFH', 'OD', 'HD', 'MC', 'PR'].includes(r.dayCode),
  Absent: r => r.dayCode === 'A' || r.dayCode === 'LOP',
  'On leave': r => r.paidLeave > 0 || r.unpaidLeave > 0,
  Late: r => r.late > 0,
  'Not marked': r => r.dayCode === '-',
};

const Attendance = () => {
  const { can, departmentOptions, employeeOptions } = useStaff();
  const { run, confirm } = useFeedback();
  const [view, setView] = useState<'day' | 'corrections' | 'employee'>('day');
  const [date, setDate] = useState(today());
  const [department, setDepartment] = useState('');
  const [employee, setEmployee] = useState('');
  const [picked, setPicked] = useState<number[]>([]);
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState('All');
  const [editing, setEditing] = useState<number[] | null>(null);
  const day = useLoad<any>(() => hrm(`/admin/attendance/day${query({ date, department })}`), [date, department]);
  const corrections = useLoad<any>(() => hrm('/admin/attendance/corrections'), []);

  const changeDate = (d: string) => { setDate(d); setPicked([]); };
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

      {view === 'day' && <>
        <div className={`${card} p-3 flex flex-wrap items-center gap-2`}>
          <div className="flex items-center gap-1">
            <Button small kind="ghost" aria-label="Previous day" onClick={() => changeDate(shiftDay(date, -1))}><ChevronLeft size={14} /></Button>
            <input type="date" aria-label="Date" value={date} max={today()} onChange={e => e.target.value && changeDate(upTo(e.target.value))} className="px-3 py-1.5 text-sm" />
            <Button small kind="ghost" aria-label="Next day" disabled={date >= today()} onClick={() => changeDate(shiftDay(date, 1))}><ChevronRight size={14} /></Button>
          </div>
          <Button small kind={date === today() ? 'primary' : 'ghost'} onClick={() => changeDate(today())}>Today</Button>
          <select aria-label="Department" value={department} onChange={e => { setDepartment(e.target.value); setPicked([]); }} className="px-2 py-1.5 text-sm"><option value="">All departments</option>{departmentOptions.map(([i, n]) => <option key={i} value={i}>{n}</option>)}</select>
          <input aria-label="Search" placeholder="Search name or ID" value={search} onChange={e => { setSearch(e.target.value); setPicked([]); }} className="px-3 py-1.5 text-sm" />
        </div>
        <Load state={day}>{d => {
          const rows = d.rows.filter((r: any) => `${r.name} ${r.code}`.toLowerCase().includes(search.toLowerCase()) && GROUPS[group](r));
          const all = rows.length > 0 && picked.length === rows.length;
          return (
            <>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                {Object.entries(GROUPS).map(([label, test]) => (
                  <button key={label} type="button" aria-pressed={group === label} onClick={() => { setGroup(label); setPicked([]); }}
                    className={`rounded-2xl border p-3 text-left cursor-pointer ${group === label ? 'bg-maroon text-white border-maroon' : 'bg-white border-ink/8 hover:border-maroon/40'}`}>
                    <p className="text-2xl font-bold">{d.rows.filter(test).length}</p><p className={`text-[12px] ${group === label ? 'text-white/80' : 'text-ink/50'}`}>{label}</p>
                  </button>
                ))}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex gap-2">
                  {can('attendance.edit') && <>
                    <Button small kind="ghost" onClick={() => setPicked(all ? [] : rows.map((r: any) => r.id))}>{all ? 'Clear selection' : 'Select all'}</Button>
                    <Button small disabled={!picked.length} onClick={() => setEditing(picked)}>Mark selected ({picked.length})</Button>
                  </>}
                </div>
                <ExportButtons title={`Attendance ${dmy(date)}`} columns={['Employee ID', 'Name', 'Status', 'Check in', 'Check out', 'Worked', 'Break', 'Late (min)', 'Late note', 'Early (min)', 'Overtime', 'Remarks']}
                  rows={rows.map((r: any) => [r.code, r.name, statusName(r.dayCode), time(r.firstIn), time(r.lastOut), hm(r.worked), hm(r.breaks), r.late, r.lateState ? lateNote(r) : '', r.early, hm(r.overtime), r.remarks])} />
              </div>
              {!rows.length && <div className={card}><Empty text="No employees to show." /></div>}
              <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-3">
                {rows.map((r: any) => (
                  <div key={r.id} data-card className={`${card} p-4 flex flex-col gap-3 ${picked.includes(r.id) ? 'border-maroon ring-1 ring-maroon' : ''}`}>
                    <div className="flex items-center gap-3">
                      {can('attendance.edit') && <input type="checkbox" aria-label={`Select ${r.name}`} className="w-4 h-4 accent-[#B45F52] shrink-0" checked={picked.includes(r.id)} onChange={e => setPicked(e.target.checked ? [...picked, r.id] : picked.filter(i => i !== r.id))} />}
                      <Avatar id={r.photoId} crop={r.photoCrop} name={r.name} size={44} />
                      <div className="min-w-0 flex-1"><p className="font-bold truncate">{r.name}</p><p className="text-[11px] text-ink/50">{r.code}</p></div>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${codeColor(r.dayCode)}`}>{statusName(r.dayCode)}</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      {([['Check in', time(r.firstIn)], ['Check out', time(r.lastOut)], ['Worked', hm(r.worked)]] as [string, string][])
                        .map(([label, v]) => <div key={label} className="rounded-xl bg-[#F7F4F2] px-2.5 py-2"><p className="text-[14px] font-bold whitespace-nowrap">{v}</p><p className="text-[11px] text-ink/50">{label}</p></div>)}
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                        {r.late > 0 && !r.lateState && <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5">Late {r.late} min</span>}
                        {r.early > 0 && <span className="rounded-full bg-amber-100 text-amber-800 px-2 py-0.5">Early {r.early} min</span>}
                        {r.breaks > 0 && <span className="rounded-full bg-stone-100 text-stone-600 px-2 py-0.5">Break {hm(r.breaks)}</span>}
                        {r.overtime > 0 && <span className="rounded-full bg-sky-100 text-sky-800 px-2 py-0.5">Overtime {hm(r.overtime)}</span>}
                      </div>
                      {can('attendance.edit') && <Button small kind="ghost" onClick={() => setEditing([r.id])}><Pencil size={12} />Edit</Button>}
                    </div>
                    {r.lateState && <p className={`rounded-xl text-[12px] font-semibold px-3 py-2 ${LATE_TONE[r.lateState]}`}>{lateNote(r)}</p>}
                    {r.joinsOn && <p className="rounded-xl bg-red-50 text-red-700 text-[12px] font-semibold px-3 py-2">Joining date is {dmy(r.joinsOn)}, which is after this day, so it is not counted for salary. Correct it in Employees → Edit → Employment.</p>}
                    {r.remarks && <p className="text-[12px] text-ink/55 border-t border-ink/6 pt-2">{r.remarks}</p>}
                  </div>
                ))}
              </div>
            </>
          );
        }}</Load>
      </>}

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
