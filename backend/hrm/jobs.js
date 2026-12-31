// Scheduled work. Every job can run any number of times without creating duplicates.
// It runs when the server starts, every hour while it is awake, and from the "Run now" button.
import { creditLeaves } from './leave.js';
import { generate } from './payroll.js';
import { notifyAnnouncements } from './comms.js';
import { getSettings } from './settings.js';
import { loadContext, dayStatus } from './calendar.js';
import { ensureSchema } from './schema.js';
import { q, one, notify, istDate, addDays, json, dmy } from './util.js';

const active = () => q(`SELECT * FROM hrm_employees WHERE archived = 0 AND status IN ('Active','Probation','Notice Period')`);

const JOBS = {
  'leave-credit': async today => `${await creditLeaves(today)} leave credits added`,
  'missing-checkout': async today => {
    const yesterday = addDays(today, -1);
    const list = await active();
    const ctx = await loadContext(list.map(e => e.id), yesterday, yesterday);
    let n = 0;
    for (const e of list) {
      if (dayStatus(ctx, e, yesterday).code !== 'MC') continue;
      n++;
      await notify(e.id, 'checkout', 'Missing check-out', `${dmy(yesterday)}. Send a correction request.`, 'attendance', `mc:${e.id}:${yesterday}`);
    }
    return `${n} missing check-outs`;
  },
  reminders: async today => {
    const list = await active();
    const everyone = [0, ...list.map(e => e.id)];
    for (const e of list) {
      const year = today.slice(0, 4);
      if (e.dob?.slice(5) === today.slice(5)) for (const to of everyone) await notify(to, 'birthday', to === e.id ? 'Happy birthday!' : `Birthday today: ${e.full_name}`, '', '', `bd:${to}:${e.id}:${year}`);
      if (e.joining_date.slice(5) === today.slice(5) && e.joining_date < today) for (const to of [0, e.id]) await notify(to, 'anniversary', `Work anniversary: ${e.full_name}`, '', '', `wa:${to}:${e.id}:${year}`);
      const end = json(e.profile, {}).probationEnd;
      if (end && end >= today && end <= addDays(today, 7)) await notify(0, 'probation', `Probation ending: ${e.full_name}`, dmy(end), 'employees', `pb:${e.id}:${end}`);
    }
    for (const h of await q('SELECT * FROM hrm_holidays WHERE date = ?', [addDays(today, 1)])) {
      for (const to of everyone) await notify(to, 'holiday', `Holiday tomorrow: ${h.name}`, dmy(h.date), 'holidays', `hd:${to}:${h.id}`);
    }
    await notifyAnnouncements();
    const { n } = await one(`SELECT (SELECT COUNT(*) FROM hrm_leaves WHERE status IN ('Pending','Cancellation Requested')) + (SELECT COUNT(*) FROM hrm_corrections WHERE status = 'Pending') AS n`);
    if (Number(n)) await notify(0, 'approval', `${n} approvals are waiting`, '', 'leave', `pending:${today}`);
    return 'reminders sent';
  },
  // drafts only: payroll is never approved, finalized or paid automatically
  'payroll-draft': async today => {
    const { payroll } = await getSettings();
    if (!payroll.autoDraft || Number(today.slice(8)) > 7) return 'skipped';
    const month = addDays(`${today.slice(0, 7)}-01`, -1).slice(0, 7);
    if (await one('SELECT id FROM hrm_payroll WHERE month = ? LIMIT 1', [month])) return 'already generated';
    const r = await generate(month);
    if (r.generated) await notify(0, 'payroll', 'Payroll draft ready for review', month, 'payroll', `draft:${month}`);
    return `${r.generated} drafts`;
  },
};

let running = false;
export const runJobs = async (force = false) => {
  if (running) return;
  running = true;
  try {
    await ensureSchema();
    const today = istDate();
    for (const [name, job] of Object.entries(JOBS)) {
      const done = await one('SELECT status FROM hrm_jobs WHERE name = ? AND period = ?', [name, today]);
      if (done?.status === 'Done' && !force) continue;
      let status = 'Done';
      let message;
      try { message = await job(today); } catch (err) { status = 'Failed'; message = err.message.slice(0, 480); console.error(`Job ${name} failed:`, err.message); }
      await q('INSERT INTO hrm_jobs (name, period, status, message, at) VALUES (?,?,?,?,?) ON DUPLICATE KEY UPDATE status = VALUES(status), message = VALUES(message), at = VALUES(at)',
        [name, today, status, message, Date.now()]);
    }
  } finally {
    running = false;
  }
};

export const startScheduler = () => {
  const tick = () => runJobs().catch(err => console.error('Scheduler:', err.message));
  setTimeout(tick, 15000).unref();
  setInterval(tick, 3600000).unref();
};
