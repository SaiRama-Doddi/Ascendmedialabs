// The Express app: API plus the built site.
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getPool } from './db.js';
import { authRoutes } from './auth.js';
import { dataRoutes } from './data.js';
import { importRoutes } from './import.js';
import hrmRoutes from './hrm/index.js';

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'frontend', 'dist');

export const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// Keep one address for SEO: ascendmedialabs.com -> www.ascendmedialabs.com
app.use((req, res, next) => {
  if (req.hostname === 'ascendmedialabs.com') {
    return res.redirect(301, `https://www.ascendmedialabs.com${req.originalUrl}`);
  }
  next();
});

// Temporary hostinger address must not be indexed by Google
app.use((req, res, next) => {
  if (req.hostname.endsWith('.hostingersite.com')) res.set('X-Robots-Tag', 'noindex');
  next();
});

app.get('/api/health', async (req, res) => {
  try {
    await (await getPool()).query('SELECT 1');
    res.json({ database: 'ok' });
  } catch (err) {
    res.status(503).json({ database: 'error', code: err.code || err.message });
  }
});

app.use('/api/hrm', hrmRoutes); // has its own body parsing
importRoutes(app); // takes the raw file, so it comes before the JSON parser
app.use('/api', express.json({ limit: '2mb' }));
authRoutes(app);
dataRoutes(app);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));
app.use('/api', (err, req, res, next) => {
  console.error('API error:', err);
  res.status(err.status || 500).json({ error: 'Server error. Check the database settings and logs.' });
});

// Built files have a hash in their name, so they can be cached for a long time
app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
app.use(express.static(dist));

// Every other address is a page of the React app
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));
