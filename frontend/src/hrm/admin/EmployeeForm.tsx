// Multi-step form used to create an employee and to edit one (same steps, filled with the saved data).
import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { hrm, upload, today, dmy } from '../api';
import { Button, Fields, Field, Values, useFeedback, useLoad, Load, card } from '../ui';
import { useStaff } from './context';

const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];
export const age = (dob?: string) => (dob ? Math.floor((Date.parse(today()) - Date.parse(dob)) / 31557600000) : '');

export const personalFields = (v: Values): Field[] => [
  { name: 'firstName', label: 'First name', required: true }, { name: 'middleName', label: 'Middle name' }, { name: 'lastName', label: 'Last name', required: true },
  { name: 'fullName', label: 'Full name (automatic)', disabled: true, placeholder: [v.firstName, v.middleName, v.lastName].filter(Boolean).join(' ') },
  { name: 'dob', label: 'Date of birth', type: 'date', min: '1940-01-01', max: today(), hint: v.dob ? `Age: ${age(v.dob)}` : undefined }, { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other', 'Prefer not to say'] },
  { name: 'bloodGroup', label: 'Blood group', type: 'select', options: BLOOD }, { name: 'personalEmail', label: 'Personal email', type: 'email' },
  { name: 'mobile', label: 'Mobile number', required: true }, { name: 'altMobile', label: 'Alternate mobile' },
  { name: 'emergencyName', label: 'Emergency contact name' }, { name: 'emergencyNumber', label: 'Emergency contact number' }, { name: 'emergencyRelation', label: 'Relationship' },
  { name: 'currentAddress', label: 'Current address', type: 'textarea' }, { name: 'sameAddress', label: 'Permanent address is the same as current', type: 'checkbox', full: true },
  ...(v.sameAddress ? [] : [{ name: 'permanentAddress', label: 'Permanent address', type: 'textarea' } as Field]),
  { name: 'city', label: 'City' }, { name: 'state', label: 'State' }, { name: 'country', label: 'Country' }, { name: 'pin', label: 'PIN code' },
];
export const bankFields: Field[] = [
  { name: 'holder', label: 'Account holder name' }, { name: 'bankName', label: 'Bank name' }, { name: 'accountNumber', label: 'Account number' },
  { name: 'confirmAccountNumber', label: 'Confirm account number' }, { name: 'ifsc', label: 'IFSC code' }, { name: 'branch', label: 'Branch' }, { name: 'upi', label: 'UPI ID (optional)' },
];
export const salaryFields = (v: Values): Field[] => [
  { name: 'gross', label: 'Monthly gross salary (₹)', type: 'number', required: true, hint: v.gross ? `Annual: ₹${(Number(v.gross) * 12).toLocaleString('en-IN')}` : undefined },
  { name: 'effectiveFrom', label: 'Effective from', type: 'date', required: true },
  ...[['basic', 'Basic salary'], ['hra', 'House rent allowance'], ['special', 'Special allowance'], ['travel', 'Travel allowance'], ['medical', 'Medical allowance'],
    ['other', 'Other allowances'], ['incentive', 'Fixed incentive'], ['bonus', 'Fixed bonus']].map(([name, label]) => ({ name, label, type: 'number' }) as Field),
  { name: 'h', label: 'Deductions (leave empty if not applicable)', type: 'heading' },
  ...[['pf', 'Provident Fund'], ['esi', 'ESI'], ['pt', 'Professional Tax'], ['tds', 'TDS'], ['otherDeduction', 'Other deductions']].flatMap(([key, label]) => [
    { name: `${key}Value`, label, type: 'number' } as Field,
    { name: `${key}Type`, label: `${label} is`, type: 'select', options: [['fixed', 'Fixed ₹ per month'], ['basic', '% of basic'], ['gross', '% of gross']] } as Field,
  ]),
  { name: 'paymentMethod', label: 'Payment method', type: 'select', options: ['Bank Transfer', 'UPI', 'Cash', 'Cheque', 'Other'] },
];
export const salaryBody = (v: Values) => ({
  ...v,
  deductions: Object.fromEntries(['pf', 'esi', 'pt', 'tds', 'otherDeduction'].map(k => {
    const t = v[`${k}Type`] || 'fixed';
    return [k, { value: Number(v[`${k}Value`] || 0), type: t === 'fixed' ? 'fixed' : 'percent', of: t === 'gross' ? 'gross' : 'basic' }];
  })),
});

export const useEmploymentFields = (v: Values, selfId?: number): Field[] => {
  const { options, lookups, departmentOptions, employeeOptions } = useStaff();
  return [
    { name: 'email', label: 'Official email', type: 'email', required: true },
    { name: 'departmentId', label: 'Department', type: 'select', options: departmentOptions },
    { name: 'designationId', label: 'Designation', type: 'select', options: lookups.designations.filter(d => d.active && (!d.department_id || !v.departmentId || String(d.department_id) === String(v.departmentId))).map(d => [d.id, d.name]) },
    { name: 'managerId', label: 'Reporting manager', type: 'select', hint: employeeOptions.some(([id]) => id !== selfId) ? undefined : 'Leave empty for now: there are no other employees yet', options: employeeOptions.filter(([id]) => id !== selfId) },
    { name: 'joiningDate', label: 'Date of joining', type: 'date', required: true, max: today(), hint: v.joiningDate ? dmy(v.joiningDate) : undefined },
    { name: 'employmentType', label: 'Employment type', type: 'select', options: options.employmentTypes },
    { name: 'workMode', label: 'Work mode', type: 'select', options: options.workModes },
    { name: 'shiftId', label: 'Assigned shift', type: 'select', options: lookups.shifts.filter(s => s.active).map(s => [s.id, `${s.name} (${s.start_time}–${s.end_time})`]) },
    { name: 'officeLocation', label: 'Office location' }, { name: 'probationMonths', label: 'Probation period (months)', type: 'number' },
    { name: 'probationEnd', label: 'Probation end date', type: 'date', min: v.joiningDate }, { name: 'confirmationDate', label: 'Confirmation date', type: 'date', min: v.joiningDate },
    { name: 'status', label: 'Employment status', type: 'select', options: options.statuses },
    { name: 'lastWorkingDate', label: 'Last working date', type: 'date', min: v.joiningDate }, { name: 'remarks', label: 'Remarks', type: 'textarea' },
  ];
};

export const configFields = (leaveTypes: any[], offs: any[] = []): Field[] => [
  { name: 'h1', label: 'Leave days PER MONTH (unused days carry forward to the next month; empty = company policy)', type: 'heading' },
  ...leaveTypes.filter(t => t.paid).map(t => ({ name: `leave_${t.code}`, label: `${t.name} (per month)`, type: 'number',
    placeholder: Number(t.monthly_accrual) ? `Company: ${Number(t.monthly_accrual)} per month` : `Company: ${Number(t.annual_days)} per year` }) as Field),
  { name: 'h2', label: 'Attendance', type: 'heading' },
  { name: 'weeklyOffs', label: 'Weekly holidays: tick only the days OFF (empty = as in the shift)', type: 'multi',
    hint: offs.length > 2 ? `Warning: ${offs.length} days are ticked as holidays, so only ${7 - offs.length} working day(s) remain in a week.` : 'Ticked days are holidays, not working days.', options: [[0, 'Sunday'], [1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday'], [6, 'Saturday']] },
];
export const configBody = (v: Values) => ({
  leave: Object.fromEntries(Object.entries(v).filter(([k, x]) => k.startsWith('leave_') && x !== '').map(([k, x]) => [k.slice(6), Number(x)])),
  ...(v.weeklyOffs?.length ? { weeklyOffs: v.weeklyOffs.join(',') } : {}),
});

const newPassword = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  const random = crypto.getRandomValues(new Uint32Array(12));
  return `${Array.from(random, n => chars[n % chars.length]).join('')}@7`;
};

const STEPS = ['Personal', 'Employment', 'Login', 'Salary', 'Bank', 'Leave & attendance', 'Documents', 'Review'];

// What the server holds, in the shape of the form
const savedValues = (e: any, salary: any): Values => ({
  ...e.profile, email: e.email, username: e.username, mobile: e.mobile, dob: e.dob, departmentId: e.department_id, designationId: e.designation_id, managerId: e.manager_id,
  shiftId: e.shift_id, joiningDate: e.joining_date, lastWorkingDate: e.last_working_date, employmentType: e.employment_type, workMode: e.work_mode, status: e.status, loginEnabled: !!e.login_enabled,
  sameAddress: !!e.profile.currentAddress && e.profile.currentAddress === e.profile.permanentAddress,
  ...Object.fromEntries(bankFields.map(f => [f.name, e.bank?.[f.name] || ''])), confirmAccountNumber: e.bank?.accountNumber || '',
  ...Object.fromEntries(Object.entries(e.config?.leave || {}).map(([k, x]) => [`leave_${k}`, x])), weeklyOffs: e.config?.weeklyOffs?.split(',').map(Number) || [],
  effectiveFrom: salary?.effective_from || e.joining_date, paymentMethod: salary?.paymentMethod || 'Bank Transfer',
  // special allowance is always "gross minus the rest", so it is left empty to be worked out again
  ...Object.fromEntries(['gross', 'basic', 'hra', 'travel', 'medical', 'other', 'incentive', 'bonus'].map(k => [k, salary?.[k] || ''])),
  ...Object.fromEntries(['pf', 'esi', 'pt', 'tds', 'otherDeduction'].flatMap(k => {
    const d = salary?.deductions?.[k];
    return [[`${k}Value`, d?.value || ''], [`${k}Type`, d?.type === 'percent' ? d.of : 'fixed']];
  })),
});
const salaryKeys = salaryFields({}).filter(f => f.type !== 'heading').map(f => f.name);
const bankKeys = bankFields.map(f => f.name);

type Existing = { employee: any; salary?: any; documents?: React.ReactNode };

export const EditEmployee = ({ employee, documents, onDone }: { employee: any; documents?: React.ReactNode; onDone: (id?: number) => void }) => {
  const { can } = useStaff();
  const state = useLoad<any>(() => (can('payroll.view') ? hrm(`/admin/payroll/salary/${employee.id}`) : Promise.resolve({ rows: [] })), [employee.id]);
  return <Load state={state}>{d => <EmployeeForm existing={{ employee, salary: d.rows[d.rows.length - 1], documents }} onDone={onDone} />}</Load>;
};

const EmployeeForm = ({ onDone, existing }: { onDone: (id?: number) => void; existing?: Existing }) => {
  const { can, lookups, options, reloadLookups } = useStaff();
  const { run, toast } = useFeedback();
  const [step, setStep] = useState(0);
  const emp = existing?.employee;
  const [initial] = useState<Values>(() => (emp ? savedValues(emp, existing!.salary) : { country: 'India', employmentType: 'Full Time', workMode: 'Work From Office', status: 'Active', joiningDate: today(), effectiveFrom: today(), loginEnabled: true, paymentMethod: 'Bank Transfer' }));
  const [v, setValues] = useState<Values>(initial);
  const [files, setFiles] = useState<{ kind: string; file: File }[]>([]);
  const [kind, setKind] = useState('Identity Proof');
  const [code, setCode] = useState({ value: '', ok: true, message: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (n: string, x: any) => setValues(old => ({ ...old, [n]: x }));
  const employment = useEmploymentFields(v, emp?.id);
  const steps = emp ? STEPS.slice(0, 7) : STEPS; // editing needs no review step

  useEffect(() => { if (!emp) hrm('/admin/employees/next-code').then(r => setCode({ value: r.code, ok: true, message: 'Suggested next ID' })).catch(() => {}); }, []);
  const checkCode = (value: string) => {
    const upper = value.toUpperCase();
    setCode({ value: upper, ok: false, message: 'Checking…' });
    hrm(`/admin/employees/check?code=${encodeURIComponent(upper)}`).then(r => setCode(c => (c.value === upper ? { value: upper, ...r } : c))).catch(() => {});
  };

  const stepFields: Field[][] = [
    personalFields(v), employment,
    [{ name: 'username', label: 'Username / User ID', required: true }, { name: 'password', label: emp ? 'New password' : 'Password', type: 'password', reveal: show, required: !emp, hint: emp ? 'Leave empty to keep the current password' : 'At least 8 characters with letters and numbers' },
      { name: 'confirmPassword', label: emp ? 'Confirm new password' : 'Confirm password', type: 'password', reveal: show, required: !emp }, { name: 'loginEnabled', label: 'Login access enabled', type: 'checkbox' }],
    can('payroll.manage') ? salaryFields(v).map(f => (f.name === 'gross' || f.name === 'effectiveFrom' ? { ...f, required: false } : f)) : [],
    can('bank.view') || !emp ? bankFields : [], configFields(lookups.leaveTypes, v.weeklyOffs), [], [],
  ];
  const fields = stepFields[step];

  const save = async () => {
    if ((v.password || '') !== (v.confirmPassword || '')) return toast('Passwords do not match.', true);
    if ((v.accountNumber || '') !== (v.confirmAccountNumber || '')) return toast('Account numbers do not match.', true);
    const changed = (keys: string[]) => keys.some(k => String(v[k] ?? '') !== String(initial[k] ?? ''));
    setBusy(true);
    const ok = await run(async () => {
      const url = `/admin/employees/${emp.id}`;
      // parts that were not touched are left as they are
      const { leave: _leave, weeklyOffs: _offs, ...otherConfig } = emp.config || {};
      await hrm(url, 'PUT', { ...v, permanentAddress: v.sameAddress ? v.currentAddress : v.permanentAddress,
        bank: changed(bankKeys) ? Object.fromEntries(bankKeys.map(k => [k, v[k] || ''])) : undefined,
        config: JSON.stringify(configBody(v)) !== JSON.stringify(configBody(initial)) ? { ...otherConfig, ...configBody(v) } : undefined });
      if (can('payroll.manage') && v.gross && changed(salaryKeys)) await hrm(`/admin/payroll/salary/${emp.id}`, 'POST', { ...salaryBody(v), replace: true });
      if (v.password) await hrm(`${url}/reset-password`, 'POST', { password: v.password });
      for (const f of files) await upload(`${url}/files?kind=${encodeURIComponent(f.kind)}`, f.file);
    }, 'Saved');
    setBusy(false);
    if (ok) { reloadLookups(); onDone(emp.id); }
  };

  const next = (e: React.FormEvent) => {
    e.preventDefault();
    if (emp) return save();
    if (step === 1 && !code.ok) return toast(code.message || 'Please enter a valid Employee ID.', true);
    if (step === 2 && v.password !== v.confirmPassword) return toast('Passwords do not match.', true);
    if (step === 4 && (v.accountNumber || '') !== (v.confirmAccountNumber || '')) return toast('Account numbers do not match.', true);
    setStep(step + 1);
  };

  const create = async () => {
    setBusy(true);
    let id: number | undefined;
    const ok = await run(async () => {
      const bank = Object.fromEntries(bankFields.filter(f => v[f.name]).map(f => [f.name, v[f.name]]));
      const created = await hrm('/admin/employees', 'POST', { ...v, code: code.value, permanentAddress: v.sameAddress ? v.currentAddress : v.permanentAddress,
        bank: Object.keys(bank).length ? bank : undefined, config: configBody(v), salary: v.gross ? salaryBody(v) : undefined });
      id = created.id;
      // files go after the record exists; a failed upload can be repeated from the profile
      for (const f of files) await upload(`/admin/employees/${id}/files?kind=${encodeURIComponent(f.kind)}`, f.file).catch(err => toast(`${f.file.name}: ${err.message}`, true));
    }, 'Employee created');
    setBusy(false);
    if (ok) { reloadLookups(); onDone(id); }
  };

  return (
    <div className={`${card} p-5 max-w-4xl`}>
      {emp && <h3 className="text-lg font-bold mb-3">Edit employee: {emp.full_name}</h3>}
      <ol className="flex flex-wrap gap-1.5 mb-5">
        {steps.map((s, i) => <li key={s}><button type="button" disabled={!emp && i > step} onClick={() => setStep(i)} className={`rounded-full px-3 py-1 text-[12px] font-bold ${i === step ? 'bg-maroon text-white' : emp || i < step ? 'bg-maroon/10 text-maroon cursor-pointer' : 'bg-stone-100 text-stone-400'}`}>{i + 1}. {s}</button></li>)}
      </ol>
      <form onSubmit={next} className="flex flex-col gap-4">
        {step === 1 && (
          <label className="flex flex-col gap-1 max-w-xs">
            <span className="text-[12px] font-semibold text-ink/60">Employee ID *</span>
            <input value={emp ? emp.code : code.value} disabled={!!emp} onChange={e => checkCode(e.target.value)} className="px-3 py-2 text-sm uppercase" required />
            <span role="status" className={`text-[12px] ${emp || code.ok ? 'text-emerald-700' : 'text-red-600'}`}>{emp ? 'The Employee ID never changes' : code.message}</span>
          </label>
        )}
        {step === 2 && (
          <div className="flex flex-wrap gap-2">
            <Button small kind="ghost" onClick={() => { const p = newPassword(); setValues(o => ({ ...o, password: p, confirmPassword: p })); setShow(true); }}><RefreshCw size={13} />Generate secure password</Button>
            <p className="text-xs text-ink/50 w-full">Login with Employee ID <b>{emp ? emp.code : code.value}</b>, username or official email at <b>/employee</b>. This password is final for the employee; only an admin can reset it. {emp ? 'The current password cannot be shown; setting a new one signs the employee out.' : 'Note it now, it cannot be shown later.'}</p>
          </div>
        )}
        {step === 3 && !can('payroll.manage') && <p className="text-sm text-ink/60">Salary is configured by the Payroll Manager.</p>}
        {step === 3 && emp && can('payroll.manage') && <p className="text-xs text-ink/50">Keep the same "Effective from" date to correct the current salary. Choose a new date for an increment; the earlier salary stays in history.</p>}
        {fields.length > 0 && <Fields fields={fields} values={v} onChange={set} />}
        {step === 0 && (
          <label className="text-[12px] font-semibold text-ink/60">Profile photo
            {emp?.photo_id && <img src={`/api/hrm/admin/files/${emp.photo_id}`} alt="Current photo" className="block mt-1 h-24 rounded-xl" />}
            <input type="file" accept=".jpg,.jpeg,.png" className="block mt-1 text-sm" onChange={e => { const file = e.target.files?.[0]; if (file) setFiles(f => [...f.filter(x => x.kind !== 'photo'), { kind: 'photo', file }]); }} />
          </label>
        )}
        {step === 6 && emp && (existing!.documents || <p className="text-sm text-ink/60">You do not have access to documents.</p>)}
        {step === 6 && !emp && (
          <div className="flex flex-col gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <select value={kind} onChange={e => setKind(e.target.value)} className="px-3 py-2 text-sm">{options.documentKinds.map(k => <option key={k}>{k}</option>)}</select>
              <input type="file" accept=".pdf,.jpg,.jpeg,.png,.docx" onChange={e => { const file = e.target.files?.[0]; if (file) setFiles(f => [...f, { kind, file }]); e.target.value = ''; }} className="text-sm" />
            </div>
            <p className="text-xs text-ink/50">Optional. PDF, JPG, PNG or DOCX. Files are private.</p>
            {files.filter(f => f.kind !== 'photo').map((f, i) => <div key={i} className="flex justify-between text-sm bg-cream/50 rounded-xl px-3 py-2"><span>{f.kind}: {f.file.name}</span><button type="button" className="text-red-600 text-xs font-bold cursor-pointer" onClick={() => setFiles(files.filter(x => x !== f))}>Remove</button></div>)}
          </div>
        )}
        {step === 7 && (
          <div className="flex flex-col gap-4">
            {stepFields.slice(0, 6).map((list, s) => (
              <section key={s}>
                <h4 className="text-sm font-bold text-maroon border-b border-ink/8 pb-1 mb-2">{STEPS[s]}</h4>
                <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-[13px]">
                  {s === 1 && <div className="flex justify-between gap-3"><dt className="text-ink/50">Employee ID</dt><dd className="font-bold">{code.value}</dd></div>}
                  {list.filter(f => f.type !== 'heading' && !/password|confirm/i.test(f.name) && v[f.name] !== undefined && v[f.name] !== '' && v[f.name] !== false).map(f => {
                    const opt = (f.options || []).find(o => Array.isArray(o) && String(o[0]) === String(v[f.name]));
                    const shown = Array.isArray(opt) ? opt[1] : v[f.name] === true ? 'Yes' : f.name === 'accountNumber' ? `••••${String(v[f.name]).slice(-4)}` : Array.isArray(v[f.name]) ? v[f.name].join(', ') : v[f.name];
                    return <div key={f.name} className="flex justify-between gap-3"><dt className="text-ink/50">{f.label}</dt><dd className="font-semibold text-right break-all">{shown}</dd></div>;
                  })}
                </dl>
              </section>
            ))}
            <p className="text-sm">Documents to upload: <b>{files.length}</b></p>
          </div>
        )}
        <div className="flex justify-between gap-2 pt-3 border-t border-ink/8">
          <Button kind="ghost" onClick={() => (step ? setStep(step - 1) : onDone())}>{step ? 'Back' : 'Cancel'}</Button>
          {emp ? (
            <div className="flex gap-2">
              {step < steps.length - 1 && <Button kind="ghost" onClick={() => setStep(step + 1)}>Next</Button>}
              <Button type="submit" disabled={busy}>{busy ? 'Saving…' : 'Save changes'}</Button>
            </div>
          ) : step < 7 ? <Button type="submit">Next</Button> : <Button disabled={busy} onClick={create}>{busy ? 'Creating…' : 'Create employee'}</Button>}
        </div>
      </form>
    </div>
  );
};
export default EmployeeForm;
