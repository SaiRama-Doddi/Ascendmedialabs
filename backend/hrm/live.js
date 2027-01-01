// Live updates. The hosting does not accept WebSockets and stops long requests, so pages ask a very
// small question every few seconds: "has anything changed?". The answer is one number kept in the
// database, so it stays right across restarts and more than one server process.
import { q, one, route } from './util.js';

let cached = { at: 0, value: 0 };
const current = async () => {
  // however many pages are open, the database is read at most once every 2 seconds
  if (Date.now() - cached.at > 2000) {
    cached = { at: Date.now(), value: cached.value };
    cached.value = Number((await one(`SELECT value FROM hrm_sequence WHERE name = 'changes'`))?.value || 0);
  }
  return cached.value;
};

// every successful change, by HR or by an employee, moves the number on
export const trackChanges = (req, res, next) => {
  if (req.method !== 'GET' && !req.path.endsWith('/preview')) {
    res.on('finish', () => {
      if (res.statusCode >= 400) return;
      q(`INSERT INTO hrm_sequence (name, value) VALUES ('changes', 1) ON DUPLICATE KEY UPDATE value = value + 1`)
        .then(() => { cached.at = 0; })
        .catch(err => console.error('Live update counter:', err.message));
    });
  }
  next();
};

export const version = route(async () => ({ v: await current() }));
