// Building blocks shared by every HRM screen.
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState, useRef } from 'react';
import { onLive } from './live';
import { Eye, EyeOff, X, Search, Download, FileSpreadsheet, FileText, Printer, ArrowUpDown, Inbox, AlertCircle, CheckCircle } from 'lucide-react';
import { toExcel, toCsv, toPdf } from './exports';

export const card = 'bg-white rounded-2xl border border-ink/8 shadow-[0_1px_3px_rgba(28,20,18,0.06)]';

export const Button = ({ kind = 'primary', small, className = '', ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { kind?: 'primary' | 'ghost' | 'danger' | 'success'; small?: boolean }) => (
  <button type="button" {...props} className={`inline-flex items-center justify-center gap-1.5 rounded-xl font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap ${small ? 'px-2.5 py-1.5 text-[12px]' : 'px-4 py-2.5 text-[13px]'} ${
    { primary: 'bg-maroon text-white hover:bg-maroon/90', ghost: 'bg-white border border-ink/12 text-ink hover:border-maroon hover:text-maroon', danger: 'bg-red-50 border border-red-200 text-red-700 hover:bg-red-600 hover:text-white', success: 'bg-emerald-600 text-white hover:bg-emerald-700' }[kind]} ${className}`} />
);

const TONES: Record<string, string> = { Active: 'green', Approved: 'green', Paid: 'green', Done: 'green', Finalized: 'blue', 'Partially Paid': 'amber',
  Pending: 'amber', 'Pending Review': 'amber', Probation: 'amber', 'Notice Period': 'amber', 'Cancellation Requested': 'amber', 'On Hold': 'amber',
  Rejected: 'red', Terminated: 'red', Failed: 'red', Urgent: 'red', Important: 'amber', 'Admin Revoked': 'red' };
export const Badge = ({ children }: { children: React.ReactNode }) => {
  const tone = TONES[String(children)] || 'gray';
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold whitespace-nowrap ${{ green: 'bg-emerald-100 text-emerald-800', amber: 'bg-amber-100 text-amber-800', red: 'bg-red-100 text-red-700', blue: 'bg-sky-100 text-sky-800', gray: 'bg-stone-100 text-stone-600' }[tone]}`}>{children}</span>;
};

export const Skeleton = ({ rows = 4 }: { rows?: number }) => (
  <div className="flex flex-col gap-3 animate-pulse" aria-label="Loading">{Array.from({ length: rows }, (_, i) => <div key={i} className="h-14 rounded-2xl bg-ink/6" />)}</div>
);
export const Empty = ({ text = 'Nothing here yet.' }: { text?: string }) => (
  <div className="py-12 flex flex-col items-center gap-2 text-ink/40"><Inbox size={30} /><p className="text-sm">{text}</p></div>
);
export const ErrorBox = ({ text, retry }: { text: string; retry?: () => void }) => (
  <div role="alert" className="flex items-center gap-3 rounded-2xl border border-red-200 bg-red-50 text-red-700 text-sm p-4">
    <AlertCircle size={18} className="shrink-0" /><span className="flex-1">{text}</span>{retry && <Button small kind="ghost" onClick={retry}>Try again</Button>}
  </div>
);

// Load data with loading and error states. `reload` refreshes without flicker.
export function useLoad<T>(loader: () => Promise<T>, deps: unknown[]) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);
  useEffect(() => { setData(null); }, deps);
  useEffect(() => {
    let live = true;
    setError('');
    loader().then(d => live && setData(d)).catch(e => live && setError(e.message));
    return () => { live = false; };
  }, [...deps, version]);
  const reload = useCallback(() => setVersion(v => v + 1), []);
  // someone else changed something: fetch again quietly. What is on screen stays if that fails.
  const latest = useRef({ loader, round: 0 });
  latest.current.loader = loader;
  useEffect(() => { latest.current.round++; }, deps);
  useEffect(() => onLive(() => {
    const { round } = latest.current;
    latest.current.loader().then(d => { if (latest.current.round === round) { setError(''); setData(d); } }).catch(() => {});
  }), []);
  return { data, error, reload };
}
export const Load = <T,>({ state, children }: { state: ReturnType<typeof useLoad<T>>; children: (data: T) => React.ReactNode }) =>
  state.error ? <ErrorBox text={state.error} retry={state.reload} /> : state.data ? <>{children(state.data)}</> : <Skeleton />;

// Toast messages and confirmation dialog
type Ask = { title: string; reason?: boolean; resolve: (v: string | null) => void };
const Feedback = createContext<{ toast: (m: string, bad?: boolean) => void; confirm: (title: string, reason?: boolean) => Promise<string | null> }>(null!);
export const useFeedback = () => {
  const f = useContext(Feedback);
  return useMemo(() => ({ ...f, run: async (work: () => Promise<unknown>, done?: string) => {
    try { await work(); if (done) f.toast(done); return true; } catch (e: any) { f.toast(e.message, true); return false; }
  } }), [f]);
};
export const FeedbackProvider = ({ children }: { children: React.ReactNode }) => {
  const [message, setMessage] = useState<{ text: string; bad: boolean } | null>(null);
  const [ask, setAsk] = useState<Ask | null>(null);
  const [reason, setReason] = useState('');
  useEffect(() => { if (message) { const t = setTimeout(() => setMessage(null), message.bad ? 7000 : 3500); return () => clearTimeout(t); } }, [message]);
  const value = useMemo(() => ({
    toast: (text: string, bad = false) => setMessage({ text, bad }),
    confirm: (title: string, needReason = false) => new Promise<string | null>(resolve => { setReason(''); setAsk({ title, reason: needReason, resolve }); }),
  }), []);
  const close = (v: string | null) => { ask?.resolve(v); setAsk(null); };
  return (
    <Feedback.Provider value={value}>
      {children}
      {message && (
        <div role="status" className={`fixed bottom-5 right-5 left-5 sm:left-auto z-[80] sm:max-w-md flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white shadow-xl ${message.bad ? 'bg-red-600' : 'bg-emerald-600'}`}>
          {message.bad ? <AlertCircle size={17} /> : <CheckCircle size={17} />}{message.text}
        </div>
      )}
      {ask && (
        <Modal title={ask.title} onClose={() => close(null)} z="z-[70]">
          {ask.reason && <textarea autoFocus rows={3} placeholder="Reason (required)" value={reason} onChange={e => setReason(e.target.value)} className="w-full p-3 text-sm mb-4" />}
          <div className="flex justify-end gap-2">
            <Button kind="ghost" onClick={() => close(null)}>Cancel</Button>
            <Button disabled={ask.reason && !reason.trim()} onClick={() => close(reason.trim() || 'yes')}>Confirm</Button>
          </div>
        </Modal>
      )}
    </Feedback.Provider>
  );
};

export const Modal = ({ title, onClose, children, wide, z = 'z-50' }: { title: string; onClose: () => void; children: React.ReactNode; wide?: boolean; z?: string }) => {
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose]);
  return (
    <div className={`fixed inset-0 ${z} bg-ink/50 flex items-center justify-center p-3`}>
      <div role="dialog" aria-modal="true" aria-label={title} className={`bg-white w-full ${wide ? 'max-w-4xl' : 'max-w-lg'} max-h-[92vh] overflow-y-auto rounded-2xl shadow-xl`}>
        <div className="sticky top-0 bg-white flex items-center justify-between gap-3 px-5 py-4 border-b border-ink/8 z-10">
          <h3 className="text-base font-bold">{title}</h3>
          <button type="button" onClick={onClose} aria-label="Close" className="p-1 text-ink/40 hover:text-ink cursor-pointer"><X size={20} /></button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
};

// Forms are described as a list of fields
export type Field = {
  name: string; label: string; type?: 'text' | 'email' | 'password' | 'number' | 'date' | 'time' | 'month' | 'select' | 'textarea' | 'checkbox' | 'multi' | 'heading';
  options?: (string | [string | number, string])[]; required?: boolean; full?: boolean; hint?: string; disabled?: boolean; placeholder?: string; reveal?: boolean; min?: string; max?: string;
};
export type Values = Record<string, any>;

const PasswordInput = (props: React.InputHTMLAttributes<HTMLInputElement> & { reveal?: boolean }) => {
  const { reveal, ...input } = props;
  const [show, setShow] = useState(false);
  useEffect(() => { if (reveal) setShow(true); }, [reveal, input.value]);
  return (
    <span className="relative block">
      <input {...input} type={show ? 'text' : 'password'} autoComplete="new-password" className="w-full px-3 py-2 pr-10 text-sm" />
      <button type="button" aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-ink/45 hover:text-maroon cursor-pointer">{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
    </span>
  );
};

export const Fields = ({ fields, values, onChange }: { fields: Field[]; values: Values; onChange: (name: string, value: any) => void }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
    {fields.map(f => {
      const options = (f.options || []).map(o => (Array.isArray(o) ? o : [o, o]));
      const value = values[f.name] ?? (f.type === 'multi' ? [] : '');
      const common = { name: f.name, required: f.required, disabled: f.disabled, placeholder: f.placeholder, className: 'w-full px-3 py-2 text-sm' };
      if (f.type === 'heading') return <h4 key={f.name} className="sm:col-span-2 text-sm font-bold text-maroon border-b border-ink/8 pb-1 mt-2">{f.label}</h4>;
      if (f.type === 'checkbox') return (
        <label key={f.name} className={`flex items-center gap-2 text-sm cursor-pointer ${f.full ? 'sm:col-span-2' : ''}`}>
          <input type="checkbox" checked={!!values[f.name]} disabled={f.disabled} onChange={e => onChange(f.name, e.target.checked)} className="w-4 h-4 accent-[#B45F52]" />{f.label}
        </label>
      );
      return (
        <label key={f.name} className={`flex flex-col gap-1 ${f.full || f.type === 'textarea' || f.type === 'multi' ? 'sm:col-span-2' : ''}`}>
          <span className="text-[12px] font-semibold text-ink/60">{f.label}{f.required && <span className="text-red-600"> *</span>}</span>
          {f.type === 'select' ? (
            <select {...common} value={value} onChange={e => onChange(f.name, e.target.value)}>
              <option value="">Select…</option>{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          ) : f.type === 'multi' ? (
            <span className="flex flex-wrap gap-1.5 max-h-40 overflow-y-auto border border-ink/12 rounded-xl p-2">
              {options.map(([v, l]) => {
                const on = value.map(String).includes(String(v));
                return <button key={v} type="button" onClick={() => onChange(f.name, on ? value.filter((x: any) => String(x) !== String(v)) : [...value, v])}
                  className={`rounded-full px-3 py-1 text-[12px] font-semibold cursor-pointer ${on ? 'bg-maroon text-white' : 'bg-cream text-ink/70'}`}>{l}</button>;
              })}
              {!options.length && <span className="text-xs text-ink/40">No options</span>}
            </span>
          ) : f.type === 'textarea' ? (
            <textarea {...common} rows={3} value={value} onChange={e => onChange(f.name, e.target.value)} />
          ) : f.type === 'password' ? (
            <PasswordInput {...common} reveal={f.reveal} value={value} onChange={e => onChange(f.name, e.target.value)} />
          ) : (
            <input {...common} min={f.min} max={f.max} type={f.type || 'text'} step={f.type === 'number' ? 'any' : undefined} value={value} onChange={e => onChange(f.name, e.target.value)} autoComplete="off" />
          )}
          {f.type === 'date' && value && f.max && value > f.max && <span className="text-[11px] font-semibold text-red-600">{f.label} cannot be after {f.max.split('-').reverse().join('-')}.</span>}
          {f.type === 'date' && value && f.min && value < f.min && <span className="text-[11px] font-semibold text-red-600">{f.label} cannot be before {f.min.split('-').reverse().join('-')}.</span>}
          {f.hint && <span className="text-[11px] text-ink/45">{f.hint}</span>}
        </label>
      );
    })}
  </div>
);

export const FormModal = ({ title, fields, initial = {}, submit, onClose, label = 'Save', children, wide }: {
  title: string; fields: Field[]; initial?: Values; submit: (v: Values) => Promise<unknown>; onClose: () => void; label?: string; children?: React.ReactNode; wide?: boolean;
}) => {
  const [values, setValues] = useState<Values>(initial);
  const [busy, setBusy] = useState(false);
  const { run } = useFeedback();
  return (
    <Modal title={title} onClose={onClose} wide={wide}>
      <form onSubmit={async e => { e.preventDefault(); setBusy(true); const ok = await run(() => submit(values), 'Saved'); setBusy(false); if (ok) onClose(); }}>
        <Fields fields={fields} values={values} onChange={(n, v) => setValues(x => ({ ...x, [n]: v }))} />
        {children}
        <div className="flex justify-end gap-2 mt-5">
          <Button kind="ghost" onClick={onClose}>Cancel</Button>
          <Button type="submit" disabled={busy}>{busy ? 'Saving…' : label}</Button>
        </div>
      </form>
    </Modal>
  );
};

// exportOnly columns are not shown on screen, but are searched and downloaded
export type Column<T> = { label: string; value: (row: T) => unknown; render?: (row: T) => React.ReactNode; exportOnly?: boolean };

export const ExportButtons = ({ title, columns, rows, totals, subtitle }: { title: string; columns: string[]; rows: unknown[][]; totals?: unknown[] | null; subtitle?: string }) => {
  const { run } = useFeedback();
  const table = { title, columns, rows, totals, subtitle };
  return (
    <div className="flex gap-1.5 flex-wrap">
      <Button small kind="ghost" onClick={() => run(() => toExcel(table))}><FileSpreadsheet size={14} />Excel</Button>
      <Button small kind="ghost" onClick={() => run(async () => toCsv(table))}><Download size={14} />CSV</Button>
      <Button small kind="ghost" onClick={() => run(() => toPdf(table))}><FileText size={14} />PDF</Button>
      <Button small kind="ghost" onClick={() => run(() => toPdf(table, true))}><Printer size={14} />Print</Button>
    </div>
  );
};

// Search, sort, pages and export for any list
export function DataTable<T>({ columns, rows, actions, exportAs, empty, toolbar, onRow, pageSize = 20, totals, search: searchable = true }: {
  columns: Column<T>[]; rows: T[]; actions?: (row: T) => React.ReactNode; exportAs?: string; empty?: string; toolbar?: React.ReactNode;
  onRow?: (row: T) => void; pageSize?: number; totals?: unknown[] | null; search?: boolean;
}) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<{ i: number; up: boolean } | null>(null);
  const [page, setPage] = useState(0);
  const filtered = useMemo(() => {
    const s = search.toLowerCase();
    let list = s ? rows.filter(r => columns.some(c => String(c.value(r) ?? '').toLowerCase().includes(s))) : rows;
    if (sort) list = [...list].sort((a, b) => String(columns[sort.i].value(a) ?? '').localeCompare(String(columns[sort.i].value(b) ?? ''), undefined, { numeric: true }) * (sort.up ? 1 : -1));
    return list;
  }, [rows, search, sort, columns]);
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const current = Math.min(page, pages - 1);
  return (
    <div className={`${card} overflow-hidden`}>
      {(searchable || exportAs || toolbar) && (
        <div className="flex flex-wrap items-center justify-between gap-2 p-3 border-b border-ink/8">
          <div className="flex flex-wrap items-center gap-2">
            {searchable && (
              <span className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink/35" />
                <input aria-label="Search" placeholder="Search…" value={search} onChange={e => { setSearch(e.target.value); setPage(0); }} className="pl-8 pr-3 py-1.5 text-sm w-48" />
              </span>
            )}
            {toolbar}
          </div>
          {exportAs && <ExportButtons title={exportAs} columns={columns.map(c => c.label)} rows={filtered.map(r => columns.map(c => c.value(r)))} totals={totals} />}
        </div>
      )}
      {filtered.length === 0 ? <Empty text={empty} /> : (
        <div className="overflow-auto max-h-[65vh]">
          <table className="w-full text-left text-[13px]">
            <thead className="sticky top-0 z-[1]">
              <tr className="bg-[#F6F4F2]">
                {columns.map((c, i) => !c.exportOnly && (
                  <th key={c.label + i} className="text-[12px] font-bold text-ink/55">
                    <button type="button" onClick={() => setSort({ i, up: sort?.i === i ? !sort.up : true })} className="inline-flex items-center gap-1 cursor-pointer">{c.label}<ArrowUpDown size={11} className="opacity-40" /></button>
                  </th>
                ))}
                {actions && <th className="text-[12px] font-bold text-ink/55 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/6">
              {filtered.slice(current * pageSize, (current + 1) * pageSize).map((row, r) => (
                <tr key={r} onClick={onRow ? () => onRow(row) : undefined} className={onRow ? 'cursor-pointer' : ''}>
                  {columns.map((c, i) => !c.exportOnly && <td key={i}>{c.render ? c.render(row) : String(c.value(row) ?? '')}</td>)}
                  {actions && <td onClick={e => e.stopPropagation()}><div className="flex gap-1.5 justify-end">{actions(row)}</div></td>}
                </tr>
              ))}
              {totals && <tr className="font-bold bg-cream/40">{totals.map((t, i) => <td key={i}>{String(t ?? '')}</td>)}{actions && <td />}</tr>}
            </tbody>
          </table>
        </div>
      )}
      {pages > 1 && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 border-t border-ink/8 text-xs text-ink/55">
          <span>{filtered.length} records</span>
          <span className="flex items-center gap-2">
            <Button small kind="ghost" disabled={!current} onClick={() => setPage(current - 1)}>Previous</Button>
            {current + 1} / {pages}
            <Button small kind="ghost" disabled={current >= pages - 1} onClick={() => setPage(current + 1)}>Next</Button>
          </span>
        </div>
      )}
    </div>
  );
}

export const StatCard = ({ label, value, onClick }: { label: string; value: React.ReactNode; onClick?: () => void }) => (
  <button type="button" onClick={onClick} disabled={!onClick} className={`${card} p-4 text-left ${onClick ? 'cursor-pointer hover:border-maroon/40' : ''}`}>
    <p className="text-[12px] font-semibold text-ink/50">{label}</p>
    <p className="text-2xl font-bold mt-1">{value}</p>
  </button>
);

// Single-colour bar list: values are always printed, so no information depends on colour
export const Bars = ({ title, data, format = (n: number) => String(n) }: { title: string; data: { label: string; value: number }[]; format?: (n: number) => string }) => {
  const max = Math.max(1, ...data.map(d => d.value));
  return (
    <section className={`${card} p-5`}>
      <h3 className="text-sm font-bold mb-3">{title}</h3>
      {!data.some(d => d.value) && <p className="text-sm text-ink/40 py-6 text-center">No data yet.</p>}
      <ul className="flex flex-col gap-2">
        {data.some(d => d.value) && data.map(d => (
          <li key={d.label} className="grid grid-cols-[minmax(0,8rem)_1fr_auto] items-center gap-3 text-[12px]" title={`${d.label}: ${format(d.value)}`}>
            <span className="truncate text-ink/65">{d.label}</span>
            <span className="h-2.5"><span className="block h-full bg-maroon rounded-r" style={{ width: `${d.value / max * 100}%` }} /></span>
            <span className="font-bold tabular-nums">{format(d.value)}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};
