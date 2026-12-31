// Announcements and in-app notifications.
import express from 'express';
import { allow } from './access.js';
import { rawBody, saveUpload, sendFile } from './files.js';
import { q, one, insert, update, route, fail, need, text, json, isDate, istDate, notify, audit, oneOf } from './util.js';

export const targets = (a, emp) => {
  const t = json(a.audience, {});
  const location = json(emp.profile, {}).officeLocation;
  if (t.mode === 'employees') return (t.values || []).map(Number).includes(emp.id);
  if (t.mode === 'departments') return (t.values || []).map(Number).includes(emp.department_id);
  if (t.mode === 'locations') return (t.values || []).some(v => String(v).toLowerCase() === String(location || '').toLowerCase());
  return true;
};

export const publishedFor = async emp => (await q('SELECT * FROM hrm_announcements WHERE publish_date <= ? AND (expiry_date IS NULL OR expiry_date >= ?) ORDER BY publish_date DESC, id DESC', [istDate(), istDate()]))
  .filter(a => targets(a, emp));

export const notifyAnnouncements = async () => {
  const employees = await q('SELECT * FROM hrm_employees WHERE archived = 0');
  for (const e of employees) for (const a of await publishedFor(e)) await notify(e.id, 'announcement', a.title, a.priority, 'announcements', `ann:${a.id}:${e.id}`);
};

const data = b => {
  need(b, { title: 'Title', description: 'Description', publishDate: 'Publish date' });
  if (!isDate(b.publishDate) || (b.expiryDate && (!isDate(b.expiryDate) || b.expiryDate < b.publishDate))) fail('Check the publish and expiry dates.');
  const mode = oneOf(b.audience?.mode || 'all', ['all', 'employees', 'departments', 'locations'], 'audience');
  return { title: text(b.title, 200), description: text(b.description, 5000), priority: oneOf(b.priority || 'Normal', ['Normal', 'Important', 'Urgent'], 'priority'),
    publish_date: b.publishDate, expiry_date: b.expiryDate || null, file_id: b.fileId || null, audience: JSON.stringify({ mode, values: b.audience?.values || [] }) };
};

export const adminRouter = express.Router();
adminRouter.get('/announcements', allow('announcements.view'), route(async () => ({ rows: await q('SELECT * FROM hrm_announcements ORDER BY id DESC LIMIT 200') })));
adminRouter.post('/announcements', allow('announcements.create'), route(async req => {
  const id = await insert('hrm_announcements', { ...data(req.body || {}), created_at: Date.now() });
  await notifyAnnouncements();
  await audit(req, 'announcement.create', 'announcement', id);
  return { id };
}));
adminRouter.put('/announcements/:id', allow('announcements.edit'), route(async req => { await update('hrm_announcements', data(req.body || {}), Number(req.params.id)); return { ok: true }; }));
adminRouter.delete('/announcements/:id', allow('announcements.archive'), route(async req => { await q('DELETE FROM hrm_announcements WHERE id = ?', [req.params.id]); return { ok: true }; }));
adminRouter.post('/announcements/attachment', allow('announcements.create'), rawBody, route(req => saveUpload(req, { kind: 'announcement' })));
adminRouter.get('/attachment/:id', route(async (req, res) => { await sendFile(res, req.params.id, f => f.kind === 'announcement'); }));

export const notificationList = async employeeId => ({
  rows: await q('SELECT id, type, title, body, link, read_at, created_at FROM hrm_notifications WHERE employee_id = ? ORDER BY id DESC LIMIT 100', [employeeId]),
  unread: (await one('SELECT COUNT(*) AS n FROM hrm_notifications WHERE employee_id = ? AND read_at IS NULL', [employeeId])).n,
});
export const markRead = (employeeId, id) => q(`UPDATE hrm_notifications SET read_at = ? WHERE employee_id = ? AND read_at IS NULL${id ? ' AND id = ?' : ''}`,
  id ? [Date.now(), employeeId, id] : [Date.now(), employeeId]);

adminRouter.get('/notifications', route(req => notificationList(req.actor.employeeId)));
adminRouter.post('/notifications/read', route(async req => { await markRead(req.actor.employeeId, req.body?.id); return { ok: true }; }));
