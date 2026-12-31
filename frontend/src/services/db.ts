// Talks to our own server. The function names match what the pages already use.
export const db = {};

export async function api(url: string, options: RequestInit = {}): Promise<any> {
  const response = await fetch(url, { credentials: 'same-origin', ...options });
  const body = await response.json().catch(() => null);
  if (!response.ok || body === null) throw new Error(body?.error || `Server error (${response.status})`);
  return body;
}

export const sendJson = (url: string, method: string, data?: unknown) =>
  api(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data ?? {}) });

type Ref = { table: string; id?: string };

export const collection = (_db: unknown, table: string): Ref => ({ table });
export const doc = (_db: unknown, table: string, id: string): Required<Ref> => ({ table, id });
export const orderBy = (field: string, direction: 'asc' | 'desc' = 'asc') => ({ field, direction });
export const query = (ref: Ref, order: ReturnType<typeof orderBy>) => ({ ...ref, order });

const url = (ref: Ref) => `/api/data/${ref.table}${ref.id ? `/${encodeURIComponent(ref.id)}` : ''}`;

export async function getDocs(ref: Ref & { order?: ReturnType<typeof orderBy> }) {
  const { docs: rows } = await api(url(ref));
  if (ref.order) {
    const { field, direction } = ref.order;
    rows.sort((a: any, b: any) => String(a.data[field] ?? '').localeCompare(String(b.data[field] ?? '')) * (direction === 'desc' ? -1 : 1));
  }
  const docs: { id: string; data: () => any }[] = rows.map((r: any) => ({ id: r.id, data: () => r.data }));
  return { docs, size: docs.length, empty: !docs.length, forEach: (fn: (d: (typeof docs)[number]) => void) => docs.forEach(fn) };
}

export async function addDoc(ref: Ref, data: object): Promise<{ id: string }> {
  return sendJson(url(ref), 'POST', data);
}
export const setDoc = (ref: Ref, data: object) => sendJson(url(ref), 'PUT', data);
export const updateDoc = (ref: Ref, data: object) => sendJson(url(ref), 'PATCH', data);
export const deleteDoc = (ref: Ref) => api(url(ref), { method: 'DELETE' });

// Loads once (no live updates)
export function onSnapshot(ref: Parameters<typeof getDocs>[0], next: (snap: Awaited<ReturnType<typeof getDocs>>) => void, onError?: (e: Error) => void) {
  let active = true;
  getDocs(ref).then(s => active && next(s)).catch(e => (onError ? onError(e) : console.warn(e)));
  return () => { active = false; };
}
