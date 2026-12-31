// MySQL connection, table setup and record storage.
import mysql from 'mysql2/promise';
import crypto from 'node:crypto';

// Columns are readable copies of the fields. The full record is kept in `data`, so nothing is lost.
export const TABLES = {
  client_financials: ['date', 'clientName', 'projectName', 'clientNumber', 'clientEmail', 'businessCategory', 'requirement',
    'agreedAmount', 'advanceReceived', 'advanceReceivedDate', 'balancePaymentReceived', 'balanceToBeReceived',
    'paymentMode', 'projectClosed', 'expectedClosureDate', 'domainName', 'domainAmount', 'serverAmount',
    'renewalDate', 'clientSatisfied', 'reviewPosted', 'upsellingPossibility', 'nextFollowUpDate', 'installments', 'createdAt'],
  expenses: ['date', 'description', 'amount', 'paidFrom', 'note', 'createdAt'],
  inquiries: ['name', 'email', 'phone', 'service', 'message', 'status', 'createdAt'],
  edutech_registrations: ['studentName', 'email', 'phone', 'selectedCourse', 'qualification', 'batchMode', 'message', 'status', 'createdAt'],
  projects: ['title', 'category', 'url', 'image', 'createdAt'],
  brands: ['name', 'logo', 'createdAt'],
  google_reviews: ['name', 'rating', 'content', 'photo', 'images', 'date', 'createdAt'],
};
const AMOUNTS = ['agreedAmount', 'advanceReceived', 'balancePaymentReceived', 'balanceToBeReceived', 'domainAmount', 'serverAmount', 'amount'];

let pool;
let ready;

const config = () => {
  const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME, DATABASE_URL } = process.env;
  if (DB_NAME && DB_USER) {
    return { host: DB_HOST || '127.0.0.1', port: Number(DB_PORT) || 3306, user: DB_USER, password: DB_PASSWORD, database: DB_NAME };
  }
  if (DATABASE_URL) return { uri: DATABASE_URL };
  throw new Error('Database settings are missing: set DB_NAME, DB_USER and DB_PASSWORD');
};

export const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) =>
  `${salt}:${crypto.scryptSync(password, salt, 64).toString('hex')}`;

export const checkPassword = (password, stored) => {
  const [salt, hash] = String(stored || 'x:x').split(':');
  const given = Buffer.from(hashPassword(password, salt).split(':')[1]);
  return given.length === hash.length && crypto.timingSafeEqual(given, Buffer.from(hash));
};

const setup = async () => {
  pool = mysql.createPool({ ...config(), charset: 'utf8mb4', connectionLimit: 5 });
  for (const [table, fields] of Object.entries(TABLES)) {
    const columns = fields.map(f => `\`${f}\` ${AMOUNTS.includes(f) ? 'DECIMAL(15,2) NULL' : 'MEDIUMTEXT NULL'}`);
    await pool.query(`CREATE TABLE IF NOT EXISTS \`${table}\` (
      id VARCHAR(191) CHARACTER SET utf8mb4 COLLATE utf8mb4_bin PRIMARY KEY,
      ${columns.join(',\n      ')},
      data LONGTEXT NOT NULL
    ) DEFAULT CHARSET=utf8mb4`);
  }
  await pool.query(`CREATE TABLE IF NOT EXISTS admin_users (
    email VARCHAR(191) PRIMARY KEY,
    password_hash VARCHAR(255) NOT NULL,
    otp_hash VARCHAR(64) NULL,
    otp_expires BIGINT NULL,
    otp_tries INT NOT NULL DEFAULT 0,
    last_login VARCHAR(40) NULL
  ) DEFAULT CHARSET=utf8mb4`);

  // Columns added after the table was first created
  for (const column of ['session_version INT NOT NULL DEFAULT 0', 'env_hash VARCHAR(255) NULL']) {
    await pool.query(`ALTER TABLE admin_users ADD COLUMN ${column}`)
      .catch(err => { if (err.code !== 'ER_DUP_FIELDNAME') throw err; });
  }
  await pool.query('ALTER TABLE client_financials ADD COLUMN `projectName` MEDIUMTEXT NULL')
    .catch(err => { if (err.code !== 'ER_DUP_FIELDNAME') throw err; });
  await syncAdmin(pool);
};

// ADMIN_PASSWORD sets the first password. After that a password changed in Settings stays,
// unless ADMIN_PASSWORD itself is edited (the way back in if the password is forgotten).
const syncAdmin = async db => {
  const { ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) return;
  const email = ADMIN_EMAIL.toLowerCase();
  const hash = hashPassword(ADMIN_PASSWORD);
  const [rows] = await db.query('SELECT env_hash FROM admin_users WHERE email = ?', [email]);
  if (!rows.length) {
    await db.query('INSERT INTO admin_users (email, password_hash, env_hash) VALUES (?, ?, ?)', [email, hash, hash]);
  } else if (!rows[0].env_hash) {
    await db.query('UPDATE admin_users SET env_hash = ? WHERE email = ?', [hash, email]);
  } else if (!checkPassword(ADMIN_PASSWORD, rows[0].env_hash)) {
    await db.query('UPDATE admin_users SET password_hash = ?, env_hash = ?, session_version = session_version + 1 WHERE email = ?',
      [hash, hash, email]);
  }
};

export const getPool = async () => {
  ready ||= setup().catch(err => { ready = undefined; throw err; });
  await ready;
  return pool;
};

const columnValue = (field, value) => {
  if (value === undefined || value === null) return null;
  if (AMOUNTS.includes(field)) return value === '' || !Number.isFinite(Number(value)) ? null : Number(value);
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
};

export const newId = () => crypto.randomBytes(15).toString('base64url');

// Insert the record, or replace it if the id already exists
export const saveRecord = async (conn, table, id, data) => {
  const fields = TABLES[table];
  const names = ['id', ...fields, 'data'].map(f => `\`${f}\``);
  const values = [id, ...fields.map(f => columnValue(f, data[f])), JSON.stringify(data)];
  await conn.query(
    `INSERT INTO \`${table}\` (${names.join(',')}) VALUES (${names.map(() => '?').join(',')})
     ON DUPLICATE KEY UPDATE ${names.slice(1).map(n => `${n} = VALUES(${n})`).join(',')}`,
    values);
};

export const listRecords = async (conn, table) => {
  const [rows] = await conn.query(`SELECT id, data FROM \`${table}\``);
  return rows.map(r => ({ id: r.id, data: JSON.parse(r.data) }));
};

export const getRecord = async (conn, table, id) => {
  const [rows] = await conn.query(`SELECT data FROM \`${table}\` WHERE id = ?`, [id]);
  return rows.length ? JSON.parse(rows[0].data) : null;
};
