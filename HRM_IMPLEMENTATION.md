# HRM implementation checklist

Status on 31-12-2026. Built inside the existing React + Express + MySQL project. **Not yet committed or deployed.**

## Routes

| Who | Route |
| --- | --- |
| Admin | `/admin/login`, then `/admin` → HRM (`/admin/hrm/:tab`) |
| Employee | `/employee` (login and portal, `/employee/:page`) |
| Staff with HRM permissions | `/employee/manage/:tab` |
| Public ID card check | `/verify/:token` |

API is under `/api/hrm` (`backend/hrm/`). Screens are in `frontend/src/hrm/`.

## Completed

- [x] HRM menu with 15 tabs; routes survive refresh
- [x] Dashboard figures, charts, quick actions
- [x] 8-step employee creation; unique, never-reused `AMLEMP001` IDs
- [x] Employee list (filters, sorting, pages, grid/list, export) and detail tabs
- [x] Employee login, login history, session revoke. The ID and password set by the admin are final; employees cannot change them (admin can reset)
- [x] Attendance: check-in/out, breaks, overnight shifts, corrections, manual marking with audit
- [x] Tracking start date: earlier unrecorded days are not counted as absent
- [x] Leave: types, balances, apply, partial approval, cancellation restores balance
- [x] Work shifts with history, holiday calendar, departments, designations
- [x] Payroll: calculation methods, salary revisions, proration, approve/finalize/reopen with history
- [x] Partial payments, advances, adjustments, PDF payslips
- [x] ID cards (front/back, QR verification, PDF/PNG/print, regenerate, revoke, bulk)
- [x] Employee self-service portal (mobile friendly)
- [x] Documents (type-checked, private), announcements, in-app notifications
- [x] 28 reports with Excel, CSV, PDF and print
- [x] HRM settings, five roles with backend-enforced permissions, audit log
- [x] Scheduled jobs (leave credit, missing check-out, reminders, optional payroll draft) with manual retry

## Partial or not done

- [ ] Roles are the five built-in ones plus per-employee permissions; new role types cannot be created
- [ ] Data retention and archiving settings
- [ ] Admin approval for employee profile changes (employees can edit only a few fields)
- [ ] Email notifications for HRM events (in-app only)
- [ ] Time zone is fixed to Asia/Kolkata
- [ ] Bank details are masked and permission-restricted, but not encrypted in the database
- [ ] Login history pages in the browser rather than on the server
- [ ] Employee list export is capped at 1000 rows
- [ ] No separate payslip table: a payslip is the saved payroll record
- [ ] Leave expiry happens through per-year balances; there is no separate expiry rule

## Testing

- Backend end-to-end: 74/74 checks passed on a temporary MySQL with made-up employees.
- Browser (Chrome): admin and employee actions clicked through (leave apply/approve/partial/reject/cancel, corrections, attendance marking, payroll up to payment, employee detail tabs, documents, 28 reports), plus report exports, ID card PDF/PNG and phone-width layout of the portal.
- Concurrency: 10 to 12 simultaneous employee creations, check-ins, leave requests and approvals all succeeded.
- These test scripts are not part of the project.
- Leave allocation is for the full year, also for people who join late (no proration).
- `npm run lint` and `npm run build` pass.
- Not tested against the Hostinger database.

## Setup and deployment

- **Install:** `npm install`, then `npm run build`.
- **Database:** no manual step. New `hrm_` tables are created automatically when the server starts. Existing tables are not changed.
- **Environment variables:** none new; the existing `DB_*`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `SESSION_SECRET` are used.
- **Deploy:** push to `main`; Hostinger redeploys. Back up the database first.
- **Scheduled jobs:** run inside the Node process (at start, then hourly). No cron is needed. If the host puts the app to sleep, use HRM → Settings → Scheduled jobs → Run now.

## After the first deployment

1. HRM → Settings → Company: check address and contact, upload logo and signature.
2. Settings → Attendance: set **Attendance tracking starts on** to the day staff begin checking in.
3. Set shifts, holidays and leave days per type.
4. Add one test employee, check attendance and a payroll draft, then add real employees.
