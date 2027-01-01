// The employee's own pages. All data comes from /api/hrm/me, which only returns their records.
import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { hrm, upload, dmy, time, hm, money, today, thisMonth, dateTime, monthName, CODE_NAMES, upTo } from '../api';
import { Button, Badge, Load, useLoad, useFeedback, DataTable, FormModal, Fields, StatCard, Empty, card, Field, Values } from '../ui';
import MonthCalendar from '../MonthCalendar';
import IdCard from '../IdCard';
import Photo from '../Photo';
import { Section, LeaveRings, AttendanceCard } from './parts';
import SalaryMonth from '../SalaryMonth';

export type Me = { id: number; code: string; name: string; photoId: number | null; role: string; permissions: string[] };

export const MyAttendance = () => {
  const [month, setMonth] = useState(thisMonth());
  const [ask, setAsk] = useState<Values | null>(null);
  const [file, setFile] = useState<number | null>(null);
  const { run } = useFeedback();
  const now = useLoad<any>(() => hrm('/me/attendance/today'), []);
  const cal = useLoad<any>(() => hrm(`/me/attendance/calendar?month=${month}`), [month]);
  const requests = useLoad<any>(() => hrm('/me/attendance/corrections'), []);
  const correction = (date = today()) => { setFile(null); setAsk({ date, inTime: '09:30', outTime: '18:30' }); };
  return (
    <div className="flex flex-col gap-4">
      <Load state={now}>{t => <AttendanceCard initial={t} onChange={cal.reload} />}</Load>
      <div className="flex flex-wrap gap-2 justify-between">
        <input type="month" aria-label="Month" value={month} max={thisMonth()} onChange={e => e.target.value && setMonth(upTo(e.target.value, thisMonth()))} className="px-3 py-1.5 text-sm" />
        <Button small kind="ghost" onClick={() => correction()}>Request correction</Button>
      </div>
      <Load state={cal}>{d => <>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <StatCard label="Present days" value={d.summary.present} /><StatCard label="Absent days" value={d.summary.absent} />
          <StatCard label="Late days" value={d.days.filter((x: any) => x.late > 0).length} /><StatCard label="Hours worked" value={hm(d.summary.workedMinutes)} />
        </div>
        <MonthCalendar days={d.days} onPick={day => day.date <= today() && correction(day.date)} />
        <DataTable exportAs={`My attendance ${month}`} rows={d.days.filter((x: any) => x.date <= today() && x.code !== '-')} pageSize={31}
          columns={[{ label: 'Date', value: (x: any) => dmy(x.date) }, { label: 'Status', value: (x: any) => CODE_NAMES[x.code] || x.code }, { label: 'Check in', value: (x: any) => time(x.firstIn) }, { label: 'Check out', value: (x: any) => time(x.lastOut) }, { label: 'Worked', value: (x: any) => hm(x.worked) }, { label: 'Break', value: (x: any) => hm(x.breaks) }, { label: 'Late (min)', value: (x: any) => x.late }, { label: 'Overtime', value: (x: any) => hm(x.overtime) }]} />
      </>}</Load>
      <Load state={requests}>{d => d.rows.length > 0 && <DataTable search={false} rows={d.rows} columns={[{ label: 'Correction date', value: (c: any) => dmy(c.work_date) }, { label: 'Times', value: (c: any) => `${c.in_time} – ${c.out_time}` }, { label: 'Reason', value: (c: any) => c.reason }, { label: 'Status', value: (c: any) => c.status, render: (c: any) => <Badge>{c.status}</Badge> }, { label: 'Comment', value: (c: any) => c.comment || '' }]} />}</Load>
      {ask && <FormModal title="Attendance correction request" label="Send request" fields={[{ name: 'date', label: 'Date', type: 'date', required: true, max: today() }, { name: 'inTime', label: 'Correct check-in', type: 'time', required: true }, { name: 'outTime', label: 'Correct check-out', type: 'time', required: true }, { name: 'reason', label: 'Reason', type: 'textarea', required: true }]} initial={ask} onClose={() => setAsk(null)}
        submit={async v => { await hrm('/me/attendance/corrections', 'POST', { ...v, fileId: file }); requests.reload(); cal.reload(); }}>
        <label className="block mt-3 text-[12px] font-semibold text-ink/60">Supporting evidence (optional)<input type="file" accept=".pdf,.jpg,.jpeg,.png" className="block mt-1 text-sm" onChange={e => { const f = e.target.files?.[0]; if (f) run(async () => setFile((await upload('/me/attendance/evidence', f)).id), 'Attached'); }} /></label>
      </FormModal>}
    </div>
  );
};

export const MyLeaves = ({ me }: { me: Me }) => {
  const state = useLoad<any>(() => hrm('/me/leaves'), []);
  const [apply, setApply] = useState(false);
  const [v, setV] = useState<Values>({});
  const [file, setFile] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const { run, confirm } = useFeedback();
  const [dated, setDated] = useState<any>(null); // balances of the year the chosen date falls in
  const [check, setCheck] = useState<any>(null); // what the request would do: paid, unpaid, salary cut
  const request = () => ({ ...v, half: v.from === v.to ? v.half : '', fileId: file });
  useEffect(() => {
    let live = true;
    setCheck(null);
    if (apply && v.leaveTypeId && v.from && v.to && v.to >= v.from) {
      hrm('/me/leaves/preview', 'POST', request()).then(r => live && setCheck(r)).catch(e => live && setCheck({ error: e.message }));
    }
    return () => { live = false; };
  }, [apply, v.leaveTypeId, v.from, v.to, v.half, state.data]);
  useEffect(() => {
    let live = true;
    setDated(null);
    if (apply && v.from) hrm(`/me/leaves?date=${v.from}`).then(r => live && setDated(r)).catch(() => {});
    return () => { live = false; };
  }, [apply, v.from, state.data]);
  useEffect(() => { // shows changes made by HR when the employee comes back to this tab
    window.addEventListener('focus', state.reload);
    return () => window.removeEventListener('focus', state.reload);
  }, []);
  return (
    <Load state={state}>{d => {
      const current = dated || d;
      const choices = current.balances.filter((b: any) => !b.paid || b.perMonth || b.credited || b.used || b.pending);
      const balance = current.balances.find((b: any) => String(b.typeId) === String(v.leaveTypeId));
      const single = v.from && v.from === v.to;
      const fields: Field[] = [
        { name: 'name', label: 'Employee', disabled: true, placeholder: `${me.name} (${me.code})` },
        { name: 'leaveTypeId', label: 'Leave type', type: 'select', required: true, options: choices.map((b: any) => [b.typeId, b.paid ? `${b.name} (${b.available} available)` : b.name]) },
        { name: 'from', label: 'From date', type: 'date', required: true }, { name: 'to', label: 'To date', type: 'date', required: true, min: v.from },
        ...(single ? [{ name: 'half', label: 'Duration', type: 'select', options: [['first', 'Half day - first half'], ['second', 'Half day - second half']], hint: 'Leave empty for a full day' } as Field] : []),
        { name: 'reason', label: 'Reason', type: 'textarea', required: true },
      ];
      return (
        <div className="flex flex-col gap-3">
          <Section title={`Leave balance ${d.year}`}><LeaveRings balances={d.balances} /></Section>
          <div className="flex items-center justify-between gap-2"><h3 className="text-sm font-bold">My requests</h3>
            <Button onClick={() => { setApply(!apply); setV({}); setFile(null); }}>{apply ? 'Close' : 'Apply for leave'}</Button></div>
          {apply && (
            <form className={`${card} p-5 max-w-2xl flex flex-col gap-3`} onSubmit={async e => {
              e.preventDefault(); setBusy(true);
              let go = true;
              await run(async () => { // asked again here, so the warning is never out of date
                const now = await hrm('/me/leaves/preview', 'POST', request());
                if (now.paidType && now.unpaid) go = !!await confirm(`You have ${Math.max(0, now.available)} day(s) and are applying for ${now.days}. ${now.unpaid} day(s) will be unpaid${now.cut ? ` and about ${money(now.cut)} will be cut from your salary` : ' (salary cut)'}. Apply anyway?`);
              });
              const ok = go && await run(() => hrm('/me/leaves', 'POST', request()), 'Leave request submitted');
              setBusy(false); if (ok) { setApply(false); state.reload(); }
            }}>
              <Fields fields={fields} values={v} onChange={(n, x) => setV(o => ({ ...o, [n]: x }))} />
              {!check && balance?.paid && <p className="text-sm">Available: <b>{balance.available}</b> day(s). Choose the dates to see what will be left.</p>}
              {check?.error && <p className="text-sm font-semibold text-red-600">{check.error}</p>}
              {check && !check.error && (
                <div className="flex flex-col gap-2">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
                    {(check.paidType ? [['Available', check.available], ['Applying', `− ${check.days}`], ['Balance after', check.after], ['Unpaid days', check.unpaid]] : [['Applying', check.days], ['Unpaid days', check.unpaid]]).map(([k, x]) => (
                      <div key={k} className={`rounded-xl px-2 py-2 ${k === 'Unpaid days' && check.unpaid ? 'bg-red-50 text-red-700' : 'bg-[#F7F4F2]'}`}><p className="text-xl font-bold">{x}</p><p className="text-[11px] opacity-60">{k}</p></div>
                    ))}
                  </div>
                  {check.unpaid > 0 && <p className="text-sm font-semibold text-red-700">{check.paidType ? 'You are applying for more than you have. ' : ''}{check.unpaid} day(s) are unpaid{check.cut ? ` — about ${money(check.cut)} will be cut from your salary once approved` : ' and may be cut from your salary'}.</p>}
                  <p className="text-[11px] text-ink/45">Holidays and weekly offs are already removed from the days.</p>
                </div>
              )}
              <label className="text-[12px] font-semibold text-ink/60">Supporting document {balance?.documentRequired && '(required)'}<input type="file" accept=".pdf,.jpg,.jpeg,.png" className="block mt-1 text-sm" onChange={e => { const f = e.target.files?.[0]; if (f) run(async () => setFile((await upload('/me/leaves/document', f)).id), 'Attached'); }} /></label>
              <Button type="submit" disabled={busy}>Submit request</Button>
            </form>
          )}
          <DataTable exportAs="My leaves" empty="No leave requests yet." rows={d.rows}
            columns={[{ label: 'Type', value: (r: any) => r.type_name }, { label: 'From', value: (r: any) => dmy(r.from_date) }, { label: 'To', value: (r: any) => dmy(r.to_date) }, { label: 'Days', value: (r: any) => Number(r.days) }, { label: 'Unpaid (salary cut)', value: (r: any) => r.unpaid || '' }, { label: 'Reason', value: (r: any) => r.reason }, { label: 'Status', value: (r: any) => r.status, render: (r: any) => <Badge>{r.status}</Badge> }, { label: 'Comment', value: (r: any) => r.comment || '' }]}
            actions={(r: any) => ['Pending', 'Approved'].includes(r.status) ? <Button small kind="danger" onClick={async () => { if (await confirm(r.status === 'Approved' ? 'Ask to cancel this approved leave?' : 'Cancel this request?')) run(async () => { await hrm(`/me/leaves/${r.id}/cancel`, 'POST', {}); state.reload(); }, 'Done'); }}>Cancel</Button> : null} />
        </div>
      );
    }}</Load>
  );
};

export const MyProfile = () => {
  const state = useLoad<any>(() => hrm('/me/profile'), []);
  const [edit, setEdit] = useState(false);
  const { run } = useFeedback();
  return (
    <Load state={state}>{({ employee: e }) => {
      const p = e.profile;
      const rows: [string, any][] = [['Employee ID', e.code], ['Name', e.full_name], ['Official email', e.email], ['Department', e.department], ['Designation', e.designation], ['Reporting manager', e.manager], ['Date of joining', dmy(e.joining_date)], ['Employment type', e.employment_type], ['Work mode', e.work_mode], ['Status', e.status],
        ['Date of birth', dmy(e.dob)], ['Blood group', p.bloodGroup], ['Mobile', e.mobile], ['Alternate mobile', p.altMobile], ['Personal email', p.personalEmail], ['Emergency contact', [p.emergencyName, p.emergencyNumber, p.emergencyRelation].filter(Boolean).join(' · ')], ['Current address', p.currentAddress], ['Permanent address', p.permanentAddress]];
      const groups: [string, string[]][] = [
        ['Work', ['Employee ID', 'Official email', 'Department', 'Designation', 'Reporting manager', 'Date of joining', 'Employment type', 'Work mode', 'Status']],
        ['Personal', ['Name', 'Date of birth', 'Blood group', 'Personal email']],
        ['Contact', ['Mobile', 'Alternate mobile', 'Emergency contact', 'Current address', 'Permanent address']],
      ];
      return (
        <div className="flex flex-col gap-4">
          <div className={`${card} p-5 flex flex-wrap items-center gap-4`}>
            {e.photo_id ? <Photo src={`/api/hrm/me/files/${e.photo_id}`} crop={p.photoCrop?.photoId === e.photo_id ? p.photoCrop : null} width={84} />
              : <span className="w-20 h-20 rounded-full bg-maroon/10 text-maroon text-2xl font-bold flex items-center justify-center">{e.full_name[0]}</span>}
            <div className="flex-1 min-w-48"><h2 className="text-xl font-bold">{e.full_name}</h2><p className="text-[13px] text-ink/55">{[e.designation, e.department].filter(Boolean).join(' · ') || 'Team member'}</p><p className="text-[12px] text-ink/45">{e.code}</p></div>
            <div className="flex flex-wrap gap-2 items-center">
              <Button small onClick={() => setEdit(true)}>Edit contact details</Button>
              <label className="text-[12px] font-bold text-maroon cursor-pointer border border-ink/12 bg-white rounded-xl px-3 py-1.5">Change photo<input type="file" accept=".jpg,.jpeg,.png" className="hidden" onChange={ev => { const f = ev.target.files?.[0]; if (f) run(async () => { await upload('/me/photo', f); state.reload(); }, 'Photo updated'); }} /></label>
            </div>
          </div>
          <div className="grid lg:grid-cols-3 gap-4 items-start">
            {groups.map(([title, keys]) => (
              <Section key={title} title={title}>
                <dl className="flex flex-col gap-2.5">{rows.filter(([k]) => keys.includes(k)).map(([k, v]) => <div key={k}><dt className="text-[11px] text-ink/45">{k}</dt><dd className="text-[13px] font-semibold break-words">{v || '—'}</dd></div>)}</dl>
              </Section>
            ))}
          </div>
          <p className="text-xs text-ink/50">To change anything else, please contact HR.</p>
          {edit && <FormModal wide title="Contact details" initial={{ ...p, mobile: e.mobile }} onClose={() => setEdit(false)} submit={async v => { await hrm('/me/profile', 'PUT', v); state.reload(); }} fields={[
            { name: 'mobile', label: 'Mobile number' }, { name: 'altMobile', label: 'Alternate number' }, { name: 'personalEmail', label: 'Personal email', type: 'email' }, { name: 'emergencyName', label: 'Emergency contact name' }, { name: 'emergencyNumber', label: 'Emergency contact number' }, { name: 'emergencyRelation', label: 'Relationship' },
            { name: 'currentAddress', label: 'Current address', type: 'textarea' }, { name: 'permanentAddress', label: 'Permanent address', type: 'textarea' }, { name: 'city', label: 'City' }, { name: 'state', label: 'State' }, { name: 'pin', label: 'PIN code' },
          ]} />}
        </div>
      );
    }}</Load>
  );
};

export const MySalary = () => {
  const [month, setMonth] = useState(thisMonth());
  const live = useLoad<any>(() => hrm(`/me/payslips/month?month=${month}`), [month]);
  useEffect(() => { // real time: refresh every minute and when the tab is opened again
    const timer = setInterval(live.reload, 60000);
    window.addEventListener('focus', live.reload);
    return () => { clearInterval(timer); window.removeEventListener('focus', live.reload); };
  }, []);
  return (
    <div className="flex flex-col gap-3">
      <input type="month" aria-label="Salary month" value={month} max={thisMonth()} onChange={e => e.target.value && setMonth(e.target.value)} className="self-start px-3 py-1.5 text-sm" />
      <Load state={live}>{d => <SalaryMonth data={d} />}</Load>
      <SalaryStructure />
    </div>
  );
};

const SalaryStructure = () => {
  const state = useLoad<any>(() => hrm('/me/payslips'), []);
  return <Load state={state}>{d => !d.salary ? <div className={card}><Empty text="Your salary is not configured yet." /></div> : (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3"><StatCard label="Monthly gross" value={money(d.salary.gross)} /><StatCard label="Annual gross" value={money(d.salary.gross * 12)} /><StatCard label="Effective from" value={dmy(d.salary.effective_from)} /></div>
      <Section title="Monthly salary structure" to="/employee/payslips" link="Payslips">
        {[['Basic', 'basic'], ['HRA', 'hra'], ['Special allowance', 'special'], ['Travel', 'travel'], ['Medical', 'medical'], ['Other', 'other'], ['Incentive', 'incentive'], ['Bonus', 'bonus']].filter(([, k]) => d.salary[k]).map(([l, k]) => (
          <div key={k}>
            <div className="flex justify-between text-[13px] mb-1"><span>{l}</span><b>{money(d.salary[k])}</b></div>
            <div className="h-2 rounded-full bg-[#EFE7E3] overflow-hidden"><div className="h-full rounded-full bg-maroon" style={{ width: `${Math.min(100, d.salary[k] / d.salary.gross * 100)}%` }} /></div>
          </div>
        ))}
      </Section>
    </div>
  )}</Load>;
};

export const MyPayslips = () => {
  const state = useLoad<any>(() => hrm('/me/payslips'), []);
  const { run } = useFeedback();
  return <Load state={state}>{d => <DataTable empty="No payslips published yet." rows={d.rows}
    columns={[{ label: 'Month', value: (r: any) => monthName(r.month) }, { label: 'Net salary', value: (r: any) => money(r.net) }, { label: 'Paid', value: (r: any) => money(r.paid) }, { label: 'Status', value: (r: any) => (r.status === 'Finalized' ? 'Payment pending' : r.status) }]}
    actions={(r: any) => <Button small onClick={() => run(async () => { const { payslipPdf } = await import('../documents'); await payslipPdf(await hrm(`/me/payslips/${r.id}`)); })}>Download PDF</Button>} />}</Load>;
};

export const MyLogins = () => {
  const state = useLoad<any>(() => hrm('/me/logins'), []);
  return <Load state={state}>{d => <DataTable exportAs="My logins" rows={d.rows} columns={[{ label: 'Login', value: (s: any) => dateTime(s.login_at) }, { label: 'Logout', value: (s: any) => dateTime(s.logout_at) }, { label: 'Last activity', value: (s: any) => dateTime(s.last_seen) }, { label: 'Device', value: (s: any) => `${s.device} · ${s.browser} · ${s.os}` }, { label: 'Status', value: (s: any) => s.status, render: (s: any) => <Badge>{s.status}</Badge> }]} />}</Load>;
};

export const MyHolidays = () => {
  const [month, setMonth] = useState(thisMonth());
  const cal = useLoad<any>(() => hrm(`/me/attendance/calendar?month=${month}`), [month]);
  const list = useLoad<any>(() => hrm(`/me/holidays?year=${month.slice(0, 4)}`), [month.slice(0, 4)]);
  return (
    <div className="flex flex-col gap-3">
      <input type="month" aria-label="Month" value={month} onChange={e => e.target.value && setMonth(e.target.value)} className="self-start px-3 py-1.5 text-sm" />
      <Load state={cal}>{d => <MonthCalendar days={d.days} />}</Load>
      <Load state={list}>{d => <DataTable exportAs="Holidays" empty="No holidays added for this year." rows={d.rows} columns={[{ label: 'Date', value: (h: any) => dmy(h.date) }, { label: 'Holiday', value: (h: any) => h.name }, { label: 'Type', value: (h: any) => h.type }, { label: 'Description', value: (h: any) => h.description || '' }]} />}</Load>
    </div>
  );
};

export const MyDocuments = () => {
  const state = useLoad<any>(() => hrm('/me/documents'), []);
  return <Load state={state}>{d => <DataTable empty="No documents yet." rows={d.rows} columns={[{ label: 'Type', value: (f: any) => f.kind }, { label: 'File', value: (f: any) => f.name }, { label: 'Uploaded', value: (f: any) => dmy(f.created_at) }]}
    actions={(f: any) => <a className="text-[12px] font-bold text-maroon px-2 py-1.5" href={`/api/hrm/me/files/${f.id}`} target="_blank" rel="noreferrer">Download</a>} />}</Load>;
};

export const MyAnnouncements = () => {
  const state = useLoad<any>(() => hrm('/me/announcements'), []);
  return <Load state={state}>{d => d.rows.length ? <div className="flex flex-col gap-3">{d.rows.map((a: any) => (
    <article key={a.id} className={`${card} p-5`}><div className="flex justify-between gap-2"><h3 className="font-bold">{a.title}</h3><Badge>{a.priority}</Badge></div>
      <p className="text-xs text-ink/45 mb-2">{dmy(a.publish_date)}</p><p className="text-sm whitespace-pre-wrap">{a.description}</p>
      {a.file_id && <a className="text-sm font-bold text-maroon" href={`/api/hrm/me/attachment/${a.file_id}`} target="_blank" rel="noreferrer">Open attachment</a>}</article>
  ))}</div> : <div className={card}><Empty text="No announcements." /></div>}</Load>;
};

export const MyNotifications = () => {
  const state = useLoad<any>(() => hrm('/me/notifications'), []);
  const go = useNavigate();
  return <Load state={state}>{d => (
    <div className="flex flex-col gap-2">
      <Button small kind="ghost" className="self-end" onClick={() => hrm('/me/notifications/read', 'POST', {}).then(state.reload)}>Mark all read</Button>
      <DataTable empty="No notifications." rows={d.rows} onRow={(n: any) => n.link && go(`/employee/${n.link}`)} columns={[{ label: 'Notification', value: (n: any) => n.title, render: (n: any) => <span className={n.read_at ? '' : 'font-bold'}>{n.title}</span> }, { label: 'Details', value: (n: any) => n.body || '' }, { label: 'When', value: (n: any) => dateTime(n.created_at) }]} />
    </div>
  )}</Load>;
};

export const MyIdCard = () => <IdCard />;
