// Calls to the HRM API and Indian date, time and money formats.
export async function hrm<T = any>(path: string, method = 'GET', body?: unknown): Promise<T> {
  const response = await fetch(`/api/hrm${path}`, {
    method, credentials: 'same-origin',
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) throw new Error(data?.error || `Server error (${response.status})`);
  return data;
}

export async function upload(path: string, file: File) {
  const join = path.includes('?') ? '&' : '?';
  const response = await fetch(`/api/hrm${path}${join}name=${encodeURIComponent(file.name)}`, {
    method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/octet-stream' }, body: file,
  });
  const data = await response.json().catch(() => null);
  if (!response.ok || data === null) throw new Error(data?.error || `Upload failed (${response.status})`);
  return data as { id: number; name: string };
}

export const query = (params: Record<string, unknown>) => {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== '' && v !== undefined && v !== null) q.set(k, String(v));
  return q.size ? `?${q}` : '';
};

const zone = 'Asia/Kolkata';
export const today = () => new Date().toLocaleDateString('en-CA', { timeZone: zone });
export const thisMonth = () => today().slice(0, 7);
export const dmy = (d?: string | number | null) => {
  if (!d) return '—';
  const iso = typeof d === 'number' ? new Date(d).toLocaleDateString('en-CA', { timeZone: zone }) : d.slice(0, 10);
  return iso.split('-').reverse().join('-');
};
export const time = (ms?: number | null) => (ms ? new Date(ms).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true, timeZone: zone }).toUpperCase() : '—');
export const dateTime = (ms?: number | null) => (ms ? `${dmy(ms)}, ${time(ms)}` : '—');
export const money = (n: unknown) => `₹${Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
export const hm = (minutes: number) => `${Math.floor(minutes / 60)}h ${String(Math.floor(minutes % 60)).padStart(2, '0')}m`;
export const monthName = (m: string) => new Date(`${m}-01T00:00:00Z`).toLocaleDateString('en-IN', { month: 'long', year: 'numeric', timeZone: 'UTC' });

export const CODE_NAMES: Record<string, string> = { P: 'Present', A: 'Absent', HD: 'Half day', WFH: 'Work from home', OD: 'On duty', H: 'Holiday',
  WO: 'Weekly off', MC: 'Missing check-out', PR: 'Pending regularization', CL: 'Casual leave', SL: 'Sick leave', PL: 'Paid leave',
  LOP: 'Unpaid leave', EL: 'Earned leave', '-': 'Not marked' };
export const CODE_COLORS: Record<string, string> = { P: 'bg-emerald-100 text-emerald-800', A: 'bg-red-100 text-red-800', HD: 'bg-orange-100 text-orange-800',
  WFH: 'bg-sky-100 text-sky-800', H: 'bg-violet-100 text-violet-800', WO: 'bg-stone-200 text-stone-600', MC: 'bg-amber-100 text-amber-800',
  PR: 'bg-amber-100 text-amber-800', '-': 'bg-white text-stone-400' };
export const codeColor = (code: string) => CODE_COLORS[code] || 'bg-pink-100 text-pink-800';

// How a late start stands: made up by staying on, still possible to make up, or missed
export const LATE_TONE = { covered: 'bg-emerald-50 text-emerald-800', open: 'bg-amber-50 text-amber-800', short: 'bg-red-50 text-red-700' };
export const lateNote = (d: any) => (d.lateState === 'covered' ? `Late ${d.late} min · covered, worked till ${time(d.lastOut)}`
  : d.lateState === 'open' ? `Late ${d.late} min · covered if working till ${time(d.coverBy)}`
    : `Late ${d.late} min · not covered (needed to work till ${time(d.coverBy)})`);
// keeps a typed date or month from going past the limit
export const upTo = (value: string, limit: string = today()) => (value > limit ? limit : value);
