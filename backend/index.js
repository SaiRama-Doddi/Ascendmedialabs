// Node server for Hostinger.
// No top-level await here: the host loads this file with require().
import 'dotenv/config'; // must stay first, the other modules read these settings
import { app } from './app.js';
import { getPool } from './db.js';
import { startScheduler } from './hrm/jobs.js';

// Local development uses 3001 because the frontend dev server uses 3000
const port = process.env.PORT || (process.env.npm_lifecycle_event === 'dev:backend' ? 3001 : 3000);
app.listen(port, () => console.log(`Server running on port ${port}`));

// Create the tables at startup. The site still loads if the database is not reachable.
startScheduler();
getPool().then(() => console.log('Database ready')).catch(err => console.error('Database not ready:', err.message));
