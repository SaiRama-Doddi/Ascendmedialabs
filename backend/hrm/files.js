// Private files (documents, photos, proofs). Stored in the database and served only after a permission check.
import express from 'express';
import { insert, one, fail } from './util.js';
import { getSettings } from './settings.js';

const TYPES = [
  { mime: 'application/pdf', ext: ['pdf'], magic: [0x25, 0x50, 0x44, 0x46] },
  { mime: 'image/png', ext: ['png'], magic: [0x89, 0x50, 0x4e, 0x47] },
  { mime: 'image/jpeg', ext: ['jpg', 'jpeg'], magic: [0xff, 0xd8, 0xff] },
  { mime: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', ext: ['docx'], magic: [0x50, 0x4b, 0x03, 0x04] },
];

export const DOC_KINDS = ['Identity Proof', 'Address Proof', 'PAN Card', 'Aadhaar Card', 'Educational Certificate', 'Experience Certificate',
  'Resume', 'Offer Letter', 'Appointment Letter', 'Bank Proof', 'Other'];

export const rawBody = express.raw({ type: 'application/octet-stream', limit: '15mb' });

export const saveUpload = async (req, { employeeId = null, kind }) => {
  const name = String(req.query.name || 'file').replace(/[^\w.\- ()]/g, '_').slice(-150);
  const body = req.body;
  if (!Buffer.isBuffer(body) || !body.length) fail('Choose a file to upload.');
  const { company } = await getSettings();
  if (body.length > company.maxUploadMb * 1048576) fail(`File is larger than ${company.maxUploadMb} MB.`);
  const ext = name.split('.').pop().toLowerCase();
  const type = TYPES.find(t => t.ext.includes(ext) && t.magic.every((b, i) => body[i] === b));
  if (!type) fail('Only PDF, JPG, PNG or DOCX files are allowed.');
  const id = await insert('hrm_files', { employee_id: employeeId, kind, name, mime: type.mime, size: body.length, data: body,
    created_at: Date.now(), created_by: req.actor?.name || null });
  return { id, name, mime: type.mime };
};

export const sendFile = async (res, id, mayRead) => {
  const file = await one('SELECT * FROM hrm_files WHERE id = ?', [Number(id) || 0]);
  if (!file || !mayRead(file)) fail('File not found.', 404);
  res.set({ 'Content-Type': file.mime, 'X-Content-Type-Options': 'nosniff', 'Cache-Control': 'private, no-store',
    'Content-Disposition': `${file.mime.startsWith('image/') ? 'inline' : 'attachment'}; filename="${file.name.replace(/"/g, '')}"` });
  res.send(file.data);
};
