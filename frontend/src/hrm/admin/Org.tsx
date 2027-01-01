// Holiday calendar, work shifts, departments and designations.
import React, { useState } from 'react';
import { hrm, dmy, today } from '../api';
import { Button, Load, useLoad, useFeedback, DataTable, FormModal, Field, Values, card } from '../ui';
import { useStaff } from './context';

const DAYS: [number, string][] = [[0, 'Sun'], [1, 'Mon'], [2, 'Tue'], [3, 'Wed'], [4, 'Thu'], [5, 'Fri'], [6, 'Sat']];
const split = (v?: string) => (v ? v.split(',') : []);

export const Holidays = () => {
  const { can, departmentOptions, employeeOptions } = useStaff();
  const { run, confirm } = useFeedback();
  const [year, setYear] = useState(today().slice(0, 4));
  const [edit, setEdit] = useState<Values | null>(null);
  const [bulk, setBulk] = useState(false);
  const state = useLoad<any>(() => hrm(`/admin/org/holidays?year=${year}`), [year]);
  const fields: Field[] = [
    { name: 'name', label: 'Holiday name', required: true }, { name: 'date', label: 'Date', type: 'date', required: true },
    { name: 'type', label: 'Type', type: 'select', options: ['Company', 'National', 'Festival', 'Optional'] }, { name: 'paid', label: 'Paid holiday', type: 'checkbox' },
    { name: 'description', label: 'Description', full: true }, { name: 'departments', label: 'Departments (none = all)', type: 'multi', options: departmentOptions },
    { name: 'locations', label: 'Office locations, comma separated (empty = all)', full: true }, { name: 'employees', label: 'Only these employees (none = all)', type: 'multi', options: employeeOptions },
  ];
  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-ink/50">Weekly offs and alternate Saturdays are set on each shift (Work Shifts tab).</p>
      <Load state={state}>{d => <DataTable exportAs={`Holidays ${year}`} empty="No holidays added for this year." rows={d.rows} pageSize={40}
        toolbar={<>
          <input type="number" aria-label="Year" value={year} onChange={e => e.target.value.length === 4 && setYear(e.target.value)} defaultValue={year} className="px-3 py-1.5 text-sm w-24" />
          {can('holidays.create') && <><Button small onClick={() => setEdit({ paid: true, type: 'Company' })}>Add holiday</Button><Button small kind="ghost" onClick={() => setBulk(true)}>Add many</Button></>}
        </>}
        columns={[{ label: 'Date', value: (h: any) => dmy(h.date) }, { label: 'Day', value: (h: any) => DAYS[new Date(`${h.date}T00:00:00Z`).getUTCDay()][1] }, { label: 'Holiday', value: (h: any) => h.name }, { label: 'Type', value: (h: any) => h.type }, { label: 'Paid', value: (h: any) => (h.paid ? 'Yes' : 'No') }, { label: 'Applies to', value: (h: any) => (h.departments || h.locations || h.employees ? 'Selected' : 'Everyone') }]}
        actions={(h: any) => <>
          {can('holidays.edit') && <Button small kind="ghost" onClick={() => setEdit({ ...h, paid: !!h.paid, departments: split(h.departments), employees: split(h.employees) })}>Edit</Button>}
          {can('holidays.archive') && h.date > today() && <Button small kind="danger" onClick={async () => { if (await confirm(`Remove ${h.name}?`)) run(async () => { await hrm(`/admin/org/holidays/${h.id}`, 'DELETE'); state.reload(); }, 'Removed'); }}>Remove</Button>}
        </>} />}</Load>
      {edit && <FormModal wide title={edit.id ? 'Edit holiday' : 'Add holiday'} fields={fields} initial={edit} onClose={() => setEdit(null)} submit={async v => { await hrm(edit.id ? `/admin/org/holidays/${edit.id}` : '/admin/org/holidays', edit.id ? 'PUT' : 'POST', v); state.reload(); }} />}
      {bulk && <FormModal title="Add many holidays" fields={[{ name: 'lines', label: 'One per line: YYYY-MM-DD, Holiday name', type: 'textarea', required: true }]} onClose={() => setBulk(false)}
        submit={async v => { await hrm('/admin/org/holidays', 'POST', { holidays: v.lines.split('\n').filter((l: string) => l.trim()).map((l: string) => { const [date, ...name] = l.split(','); return { date: date.trim(), name: name.join(',').trim() }; }) }); state.reload(); }} />}
    </div>
  );
};

export const Shifts = () => {
  const { can, lookups, employeeOptions, reloadLookups } = useStaff();
  const [edit, setEdit] = useState<Values | null>(null);
  const [assign, setAssign] = useState(false);
  const fields: Field[] = [
    { name: 'name', label: 'Shift name', required: true, hint: 'e.g. Regular, Morning, Evening, Night, Flexible, Internship' }, { name: 'code', label: 'Shift code', required: true },
    { name: 'start_time', label: 'Start time', type: 'time', required: true }, { name: 'end_time', label: 'End time (earlier than start = overnight)', type: 'time', required: true },
    { name: 'break_minutes', label: 'Allowed break (minutes)', type: 'number' }, { name: 'grace_minutes', label: 'Grace period (minutes)', type: 'number' },
    { name: 'half_day_minutes', label: 'Half day minimum (minutes worked)', type: 'number' }, { name: 'full_day_minutes', label: 'Full day minimum (minutes worked)', type: 'number' },
    { name: 'weekly_offs', label: 'Weekly off days', type: 'multi', options: DAYS }, { name: 'saturdays_off', label: 'Alternate Saturdays off', type: 'multi', options: [[1, '1st'], [2, '2nd'], [3, '3rd'], [4, '4th'], [5, '5th']] },
    { name: 'effective_date', label: 'Effective date', type: 'date' }, { name: 'overtime_eligible', label: 'Overtime eligible', type: 'checkbox' },
    { name: 'flexible', label: 'Flexible timing (no late or early marks)', type: 'checkbox' }, { name: 'active', label: 'Active', type: 'checkbox' },
  ];
  return (
    <div className="flex flex-col gap-3">
      <DataTable exportAs="Shifts" rows={lookups.shifts} toolbar={<>
        {can('shifts.create') && <Button small onClick={() => setEdit({ active: true, break_minutes: 60, grace_minutes: 10, half_day_minutes: 240, full_day_minutes: 480, weekly_offs: [0] })}>Add shift</Button>}
        {can('shifts.edit') && <Button small kind="ghost" onClick={() => setAssign(true)}>Assign to employees</Button>}
      </>}
        columns={[{ label: 'Code', value: (s: any) => s.code }, { label: 'Name', value: (s: any) => s.name }, { label: 'Timing', value: (s: any) => `${s.start_time} – ${s.end_time}` }, { label: 'Grace', value: (s: any) => s.grace_minutes }, { label: 'Full day (min)', value: (s: any) => s.full_day_minutes }, { label: 'Weekly off', value: (s: any) => split(s.weekly_offs).map(d => DAYS[Number(d)][1]).join(', ') }, { label: 'Active', value: (s: any) => (s.active ? 'Yes' : 'No') }]}
        actions={can('shifts.edit') ? (s: any) => <Button small kind="ghost" onClick={() => setEdit({ ...s, weekly_offs: split(s.weekly_offs).map(Number), saturdays_off: split(s.saturdays_off).map(Number) })}>Edit</Button> : undefined} />
      <p className="text-xs text-ink/50">Changes apply to days that are not yet recorded. Recorded attendance keeps its own copy of the shift.</p>
      {edit && <FormModal wide title={edit.id ? 'Edit shift' : 'New shift'} fields={fields} initial={edit} onClose={() => setEdit(null)} submit={async v => { await hrm(edit.id ? `/admin/org/shifts/${edit.id}` : '/admin/org/shifts', edit.id ? 'PUT' : 'POST', v); reloadLookups(); }} />}
      {assign && <FormModal title="Assign shift" fields={[{ name: 'shiftId', label: 'Shift', type: 'select', options: lookups.shifts.map(s => [s.id, s.name]), required: true }, { name: 'from', label: 'From date', type: 'date', min: today(), required: true }, { name: 'employeeIds', label: 'Employees', type: 'multi', options: employeeOptions }]}
        initial={{ from: today() }} onClose={() => setAssign(false)} submit={v => hrm('/admin/org/shifts/assign', 'POST', v)} />}
    </div>
  );
};

export const Departments = () => {
  const { can, lookups, departmentOptions, employeeOptions, reloadLookups } = useStaff();
  const [dept, setDept] = useState<Values | null>(null);
  const [desig, setDesig] = useState<Values | null>(null);
  const save = (path: string, id: number | undefined, v: Values) => hrm(id ? `${path}/${id}` : path, id ? 'PUT' : 'POST', v).then(reloadLookups);
  return (
    <div className="grid xl:grid-cols-2 gap-4 items-start">
      <DataTable exportAs="Departments" rows={lookups.departments} toolbar={can('departments.create') && <Button small onClick={() => setDept({ active: true })}>Add department</Button>}
        columns={[{ label: 'Department', value: (d: any) => d.name }, { label: 'Head', value: (d: any) => d.head || '—' }, { label: 'Employees', value: (d: any) => d.employees }, { label: 'Active', value: (d: any) => (d.active ? 'Yes' : 'No') }]}
        actions={can('departments.edit') ? (d: any) => <Button small kind="ghost" onClick={() => setDept(d)}>Edit</Button> : undefined} />
      <DataTable exportAs="Designations" empty="No designations yet." rows={lookups.designations} toolbar={can('departments.create') && <Button small onClick={() => setDesig({ active: true })}>Add designation</Button>}
        columns={[{ label: 'Designation', value: (d: any) => d.name }, { label: 'Department', value: (d: any) => lookups.departments.find(x => x.id === d.department_id)?.name || 'Any' }, { label: 'Responsibilities', value: (d: any) => d.responsibilities || '' }, { label: 'Active', value: (d: any) => (d.active ? 'Yes' : 'No') }]}
        actions={can('departments.edit') ? (d: any) => <Button small kind="ghost" onClick={() => setDesig(d)}>Edit</Button> : undefined} />
      <p className="text-xs text-ink/50 xl:col-span-2">Reporting managers are set on each employee. Circular reporting is blocked.</p>
      {dept && <FormModal title="Department" fields={[{ name: 'name', label: 'Name', required: true }, { name: 'head_id', label: 'Department head', type: 'select', options: employeeOptions }, { name: 'active', label: 'Active', type: 'checkbox' }]} initial={{ ...dept, active: !!dept.active }} onClose={() => setDept(null)} submit={v => save('/admin/org/departments', dept.id, v)} />}
      {desig && <FormModal title="Designation" fields={[{ name: 'name', label: 'Name', required: true }, { name: 'department_id', label: 'Department', type: 'select', options: departmentOptions }, { name: 'responsibilities', label: 'Responsibilities', type: 'textarea' }, { name: 'active', label: 'Active', type: 'checkbox' }]} initial={{ ...desig, active: !!desig.active }} onClose={() => setDesig(null)} submit={v => save('/admin/org/designations', desig.id, v)} />}
    </div>
  );
};
export { card };
