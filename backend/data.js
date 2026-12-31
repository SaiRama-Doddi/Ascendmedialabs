// Records API. Access rules are the same idea as the old Firestore rules.
import { TABLES, getPool, newId, saveRecord, listRecords, getRecord } from './db.js';
import { currentSession, isPrimaryWithOtp, limit } from './auth.js';
import { safe } from './safe.js';

const PUBLIC_READ = ['projects', 'brands', 'google_reviews'];
const PUBLIC_CREATE = ['inquiries', 'edutech_registrations'];
const CONFIDENTIAL = ['client_financials', 'expenses'];

const guard = safe(async (req, res, next) => {
  const { table } = req.params;
  if (!Object.hasOwn(TABLES, table)) return res.status(404).json({ error: 'Unknown collection' });
  req.session = await currentSession(req);
  const isPublic = (req.method === 'GET' && PUBLIC_READ.includes(table)) ||
    (req.method === 'POST' && PUBLIC_CREATE.includes(table));
  if (!isPublic && !req.session) return res.status(401).json({ error: 'Missing or insufficient permissions.' });
  if (CONFIDENTIAL.includes(table) && !isPrimaryWithOtp(req.session)) {
    return res.status(403).json({ error: 'Missing or insufficient permissions. Verify the OTP to open Account.' });
  }
  next();
});

const isObject = v => v && typeof v === 'object' && !Array.isArray(v);
const formLimit = limit('form', 20, 15);

export const dataRoutes = app => {
  app.get('/api/data/:table', guard, safe(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ docs: await listRecords(await getPool(), req.params.table) });
  }));

  app.post('/api/data/:table', guard, (req, res, next) => (req.session ? next() : formLimit(req, res, next)), safe(async (req, res) => {
    let data = req.body;
    if (!isObject(data)) return res.status(400).json({ error: 'Invalid record' });
    if (!req.session) {
      // Visitors may only fill the known form fields
      const allowed = TABLES[req.params.table];
      data = Object.fromEntries(Object.entries(data)
        .filter(([k, v]) => allowed.includes(k) && typeof v === 'string')
        .map(([k, v]) => [k, v.slice(0, 5000)]));
      data.status = 'new';
      data.createdAt = new Date().toISOString();
    }
    const id = newId();
    await saveRecord(await getPool(), req.params.table, id, data);
    res.json({ id });
  }));

  // PUT replaces a record, PATCH changes only the given fields
  const write = merge => safe(async (req, res) => {
    const { table, id } = req.params;
    if (!isObject(req.body)) return res.status(400).json({ error: 'Invalid record' });
    const db = await getPool();
    let data = req.body;
    if (merge) {
      const current = await getRecord(db, table, id);
      if (!current) return res.status(404).json({ error: 'Record not found' });
      data = { ...current, ...data };
    }
    await saveRecord(db, table, id, data);
    res.json({ ok: true });
  });
  app.put('/api/data/:table/:id', guard, write(false));
  app.patch('/api/data/:table/:id', guard, write(true));

  app.delete('/api/data/:table/:id', guard, safe(async (req, res) => {
    const db = await getPool();
    await db.query(`DELETE FROM \`${req.params.table}\` WHERE id = ?`, [req.params.id]);
    res.json({ ok: true });
  }));
};
