// Admin login state, kept by the server in a cookie.
import { api, sendJson } from './db';

export const auth = {};
type User = { email: string; uid: string; metadata: { lastSignInTime?: string } };
type Listener = (user: User | null) => void;
const listeners = new Set<Listener>();
const emit = (user: User | null) => listeners.forEach(fn => fn(user));

const SIGNED_OUT = 'aml_signed_out';

export function onAuthStateChanged(_auth: unknown, listener: Listener) {
  listeners.add(listener);
  api('/api/auth/me')
    .then(r => listeners.has(listener) && listener(r.user))
    .catch(() => listeners.has(listener) && listener(null));

  // Notice a password change or logout made in another tab or on another device
  const recheck = () => api('/api/auth/me')
    .then(r => { if (!r.user && listeners.has(listener)) listener(null); })
    .catch(() => {}); // a network problem is not a logout
  const onStorage = (e: StorageEvent) => { if (e.key === SIGNED_OUT) recheck(); };
  const timer = window.setInterval(recheck, 30000);
  window.addEventListener('focus', recheck);
  window.addEventListener('storage', onStorage);

  return () => {
    listeners.delete(listener);
    window.clearInterval(timer);
    window.removeEventListener('focus', recheck);
    window.removeEventListener('storage', onStorage);
  };
}

const tellOtherTabs = () => localStorage.setItem(SIGNED_OUT, String(Date.now()));

export async function changePassword(currentPassword: string, newPassword: string) {
  await sendJson('/api/auth/password', 'POST', { currentPassword, newPassword });
  sessionStorage.setItem('aml_password_changed', '1');
  tellOtherTabs();
  emit(null);
}

export async function signInWithEmailAndPassword(_auth: unknown, email: string, password: string) {
  const { user } = await sendJson('/api/auth/login', 'POST', { email, password });
  emit(user);
}

export async function signOut(_auth: unknown) {
  await sendJson('/api/auth/logout', 'POST');
  tellOtherTabs();
  emit(null);
}
