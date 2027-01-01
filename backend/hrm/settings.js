// Company, attendance, leave and payroll settings with their defaults.
import { q, json } from './util.js';

export const DEFAULTS = {
  company: { name: 'Ascend Media Labs', tagline: 'Web Development · SEO · Digital Marketing', address: 'Visakhapatnam', phone: '+91 7675852618', email: 'reachus@ascendmedialabs.com',
    website: 'https://www.ascendmedialabs.com', idPrefix: 'AMLEMP', timezone: 'Asia/Kolkata', currency: 'INR', dateFormat: 'DD-MM-YYYY',
    logoId: null, signatureId: null, maxUploadMb: 5 },
  attendance: { defaultShiftId: null, trackFrom: null, autoCheckIn: false, paidBreakMinutes: 0, sessionHours: 12, correctionDays: 45 },
  leave: { cycle: 'calendar' },
  payroll: { divisor: 'calendar', customDivisor: 30, cycleStartDay: 1, paymentDay: 5, lopEnabled: true, halfDayEnabled: true,
    shortMode: 'half',
    lateCover: true, lateEnabled: false, lateFree: 0, latesPerDeduction: 3, lateCutType: 'days', lateDeductionDays: 0.5, lateCutAmount: 0,
    earlyEnabled: false, earlyGraceMinutes: 10, earlyFree: 0, earliesPerDeduction: 3, earlyCutType: 'days', earlyDeductionDays: 0.5, earlyCutAmount: 0,
    overtimeEnabled: false, overtimeMultiplier: 1,
    hoursPerDay: 8, rounding: 'nearest', autoDraft: false },
  idcard: { showBloodGroup: true, showEmergency: true, showJoiningDate: true, returnNote: 'If found, please return this card to the company address.' },
};

export const getSettings = async conn => {
  const rows = await q('SELECT k, v FROM hrm_settings', [], conn);
  const saved = Object.fromEntries(rows.map(r => [r.k, json(r.v, {})]));
  return Object.fromEntries(Object.entries(DEFAULTS).map(([k, v]) => [k, { ...v, ...saved[k] }]));
};

export const saveSettings = (key, value) =>
  q('INSERT INTO hrm_settings (k, v) VALUES (?, ?) ON DUPLICATE KEY UPDATE v = VALUES(v)', [key, JSON.stringify(value)]);
