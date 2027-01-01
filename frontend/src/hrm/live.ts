// Tells open screens to fetch again when something was changed on the server, without a page refresh.
type Listener = () => void;
const listeners = new Set<Listener>();
let seen: number | null = null;
let timer: ReturnType<typeof setInterval> | undefined;

const check = async () => {
  if (document.hidden) return;
  try {
    const response = await fetch('/api/hrm/version', { cache: 'no-store' });
    if (!response.ok) return;
    const { v } = await response.json();
    const changed = seen !== null && v !== seen;
    seen = v;
    // a short random wait, so that all open pages do not ask at the same instant
    if (changed) setTimeout(() => listeners.forEach(run => run()), Math.random() * 1000);
  } catch { /* offline for a moment: the next check will catch up */ }
};

export const onLive = (run: Listener) => {
  listeners.add(run);
  if (!timer) {
    check();
    timer = setInterval(check, 5000);
    document.addEventListener('visibilitychange', check);
  }
  return () => {
    listeners.delete(run);
    if (!listeners.size) {
      clearInterval(timer);
      timer = undefined;
      seen = null;
      document.removeEventListener('visibilitychange', check);
    }
  };
};
