import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { LayoutGrid, List as ListIcon, Plus, Pencil, CreditCard } from 'lucide-react';
import { hrm, upload, query, dmy, money, dateTime, today, CODE_NAMES, upTo } from '../api';
import { onLive } from '../live';
import { Button, Badge, Load, useLoad, useFeedback, card, Empty, Skeleton, ErrorBox, ExportButtons, DataTable, FormModal, Field, Values } from '../ui';
import { useStaff } from './context';
import EmployeeForm, { EditEmployee, personalFields, bankFields, salaryFields, salaryBody, useEmploymentFields, configFields, configBody, age } from './EmployeeForm';
import { AttendanceMonth } from './Attendance';
import IdCard from '../IdCard';
import Photo from '../Photo';
import type { Crop } from '../documents';

export const Avatar = ({ id, name, size = 36, crop }: { id?: number | null; name: string; size?: number; crop?: Crop | null }) => (id
  ? <Photo src={`/api/hrm/admin/files/${id}`} crop={crop} width={size} />
  : <span style={{ width: size, height: size }} className="rounded-full bg-maroon/10 text-maroon font-bold flex items-center justify-center shrink-0">{name?.[0]?.toUpperCase()}</span>);

const EmployeeList = () => {
  const { base, can, departmentOptions, lookups, options } = useStaff();
  const go = useNavigate();
  const [filter, setFilter] = useState<Values>({ search: '', department: '', designation: '', status: '', workMode: '', from: '', to: '', archived: '', sort: 'code', dir: 'asc' });
  const [page, setPage] = useState(1);
  const [grid, setGrid] = useState(false);
  const [data, setData] = useState<any>(null);
  const [error, setError] = useState('');
  const [all, setAll] = useState<any[]>([]);
  const params = JSON.stringify(filter);
  const [tick, setTick] = useState(0); // moves on when something changes on the server
  useEffect(() => onLive(() => setTick(t => t + 1)), []);

  useEffect(() => {
    let live = true;
    const timer = setTimeout(() => {
      setError('');
      Promise.all([hrm(`/admin/employees${query({ ...filter, page, size: 20 })}`), hrm(`/admin/employees${query({ ...filter, size: 1000 })}`), can('attendance.view') ? hrm('/admin/attendance/day') : { rows: [] }])
        .then(([one, every, day]) => {
          if (!live) return;
          const status = new Map(day.rows.map((r: any) => [r.id, r.dayCode]));
          const add = (r: any) => ({ ...r, today: status.get(r.id) || '-' });
          setData({ ...one, rows: one.rows.map(add) });
          setAll(every.rows.map(add));
        }).catch(e => live && !data && setError(e.message)); // a failed background refresh keeps the list
    }, 250);
    return () => { live = false; clearTimeout(timer); };
  }, [params, page, tick]);

  const change = (n: string, x: string) => { setFilter(f => ({ ...f, [n]: x })); setPage(1); };
  const Select = ({ name, label, list }: { name: string; label: string; list: (string | [number | string, string])[] }) => (
    <select aria-label={label} value={filter[name]} onChange={e => change(name, e.target.value)} className="px-2 py-1.5 text-sm">
      <option value="">{label}</option>{list.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option>; })}
    </select>
  );
  const columns = ['Employee ID', 'Name', 'Department', 'Designation', 'Mobile', 'Official email', 'Joining date', 'Type', 'Work mode', 'Status', "Today's attendance"];
  const values = (r: any) => [r.code, r.full_name, r.department || '', r.designation || '', r.mobile || '', r.email, dmy(r.joining_date), r.employment_type, r.work_mode, r.status, r.today];
  const open = (id: number) => go(`${base}/employees/${id}`);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <ExportButtons title="Employees" columns={columns} rows={all.map(values)} />
        <div className="flex gap-2">
          <Button small kind="ghost" onClick={() => setGrid(!grid)}>{grid ? <ListIcon size={14} /> : <LayoutGrid size={14} />}{grid ? 'List view' : 'Grid view'}</Button>
          {can('employees.create') && <Button small onClick={() => go(`${base}/employees/new`)}><Plus size={14} />Add employee</Button>}
        </div>
      </div>
      <div className={`${card} p-3 flex flex-wrap gap-2`}>
        <input aria-label="Search" placeholder="Search name, Employee ID, email, mobile" value={filter.search} onChange={e => change('search', e.target.value)} className="px-3 py-1.5 text-sm w-72 max-w-full" />
        <Select name="department" label="All departments" list={departmentOptions} />
        <Select name="designation" label="All designations" list={lookups.designations.map(d => [d.id, d.name])} />
        <Select name="status" label="All statuses" list={options.statuses} />
        <Select name="workMode" label="All work modes" list={options.workModes} />
        <label className="text-xs text-ink/50 flex items-center gap-1">Joined from <input type="date" value={filter.from} max={filter.to || today()} onChange={e => change('from', upTo(e.target.value))} className="px-2 py-1 text-sm" /></label>
        <label className="text-xs text-ink/50 flex items-center gap-1">to <input type="date" value={filter.to} min={filter.from} max={today()} onChange={e => change('to', upTo(e.target.value))} className="px-2 py-1 text-sm" /></label>
        <Select name="sort" label="Sort by ID" list={[['name', 'Name'], ['joining', 'Joining date'], ['department', 'Department'], ['status', 'Status']]} />
        <Select name="dir" label="Ascending" list={[['desc', 'Descending']]} />
        <Select name="archived" label="Current employees" list={[['1', 'Archived']]} />
      </div>
      {error ? <ErrorBox text={error} /> : !data ? <Skeleton /> : !data.rows.length ? <div className={card}><Empty text="No employees found." /></div> : grid ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3">
          {data.rows.map((r: any) => (
            <button key={r.id} type="button" onClick={() => open(r.id)} className={`${card} p-4 text-left cursor-pointer hover:border-maroon/40`}>
              <div className="flex gap-3 items-center"><Avatar id={r.photo_id} crop={r.photo_crop} name={r.full_name} size={46} /><div className="min-w-0"><p className="font-bold truncate">{r.full_name}</p><p className="text-xs text-ink/50">{r.code}</p></div></div>
              <p className="text-xs text-ink/60 mt-3 truncate">{r.designation || '—'} · {r.department || '—'}</p>
              <div className="flex gap-1.5 mt-2"><Badge>{r.status}</Badge><Badge>{r.today}</Badge></div>
            </button>
          ))}
        </div>
      ) : (
        <div className={`${card} overflow-auto max-h-[65vh]`}>
          <table className="w-full table-fixed min-w-[760px] text-left text-[13px]">
            <thead className="sticky top-0 z-10"><tr className="bg-[#F6F4F2]">
              {[['Employee', 'w-[23%]'], ['Department', 'w-[16%]'], ['Contact', 'w-[22%]'], ['Joined', 'w-[14%]'], ['Status', 'w-[14%]'], ['Actions', 'w-[11%] text-right']].map(([c, w]) => <th key={c} className={`text-[12px] text-ink/55 ${w}`}>{c}</th>)}
            </tr></thead>
            <tbody className="divide-y divide-ink/6">
              {data.rows.map((r: any) => (
                <tr key={r.id} onClick={() => open(r.id)} className="cursor-pointer">
                  <td><div className="flex items-center gap-2.5 min-w-0"><Avatar id={r.photo_id} crop={r.photo_crop} name={r.full_name} size={36} />
                    <div className="min-w-0"><p className="font-bold truncate" title={r.full_name}>{r.full_name}</p><p className="text-[11px] text-ink/50">{r.code}</p></div></div></td>
                  <td><p className="truncate" title={r.department || ''}>{r.department || '—'}</p><p className="text-[11px] text-ink/50 truncate" title={r.designation || ''}>{r.designation || 'No designation'}</p></td>
                  <td><p className="truncate">{r.mobile || '—'}</p><p className="text-[11px] text-ink/50 truncate" title={r.email}>{r.email}</p></td>
                  <td><p className="truncate">{dmy(r.joining_date)}</p><p className="text-[11px] text-ink/50 truncate" title={`${r.employment_type} · ${r.work_mode}`}>{r.employment_type} · {r.work_mode}</p></td>
                  <td><Badge>{r.status}</Badge><p className="text-[11px] text-ink/50 mt-1 truncate">{r.today === '-' ? 'Not marked' : CODE_NAMES[r.today] || r.today} today</p>{r.joining_date > today() && <p className="text-[11px] font-bold text-red-600">Joining date is in the future</p>}</td>
                  <td className="text-right" onClick={ev => ev.stopPropagation()}>
                    <div className="inline-flex gap-1">
                      {can('employees.edit') && <Button small kind="ghost" aria-label={`Edit ${r.full_name}`} title="Edit" onClick={() => go(`${base}/employees/${r.id}?edit=1`)}><Pencil size={14} /></Button>}
                      {can('idcards.view') && <Button small kind="ghost" aria-label={`ID card of ${r.full_name}`} title="ID card" onClick={() => go(`${base}/employees/${r.id}?tab=ID card`)}><CreditCard size={14} /></Button>}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {data && data.total > data.size && (
        <div className="flex justify-end items-center gap-2 text-xs text-ink/55">
          <span>{data.total} employees</span>
          <Button small kind="ghost" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
          {page} / {Math.ceil(data.total / data.size)}
          <Button small kind="ghost" disabled={page * data.size >= data.total} onClick={() => setPage(page + 1)}>Next</Button>
        </div>
      )}
    </div>
  );
};

const Info = ({ items }: { items: [string, React.ReactNode][] }) => (
  <dl className={`${card} p-5 grid sm:grid-cols-2 gap-x-8 gap-y-2.5 text-[13px]`}>
    {items.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-ink/5 pb-1.5"><dt className="text-ink/50">{k}</dt><dd className="font-semibold text-right break-words">{v || '—'}</dd></div>)}
  </dl>
);

const TABS = ['Overview', 'Personal', 'Employment', 'Attendance', 'Leave', 'Salary', 'Payslips', 'Bank', 'Documents', 'Login history', 'ID card', 'Activity', 'Access'];

const EmployeeDetail = ({ id }: { id: number }) => {
  const staff = useStaff();
  const { can, base, lookups, options, departmentOptions } = staff;
  const go = useNavigate();
  const { run, confirm } = useFeedback();
  const [search, setSearch] = useSearchParams(); // the list opens a tab or the edit form directly
  const [tab, setTab] = useState(search.get('tab') || 'Overview');
  const [edit, setEdit] = useState<'' | 'all' | 'personal' | 'employment' | 'bank' | 'config' | 'password' | 'salary'>(search.has('edit') && can('employees.edit') ? 'all' : '');
  const state = useLoad<any>(() => hrm(`/admin/employees/${id}`), [id]);
  const e = state.data?.employee;
  const formValues: Values = e ? {
    ...e.profile, email: e.email, username: e.username, mobile: e.mobile, dob: e.dob, departmentId: e.department_id, designationId: e.designation_id, managerId: e.manager_id,
    shiftId: e.shift_id, joiningDate: e.joining_date, lastWorkingDate: e.last_working_date, employmentType: e.employment_type, workMode: e.work_mode, status: e.status, loginEnabled: !!e.login_enabled,
  } : {};
  const employment = useEmploymentFields(formValues, id);
  const save = async (body: Values) => { await hrm(`/admin/employees/${id}`, 'PUT', body); state.reload(); staff.reloadLookups(); };

  return (
    <Load state={state}>{data => {
      const emp = data.employee;
      const p = emp.profile;
      const name = (list: any[], key: any) => list.find(x => x.id === key)?.name;
      const closeEdit = () => { setEdit(''); setSearch({}, { replace: true }); state.reload(); };
      if (edit === 'all') return (
        <div className="flex flex-col gap-3">
          <Button small kind="ghost" className="self-start" onClick={closeEdit}>← Back to profile</Button>
          <EditEmployee employee={emp} onDone={closeEdit} documents={data.documents && <Documents id={id} rows={data.documents} reload={state.reload} />} />
        </div>
      );
      return (
        <div className="flex flex-col gap-3">
          <Button small kind="ghost" className="self-start" onClick={() => go(`${base}/employees`)}>← All employees</Button>
          <div className={`${card} p-5 flex flex-wrap items-center gap-4`}>
            <Avatar id={emp.photo_id} crop={p.photoCrop?.photoId === emp.photo_id ? p.photoCrop : null} name={emp.full_name} size={72} />
            <div className="flex-1 min-w-48">
              <h2 className="text-xl font-bold">{emp.full_name}</h2>
              <p className="text-sm text-ink/55">{emp.code} · {name(lookups.designations, emp.designation_id) || 'No designation'} · {name(lookups.departments, emp.department_id) || 'No department'}</p>
              <div className="flex gap-1.5 mt-1.5"><Badge>{emp.status}</Badge>{!emp.login_enabled && <Badge>Login disabled</Badge>}{!!emp.archived && <Badge>Archived</Badge>}</div>
            </div>
            <div className="flex flex-wrap gap-2">
              {can('idcards.view') && <Button small onClick={() => setTab('ID card')}>View ID card</Button>}
              {can('employees.edit') && <>
                <Button small onClick={() => setEdit('all')}><Pencil size={13} />Edit employee</Button>
                <Button small kind="ghost" onClick={() => setEdit('password')}>Reset password</Button>
                <Button small kind="ghost" onClick={() => run(() => save({ status: emp.status === 'Inactive' ? 'Active' : 'Inactive', loginEnabled: emp.status === 'Inactive' }), 'Updated')}>{emp.status === 'Inactive' ? 'Activate' : 'Deactivate'}</Button>
              </>}
              {can('employees.archive') && <Button small kind="danger" onClick={async () => { if (await confirm(emp.archived ? 'Restore this employee?' : 'Archive this employee? Login and ID card are disabled; records are kept.')) run(async () => { await hrm(`/admin/employees/${id}/archive`, 'POST', { archived: !emp.archived }); state.reload(); }, 'Done'); }}>{emp.archived ? 'Restore' : 'Archive'}</Button>}
              <ExportButtons title={`Employee ${emp.code}`} columns={['Field', 'Value']} rows={Object.entries({ 'Employee ID': emp.code, Name: emp.full_name, Email: emp.email, Mobile: emp.mobile, 'Joining date': dmy(emp.joining_date), Status: emp.status, ...p })} />
            </div>
          </div>
          <div role="tablist" className="flex gap-1 overflow-x-auto pb-1">
            {TABS.filter(t => ({ Attendance: can('attendance.view'), Leave: can('leave.view'), Salary: can('payroll.view'), Payslips: can('payroll.view'), Bank: can('bank.view'), Documents: can('documents.view'), 'Login history': can('logins.view'), 'ID card': can('idcards.view'), Access: can('permissions.manage') } as Record<string, boolean>)[t] ?? true)
              .map(t => <button key={t} role="tab" aria-selected={tab === t} type="button" onClick={() => setTab(t)} className={`px-3 py-1.5 rounded-xl text-[13px] font-semibold whitespace-nowrap cursor-pointer ${tab === t ? 'bg-ink text-white' : 'bg-white text-ink/60'}`}>{t}</button>)}
          </div>

          {tab === 'Overview' && <Info items={[['Employee ID', emp.code], ['Username', emp.username], ['Official email', emp.email], ['Mobile', emp.mobile], ['Joining date', dmy(emp.joining_date)], ['Employment type', emp.employment_type], ['Work mode', emp.work_mode], ['Manager', lookups.employees.find(x => x.id === emp.manager_id)?.full_name]]} />}
          {tab === 'Personal' && <>{can('employees.edit') && <Button small className="self-end" onClick={() => setEdit('personal')}>Edit personal details</Button>}
            <Info items={[['Date of birth', dmy(emp.dob)], ['Age', age(emp.dob)], ['Gender', p.gender], ['Blood group', p.bloodGroup], ['Personal email', p.personalEmail], ['Alternate mobile', p.altMobile], ['Emergency contact', p.emergencyName], ['Emergency number', p.emergencyNumber], ['Relationship', p.emergencyRelation], ['Current address', p.currentAddress], ['Permanent address', p.permanentAddress], ['City', p.city], ['State', p.state], ['Country', p.country], ['PIN', p.pin]]} /></>}
          {tab === 'Employment' && <>{can('employees.edit') && <div className="flex gap-2 self-end"><Button small kind="ghost" onClick={() => setEdit('config')}>Leave & weekly off</Button><Button small onClick={() => setEdit('employment')}>Edit employment</Button></div>}
            <Info items={[['Department', name(departmentOptions.map(([i, n]) => ({ id: i, name: n })), emp.department_id)], ['Designation', name(lookups.designations, emp.designation_id)], ['Shift', name(lookups.shifts, emp.shift_id)], ['Office location', p.officeLocation], ['Probation months', p.probationMonths], ['Probation ends', dmy(p.probationEnd)], ['Confirmed on', dmy(p.confirmationDate)], ['Last working date', dmy(emp.last_working_date)], ['Remarks', p.remarks]]} /></>}
          {tab === 'Attendance' && <AttendanceMonth employeeId={id} />}
          {tab === 'Leave' && <LeaveTab id={id} />}
          {tab === 'Salary' && <SalaryTab id={id} onAdd={() => setEdit('salary')} version={edit} />}
          {tab === 'Payslips' && <PayslipTab id={id} />}
          {tab === 'Bank' && emp.bank && <>{can('employees.edit') && <Button small className="self-end" onClick={() => setEdit('bank')}>Edit bank details</Button>}
            <Info items={[['Account holder', emp.bank.holder], ['Bank', emp.bank.bankName], ['Account number', emp.bank.accountNumber], ['IFSC', emp.bank.ifsc], ['Branch', emp.bank.branch], ['UPI', emp.bank.upi]]} /></>}
          {tab === 'Documents' && data.documents && <Documents id={id} rows={data.documents} reload={state.reload} />}
          {tab === 'Login history' && data.sessions && <DataTable rows={data.sessions} columns={[{ label: 'Login', value: (s: any) => dateTime(s.login_at) }, { label: 'Logout', value: (s: any) => dateTime(s.logout_at) }, { label: 'Last activity', value: (s: any) => dateTime(s.last_seen) }, { label: 'Device', value: (s: any) => `${s.device} · ${s.browser} · ${s.os}` }, { label: 'Status', value: (s: any) => s.status, render: (s: any) => <Badge>{s.status}</Badge> }]} />}
          {tab === 'ID card' && <IdCard employeeId={id} />}
          {tab === 'Activity' && <DataTable rows={data.activity} columns={[{ label: 'When', value: (a: any) => dateTime(a.at) }, { label: 'By', value: (a: any) => a.actor }, { label: 'Action', value: (a: any) => a.action }, { label: 'Reason', value: (a: any) => a.reason || '' }]} />}
          {tab === 'Access' && <Access employee={emp} reload={state.reload} />}

          {edit === 'personal' && <FormModal wide title="Personal details" fields={personalFields(formValues).filter(f => !['fullName', 'sameAddress'].includes(f.name))} initial={formValues} onClose={() => setEdit('')} submit={v => save(v)} />}
          {edit === 'employment' && <FormModal wide title="Employment details" fields={[{ name: 'username', label: 'Username', required: true }, ...employment, { name: 'loginEnabled', label: 'Login access enabled', type: 'checkbox' }]} initial={formValues} onClose={() => setEdit('')} submit={v => save(v)} />}
          {edit === 'bank' && <FormModal title="Bank details" fields={bankFields} initial={{ ...emp.bank, confirmAccountNumber: emp.bank.accountNumber }} onClose={() => setEdit('')} submit={v => save({ bank: v })} />}
          {edit === 'config' && <FormModal title="Leave and weekly off" fields={configFields(lookups.leaveTypes, emp.config.weeklyOffs?.split(',') || [])} initial={{ ...Object.fromEntries(Object.entries(emp.config.leave || {}).map(([k, v]) => [`leave_${k}`, v])), weeklyOffs: emp.config.weeklyOffs?.split(',').map(Number) || [] }} onClose={() => setEdit('')} submit={v => save({ config: configBody(v) })} />}
          {edit === 'password' && <FormModal title="Reset password" label="Reset" fields={[{ name: 'password', label: 'New password', type: 'password', required: true, full: true, hint: 'Give this to the employee. All their sessions end now.' }]} onClose={() => setEdit('')} submit={v => hrm(`/admin/employees/${id}/reset-password`, 'POST', v)} />}
          {edit === 'salary' && <FormModal wide title="New salary / increment" fields={[...salaryFields({}), { name: 'reason', label: 'Reason', full: true }]} initial={{ effectiveFrom: today(), paymentMethod: 'Bank Transfer' }} onClose={() => setEdit('')} submit={v => hrm(`/admin/payroll/salary/${id}`, 'POST', salaryBody(v))} />}
        </div>
      );
    }}</Load>
  );
};

const LeaveTab = ({ id }: { id: number }) => {
  const state = useLoad<any>(() => Promise.all([hrm(`/admin/leave/balances/${id}`), hrm(`/admin/leave?employee=${id}`)]), [id]);
  return <Load state={state}>{([b, list]) => <>
    <DataTable search={false} rows={b.rows} columns={[{ label: `Leave type (${b.year})`, value: (r: any) => r.name }, { label: 'Credited', value: (r: any) => r.credited }, { label: 'Used', value: (r: any) => r.used }, { label: 'Pending', value: (r: any) => r.pending }, { label: 'Available', value: (r: any) => r.available }]} />
    <DataTable rows={list.rows} empty="No leave requests." columns={[{ label: 'Type', value: (r: any) => r.type_name }, { label: 'From', value: (r: any) => dmy(r.from_date) }, { label: 'To', value: (r: any) => dmy(r.to_date) }, { label: 'Days', value: (r: any) => Number(r.days) }, { label: 'Status', value: (r: any) => r.status, render: (r: any) => <Badge>{r.status}</Badge> }]} />
  </>}</Load>;
};

const SalaryTab = ({ id, onAdd, version }: { id: number; onAdd: () => void; version: string }) => {
  const { can } = useStaff();
  const state = useLoad<any>(() => hrm(`/admin/payroll/salary/${id}`), [id, version]);
  const [advance, setAdvance] = useState(false);
  return <Load state={state}>{d => <>
    {can('payroll.manage') && <div className="flex gap-2 justify-end"><Button small kind="ghost" onClick={() => setAdvance(true)}>Record advance</Button><Button small onClick={onAdd}>New salary / increment</Button></div>}
    <DataTable search={false} exportAs="Salary history" empty="Salary not configured." rows={[...d.rows].reverse()} columns={[{ label: 'Effective from', value: (s: any) => dmy(s.effective_from) }, { label: 'Monthly gross', value: (s: any) => money(s.gross) }, { label: 'Annual', value: (s: any) => money(s.gross * 12) }, { label: 'Basic', value: (s: any) => money(s.basic) }, { label: 'HRA', value: (s: any) => money(s.hra) }, { label: 'Special', value: (s: any) => money(s.special) }]} />
    <DataTable search={false} empty="No advances." rows={d.advances} columns={[{ label: 'Advance date', value: (a: any) => dmy(a.date) }, { label: 'Amount', value: (a: any) => money(a.amount) }, { label: 'Monthly recovery', value: (a: any) => money(a.installment) }, { label: 'Note', value: (a: any) => a.note || '' }]} />
    {advance && <FormModal title="Salary advance" fields={[{ name: 'date', label: 'Date', type: 'date', required: true, max: today() }, { name: 'amount', label: 'Amount', type: 'number', required: true }, { name: 'installment', label: 'Recover per month', type: 'number', required: true }, { name: 'note', label: 'Note' }]} initial={{ date: today() }} onClose={() => setAdvance(false)} submit={async v => { await hrm('/admin/payroll/advances', 'POST', { ...v, employeeId: id }); state.reload(); }} />}
  </>}</Load>;
};

const PayslipTab = ({ id }: { id: number }) => {
  const { run } = useFeedback();
  const state = useLoad<any>(() => hrm(`/admin/payroll?employee=${id}`), [id]);
  return <Load state={state}>{d => <DataTable empty="No payroll yet." rows={d.rows} columns={[{ label: 'Month', value: (r: any) => r.month }, { label: 'Net', value: (r: any) => money(r.net) }, { label: 'Paid', value: (r: any) => money(r.paid) }, { label: 'Status', value: (r: any) => r.status, render: (r: any) => <Badge>{r.status}</Badge> }]}
    actions={(r: any) => <Button small kind="ghost" onClick={() => run(async () => { const { payslipPdf } = await import('../documents'); await payslipPdf(await hrm(`/admin/payroll/${r.id}`)); })}>Payslip PDF</Button>} />}</Load>;
};

export const Documents = ({ id, rows, reload }: { id: number; rows: any[]; reload: () => void }) => {
  const { can, options } = useStaff();
  const { run, confirm } = useFeedback();
  const [kind, setKind] = useState('Identity Proof');
  return (
    <>
      {can('documents.create') && (
        <div className={`${card} p-3 flex flex-wrap items-center gap-2`}>
          <select aria-label="Document type" value={kind} onChange={e => setKind(e.target.value)} className="px-3 py-1.5 text-sm">{['photo', ...options.documentKinds].map(k => <option key={k} value={k}>{k === 'photo' ? 'Profile photo' : k}</option>)}</select>
          <input type="file" aria-label="Upload file" accept=".pdf,.jpg,.jpeg,.png,.docx" className="text-sm" onChange={e => { const file = e.target.files?.[0]; e.target.value = ''; if (file) run(async () => { await upload(`/admin/employees/${id}/files?kind=${encodeURIComponent(kind)}`, file); reload(); }, 'Uploaded'); }} />
        </div>
      )}
      <DataTable empty="No documents uploaded." rows={rows} columns={[{ label: 'Type', value: (f: any) => f.kind }, { label: 'File', value: (f: any) => f.name }, { label: 'Size', value: (f: any) => `${Math.ceil(f.size / 1024)} KB` }, { label: 'Uploaded', value: (f: any) => dmy(f.created_at) }]}
        actions={(f: any) => <>
          <a href={`/api/hrm/admin/files/${f.id}`} target="_blank" rel="noreferrer" className="text-[12px] font-bold text-maroon px-2 py-1.5">Download</a>
          {can('documents.archive') && <Button small kind="danger" onClick={async () => { if (await confirm(`Delete ${f.name}?`)) run(async () => { await hrm(`/admin/employees/${id}/files/${f.id}`, 'DELETE'); reload(); }, 'Deleted'); }}>Delete</Button>}
        </>} />
    </>
  );
};

const Access = ({ employee, reload }: { employee: any; reload: () => void }) => {
  const { roles, modules, actions } = useStaff();
  const { run } = useFeedback();
  const [role, setRole] = useState(employee.role);
  const [extra, setExtra] = useState<string[]>(employee.extraPermissions);
  const base = roles[role] || [];
  return (
    <div className={`${card} p-5 flex flex-col gap-4`}>
      <label className="text-sm font-semibold">Role
        <select value={role} onChange={e => setRole(e.target.value)} className="ml-3 px-3 py-1.5 text-sm">{Object.keys(roles).filter(r => r !== 'super_admin').map(r => <option key={r} value={r}>{r.replace('_', ' ')}</option>)}</select>
      </label>
      <p className="text-xs text-ink/50">Ticked and greyed boxes come from the role. Tick others to give extra permissions. Staff with a role use HRM at /employee/manage.</p>
      <div className="overflow-x-auto">
        <table className="text-[12px]">
          <thead><tr><th className="text-left">Module</th>{actions.map(a => <th key={a}>{a}</th>)}</tr></thead>
          <tbody>{modules.filter(m => m !== 'permissions').map(m => (
            <tr key={m}><td className="font-semibold capitalize">{m}</td>{actions.map(a => {
              const key = `${m}.${a}`;
              return <td key={a} className="text-center"><input type="checkbox" aria-label={key} disabled={base.includes(key)} checked={base.includes(key) || extra.includes(key)} onChange={e => setExtra(e.target.checked ? [...extra, key] : extra.filter(x => x !== key))} /></td>;
            })}</tr>
          ))}</tbody>
        </table>
      </div>
      <Button className="self-start" onClick={() => run(async () => { await hrm(`/admin/employees/${employee.id}/access`, 'PUT', { role, permissions: extra }); reload(); }, 'Access updated')}>Save access</Button>
    </div>
  );
};

const Employees = () => {
  const { item } = useParams();
  const { base } = useStaff();
  const go = useNavigate();
  if (item === 'new') return <EmployeeForm onDone={id => go(id ? `${base}/employees/${id}` : `${base}/employees`)} />;
  return item ? <EmployeeDetail key={item} id={Number(item)} /> : <EmployeeList />;
};
export default Employees;
export type { Field };
