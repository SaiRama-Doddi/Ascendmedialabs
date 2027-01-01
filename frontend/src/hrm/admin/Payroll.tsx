// "Salary Calculation" (run and inspect) and "Payroll" (approve, finalize, pay) share this screen.
import React, { useState } from 'react';
import { hrm, upload, query, money, dmy, hm, thisMonth, today, monthName, upTo } from '../api';
import { Button, Badge, Load, useLoad, useFeedback, DataTable, FormModal, Modal, StatCard, card } from '../ui';
import { useStaff } from './context';

export const Breakdown = ({ data }: { data: any }) => {
  const Table = ({ title, rows, total }: { title: string; rows: any[]; total: number }) => (
    <div><h4 className="text-sm font-bold mb-1">{title}</h4>
      <table className="w-full text-[13px]"><tbody>{rows.map(r => <tr key={r.label}><td className="py-1">{r.label}</td><td className="text-right tabular-nums">{money(r.amount)}</td></tr>)}
        <tr className="border-t border-ink/15 font-bold"><td className="py-1">Total</td><td className="text-right">{money(total)}</td></tr></tbody></table></div>
  );
  return (
    <div className="flex flex-col gap-4">
      <p className="text-[13px] bg-cream/60 rounded-xl p-3 leading-relaxed">
        Period {dmy(data.from)} to {dmy(data.to)} ({data.calendarDays} days, employed {data.employedDays}). Monthly gross {money(data.monthlyGross)}. Daily salary = gross ÷ {data.divisor} ({data.rules.divisor}) = <b>{money(data.dailyRate)}</b>.
        Loss of pay days: <b>{data.lopDays}</b> (absent {data.attendance.absent}, unpaid leave {data.attendance.unpaidLeave}, half days {data.attendance.halfDays}). Paid leave {data.attendance.paidLeave}, holidays {data.attendance.holidays}, weekly offs {data.attendance.weeklyOffs} are not deducted.
        Late arrivals {data.lateCount}, early departures {data.attendance.earlyCount}, overtime {hm(data.overtimeMinutes)}.
      </p>
      <div className="grid sm:grid-cols-2 gap-5"><Table title="Earnings" rows={data.earnings} total={data.gross + data.additions} /><Table title="Deductions" rows={data.deductions} total={data.totalDeductions} /></div>
      <p className="text-base font-bold">Net payable: {money(data.net)}</p>
      {data.issues.length > 0 && <div className="text-[13px] bg-amber-50 border border-amber-200 rounded-xl p-3"><b>Needs review:</b><ul className="list-disc ml-5">{data.issues.map((i: string) => <li key={i}>{i}</li>)}</ul></div>}
    </div>
  );
};

const Payroll = ({ mode }: { mode: 'calculate' | 'payroll' }) => {
  const { can, departmentOptions, employeeOptions } = useStaff();
  const { run, confirm, toast } = useFeedback();
  const previous = () => { const d = new Date(`${thisMonth()}-01T00:00:00Z`); d.setUTCMonth(d.getUTCMonth() - 1); return d.toISOString().slice(0, 7); };
  const [month, setMonth] = useState(previous());
  const [department, setDepartment] = useState('');
  const [employee, setEmployee] = useState('');
  const [view, setView] = useState<any>(null);
  const [adjust, setAdjust] = useState<any>(null);
  const [pay, setPay] = useState<any>(null);
  const [proof, setProof] = useState<number | null>(null);
  const [picked, setPicked] = useState<number[]>([]);
  const [busy, setBusy] = useState(false);
  const state = useLoad<any>(() => hrm(`/admin/payroll${query({ month, department, employee })}`), [month, department, employee]);
  const settings = useLoad<any>(() => hrm('/admin/org/settings').catch(() => null), []);

  const action = async (name: string, ids: number[]) => {
    const needReason = ['reopen', 'hold'].includes(name);
    let reason = await confirm(`${name[0].toUpperCase()}${name.slice(1)} ${ids.length} payroll record(s)?`, needReason);
    if (!reason) return;
    await run(async () => {
      let { results } = await hrm('/admin/payroll/action', 'POST', { action: name, ids, reason: reason === 'yes' ? '' : reason });
      const blocked = results.filter((r: any) => !r.ok);
      if (name === 'approve' && blocked.length) {
        const why = await confirm(`${blocked[0].error} — approve anyway?`, true);
        if (why) results = (await hrm('/admin/payroll/action', 'POST', { action: name, ids: blocked.map((r: any) => r.id), reason: why })).results;
      }
      const failed = results.filter((r: any) => !r.ok);
      if (failed.length) toast(`${failed.length} not changed: ${failed[0].error}`, true); else toast('Done');
      setPicked([]); state.reload();
    });
  };
  const generate = async () => {
    setBusy(true);
    await run(async () => {
      const r = await hrm('/admin/payroll/generate', 'POST', { month, department, employee });
      toast(`${r.generated} calculated, ${r.locked} locked${r.noSalary.length ? `, no salary: ${r.noSalary.join(', ')}` : ''}`);
      state.reload();
    });
    setBusy(false);
  };
  const slip = (r: any) => run(async () => { const { payslipPdf } = await import('../documents'); await payslipPdf(await hrm(`/admin/payroll/${r.id}`)); });

  return (
    <div className="flex flex-col gap-3">
      <div className={`${card} p-3 flex flex-wrap items-center gap-2`}>
        <input type="month" aria-label="Salary month" value={month} max={thisMonth()} onChange={e => { if (e.target.value) { setMonth(upTo(e.target.value, thisMonth())); setPicked([]); } }} className="px-3 py-1.5 text-sm" />
        <select aria-label="Department" value={department} onChange={e => setDepartment(e.target.value)} className="px-2 py-1.5 text-sm"><option value="">All departments</option>{departmentOptions.map(([i, n]) => <option key={i} value={i}>{n}</option>)}</select>
        <select aria-label="Employee" value={employee} onChange={e => setEmployee(e.target.value)} className="px-2 py-1.5 text-sm"><option value="">All employees</option>{employeeOptions.map(([i, n]) => <option key={i} value={i}>{n}</option>)}</select>
        {settings.data && <span className="text-xs text-ink/50">Method: {settings.data.settings.payroll.divisor} (change in Settings)</span>}
        {mode === 'calculate' && can('payroll.manage') && <Button small disabled={busy} onClick={generate}>{busy ? 'Calculating…' : `Calculate ${monthName(month)}`}</Button>}
        {mode === 'payroll' && picked.length > 0 && <>
          {can('payroll.approve') && <Button small kind="success" onClick={() => action('approve', picked)}>Approve ({picked.length})</Button>}
          {can('payroll.manage') && <Button small onClick={() => action('finalize', picked)}>Finalize ({picked.length})</Button>}
        </>}
      </div>
      {mode === 'payroll' && <p className="text-xs text-ink/50">Calculate → review → resolve issues → adjust → Approve → Finalize (locks and publishes payslip) → record payment. No money is transferred by this system.</p>}

      <Load state={state}>{d => {
        const sum = (f: (r: any) => number) => d.rows.reduce((s: number, r: any) => s + f(r), 0);
        return <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3"><StatCard label="Employees" value={d.rows.length} /><StatCard label="Total net" value={money(sum(r => r.net))} /><StatCard label="Paid" value={money(sum(r => r.paid))} /><StatCard label="Pending" value={money(sum(r => r.net - r.paid))} /></div>
          <DataTable exportAs={`Payroll ${month}`} empty="No payroll for this month. Use Salary Calculation to generate it." rows={d.rows} pageSize={50}
            columns={[
              ...(mode === 'payroll' ? [{ label: '✓', value: (r: any) => (picked.includes(r.id) ? 'Yes' : ''), render: (r: any) => <input type="checkbox" aria-label={`Select ${r.data.employee.name}`} checked={picked.includes(r.id)} onChange={e => setPicked(e.target.checked ? [...picked, r.id] : picked.filter(i => i !== r.id))} /> }] : []),
              { label: 'Employee ID', value: (r: any) => r.data.employee.code }, { label: 'Name', value: (r: any) => r.data.employee.name }, { label: 'Monthly salary', value: (r: any) => money(r.data.monthlyGross) },
              ...(mode === 'calculate' ? [
                { label: 'Working days', value: (r: any) => r.data.attendance.scheduled }, { label: 'Present', value: (r: any) => r.data.attendance.present }, { label: 'Paid leave', value: (r: any) => r.data.attendance.paidLeave },
                { label: 'Unpaid leave', value: (r: any) => r.data.attendance.unpaidLeave }, { label: 'Absent', value: (r: any) => r.data.attendance.absent }, { label: 'Half days', value: (r: any) => r.data.attendance.halfDays },
                { label: 'Overtime', value: (r: any) => hm(r.data.overtimeMinutes) }, { label: 'Additions', value: (r: any) => money(r.data.additions) }, { label: 'Deductions', value: (r: any) => money(r.data.totalDeductions) },
              ] : [{ label: 'Paid', value: (r: any) => money(r.paid) }, { label: 'Remaining', value: (r: any) => money(r.net - r.paid) }, { label: 'Version', value: (r: any) => r.version }]),
              { label: 'Net salary', value: (r: any) => money(r.net) }, { label: 'Status', value: (r: any) => r.status, render: (r: any) => <Badge>{r.status}</Badge> },
            ]}
            actions={(r: any) => <>
              <Button small kind="ghost" onClick={() => setView(r)}>View calculation</Button>
              {mode === 'calculate' && can('payroll.manage') && ['Draft', 'Pending Review'].includes(r.status) && <Button small kind="ghost" onClick={() => setAdjust(r)}>Adjust</Button>}
              {mode === 'payroll' && <>
                {can('payroll.approve') && ['Draft', 'Pending Review'].includes(r.status) && <Button small kind="success" onClick={() => action('approve', [r.id])}>Approve</Button>}
                {can('payroll.manage') && r.status === 'Approved' && <Button small onClick={() => action('finalize', [r.id])}>Finalize</Button>}
                {can('payroll.manage') && ['Finalized', 'Partially Paid'].includes(r.status) && <Button small kind="success" onClick={() => { setProof(null); setPay({ ...r, requestKey: crypto.randomUUID() }); }}>Pay</Button>}
                {['Finalized', 'Partially Paid', 'Paid'].includes(r.status) && <Button small kind="ghost" onClick={() => slip(r)}>Payslip</Button>}
                {can('payroll.manage') && r.status === 'On Hold' && <Button small kind="ghost" onClick={() => action('release', [r.id])}>Release</Button>}
                {can('payroll.manage') && !['Paid', 'On Hold'].includes(r.status) && <Button small kind="ghost" onClick={() => action('hold', [r.id])}>Hold</Button>}
                {can('payroll.manage') && !['Draft', 'Pending Review'].includes(r.status) && <Button small kind="danger" onClick={() => action('reopen', [r.id])}>Reopen</Button>}
              </>}
            </>} />
        </>;
      }}</Load>

      {view && <Modal wide title={`${view.data.employee.name} · ${monthName(view.month)} · v${view.version}`} onClose={() => setView(null)}><Breakdown data={view.data} /><Payments id={view.id} /></Modal>}
      {adjust && <FormModal title={`Adjustment for ${adjust.data.employee.name}`} fields={[
        { name: 'type', label: 'Type', type: 'select', required: true, options: [['incentive', 'Incentive'], ['bonus', 'Bonus'], ['overtime', 'Approved overtime amount'], ['reimbursement', 'Reimbursement'], ['deduction', 'Other deduction']] },
        { name: 'amount', label: 'Amount (₹)', type: 'number', required: true }, { name: 'note', label: 'Note', full: true },
      ]} onClose={() => setAdjust(null)} submit={async v => { await hrm('/admin/payroll/adjustments', 'POST', { ...v, employeeId: adjust.employeeId, month }); state.reload(); }} />}
      {pay && <FormModal title={`Record payment · ${pay.data.employee.name}`} label="Record payment" fields={[
        { name: 'amount', label: `Amount paid (remaining ${money(pay.net - pay.paid)})`, type: 'number', required: true }, { name: 'date', label: 'Payment date', type: 'date', required: true, max: today() },
        { name: 'method', label: 'Method', type: 'select', options: ['Bank Transfer', 'UPI', 'Cash', 'Cheque', 'Other'], required: true }, { name: 'reference', label: 'Transaction reference' }, { name: 'remarks', label: 'Remarks', full: true },
      ]} initial={{ amount: Math.round((pay.net - pay.paid) * 100) / 100, date: today(), method: pay.data.paymentMethod }} onClose={() => setPay(null)}
        submit={async v => { await hrm(`/admin/payroll/${pay.id}/payments`, 'POST', { ...v, requestKey: pay.requestKey, fileId: proof }); state.reload(); }}>
        <label className="block mt-3 text-[12px] font-semibold text-ink/60">Payment proof (optional)<input type="file" accept=".pdf,.jpg,.jpeg,.png" className="block mt-1 text-sm" onChange={e => { const f = e.target.files?.[0]; if (f) run(async () => setProof((await upload('/admin/payroll/proof', f)).id), 'Proof attached'); }} /></label>
      </FormModal>}
    </div>
  );
};

const Payments = ({ id }: { id: number }) => {
  const state = useLoad<any>(() => hrm(`/admin/payroll/${id}/payments`), [id]);
  if (!state.data?.rows.length) return null;
  return <div className="mt-4"><h4 className="text-sm font-bold mb-1">Payments</h4>{state.data.rows.map((p: any) => (
    <p key={p.id} className="text-[13px]">{dmy(p.date)} · {money(p.amount)} · {p.method} {p.reference} {p.file_id && <a className="text-maroon font-bold" href={`/api/hrm/admin/payroll/proof/${p.file_id}`} target="_blank" rel="noreferrer">proof</a>}</p>
  ))}</div>;
};
export default Payroll;
