// Multi-step form for a new employee, also used (one step at a time) for editing.
import React, { useEffect, useState } from 'react';
import { RefreshCw, Eye, EyeOff } from 'lucide-react';
import { hrm, upload, today } from '../api';
import { Button, Fields, Field, Values, useFeedback, card } from '../ui';
import { useStaff } from './context';

const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'];
export const age = (dob?: string) => (dob ? Math.floor((Date.parse(today()) - Date.parse(dob)) / 31557600000) : '');

export const personalFields = (v: Values): Field[] => [
  { name: 'firstName', label: 'First name', required: true }, { name: 'middleName', label: 'Middle name' }, { name: 'lastName', label: 'Last name', required: true },
  { name: 'fullName', label: 'Full name (automatic)', disabled: true, placeholder: [v.firstName, v.middleName, v.lastName].filter(Boolean).join(' ') },
  { name: 'dob', label: 'Date of birth', type: 'date', hint: v.dob ? `Age: ${age(v.dob)}` : undefined }, { name: 'gender', label: 'Gender', type: 'select', options: ['Male', 'Female', 'Other', 'Prefer not to say'] },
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
    { name: 'managerId', label: 'Reporting manager', type: 'select', options: employeeOptions.filter(([id]) => id !== selfId) },
    { name: 'joiningDate', label: 'Date of joining', type: 'date', required: true },
    { name: 'employmentType', label: 'Employment type', type: 'select', options: options.employmentTypes },
    { name: 'workMode', label: 'Work mode', type: 'select', options: options.workModes },
    { name: 'shiftId', label: 'Assigned shift', type: 'select', options: lookups.shifts.filter(s => s.active).map(s => [s.id, `${s.name} (${s.start_time}–${s.end_time})`]) },
    { name: 'officeLocation', label: 'Office location' }, { name: 'probationMonths', label: 'Probation period (months)', type: 'number' },
    { name: 'probationEnd', label: 'Probation end date', type: 'date' }, { name: 'confirmationDate', label: 'Confirmation date', type: 'date' },
    { name: 'status', label: 'Employment status', type: 'select', options: options.statuses },
    { name: 'lastWorkingDate', label: 'Last working date', type: 'date' }, { name: 'remarks', label: 'Remarks', type: 'textarea' },
  ];
};

export const configFields = (leaveTypes: any[]): Field[] => [
  { name: 'h1', label: 'Leave days per year (empty = company default)', type: 'heading' },
  ...leaveTypes.filter(t => t.paid).map(t => ({ name: `leave_${t.code}`, label: t.name, type: 'number', placeholder: `Default ${Number(t.annual_days)}` }) as Field),
  { name: 'h2', label: 'Attendance', type: 'heading' },
  { name: 'weeklyOffs', label: 'Weekly off days (only to override the shift)', type: 'multi', options: [[0, 'Sunday'], [1, 'Monday'], [2, 'Tuesday'], [3, 'Wednesday'], [4, 'Thursday'], [5, 'Friday'], [6, 'Saturday']] },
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

const EmployeeForm = ({ onDone }: { onDone: (id?: number) => void }) => {
  const { can, lookups, options, reloadLookups } = useStaff();
  const { run, toast } = useFeedback();
  const [step, setStep] = useState(0);
  const [v, setValues] = useState<Values>({ country: 'India', employmentType: 'Full Time', workMode: 'Work From Office', status: 'Active', joiningDate: today(), effectiveFrom: today(), forceChange: true, loginEnabled: true, paymentMethod: 'Bank Transfer' });
  const [files, setFiles] = useState<{ kind: string; file: File }[]>([]);
  const [kind, setKind] = useState('Identity Proof');
  const [code, setCode] = useState({ value: '', ok: true, message: '' });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const set = (n: string, x: any) => setValues(old => ({ ...old, [n]: x }));
  const employment = useEmploymentFields(v);

  useEffect(() => { hrm('/admin/employees/next-code').then(r => setCode({ value: r.code, ok: true, message: 'Suggested next ID' })).catch(() => {}); }, []);
  const checkCode = (value: string) => {
    const upper = value.toUpperCase();
    setCode({ value: upper, ok: false, message: 'Checking…' });
    hrm(`/admin/employees/check?code=${encodeURIComponent(upper)}`).then(r => setCode(c => (c.value === upper ? { value: upper, ...r } : c))).catch(() => {});
  };

  const stepFields: Field[][] = [
    personalFields(v), employment,
    [{ name: 'username', label: 'Username / User ID', required: true }, { name: 'password', label: 'Temporary password', type: show ? 'text' : 'password', required: true, hint: 'At least 8 characters with letters and numbers' },
      { name: 'confirmPassword', label: 'Confirm password', type: show ? 'text' : 'password', required: true }, { name: 'forceChange', label: 'Must change password at first login', type: 'checkbox' }, { name: 'loginEnabled', label: 'Login access enabled', type: 'checkbox' }],
    can('payroll.manage') ? salaryFields(v).map(f => (f.name === 'gross' || f.name === 'effectiveFrom' ? { ...f, required: false } : f)) : [],
    bankFields, configFields(lookups.leaveTypes), [], [],
  ];
  const fields = stepFields[step];

  const next = (e: React.FormEvent) => {
    e.preventDefault();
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
      <ol className="flex flex-wrap gap-1.5 mb-5">
        {STEPS.map((s, i) => <li key={s}><button type="button" disabled={i > step} onClick={() => setStep(i)} className={`rounded-full px-3 py-1 text-[12px] font-bold ${i === step ? 'bg-maroon text-white' : i < step ? 'bg-maroon/10 text-maroon cursor-pointer' : 'bg-stone-100 text-stone-400'}`}>{i + 1}. {s}</button></li>)}
      </ol>
      <form onSubmit={next} className="flex flex-col gap-4">
        {step === 1 && (
          <label className="flex flex-col gap-1 max-w-xs">
            <span className="text-[12px] font-semibold text-ink/60">Employee ID *</span>
            <input value={code.value} onChange={e => checkCode(e.target.value)} className="px-3 py-2 text-sm uppercase" required />
            <span role="status" className={`text-[12px] ${code.ok ? 'text-emerald-700' : 'text-red-600'}`}>{code.message}</span>
          </label>
        )}
        {step === 2 && (
          <div className="flex flex-wrap gap-2">
            <Button small kind="ghost" onClick={() => { const p = newPassword(); setValues(o => ({ ...o, password: p, confirmPassword: p })); setShow(true); }}><RefreshCw size={13} />Generate secure password</Button>
            <Button small kind="ghost" onClick={() => setShow(!show)}>{show ? <EyeOff size={13} /> : <Eye size={13} />}{show ? 'Hide' : 'Show'}</Button>
            <p className="text-xs text-ink/50 w-full">Login with Employee ID <b>{code.value}</b>, username or official email at <b>/employee</b>. Note the password now; it cannot be shown later.</p>
          </div>
        )}
        {step === 3 && !can('payroll.manage') && <p className="text-sm text-ink/60">Salary is configured by the Payroll Manager.</p>}
        {fields.length > 0 && <Fields fields={fields} values={v} onChange={set} />}
        {step === 0 && (
          <label className="text-[12px] font-semibold text-ink/60">Profile photo
            <input type="file" accept=".jpg,.jpeg,.png" className="block mt-1 text-sm" onChange={e => { const file = e.target.files?.[0]; if (file) setFiles(f => [...f.filter(x => x.kind !== 'photo'), { kind: 'photo', file }]); }} />
          </label>
        )}
        {step === 6 && (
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
          {step < 7 ? <Button type="submit">Next</Button> : <Button disabled={busy} onClick={create}>{busy ? 'Creating…' : 'Create employee'}</Button>}
        </div>
      </form>
    </div>
  );
};
export default EmployeeForm;
