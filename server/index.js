// Node server for Hostinger: serves the built site and the API.
import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sendOtp from '../api/send-otp.js';

const dist = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const app = express();
app.disable('x-powered-by');

// Keep one address for SEO: ascendmedialabs.com -> www.ascendmedialabs.com
app.use((req, res, next) => {
  if (req.hostname === 'ascendmedialabs.com') {
    return res.redirect(301, `https://www.ascendmedialabs.com${req.originalUrl}`);
  }
  next();
});

app.all('/api/send-otp', express.json(), sendOtp);
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// Built files have a hash in their name, so they can be cached for a long time
app.use('/assets', express.static(path.join(dist, 'assets'), { immutable: true, maxAge: '1y', fallthrough: false }));
app.use(express.static(dist));

// Every other address is a page of the React app
app.get('*', (req, res) => res.sendFile(path.join(dist, 'index.html')));

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`Server running on port ${port}`));
