// ID cards with an opaque QR token and a minimal public verification.
import crypto from 'node:crypto';
import express from 'express';
import { allow, inScope } from './access.js';
import { limit } from '../auth.js';
import { sendFile } from './files.js';
import { getSettings } from './settings.js';
import { q, one, insert, route, fail, json, isDate, istDate, audit } from './util.js';

const GONE = ['Inactive', 'Terminated', 'Relieved', 'Resigned'];

// the saved card framing; a newly uploaded photo starts fresh
export const cropFor = (profile, photoId) => (profile?.photoCrop?.photoId === photoId ? profile.photoCrop : null);

export const cardData = async (employeeId, { issue = true } = {}) => {
  const e = (await one(`SELECT e.*, d.name AS department, g.name AS designation FROM hrm_employees e
    LEFT JOIN hrm_departments d ON d.id = e.department_id LEFT JOIN hrm_designations g ON g.id = e.designation_id WHERE e.id = ?`, [employeeId])) || fail('Employee not found.', 404);
  let card = await one('SELECT * FROM hrm_idcards WHERE employee_id = ? ORDER BY id DESC LIMIT 1', [e.id]);
  if (!card && issue && !e.archived && !GONE.includes(e.status)) {
    await insert('hrm_idcards', { employee_id: e.id, token: crypto.randomBytes(16).toString('hex'), issued_at: Date.now() });
    card = await one('SELECT * FROM hrm_idcards WHERE employee_id = ? ORDER BY id DESC LIMIT 1', [e.id]);
  }
  const { company, idcard } = await getSettings();
  const profile = json(e.profile, {});
  return { company, card: card && { token: card.token, issuedAt: card.issued_at, revoked: !!card.revoked_at, validUntil: card.valid_until },
    note: idcard.returnNote,
    employee: { id: e.id, code: e.code, name: e.full_name, department: e.department, designation: e.designation, photoId: e.photo_id,
      photoCrop: cropFor(profile, e.photo_id),
      bloodGroup: idcard.showBloodGroup ? profile.bloodGroup : null,
      emergency: idcard.showEmergency ? [profile.emergencyName, profile.emergencyNumber].filter(Boolean).join(' · ') : null,
      joiningDate: idcard.showJoiningDate ? e.joining_date : null } };
};

export const adminRouter = express.Router();
adminRouter.get('/:employeeId', allow('idcards.view'), route(req => { inScope(req.actor, req.params.employeeId); return cardData(Number(req.params.employeeId)); }));
// regenerate = revoke the old QR code and issue a new one
adminRouter.post('/:employeeId', allow('idcards.create'), route(async req => {
  const id = Number(req.params.employeeId);
  const validUntil = isDate(req.body?.validUntil) ? req.body.validUntil : null;
  await q('UPDATE hrm_idcards SET revoked_at = ? WHERE employee_id = ? AND revoked_at IS NULL', [Date.now(), id]);
  if (req.body?.revoke !== true) await insert('hrm_idcards', { employee_id: id, token: crypto.randomBytes(16).toString('hex'), issued_at: Date.now(), valid_until: validUntil });
  await audit(req, req.body?.revoke ? 'idcard.revoke' : 'idcard.generate', 'employee', id);
  return cardData(id, { issue: false });
}));

adminRouter.post('/:employeeId/photo-crop', allow('idcards.create'), route(async req => {
  inScope(req.actor, req.params.employeeId);
  const id = Number(req.params.employeeId);
  const e = (await one('SELECT photo_id, profile FROM hrm_employees WHERE id = ?', [id])) || fail('Employee not found.', 404);
  if (!e.photo_id) fail('Upload a photo first.');
  const within = (value, min, max) => (Number.isFinite(Number(value)) && Number(value) >= min && Number(value) <= max ? Number(value) : fail('Invalid photo position.'));
  const photoCrop = { photoId: e.photo_id, zoom: within(req.body?.zoom, 1, 4), x: within(req.body?.x, 0, 100), y: within(req.body?.y, 0, 100) };
  await q('UPDATE hrm_employees SET profile = ? WHERE id = ?', [JSON.stringify({ ...json(e.profile, {}), photoCrop }), id]);
  await audit(req, 'idcard.photo', 'employee', id);
  return { ok: true };
}));

export const publicRouter = express.Router();
publicRouter.get('/verify/:token', limit('verify', 60, 15), route(async req => {
  const row = await one(`SELECT e.code, e.full_name, e.status, e.archived, c.revoked_at, c.valid_until, d.name AS department, g.name AS designation
    FROM hrm_idcards c JOIN hrm_employees e ON e.id = c.employee_id LEFT JOIN hrm_departments d ON d.id = e.department_id
    LEFT JOIN hrm_designations g ON g.id = e.designation_id WHERE c.token = ?`, [String(req.params.token)]);
  if (!row) return { valid: false };
  const valid = !row.revoked_at && !row.archived && !GONE.includes(row.status) && (!row.valid_until || row.valid_until >= istDate());
  const { company } = await getSettings();
  return valid ? { valid, company: company.name, code: row.code, name: row.full_name, department: row.department, designation: row.designation } : { valid, company: company.name };
}));
// the card needs the logo and signature images
publicRouter.get('/brand/:id', route(async (req, res) => { await sendFile(res, req.params.id, f => f.kind === 'brand'); }));
export { sendFile };
