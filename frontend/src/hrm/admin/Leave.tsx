import React, { useState } from 'react';
import { hrm, dmy } from '../api';
import { Button, Badge, Load, useLoad, useFeedback, DataTable, FormModal, Modal, Field } from '../ui';
import { useStaff } from './context';

const Leave = () => {
  const { can, options, employeeOptions, lookups, reloadLookups } = useStaff();
  const { run, confirm } = useFeedback();
  const [view, setView] = useState<'requests' | 'balances' | 'types'>('requests');
  const [partial, setPartial] = useState<any>(null);
  const [dates, setDates] = useState<string[]>([]);
  const [adjust, setAdjust] = useState(false);
  const [type, setType] = useState<any>(null);
  const [employee, setEmployee] = useState('');
  const requests = useLoad<any>(() => hrm('/admin/leave'), []);
  const types = useLoad<any>(() => hrm('/admin/leave/types'), []);
  const balance = useLoad<any>(() => (employee ? hrm(`/admin/leave/balances/${employee}`) : Promise.resolve({ rows: [] })), [employee]);

  const decide = async (r: any, decision: 'approve' | 'reject', only?: string[]) => {
    const comment = await confirm(`${decision === 'approve' ? 'Approve' : 'Reject'} ${r.status === 'Cancellation Requested' ? 'cancellation' : 'leave'} for ${r.name}?`, decision === 'reject');
    if (comment) run(async () => { await hrm(`/admin/leave/${r.id}/decide`, 'POST', { decision, comment: comment === 'yes' ? '' : comment, dates: only }); requests.reload(); balance.reload(); setPartial(null); }, 'Done');
  };

  const typeFields: Field[] = [
    { name: 'name', label: 'Leave type name', required: true }, { name: 'code', label: 'Leave code', required: true },
    { name: 'annual_days', label: 'Annual allocation (days)', type: 'number' }, { name: 'monthly_accrual', label: 'Monthly accrual (days)', type: 'number', hint: 'If set, credited monthly instead of yearly' },
    { name: 'monthly_limit', label: 'Monthly limit (0 = none)', type: 'number' }, { name: 'max_consecutive', label: 'Max consecutive days (0 = none)', type: 'number' },
    { name: 'notice_days', label: 'Minimum notice (days)', type: 'number' }, { name: 'max_carry', label: 'Maximum carry forward', type: 'number' },
    { name: 'employment_types', label: 'Applies to (none selected = everyone)', type: 'multi', options: options.employmentTypes },
    { name: 'paid', label: 'Paid leave', type: 'checkbox' }, { name: 'carry_forward', label: 'Carry forward (the rest expires at year end)', type: 'checkbox' },
    { name: 'half_day', label: 'Half day allowed', type: 'checkbox' }, { name: 'document_required', label: 'Supporting document required', type: 'checkbox' },
    { name: 'count_off_days', label: 'Count holidays and weekly offs inside the leave', type: 'checkbox' }, { name: 'active', label: 'Active', type: 'checkbox' },
  ];

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        {([['requests', 'Requests'], ['balances', 'Balances'], ['types', 'Leave types & policy']] as const).map(([k, l]) => <Button key={k} small kind={view === k ? 'primary' : 'ghost'} onClick={() => setView(k)}>{l}</Button>)}
      </div>

      {view === 'requests' && <Load state={requests}>{d => <DataTable exportAs="Leave requests" empty="No leave requests." rows={d.rows}
        columns={[{ label: 'Employee', value: (r: any) => `${r.code} ${r.name}` }, { label: 'Type', value: (r: any) => r.type_name }, { label: 'From', value: (r: any) => dmy(r.from_date) }, { label: 'To', value: (r: any) => dmy(r.to_date) },
          { label: 'Days', value: (r: any) => `${Number(r.days)}${r.half ? ` (${r.half} half)` : ''}` }, { label: 'Reason', value: (r: any) => r.reason },
          { label: 'Document', value: (r: any) => (r.file_id ? 'Yes' : ''), render: (r: any) => r.file_id ? <a className="text-maroon font-bold" href={`/api/hrm/admin/files/${r.file_id}`} target="_blank" rel="noreferrer">View</a> : '—' },
          { label: 'Status', value: (r: any) => r.status, render: (r: any) => <Badge>{r.status}</Badge> }, { label: 'Comment', value: (r: any) => r.comment || '' }]}
        actions={(r: any) => ['Pending', 'Cancellation Requested'].includes(r.status) ? <>
          {can('leave.approve') && <Button small kind="success" onClick={() => decide(r, 'approve')}>Approve</Button>}
          {can('leave.approve') && r.status === 'Pending' && r.dates.length > 1 && <Button small kind="ghost" onClick={() => { setPartial(r); setDates(r.dates.map((x: any) => x.date)); }}>Partial</Button>}
          {can('leave.reject') && <Button small kind="danger" onClick={() => decide(r, 'reject')}>Reject</Button>}
        </> : null} />}</Load>}

      {view === 'balances' && <>
        <div className="flex flex-wrap gap-2">
          <select aria-label="Employee" value={employee} onChange={e => setEmployee(e.target.value)} className="px-3 py-1.5 text-sm"><option value="">Choose an employee…</option>{employeeOptions.map(([i, n]) => <option key={i} value={i}>{n}</option>)}</select>
          {can('leave.manage') && <Button small onClick={() => setAdjust(true)}>Assign / adjust leaves</Button>}
        </div>
        {employee && <Load state={balance}>{d => <DataTable search={false} exportAs="Leave balance" rows={d.rows} columns={[{ label: 'Leave type', value: (r: any) => r.name }, { label: 'Credited', value: (r: any) => r.credited }, { label: 'Used', value: (r: any) => r.used }, { label: 'Pending', value: (r: any) => r.pending }, { label: 'Available', value: (r: any) => r.available }]} />}</Load>}
      </>}

      {view === 'types' && <Load state={types}>{d => <DataTable exportAs="Leave types" rows={d.rows} toolbar={can('leave.manage') && <Button small onClick={() => setType({ paid: 1, half_day: 1, active: 1 })}>Add leave type</Button>}
        columns={[{ label: 'Code', value: (t: any) => t.code }, { label: 'Name', value: (t: any) => t.name }, { label: 'Paid', value: (t: any) => (t.paid ? 'Paid' : 'Unpaid') }, { label: 'Per year', value: (t: any) => Number(t.annual_days) }, { label: 'Monthly accrual', value: (t: any) => Number(t.monthly_accrual) }, { label: 'Carry forward', value: (t: any) => (t.carry_forward ? `up to ${Number(t.max_carry)}` : 'No') }, { label: 'Active', value: (t: any) => (t.active ? 'Yes' : 'No') }]}
        actions={can('leave.manage') ? (t: any) => <Button small kind="ghost" onClick={() => setType(t)}>Edit</Button> : undefined} />}</Load>}

      {partial && (
        <Modal title="Approve selected dates" onClose={() => setPartial(null)}>
          <div className="flex flex-col gap-2 mb-4">{partial.dates.map((x: any) => <label key={x.date} className="flex gap-2 text-sm"><input type="checkbox" checked={dates.includes(x.date)} onChange={e => setDates(e.target.checked ? [...dates, x.date] : dates.filter(d => d !== x.date))} />{dmy(x.date)}</label>)}</div>
          <Button disabled={!dates.length} onClick={() => decide(partial, 'approve', dates)}>Approve {dates.length} date(s)</Button>
        </Modal>
      )}
      {adjust && <FormModal title="Assign or adjust leaves" fields={[
        { name: 'employeeId', label: 'Employee', type: 'select', options: employeeOptions, required: true, full: true },
        { name: 'leaveTypeId', label: 'Leave type', type: 'select', options: lookups.leaveTypes.map(t => [t.id, t.name]), required: true },
        { name: 'days', label: 'Days (+ add, − reduce)', type: 'number', required: true }, { name: 'reason', label: 'Reason', required: true, full: true },
      ]} initial={{ employeeId: employee }} onClose={() => setAdjust(false)} submit={async v => { await hrm('/admin/leave/adjust', 'POST', v); balance.reload(); }} />}
      {type && <FormModal wide title={type.id ? 'Edit leave type' : 'New leave type'} fields={typeFields} initial={{ ...type, employment_types: type.employment_types ? String(type.employment_types).split(',') : [] }} onClose={() => setType(null)}
        submit={async v => { await hrm(type.id ? `/admin/leave/types/${type.id}` : '/admin/leave/types', type.id ? 'PUT' : 'POST', v); types.reload(); reloadLookups(); }} />}
    </div>
  );
};
export default Leave;
