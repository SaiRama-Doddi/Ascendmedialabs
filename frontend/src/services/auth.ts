// Admin login state, kept by the server in a cookie.
import { api, sendJson } from './db';

export const auth = {};
type User = { email: string; uid: string; metadata: { lastSignInTime?: string } };
type Listener = (user: User | null) => void;
const listeners = new Set<Listener>();
const emit = (user: User | null) => listeners.forEach(fn => fn(user));

export function onAuthStateChanged(_auth: unknown, listener: Listener) {
  listeners.add(listener);
  api('/api/auth/me')
    .then(r => listeners.has(listener) && listener(r.user))
    .catch(() => listeners.has(listener) && listener(null));
  return () => { listeners.delete(listener); };
}

export async function signInWithEmailAndPassword(_auth: unknown, email: string, password: string) {
  const { user } = await sendJson('/api/auth/login', 'POST', { email, password });
  emit(user);
}

export async function signOut(_auth: unknown) {
  await sendJson('/api/auth/logout', 'POST');
  emit(null);
}
