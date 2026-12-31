// HRM tables. Only new hrm_ tables are created; existing website tables are never touched.
// To change the structure later, add a new entry at the end of MIGRATIONS.
import { istDate } from './util.js';
import { getPool } from '../db.js';

const ID = 'id INT AUTO_INCREMENT PRIMARY KEY';
const table = (name, body) => `CREATE TABLE IF NOT EXISTS ${name} (${body}) DEFAULT CHARSET=utf8mb4`;

const MIGRATIONS = [
  ['001_core', [
    table('hrm_settings', 'k VARCHAR(60) PRIMARY KEY, v LONGTEXT NOT NULL'),
    table('hrm_sequence', 'name VARCHAR(40) PRIMARY KEY, value INT NOT NULL'),
    table('hrm_departments', `${ID}, name VARCHAR(120) NOT NULL UNIQUE, head_id INT NULL, active TINYINT NOT NULL DEFAULT 1`),
    table('hrm_designations', `${ID}, name VARCHAR(120) NOT NULL UNIQUE, department_id INT NULL, responsibilities TEXT NULL, active TINYINT NOT NULL DEFAULT 1`),
    table('hrm_shifts', `${ID}, code VARCHAR(30) NOT NULL UNIQUE, name VARCHAR(120) NOT NULL, start_time VARCHAR(5) NOT NULL, end_time VARCHAR(5) NOT NULL,
      break_minutes INT NOT NULL DEFAULT 60, grace_minutes INT NOT NULL DEFAULT 10, half_day_minutes INT NOT NULL DEFAULT 240, full_day_minutes INT NOT NULL DEFAULT 480,
      weekly_offs VARCHAR(20) NOT NULL DEFAULT '0', saturdays_off VARCHAR(20) NOT NULL DEFAULT '', overtime_eligible TINYINT NOT NULL DEFAULT 0,
      flexible TINYINT NOT NULL DEFAULT 0, effective_date VARCHAR(10) NULL, active TINYINT NOT NULL DEFAULT 1`),
    table('hrm_employees', `${ID}, code VARCHAR(20) NOT NULL UNIQUE, username VARCHAR(60) NOT NULL UNIQUE, email VARCHAR(191) NOT NULL UNIQUE,
      password_hash VARCHAR(255) NOT NULL, must_change TINYINT NOT NULL DEFAULT 1, login_enabled TINYINT NOT NULL DEFAULT 1,
      role VARCHAR(30) NOT NULL DEFAULT 'employee', permissions TEXT NULL,
      full_name VARCHAR(200) NOT NULL, mobile VARCHAR(20) NULL, dob VARCHAR(10) NULL,
      department_id INT NULL, designation_id INT NULL, manager_id INT NULL, shift_id INT NULL,
      joining_date VARCHAR(10) NOT NULL, last_working_date VARCHAR(10) NULL, employment_type VARCHAR(30) NOT NULL, work_mode VARCHAR(30) NOT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'Active', archived TINYINT NOT NULL DEFAULT 0, photo_id INT NULL,
      profile LONGTEXT NOT NULL, bank TEXT NULL, config TEXT NULL,
      created_at BIGINT NOT NULL, updated_at BIGINT NOT NULL, created_by VARCHAR(191) NULL, updated_by VARCHAR(191) NULL,
      INDEX (department_id), INDEX (status), INDEX (full_name), INDEX (manager_id)`),
    table('hrm_shift_assignments', `${ID}, employee_id INT NOT NULL, shift_id INT NOT NULL, from_date VARCHAR(10) NOT NULL, UNIQUE (employee_id, from_date)`),
    table('hrm_files', `${ID}, employee_id INT NULL, kind VARCHAR(40) NOT NULL, name VARCHAR(200) NOT NULL, mime VARCHAR(100) NOT NULL,
      size INT NOT NULL, data MEDIUMBLOB NOT NULL, created_at BIGINT NOT NULL, created_by VARCHAR(191) NULL, INDEX (employee_id, kind)`),
    table('hrm_sessions', `${ID}, token_hash CHAR(64) NOT NULL UNIQUE, employee_id INT NOT NULL, login_at BIGINT NOT NULL, logout_at BIGINT NULL,
      last_seen BIGINT NOT NULL, expires_at BIGINT NOT NULL, device VARCHAR(20), browser VARCHAR(40), os VARCHAR(40), ip VARCHAR(60),
      status VARCHAR(20) NOT NULL DEFAULT 'Active', reason VARCHAR(100) NULL, INDEX (employee_id, login_at), INDEX (login_at)`),
    table('hrm_attendance', `${ID}, employee_id INT NOT NULL, work_date VARCHAR(10) NOT NULL, manual_status VARCHAR(30) NULL, shift LONGTEXT NULL,
      first_in BIGINT NULL, last_out BIGINT NULL, worked_minutes INT NOT NULL DEFAULT 0, break_minutes INT NOT NULL DEFAULT 0,
      late_minutes INT NOT NULL DEFAULT 0, early_minutes INT NOT NULL DEFAULT 0, overtime_minutes INT NOT NULL DEFAULT 0,
      remarks VARCHAR(500) NULL, UNIQUE (employee_id, work_date), INDEX (work_date)`),
    table('hrm_punches', `${ID}, employee_id INT NOT NULL, work_date VARCHAR(10) NOT NULL, in_at BIGINT NOT NULL, out_at BIGINT NULL, INDEX (employee_id, work_date)`),
    table('hrm_breaks', `${ID}, employee_id INT NOT NULL, work_date VARCHAR(10) NOT NULL, start_at BIGINT NOT NULL, end_at BIGINT NULL, INDEX (employee_id, work_date)`),
    table('hrm_corrections', `${ID}, employee_id INT NOT NULL, work_date VARCHAR(10) NOT NULL, in_time VARCHAR(5) NOT NULL, out_time VARCHAR(5) NOT NULL,
      reason VARCHAR(500) NOT NULL, file_id INT NULL, status VARCHAR(20) NOT NULL DEFAULT 'Pending', comment VARCHAR(500) NULL,
      decided_by VARCHAR(191) NULL, decided_at BIGINT NULL, created_at BIGINT NOT NULL, INDEX (status), INDEX (employee_id)`),
    table('hrm_leave_types', `${ID}, code VARCHAR(20) NOT NULL UNIQUE, name VARCHAR(100) NOT NULL, paid TINYINT NOT NULL DEFAULT 1,
      annual_days DECIMAL(6,2) NOT NULL DEFAULT 0, monthly_accrual DECIMAL(6,2) NOT NULL DEFAULT 0, monthly_limit DECIMAL(6,2) NOT NULL DEFAULT 0,
      carry_forward TINYINT NOT NULL DEFAULT 0, max_carry DECIMAL(6,2) NOT NULL DEFAULT 0, half_day TINYINT NOT NULL DEFAULT 1,
      notice_days INT NOT NULL DEFAULT 0, max_consecutive INT NOT NULL DEFAULT 0, document_required TINYINT NOT NULL DEFAULT 0,
      employment_types VARCHAR(255) NOT NULL DEFAULT '', count_off_days TINYINT NOT NULL DEFAULT 0, active TINYINT NOT NULL DEFAULT 1`),
    // Leave balance = sum of ledger rows. The unique ref stops double credit or double deduction.
    table('hrm_leave_ledger', `${ID}, employee_id INT NOT NULL, leave_type_id INT NOT NULL, year INT NOT NULL, kind VARCHAR(20) NOT NULL,
      days DECIMAL(6,2) NOT NULL, ref VARCHAR(120) NOT NULL UNIQUE, note VARCHAR(300) NULL, created_at BIGINT NOT NULL, created_by VARCHAR(191) NULL,
      INDEX (employee_id, leave_type_id, year)`),
    table('hrm_leaves', `${ID}, employee_id INT NOT NULL, leave_type_id INT NOT NULL, from_date VARCHAR(10) NOT NULL, to_date VARCHAR(10) NOT NULL,
      half VARCHAR(10) NOT NULL DEFAULT '', days DECIMAL(6,2) NOT NULL, dates LONGTEXT NOT NULL, reason VARCHAR(500) NOT NULL, file_id INT NULL,
      status VARCHAR(30) NOT NULL DEFAULT 'Pending', comment VARCHAR(500) NULL, decided_by VARCHAR(191) NULL, decided_at BIGINT NULL,
      created_at BIGINT NOT NULL, INDEX (employee_id, from_date), INDEX (status)`),
    table('hrm_holidays', `${ID}, name VARCHAR(150) NOT NULL, date VARCHAR(10) NOT NULL, type VARCHAR(40) NOT NULL DEFAULT 'Company', description VARCHAR(300) NULL,
      paid TINYINT NOT NULL DEFAULT 1, departments VARCHAR(500) NOT NULL DEFAULT '', locations VARCHAR(500) NOT NULL DEFAULT '', employees VARCHAR(1000) NOT NULL DEFAULT '',
      UNIQUE (date, name)`),
    table('hrm_salaries', `${ID}, employee_id INT NOT NULL, effective_from VARCHAR(10) NOT NULL, data TEXT NOT NULL, created_at BIGINT NOT NULL,
      created_by VARCHAR(191) NULL, UNIQUE (employee_id, effective_from)`),
    table('hrm_advances', `${ID}, employee_id INT NOT NULL, date VARCHAR(10) NOT NULL, amount DECIMAL(12,2) NOT NULL, installment DECIMAL(12,2) NOT NULL, note VARCHAR(300) NULL, INDEX (employee_id)`),
    table('hrm_adjustments', `${ID}, employee_id INT NOT NULL, month VARCHAR(7) NOT NULL, type VARCHAR(30) NOT NULL, amount DECIMAL(12,2) NOT NULL, note VARCHAR(300) NULL, created_by VARCHAR(191) NULL, INDEX (employee_id, month)`),
    table('hrm_payroll', `${ID}, employee_id INT NOT NULL, month VARCHAR(7) NOT NULL, status VARCHAR(30) NOT NULL DEFAULT 'Draft', version INT NOT NULL DEFAULT 1,
      data LONGTEXT NOT NULL, net DECIMAL(12,2) NOT NULL, paid DECIMAL(12,2) NOT NULL DEFAULT 0, history LONGTEXT NULL, updated_at BIGINT NOT NULL,
      UNIQUE (employee_id, month), INDEX (month)`),
    table('hrm_payments', `${ID}, payroll_id INT NOT NULL, amount DECIMAL(12,2) NOT NULL, date VARCHAR(10) NOT NULL, method VARCHAR(30) NOT NULL,
      reference VARCHAR(120) NULL, remarks VARCHAR(300) NULL, file_id INT NULL, request_key VARCHAR(80) NOT NULL UNIQUE, created_by VARCHAR(191) NULL, created_at BIGINT NOT NULL, INDEX (payroll_id)`),
    table('hrm_idcards', `${ID}, employee_id INT NOT NULL, token CHAR(32) NOT NULL UNIQUE, issued_at BIGINT NOT NULL, revoked_at BIGINT NULL, valid_until VARCHAR(10) NULL, INDEX (employee_id)`),
    table('hrm_announcements', `${ID}, title VARCHAR(200) NOT NULL, description TEXT NOT NULL, priority VARCHAR(20) NOT NULL DEFAULT 'Normal',
      publish_date VARCHAR(10) NOT NULL, expiry_date VARCHAR(10) NULL, file_id INT NULL, audience TEXT NOT NULL, created_at BIGINT NOT NULL`),
    table('hrm_notifications', `${ID}, employee_id INT NOT NULL, type VARCHAR(40) NOT NULL, title VARCHAR(200) NOT NULL, body VARCHAR(500) NULL,
      link VARCHAR(100) NULL, dedupe VARCHAR(150) NULL UNIQUE, read_at BIGINT NULL, created_at BIGINT NOT NULL, INDEX (employee_id, read_at)`),
    table('hrm_audit', `${ID}, at BIGINT NOT NULL, actor VARCHAR(191) NOT NULL, action VARCHAR(60) NOT NULL, entity VARCHAR(40) NOT NULL, entity_id VARCHAR(40) NOT NULL,
      before_data LONGTEXT NULL, after_data LONGTEXT NULL, reason VARCHAR(500) NULL, INDEX (entity, entity_id), INDEX (at)`),
    table('hrm_jobs', `${ID}, name VARCHAR(60) NOT NULL, period VARCHAR(20) NOT NULL, status VARCHAR(20) NOT NULL, message VARCHAR(500) NULL, at BIGINT NOT NULL, UNIQUE (name, period)`),
  ]],
  ['002_designations', []],
];

const DEPARTMENTS = ['Management', 'Human Resources', 'Web Development', 'App Development', 'UI/UX Design', 'Graphic Design',
  'Digital Marketing', 'SEO', 'Social Media Management', 'Video Editing', 'Sales', 'Business Development', 'Education and Training', 'Accounts', 'Customer Support'];

// code, name, paid, days per year
const LEAVE_TYPES = [['CL', 'Casual Leave', 1, 12], ['SL', 'Sick Leave', 1, 6], ['EL', 'Earned Leave', 1, 0], ['PL', 'Paid Leave', 1, 0],
  ['LOP', 'Unpaid Leave', 0, 0], ['CO', 'Compensatory Leave', 1, 0], ['EML', 'Emergency Leave', 1, 0], ['ML', 'Maternity Leave', 1, 0],
  ['PTL', 'Paternity Leave', 1, 0], ['OH', 'Optional Holiday', 1, 0]];

const seed = async db => {
  for (const name of DEPARTMENTS) await db.query('INSERT IGNORE INTO hrm_departments (name) VALUES (?)', [name]);
  for (const t of LEAVE_TYPES) await db.query('INSERT IGNORE INTO hrm_leave_types (code, name, paid, annual_days) VALUES (?,?,?,?)', t);
  await db.query(`INSERT IGNORE INTO hrm_shifts (code, name, start_time, end_time) VALUES ('GEN', 'Regular Shift', '09:30', '18:30')`);
  // days before HRM was set up have no records, so they must not be counted as absent
  await db.query('INSERT IGNORE INTO hrm_settings (k, v) VALUES (?, ?)', ['attendance', JSON.stringify({ trackFrom: istDate() })]);
};

// Starting job titles. Leadership ones have no department, so they show under every department.
const LEADERSHIP = ['Founder', 'Co-Founder', 'Chief Executive Officer (CEO)', 'Managing Director (MD)', 'Director', 'Chief Operating Officer (COO)',
  'Chief Technology Officer (CTO)', 'Chief Marketing Officer (CMO)', 'Chief Financial Officer (CFO)', 'General Manager', 'Manager', 'Team Lead', 'Intern'];
const TITLES = {
  'Human Resources': ['HR Manager', 'HR Executive', 'Recruiter'],
  'Web Development': ['Full Stack Developer', 'Frontend Developer', 'Backend Developer'],
  'App Development': ['Mobile App Developer'],
  'UI/UX Design': ['UI/UX Designer'],
  'Graphic Design': ['Graphic Designer'],
  'Digital Marketing': ['Digital Marketing Manager', 'Digital Marketing Executive'],
  'SEO': ['SEO Specialist'],
  'Social Media Management': ['Social Media Manager', 'Content Writer'],
  'Video Editing': ['Video Editor'],
  'Sales': ['Sales Manager', 'Sales Executive'],
  'Business Development': ['Business Development Manager', 'Business Development Executive'],
  'Education and Training': ['Trainer'],
  'Accounts': ['Accountant'],
  'Customer Support': ['Customer Support Executive'],
};

const seedDesignations = async db => {
  for (const name of LEADERSHIP) await db.query('INSERT IGNORE INTO hrm_designations (name) VALUES (?)', [name]);
  for (const [department, names] of Object.entries(TITLES)) {
    for (const name of names) await db.query('INSERT IGNORE INTO hrm_designations (name, department_id) VALUES (?, (SELECT id FROM hrm_departments WHERE name = ?))', [name, department]);
  }
};

let ready;
const migrate = async () => {
  const db = await getPool();
  await db.query(table('hrm_migrations', 'id VARCHAR(60) PRIMARY KEY, applied_at BIGINT NOT NULL'));
  const [done] = await db.query('SELECT id FROM hrm_migrations');
  for (const [id, statements] of MIGRATIONS) {
    if (done.some(row => row.id === id)) continue;
    for (const sql of statements) await db.query(sql);
    if (id === '001_core') await seed(db);
    if (id === '002_designations') await seedDesignations(db);
    await db.query('INSERT INTO hrm_migrations VALUES (?, ?)', [id, Date.now()]);
  }
};
export const ensureSchema = () => (ready ||= migrate().catch(err => { ready = undefined; throw err; }));
