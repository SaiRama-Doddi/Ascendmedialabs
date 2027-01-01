// Login data, documents, ID cards, announcements, reports and settings.
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { hrm, upload, query, dmy, time, dateTime, hm, today, thisMonth, upTo } from '../api';
import { Button, Badge, Load, useLoad, useFeedback, DataTable, FormModal, Fields, Field, Values, ExportButtons, Skeleton, Empty, card } from '../ui';
import IdCard from '../IdCard';
import DayLogins from './DayLogins';
import { useStaff } from './context';

const addDays = (d: string, n: number) => new Date(Date.parse(`${d}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);
export const range = (preset: string): [string, string] => {
  const t = today();
  const monthStart = `${thisMonth()}-01`;
  const weekStart = addDays(t, -((new Date(`${t}T00:00:00Z`).getUTCDay() + 6) % 7));
  const year = Number(t.slice(0, 4));
  const map: Record<string, [string, string]> = {
    today: [t, t], yesterday: [addDays(t, -1), addDays(t, -1)], week: [weekStart, t], lastWeek: [addDays(weekStart, -7), addDays(weekStart, -1)],
    month: [monthStart, t], lastMonth: [`${addDays(monthStart, -1).slice(0, 7)}-01`, addDays(monthStart, -1)], year: [`${year}-01-01`, t], lastYear: [`${year - 1}-01-01`, `${year - 1}-12-31`],
  };
  return map[preset] || [t, t];
};
const PRESETS = [['today', 'Today'], ['yesterday', 'Yesterday'], ['week', 'This week'], ['lastWeek', 'Last week'], ['month', 'This month'], ['lastMonth', 'Last month'], ['year', 'This year'], ['lastYear', 'Last year'], ['custom', 'Custom']];
const Pick = ({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: any[] }) => (
  <select aria-label={label} value={value} onChange={e => onChange(e.target.value)} className="px-2 py-1.5 text-sm">
    <option value="">{label}</option>{options.map(o => { const [v, l] = Array.isArray(o) ? o : [o, o]; return <option key={v} value={v}>{l}</option>; })}
  </select>
);
const DateRange = ({ preset, from, to, set, max }: { preset: string; from: string; to: string; max?: string; set: (p: string, f: string, t: string) => void }) => (
  <>
    <select aria-label="Period" value={preset} onChange={e => set(e.target.value, ...(e.target.value === 'custom' ? [from, to] as [string, string] : range(e.target.value)))} className="px-2 py-1.5 text-sm">{PRESETS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    <input type="date" aria-label="From" value={from} max={max} onChange={e => set('custom', max ? upTo(e.target.value, max) : e.target.value, to)} className="px-2 py-1.5 text-sm" />
    <input type="date" aria-label="To" value={to} min={from} max={max} onChange={e => set('custom', from, max ? upTo(e.target.value, max) : e.target.value)} className="px-2 py-1.5 text-sm" />
  </>
);

const When = ({ at, note }: { at?: number | null; note?: string }) => (at
  ? <><p className="font-semibold whitespace-nowrap">{time(at)}</p><p className="text-[11px] text-ink/50 whitespace-nowrap">{note || dmy(at)}</p></>
  : <span className="text-ink/35">—</span>);

export const Logins = () => {
  const [view, setView] = useState<'days' | 'sessions'>('days');
  return (
    <div className="flex flex-col gap-3">
      <div className="flex gap-2">{([['days', 'Employee cards'], ['sessions', 'All sign-ins']] as const).map(([key, label]) => <Button key={key} small kind={view === key ? 'primary' : 'ghost'} onClick={() => setView(key)}>{label}</Button>)}</div>
      {view === 'days' ? <DayLogins /> : <Sessions />}
    </div>
  );
};

const Sessions = () => {
  const { can, employeeOptions, departmentOptions } = useStaff();
  const { run, confirm } = useFeedback();
  const [f, setF] = useState<Values>({ preset: 'week', from: range('week')[0], to: today(), employee: '', department: '', status: '' });
  const set = (x: Values) => setF(o => ({ ...o, ...x }));
  const { preset, ...params } = f;
  const state = useLoad<any>(() => hrm(`/admin/logins${query(params)}`), [JSON.stringify(params)]);
  const spent = (s: any) => hm(((s.logout_at || s.last_seen) - s.login_at) / 60000);
  return (
    <div className="flex flex-col gap-3">
      <div className={`${card} p-3 flex flex-wrap items-center gap-2`}>
        <select aria-label="Period" value={preset} onChange={e => set(e.target.value === 'custom' ? { preset: 'custom' } : { preset: e.target.value, from: range(e.target.value)[0], to: range(e.target.value)[1] })} className="px-2 py-1.5 text-sm">{PRESETS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        {preset === 'custom' && <>
          <input type="date" aria-label="From" value={f.from} max={today()} onChange={e => set({ from: upTo(e.target.value) })} className="px-2 py-1.5 text-sm" />
          <span className="text-xs text-ink/45">to</span>
          <input type="date" aria-label="To" value={f.to} min={f.from} max={today()} onChange={e => set({ to: upTo(e.target.value) })} className="px-2 py-1.5 text-sm" />
        </>}
        <Pick label="All employees" value={f.employee} onChange={employee => set({ employee })} options={employeeOptions} />
        <Pick label="All departments" value={f.department} onChange={department => set({ department })} options={departmentOptions} />
        <Pick label="All sessions" value={f.status} onChange={status => set({ status })} options={['Active', 'Logged Out', 'Session Expired', 'Admin Revoked']} />
      </div>
      <Load state={state}>{d => (
        <>
          <div className="grid grid-cols-3 gap-3">
            {([['Signed in now', new Set(d.rows.filter((s: any) => s.status === 'Active').map((s: any) => s.employee_id)).size],
              ['People who signed in', new Set(d.rows.map((s: any) => s.employee_id)).size], ['Total sign-ins', d.rows.length]] as [string, number][])
              .map(([label, n]) => <div key={label} className={`${card} p-4`}><p className="text-2xl font-bold">{n}</p><p className="text-[12px] text-ink/50">{label}</p></div>)}
          </div>
          <DataTable exportAs="Login data" rows={d.rows} empty="No one signed in during this period."
            columns={[
              { label: 'Employee', value: (s: any) => `${s.name} ${s.code}`, render: (s: any) => (
                <div className="flex items-center gap-2.5"><span className="w-9 h-9 rounded-full bg-maroon/10 text-maroon font-bold flex items-center justify-center shrink-0">{s.name?.[0]?.toUpperCase()}</span>
                  <div><p className="font-bold">{s.name}</p><p className="text-[11px] text-ink/50">{s.code}</p></div></div>) },
              { label: 'Signed in', value: (s: any) => dateTime(s.login_at), render: (s: any) => <When at={s.login_at} /> },
              { label: 'Signed out', value: (s: any) => dateTime(s.logout_at), render: (s: any) => (s.status === 'Active'
                ? <><p className="font-semibold text-emerald-700 whitespace-nowrap">Still signed in</p><p className="text-[11px] text-ink/50 whitespace-nowrap">Last active {time(s.last_seen)}</p></>
                : <When at={s.logout_at} />) },
              { label: 'Time spent', value: spent },
              { label: 'Used on', value: (s: any) => `${s.browser} ${s.os} ${s.device}`, render: (s: any) => <div title={`IP address: ${s.ip}`}><p className="font-semibold">{s.browser} · {s.os}</p><p className="text-[11px] text-ink/50">{s.device}</p></div> },
              { label: 'Status', value: (s: any) => s.status, render: (s: any) => <Badge>{s.status}</Badge> },
              { label: 'IP address', value: (s: any) => s.ip, exportOnly: true },
              { label: 'Last activity', value: (s: any) => dateTime(s.last_seen), exportOnly: true },
              { label: 'Reason', value: (s: any) => s.reason || '', exportOnly: true },
            ]}
            actions={can('logins.manage') ? (s: any) => s.status === 'Active' ? <Button small kind="danger" onClick={async () => { if (await confirm(`Sign ${s.name} out of this device?`)) run(async () => { await hrm(`/admin/logins/${s.id}/revoke`, 'POST', {}); state.reload(); }, 'Signed out'); }}>Revoke</Button> : null : undefined} />
        </>
      )}</Load>
      <p className="text-xs text-ink/50">These are sign-ins to the employee portal. Check in and check out are under Time &amp; Leave → Attendance.</p>
    </div>
  );
};

export const AllDocuments = () => {
  const { base } = useStaff();
  const go = useNavigate();
  const state = useLoad<any>(() => hrm('/admin/documents'), []);
  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-ink/50">To upload a document, open the employee and use the Documents tab.</p>
      <Load state={state}>{d => <DataTable exportAs="Documents" empty="No documents uploaded." rows={d.rows}
        columns={[{ label: 'Employee', value: (f: any) => `${f.code} ${f.full_name}` }, { label: 'Type', value: (f: any) => f.kind }, { label: 'File', value: (f: any) => f.name }, { label: 'Uploaded', value: (f: any) => dmy(f.created_at) }]}
        actions={(f: any) => <><Button small kind="ghost" onClick={() => go(`${base}/employees/${f.employee_id}`)}>Open employee</Button><a className="text-[12px] font-bold text-maroon px-2 py-1.5" href={`/api/hrm/admin/files/${f.id}`} target="_blank" rel="noreferrer">Download</a></>} />}</Load>
    </div>
  );
};

export const IdCards = () => {
  const { lookups, employeeOptions } = useStaff();
  const { run, toast } = useFeedback();
  const [employee, setEmployee] = useState('');
  const [busy, setBusy] = useState(false);
  const bulk = async () => {
    setBusy(true);
    await run(async () => {
      const { drawIdCard, idCardsPdf } = await import('../documents');
      const sides = [];
      for (const e of lookups.employees) {
        const info = await hrm(`/admin/idcards/${e.id}`);
        if (info.card && !info.card.revoked) sides.push(await drawIdCard(info, info.employee.photoId ? `/api/hrm/admin/files/${info.employee.photoId}` : null));
      }
      if (!sides.length) return toast('No active cards.', true);
      await idCardsPdf(sides, 'ID_Cards.pdf');
    });
    setBusy(false);
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Pick label="Choose an employee…" value={employee} onChange={setEmployee} options={employeeOptions} />
        <Button small kind="ghost" disabled={busy || !lookups.employees.length} onClick={bulk}>{busy ? 'Preparing…' : 'Bulk download all (PDF)'}</Button>
      </div>
      <p className="text-xs text-ink/50">Standard ID card size (54 × 86 mm). Upload the logo and signature in Settings, and choose which personal fields appear.</p>
      {employee ? <IdCard key={employee} employeeId={Number(employee)} /> : <div className={card}><Empty text="Choose an employee to preview the card." /></div>}
    </div>
  );
};

export const Announcements = () => {
  const { can, departmentOptions, employeeOptions } = useStaff();
  const { run, confirm } = useFeedback();
  const [edit, setEdit] = useState<Values | null>(null);
  const [file, setFile] = useState<number | null>(null);
  const state = useLoad<any>(() => hrm('/admin/comms/announcements'), []);
  const open = (a?: any) => {
    const audience = a ? JSON.parse(a.audience) : { mode: 'all', values: [] };
    setFile(a?.file_id || null);
    setEdit(a ? { id: a.id, title: a.title, description: a.description, priority: a.priority, publishDate: a.publish_date, expiryDate: a.expiry_date, mode: audience.mode,
      departments: audience.mode === 'departments' ? audience.values : [], people: audience.mode === 'employees' ? audience.values : [], locations: audience.mode === 'locations' ? audience.values.join(', ') : '' }
      : { priority: 'Normal', publishDate: today(), mode: 'all' });
  };
  const fields: Field[] = [
    { name: 'title', label: 'Title', required: true, full: true }, { name: 'description', label: 'Description', type: 'textarea', required: true },
    { name: 'priority', label: 'Priority', type: 'select', options: ['Normal', 'Important', 'Urgent'] }, { name: 'mode', label: 'Audience', type: 'select', options: [['all', 'All employees'], ['employees', 'Selected employees'], ['departments', 'Selected departments'], ['locations', 'Selected locations']] },
    { name: 'publishDate', label: 'Publish date', type: 'date', required: true }, { name: 'expiryDate', label: 'Expiry date', type: 'date', min: today() },
    { name: 'departments', label: 'Departments', type: 'multi', options: departmentOptions }, { name: 'people', label: 'Employees', type: 'multi', options: employeeOptions }, { name: 'locations', label: 'Locations (comma separated)', full: true },
  ];
  return (
    <>
      <Load state={state}>{d => <DataTable exportAs="Announcements" empty="No announcements yet." rows={d.rows} toolbar={can('announcements.create') && <Button small onClick={() => open()}>Create announcement</Button>}
        columns={[{ label: 'Title', value: (a: any) => a.title }, { label: 'Priority', value: (a: any) => a.priority, render: (a: any) => <Badge>{a.priority}</Badge> }, { label: 'Published', value: (a: any) => dmy(a.publish_date) }, { label: 'Expires', value: (a: any) => dmy(a.expiry_date) }, { label: 'Audience', value: (a: any) => JSON.parse(a.audience).mode }]}
        actions={(a: any) => <>
          {can('announcements.edit') && <Button small kind="ghost" onClick={() => open(a)}>Edit</Button>}
          {can('announcements.archive') && <Button small kind="danger" onClick={async () => { if (await confirm('Delete this announcement?')) run(async () => { await hrm(`/admin/comms/announcements/${a.id}`, 'DELETE'); state.reload(); }, 'Deleted'); }}>Delete</Button>}
        </>} />}</Load>
      {edit && <FormModal wide title="Announcement" fields={fields} initial={edit} onClose={() => setEdit(null)} submit={async v => {
        const values = v.mode === 'departments' ? v.departments : v.mode === 'employees' ? v.people : v.mode === 'locations' ? String(v.locations || '').split(',').map(s => s.trim()) : [];
        await hrm(edit.id ? `/admin/comms/announcements/${edit.id}` : '/admin/comms/announcements', edit.id ? 'PUT' : 'POST', { ...v, fileId: file, audience: { mode: v.mode, values } });
        state.reload();
      }}>
        <label className="block mt-3 text-[12px] font-semibold text-ink/60">Attachment {file && '(attached)'}<input type="file" accept=".pdf,.jpg,.jpeg,.png,.docx" className="block mt-1 text-sm" onChange={e => { const f = e.target.files?.[0]; if (f) run(async () => setFile((await upload('/admin/comms/announcements/attachment', f)).id), 'Attached'); }} /></label>
      </FormModal>}
    </>
  );
};

export const Reports = () => {
  const { options, departmentOptions, employeeOptions, lookups } = useStaff();
  const { run } = useFeedback();
  const list = useLoad<any>(() => hrm('/admin/reports/list'), []);
  const [key, setKey] = useState('daily');
  const [f, setF] = useState<Values>({ preset: 'month', from: range('month')[0], to: today() });
  const [report, setReport] = useState<any>(null);
  const [busy, setBusy] = useState(false);
  const set = (x: Values) => { setF(o => ({ ...o, ...x })); setReport(null); };
  const load = async () => { setBusy(true); const { preset, ...params } = f; await run(async () => setReport(await hrm(`/admin/reports/${key}${query(params)}`))); setBusy(false); };
  const filters: [string, string, any[]][] = [
    ['employee', 'All employees', employeeOptions], ['department', 'All departments', departmentOptions], ['designation', 'All designations', lookups.designations.map(d => [d.id, d.name])],
    ['employmentType', 'All employment types', options.employmentTypes], ['workMode', 'All work modes', options.workModes], ['shift', 'All shifts', lookups.shifts.map(s => [s.id, s.name])],
    ['attendanceStatus', 'All attendance statuses', ['P', 'A', 'HD', 'WFH', 'CL', 'SL', 'PL', 'LOP', 'H', 'WO', 'MC']], ['leaveType', 'All leave types', lookups.leaveTypes.map(t => [t.id, t.name])],
    ['paymentStatus', 'All payment statuses', ['Draft', 'Pending Review', 'Approved', 'Finalized', 'Partially Paid', 'Paid', 'On Hold']],
  ];
  return (
    <div className="flex flex-col gap-3">
      <div className={`${card} p-3 flex flex-wrap gap-2 items-center`}>
        <select aria-label="Report" value={key} onChange={e => { setKey(e.target.value); setReport(null); }} className="px-2 py-1.5 text-sm font-bold">{(list.data?.rows || []).map((r: any) => <option key={r.key} value={r.key}>{r.title}</option>)}</select>
        <DateRange preset={f.preset} from={f.from} to={f.to} max={key === 'holidays' ? undefined : today()} set={(preset, from, to) => set({ preset, from, to })} />
        <input type="month" aria-label="Specific month" max={key === 'holidays' ? undefined : today().slice(0, 7)} onChange={e => { const m = e.target.value; if (m) set({ preset: 'custom', from: `${m}-01`, to: addDays(`${m}-01`, new Date(Date.UTC(Number(m.slice(0, 4)), Number(m.slice(5)), 0)).getUTCDate() - 1) }); }} className="px-2 py-1.5 text-sm" />
        {filters.map(([name, label, opts]) => <Pick key={name} label={label} value={f[name] || ''} onChange={v => set({ [name]: v })} options={opts} />)}
        <Button small disabled={busy} onClick={load}>{busy ? 'Loading…' : 'Show report'}</Button>
      </div>
      {busy ? <Skeleton /> : report ? <>
        <div className="flex flex-wrap justify-between gap-2"><h3 className="font-bold">{report.title} <span className="text-xs text-ink/45">{dmy(report.from)} to {dmy(report.to)} · {report.rows.length} rows</span></h3>
          <ExportButtons title={report.title} subtitle={`${dmy(report.from)} to ${dmy(report.to)}`} columns={report.columns} rows={report.rows} totals={report.totals} /></div>
        <DataTable key={report.key + report.rows.length} rows={report.rows} totals={report.totals} pageSize={50} empty="No data for these filters."
          columns={report.columns.map((label: string, i: number) => ({ label, value: (r: any[]) => r[i] }))} />
      </> : <div className={card}><Empty text="Choose a report and filters, then press Show report." /></div>}
    </div>
  );
};

const SETTINGS: Record<string, { title: string; fields: Field[] }> = {
  company: { title: 'Company', fields: [{ name: 'name', label: 'Company name' }, { name: 'tagline', label: 'Tagline (printed on ID cards)' }, { name: 'phone', label: 'Contact number' }, { name: 'email', label: 'Official email' }, { name: 'website', label: 'Website' }, { name: 'address', label: 'Address', type: 'textarea' },
    { name: 'idPrefix', label: 'Employee ID prefix', hint: 'Only for new employees' }, { name: 'timezone', label: 'Timezone', disabled: true }, { name: 'currency', label: 'Currency', disabled: true }, { name: 'dateFormat', label: 'Date format', disabled: true }, { name: 'maxUploadMb', label: 'Max upload size (MB, up to 15)', type: 'number' }] },
  attendance: { title: 'Attendance', fields: [{ name: 'defaultShiftId', label: 'Default shift', type: 'select' }, { name: 'trackFrom', label: 'Attendance tracking starts on', type: 'date', hint: 'Earlier days with no record are not counted as absent or deducted' }, { name: 'paidBreakMinutes', label: 'Paid break minutes per day', type: 'number' }, { name: 'sessionHours', label: 'Login session length (hours)', type: 'number' }, { name: 'correctionDays', label: 'Corrections allowed for last N days', type: 'number' }, { name: 'autoCheckIn', label: 'Check in automatically at first login of the day', type: 'checkbox', full: true }] },
  leave: { title: 'Leave', fields: [{ name: 'cycle', label: 'Leave year', type: 'select', options: [['calendar', 'January to December'], ['financial', 'April to March']] }] },
  payroll: { title: 'Payroll', fields: [
    { name: 'divisor', label: 'Salary calculation method', type: 'select', options: [['calendar', 'Actual calendar days'], ['working', 'Actual working days'], ['fixed30', 'Fixed 30 days'], ['fixed26', 'Fixed 26 days'], ['custom', 'Custom divisor']] }, { name: 'customDivisor', label: 'Custom divisor', type: 'number' },
    { name: 'cycleStartDay', label: 'Cycle start day (1 = calendar month; 26 = 26th to 25th)', type: 'number' }, { name: 'paymentDay', label: 'Salary payment day of month', type: 'number' },
    { name: 'rounding', label: 'Net salary rounding', type: 'select', options: [['nearest', 'Nearest rupee'], ['up', 'Round up'], ['down', 'Round down'], ['none', 'Keep paise']] },
    { name: 'lopEnabled', label: 'Deduct unpaid leave and absence', type: 'checkbox' }, { name: 'halfDayEnabled', label: 'Deduct half days', type: 'checkbox' },
    { name: 'overtimeEnabled', label: 'Pay overtime automatically', type: 'checkbox' }, { name: 'overtimeMultiplier', label: 'Overtime rate (× hourly salary)', type: 'number' }, { name: 'hoursPerDay', label: 'Working hours per day', type: 'number' },
    { name: 'autoDraft', label: 'Create last month’s payroll draft automatically (1st to 7th)', type: 'checkbox', full: true }] },
  idcard: { title: 'ID card', fields: [{ name: 'showBloodGroup', label: 'Show blood group', type: 'checkbox' }, { name: 'showEmergency', label: 'Show emergency contact', type: 'checkbox' }, { name: 'showJoiningDate', label: 'Show joining date', type: 'checkbox' }, { name: 'returnNote', label: 'Return instructions', type: 'textarea' }] },
};

export const Settings = () => {
  const { can, lookups } = useStaff();
  const { run } = useFeedback();
  const [group, setGroup] = useState('company');
  const state = useLoad<any>(() => hrm('/admin/org/settings'), []);
  const jobs = useLoad<any>(() => hrm('/admin/jobs'), []);
  const [draft, setDraft] = useState<Values>({});
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap gap-2">{[...Object.entries(SETTINGS).map(([k, s]) => [k, s.title]), ['jobs', 'Scheduled jobs']].map(([k, l]) => <Button key={k} small kind={group === k ? 'primary' : 'ghost'} onClick={() => { setGroup(k); setDraft({}); }}>{l}</Button>)}</div>
      {group !== 'jobs' ? <Load state={state}>{d => {
        const values = { ...d.settings[group], ...draft };
        const fields = SETTINGS[group].fields.map(f => (f.name === 'defaultShiftId' ? { ...f, options: lookups.shifts.map(s => [s.id, s.name] as [number, string]) } : f));
        return (
          <form className={`${card} p-5 max-w-3xl flex flex-col gap-4`} onSubmit={e => { e.preventDefault(); run(async () => { await hrm(`/admin/org/settings/${group}`, 'PUT', values); setDraft({}); state.reload(); }, 'Settings saved'); }}>
            <Fields fields={fields} values={values} onChange={(n, v) => setDraft(o => ({ ...o, [n]: v }))} />
            {group === 'company' && can('settings.manage') && <div className="grid sm:grid-cols-2 gap-3">
              {[['logo', 'Company logo', d.settings.company.logoId], ['signature', 'Authorized signature', d.settings.company.signatureId]].map(([kind, label, id]) => (
                <label key={kind} className="text-[12px] font-semibold text-ink/60">{label}
                  {id && <img src={`/api/hrm/public/brand/${id}`} alt={label} className="h-14 object-contain my-1" />}
                  <input type="file" accept=".png,.jpg,.jpeg" className="block mt-1 text-sm" onChange={e => { const f = e.target.files?.[0]; if (f) run(async () => { await upload(`/admin/org/brand/${kind}`, f); state.reload(); }, 'Uploaded'); }} />
                </label>
              ))}
            </div>}
            {group === 'payroll' && <p className="text-xs text-ink/50">Payroll that is already approved or finalized keeps the rules it was calculated with.</p>}
            {can('settings.manage') && <Button type="submit" className="self-start">Save settings</Button>}
          </form>
        );
      }}</Load> : <Load state={jobs}>{d => <DataTable exportAs="Scheduled jobs" rows={d.rows} empty="Jobs have not run yet."
        toolbar={can('settings.manage') && <Button small onClick={() => run(async () => { await hrm('/admin/jobs/run', 'POST', {}); jobs.reload(); }, 'Jobs finished')}>Run now / retry failed</Button>}
        columns={[{ label: 'Job', value: (j: any) => j.name }, { label: 'Day', value: (j: any) => dmy(j.period) }, { label: 'Status', value: (j: any) => j.status, render: (j: any) => <Badge>{j.status}</Badge> }, { label: 'Result', value: (j: any) => j.message || '' }, { label: 'Ran at', value: (j: any) => dateTime(j.at) }]} />}</Load>}
    </div>
  );
};
