// The employee's own pages. All data comes from /api/hrm/me, which only returns their records.
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Play, Square, Coffee } from 'lucide-react';
import { hrm, upload, dmy, time, hm, money, today, thisMonth, dateTime, monthName, CODE_NAMES } from '../api';
import { Button, Badge, Load, useLoad, useFeedback, DataTable, FormModal, Fields, StatCard, Empty, card, Field, Values } from '../ui';
import MonthCalendar from '../MonthCalendar';
import IdCard from '../IdCard';

export type Me = { id: number; code: string; name: string; photoId: number | null; role: string; mustChange: boolean; permissions: string[] };

export const PasswordForm = ({ onDone }: { onDone: () => void }) => {
  const [v, setV] = useState<Values>({});
  const [show, setShow] = useState(false);
  const { run, toast } = useFeedback();
  const type = show ? 'text' : 'password';
  return (
    <form className={`${card} p-6 max-w-md flex flex-col gap-3`} onSubmit={e => {
      e.preventDefault();
      if (v.newPassword !== v.confirm) return toast('New password and confirmation do not match.', true);
      run(async () => { await hrm('/auth/password', 'POST', v); setV({}); onDone(); }, 'Password changed');
    }}>
      <Fields values={v} onChange={(n, x) => setV(o => ({ ...o, [n]: x }))} fields={[
        { name: 'currentPassword', label: 'Current password', type, required: true, full: true }, { name: 'newPassword', label: 'New password', type, required: true, full: true, hint: 'At least 8 characters with letters and numbers' },
        { name: 'confirm', label: 'Confirm new password', type, required: true, full: true },
      ]} />
      <label className="text-sm flex gap-2"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} />Show passwords</label>
      <Button type="submit">Change password</Button>
    </form>
  );
};

const AttendanceCard = ({ initial, onChange }: { initial: any; onChange?: () => void }) => {
  const [t, setT] = useState(initial);
  const [offset, setOffset] = useState(initial.now - Date.now()); // the clock follows the server, not the device
  const [now, setNow] = useState(initial.now);
  const [busy, setBusy] = useState(false);
  const { run } = useFeedback();
  useEffect(() => { const i = setInterval(() => setNow(Date.now() + offset), 1000); return () => clearInterval(i); }, [offset]);
  const span = (list: any[], a: string, b: string) => list.reduce((s, x) => s + ((x[b] || now) - x[a]), 0);
  const breakMs = span(t.breaks, 'start_at', 'end_at');
  const worked = Math.max(0, span(t.punches, 'in_at', 'out_at') - Math.max(0, breakMs - t.paidBreakMinutes * 60000));
  const first = t.punches[0]?.in_at;
  const lastOut = t.state === 'out' ? t.punches.at(-1)?.out_at : null;
  const clock = async (action: string, done: string) => {
    setBusy(true);
    await run(async () => { const next = await hrm(`/me/attendance/clock/${action}`, 'POST', {}); setT(next); setOffset(next.now - Date.now()); onChange?.(); }, done);
    setBusy(false);
  };
  const expected = first ? first + t.shift.fullDayMinutes * 60000 + breakMs : t.shift.end;
  const overtime = Math.max(0, worked / 60000 - t.shift.fullDayMinutes);
  const Item = ({ k, v }: { k: string; v: React.ReactNode }) => <div><p className="text-[11px] text-white/60">{k}</p><p className="font-bold text-sm">{v}</p></div>;
  return (
    <section className="rounded-2xl bg-gradient-to-br from-[#2A1C19] to-[#8F4338] text-white p-5 flex flex-col gap-4">
      <div className="flex justify-between gap-3 flex-wrap">
        <div><p className="text-[12px] text-white/65">{new Date(now).toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Asia/Kolkata' })}</p>
          <p className="text-3xl font-bold tabular-nums">{new Date(now).toLocaleTimeString('en-IN', { hour12: true, timeZone: 'Asia/Kolkata' }).toUpperCase()}</p></div>
        <div className="text-right"><p className="text-[12px] text-white/65">Working time today</p><p className="text-3xl font-bold tabular-nums">{new Date(worked).toISOString().slice(11, 19)}</p></div>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Item k="Shift" v={`${time(t.shift.start)} – ${time(t.shift.end)}`} /><Item k="Check in" v={time(first)} /><Item k="Check out" v={time(lastOut)} /><Item k="Expected check out" v={time(expected)} />
        <Item k="Break" v={hm(breakMs / 60000)} /><Item k="Status" v={t.state === 'in' ? 'Working' : t.state === 'break' ? 'On break' : CODE_NAMES[t.day.code] || t.day.code} />
        <Item k="Late by" v={t.day.late ? `${t.day.late} min` : 'On time'} /><Item k="Overtime" v={hm(overtime)} />
      </div>
      <div className="grid grid-cols-2 gap-2">
        {t.state === 'out'
          ? <button type="button" disabled={busy} onClick={() => clock('check-in', 'Checked in')} className="col-span-2 flex justify-center gap-2 items-center rounded-xl bg-emerald-500 py-4 font-bold cursor-pointer disabled:opacity-50"><Play size={18} />Check In</button>
          : <>
            <button type="button" disabled={busy} onClick={() => clock(t.state === 'break' ? 'break-end' : 'break-start', t.state === 'break' ? 'Break ended' : 'Break started')} className="flex justify-center gap-2 items-center rounded-xl bg-white/15 py-4 font-bold cursor-pointer disabled:opacity-50"><Coffee size={18} />{t.state === 'break' ? 'End Break' : 'Start Break'}</button>
            <button type="button" disabled={busy} onClick={() => clock('check-out', 'Checked out')} className="flex justify-center gap-2 items-center rounded-xl bg-white text-[#8F4338] py-4 font-bold cursor-pointer disabled:opacity-50"><Square size={16} />Check Out</button>
          </>}
      </div>
    </section>
  );
};

export const Dashboard = () => {
  const state = useLoad<any>(() => Promise.all([hrm('/me/home'), hrm('/me/attendance/calendar'), hrm('/me/payslips')]), []);
  const hour = new Date().getHours();
  return (
    <Load state={state}>{([d, cal, pay]) => {
      const paid = d.balances.filter((b: any) => b.paid);
      const next = () => { const [y, m] = thisMonth().split('-').map(Number); const day = pay.paymentDay; const date = new Date(Date.UTC(y, Number(today().slice(8)) <= day ? m - 1 : m, day)); return dmy(date.toISOString()); };
      return (
        <div className="flex flex-col gap-4">
          <div className={`${card} p-4 flex items-center gap-4`}>
            {d.employee.photoId ? <img src={`/api/hrm/me/files/${d.employee.photoId}`} alt="" className="w-14 h-14 rounded-full object-cover" /> : <span className="w-14 h-14 rounded-full bg-maroon/10 text-maroon text-xl font-bold flex items-center justify-center">{d.employee.name[0]}</span>}
            <div><h2 className="text-lg font-bold">{hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'}, {d.employee.name.split(' ')[0]}</h2>
              <p className="text-xs text-ink/55">{[d.employee.code, d.employee.designation || 'Team member', d.employee.department].filter(Boolean).join(' · ')}</p></div>
          </div>
          <AttendanceCard initial={d.today} />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <StatCard label="Present days" value={cal.summary.present} /><StatCard label="Absent days" value={cal.summary.absent} />
            <StatCard label="Paid leaves left" value={paid.reduce((s: number, b: any) => s + Math.max(0, b.available), 0)} /><StatCard label="Leaves used" value={d.balances.reduce((s: number, b: any) => s + b.used, 0)} />
            <StatCard label="Pending requests" value={d.pendingLeaves} /><StatCard label="Hours this month" value={hm(cal.summary.workedMinutes)} />
            <StatCard label="Upcoming holidays" value={d.holidays.length} /><StatCard label="Next salary date" value={<span className="text-lg">{next()}</span>} />
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/employee/leaves" className="rounded-xl bg-maroon text-white px-4 py-2.5 text-[13px] font-bold">Apply leave</Link>
            <Link to="/employee/idcard" className="rounded-xl bg-white border border-ink/12 px-4 py-2.5 text-[13px] font-bold">Download ID card</Link>
            {d.payslip && <Link to="/employee/payslips" className="rounded-xl bg-white border border-ink/12 px-4 py-2.5 text-[13px] font-bold">Payslip {monthName(d.payslip.month)}: {money(d.payslip.net)}</Link>}
          </div>
          <div className="grid lg:grid-cols-2 gap-4">
            <MonthCalendar days={cal.days} />
            <div className="flex flex-col gap-4">
              <section className={`${card} p-4`}><h3 className="text-sm font-bold mb-2">Upcoming holidays</h3>{d.holidays.length ? d.holidays.map((h: any) => <p key={h.id} className="flex justify-between text-[13px] py-1"><span>{h.name}</span><span className="text-ink/50">{dmy(h.date)}</span></p>) : <p className="text-sm text-ink/40">None.</p>}</section>
              <section className={`${card} p-4`}><h3 className="text-sm font-bold mb-2">Announcements</h3>{d.announcements.length ? d.announcements.map((a: any) => <p key={a.id} className="text-[13px] py-1"><b>{a.title}</b> <Badge>{a.priority}</Badge></p>) : <p className="text-sm text-ink/40">None.</p>}</section>
              <section className={`${card} p-4`}><h3 className="text-sm font-bold mb-2">Leave balance</h3>{paid.filter((b: any) => b.credited).map((b: any) => <p key={b.typeId} className="flex justify-between text-[13px] py-1"><span>{b.name}</span><b>{b.available} / {b.credited}</b></p>)}</section>
              <section className={`${card} p-4`}><h3 className="text-sm font-bold mb-2">Recent attendance</h3>{d.recent.length ? d.recent.map((r: any) => <p key={r.work_date} className="grid grid-cols-4 text-[12px] py-1"><span>{dmy(r.work_date).slice(0, 5)}</span><span>{time(r.first_in)}</span><span>{time(r.last_out)}</span><span className="text-right font-bold">{hm(r.worked_minutes)}</span></p>) : <p className="text-sm text-ink/40">No records.</p>}</section>
            </div>
          </div>
        </div>
      );
    }}</Load>
  );
};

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
        <input type="month" aria-label="Month" value={month} onChange={e => e.target.value && setMonth(e.target.value)} className="px-3 py-1.5 text-sm" />
        <Button small kind="ghost" onClick={() => correction()}>Request correction</Button>
      </div>
      <Load state={cal}>{d => <>
        <MonthCalendar days={d.days} onPick={day => day.date <= today() && correction(day.date)} />
        <DataTable exportAs={`My attendance ${month}`} rows={d.days.filter((x: any) => x.date <= today() && x.code !== '-')} pageSize={31}
          columns={[{ label: 'Date', value: (x: any) => dmy(x.date) }, { label: 'Status', value: (x: any) => CODE_NAMES[x.code] || x.code }, { label: 'Check in', value: (x: any) => time(x.firstIn) }, { label: 'Check out', value: (x: any) => time(x.lastOut) }, { label: 'Worked', value: (x: any) => hm(x.worked) }, { label: 'Break', value: (x: any) => hm(x.breaks) }, { label: 'Late (min)', value: (x: any) => x.late }, { label: 'Overtime', value: (x: any) => hm(x.overtime) }]} />
      </>}</Load>
      <Load state={requests}>{d => d.rows.length > 0 && <DataTable search={false} rows={d.rows} columns={[{ label: 'Correction date', value: (c: any) => dmy(c.work_date) }, { label: 'Times', value: (c: any) => `${c.in_time} – ${c.out_time}` }, { label: 'Reason', value: (c: any) => c.reason }, { label: 'Status', value: (c: any) => c.status, render: (c: any) => <Badge>{c.status}</Badge> }, { label: 'Comment', value: (c: any) => c.comment || '' }]} />}</Load>
      {ask && <FormModal title="Attendance correction request" label="Send request" fields={[{ name: 'date', label: 'Date', type: 'date', required: true }, { name: 'inTime', label: 'Correct check-in', type: 'time', required: true }, { name: 'outTime', label: 'Correct check-out', type: 'time', required: true }, { name: 'reason', label: 'Reason', type: 'textarea', required: true }]} initial={ask} onClose={() => setAsk(null)}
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
  return (
    <Load state={state}>{d => {
      const balance = d.balances.find((b: any) => String(b.typeId) === String(v.leaveTypeId));
      const single = v.from && v.from === v.to;
      const days = v.from && v.to && v.to >= v.from ? (v.half && single ? 0.5 : (Date.parse(v.to) - Date.parse(v.from)) / 86400000 + 1) : 0;
      const fields: Field[] = [
        { name: 'name', label: 'Employee', disabled: true, placeholder: `${me.name} (${me.code})` },
        { name: 'leaveTypeId', label: 'Leave type', type: 'select', required: true, options: d.balances.map((b: any) => [b.typeId, b.paid ? `${b.name} (${b.available} left)` : b.name]) },
        { name: 'from', label: 'From date', type: 'date', required: true }, { name: 'to', label: 'To date', type: 'date', required: true },
        ...(single ? [{ name: 'half', label: 'Duration', type: 'select', options: [['first', 'Half day - first half'], ['second', 'Half day - second half']], hint: 'Leave empty for a full day' } as Field] : []),
        { name: 'reason', label: 'Reason', type: 'textarea', required: true },
      ];
      return (
        <div className="flex flex-col gap-3">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">{d.balances.filter((b: any) => b.credited || b.used).map((b: any) => <StatCard key={b.typeId} label={b.name} value={<>{b.available}<span className="text-xs text-ink/40"> / {b.credited}</span></>} />)}</div>
          <Button className="self-start" onClick={() => { setApply(!apply); setV({}); setFile(null); }}>{apply ? 'Close' : 'Apply for leave'}</Button>
          {apply && (
            <form className={`${card} p-5 max-w-2xl flex flex-col gap-3`} onSubmit={async e => {
              e.preventDefault(); setBusy(true);
              const ok = await run(() => hrm('/me/leaves', 'POST', { ...v, half: single ? v.half : '', fileId: file }), 'Leave request submitted');
              setBusy(false); if (ok) { setApply(false); state.reload(); }
            }}>
              <Fields fields={fields} values={v} onChange={(n, x) => setV(o => ({ ...o, [n]: x }))} />
              <p className="text-sm">Days (before holidays and weekly offs are removed): <b>{days}</b>{balance?.paid && <> · Available: <b>{balance.available}</b></>}</p>
              <label className="text-[12px] font-semibold text-ink/60">Supporting document {balance?.documentRequired && '(required)'}<input type="file" accept=".pdf,.jpg,.jpeg,.png" className="block mt-1 text-sm" onChange={e => { const f = e.target.files?.[0]; if (f) run(async () => setFile((await upload('/me/leaves/document', f)).id), 'Attached'); }} /></label>
              <Button type="submit" disabled={busy}>Submit request</Button>
            </form>
          )}
          <DataTable exportAs="My leaves" empty="No leave requests yet." rows={d.rows}
            columns={[{ label: 'Type', value: (r: any) => r.type_name }, { label: 'From', value: (r: any) => dmy(r.from_date) }, { label: 'To', value: (r: any) => dmy(r.to_date) }, { label: 'Days', value: (r: any) => Number(r.days) }, { label: 'Reason', value: (r: any) => r.reason }, { label: 'Status', value: (r: any) => r.status, render: (r: any) => <Badge>{r.status}</Badge> }, { label: 'Comment', value: (r: any) => r.comment || '' }]}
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
      return (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-2 items-center">
            <Button small onClick={() => setEdit(true)}>Edit contact details</Button>
            <label className="text-[12px] font-bold text-maroon cursor-pointer border border-ink/12 bg-white rounded-xl px-3 py-1.5">Change photo<input type="file" accept=".jpg,.jpeg,.png" className="hidden" onChange={ev => { const f = ev.target.files?.[0]; if (f) run(async () => { await upload('/me/photo', f); state.reload(); }, 'Photo updated'); }} /></label>
          </div>
          <dl className={`${card} p-5 grid sm:grid-cols-2 gap-x-8 gap-y-2 text-[13px]`}>{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 border-b border-ink/5 pb-1.5"><dt className="text-ink/50">{k}</dt><dd className="font-semibold text-right">{v || '—'}</dd></div>)}</dl>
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
  const state = useLoad<any>(() => hrm('/me/payslips'), []);
  return <Load state={state}>{d => !d.salary ? <div className={card}><Empty text="Your salary is not configured yet." /></div> : (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3"><StatCard label="Monthly gross" value={money(d.salary.gross)} /><StatCard label="Annual gross" value={money(d.salary.gross * 12)} /><StatCard label="Effective from" value={dmy(d.salary.effective_from)} /></div>
      <dl className={`${card} p-5 max-w-xl text-[13px]`}>{[['Basic', 'basic'], ['HRA', 'hra'], ['Special allowance', 'special'], ['Travel', 'travel'], ['Medical', 'medical'], ['Other', 'other'], ['Incentive', 'incentive'], ['Bonus', 'bonus']].filter(([, k]) => d.salary[k]).map(([l, k]) => <div key={k} className="flex justify-between py-1 border-b border-ink/5"><dt>{l}</dt><dd className="font-bold">{money(d.salary[k])}</dd></div>)}</dl>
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
