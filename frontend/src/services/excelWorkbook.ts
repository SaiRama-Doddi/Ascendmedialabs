// Builds the audit / backup workbook. No Firebase or browser code here.
import type { Workbook, Worksheet } from 'exceljs';

export type RawDoc = { id: string; data: Record<string, any> };
export type ExportData = Record<string, RawDoc[]>; // key = Firestore collection name

export const RESTORE_SHEET = 'Restore_Data';
const CHUNK = 30000; // Excel allows 32767 characters in one cell

const SHEETS: Record<string, { name: string; fields: string[] }> = {
  client_financials: {
    name: 'Client Ledger',
    fields: ['date', 'clientName', 'projectName', 'clientNumber', 'clientEmail', 'businessCategory', 'requirement', 'agreedAmount',
      'advanceReceived', 'advanceReceivedDate', 'balancePaymentReceived', 'balanceToBeReceived', 'paymentMode',
      'projectClosed', 'expectedClosureDate', 'domainName', 'domainAmount', 'serverAmount', 'renewalDate',
      'clientSatisfied', 'reviewPosted', 'upsellingPossibility', 'nextFollowUpDate', 'installments', 'createdAt'],
  },
  expenses: { name: 'Expenses', fields: ['date', 'description', 'amount', 'paidFrom', 'note', 'createdAt'] },
  inquiries: { name: 'Leads', fields: ['createdAt', 'name', 'phone', 'email', 'message', 'status'] },
  edutech_registrations: {
    name: 'Course Registrations',
    fields: ['createdAt', 'studentName', 'phone', 'email', 'selectedCourse', 'qualification', 'batchMode', 'message', 'status'],
  },
  projects: { name: 'Projects', fields: ['title', 'category', 'url', 'image', 'createdAt'] },
  brands: { name: 'Partner Brands', fields: ['name', 'logo', 'createdAt'] },
  google_reviews: { name: 'Reviews', fields: ['date', 'name', 'rating', 'content', 'photo', 'images', 'createdAt'] },
};

const AMOUNT_FIELDS = ['agreedAmount', 'advanceReceived', 'balancePaymentReceived', 'balanceToBeReceived',
  'domainAmount', 'serverAmount', 'amount'];

const num = (v: any) => Number(v) || 0;

// Firestore Timestamps are tagged so that an import can rebuild them
const encode = (v: any): any => {
  if (v && typeof v.toDate === 'function') return { __timestamp: v.toDate().toISOString() };
  if (Array.isArray(v)) return v.map(encode);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, encode(x)]));
  return v;
};

// Kept as plain ASCII: long non-English text can get damaged when an xlsx is read back.
// "_x0041_" style text is decoded by Excel, so that underscore is written as a JSON escape too.
export const toJson = (data: any) => JSON.stringify(encode(data))
  .replace(/_x/g, '\\u005fx')
  .replace(/[\u007f-\uffff]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'));

const split = (text: string): string[] => {
  const parts: string[] = [];
  for (let i = 0; i < text.length; i += CHUNK) parts.push(text.slice(i, i + CHUNK));
  return parts;
};

const cell = (field: string, value: any): string | number | boolean => {
  if (value === undefined || value === null) return '';
  if (AMOUNT_FIELDS.includes(field) && value !== '' && !isNaN(Number(value))) return Number(value);
  if (field === 'createdAt' && typeof value === 'string' && !isNaN(Date.parse(value))) {
    return new Date(value).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' });
  }
  const text = typeof value === 'object' ? JSON.stringify(encode(value)) : value;
  if (typeof text === 'string' && text.length > CHUNK) {
    return text.slice(0, 200) + '... (full value in ' + RESTORE_SHEET + ')';
  }
  return text;
};

const label = (field: string) => field.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase());

const addTable = (wb: Workbook, name: string, headers: string[], rows: any[][], totalCols: number[] = []): Worksheet => {
  const ws = wb.addWorksheet(name, { views: [{ state: 'frozen', ySplit: 1 }] });
  ws.addRow(headers);
  rows.forEach(r => ws.addRow(r));
  ws.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  ws.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF800000' } };
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: 1, column: headers.length } };
  headers.forEach((h, i) => {
    const longest = rows.reduce((m, r) => Math.max(m, String(r[i] ?? '').length), h.length);
    ws.getColumn(i + 1).width = Math.min(Math.max(longest + 2, 10), 45);
  });
  if (totalCols.length && rows.length) {
    const total = ws.addRow([]);
    total.getCell(1).value = 'TOTAL';
    total.font = { bold: true };
    totalCols.forEach(c => {
      const letter = ws.getColumn(c + 1).letter;
      total.getCell(c + 1).value = {
        formula: `SUBTOTAL(9,${letter}2:${letter}${rows.length + 1})`,
        result: rows.reduce((s, r) => s + num(r[c]), 0),
      };
    });
  }
  return ws;
};

const addCollectionSheet = (wb: Workbook, key: string, docs: RawDoc[]) => {
  const { name, fields } = SHEETS[key];
  // Known fields first, then any other field found in the data, so nothing is left out
  const extra = [...new Set(docs.flatMap(d => Object.keys(d.data)))].filter(f => !fields.includes(f));
  const all = [...fields, ...extra];
  const sortKey = (d: RawDoc) => String(d.data.date || d.data.createdAt || '');
  const sorted = [...docs].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const headers = ['S.No', ...all.map(label), 'Record ID'];
  const rows: any[][] = sorted.map((d, i) => [i + 1, ...all.map(f => cell(f, d.data[f])), d.id]);

  if (key === 'client_financials') {
    // Audit columns: due worked out the same way as the Account screen
    headers.push('Total Collected', 'Due (Agreed - Collected)', 'Check');
    sorted.forEach((d, i) => {
      const collected = num(d.data.advanceReceived) + num(d.data.balancePaymentReceived);
      const due = num(d.data.agreedAmount) - collected;
      rows[i].push(collected, due, Math.abs(due - num(d.data.balanceToBeReceived)) > 0.5 ? 'Saved balance differs' : 'OK');
    });
  }
  const totals = headers.flatMap((h, i) =>
    [...AMOUNT_FIELDS.map(label), 'Total Collected', 'Due (Agreed - Collected)'].includes(h) ? [i] : []);
  addTable(wb, name, headers, rows, totals);
};

// Every receipt with its own date (same logic as the income report on screen)
const paymentRows = (ledger: RawDoc[]) => {
  const out: any[][] = [];
  ledger.forEach(({ data: p }) => {
    const push = (date: string, type: string, amount: number) => {
      if (amount) out.push([date || p.date || '', p.clientName || '', p.requirement || '', type, amount, p.paymentMode || 'UPI']);
    };
    push(p.advanceReceivedDate, 'Advance', num(p.advanceReceived));
    const inst: any[] = p.installments || [];
    if (inst.length) inst.forEach(i => push(i.date, 'Installment', num(i.amount)));
    const listed = inst.reduce((s, i) => s + num(i.amount), 0);
    push(p.date, 'Balance (no date saved)', num(p.balancePaymentReceived) - listed);
  });
  return out.sort((a, b) => String(a[0]).localeCompare(String(b[0])));
};

const addAccountSheets = (wb: Workbook, ledger: RawDoc[], expenses: RawDoc[]) => {
  const payments = paymentRows(ledger);
  addTable(wb, 'Payments Received', ['Date', 'Client', 'Requirement', 'Type', 'Amount', 'Payment Mode'], payments, [4]);

  const months: Record<string, [number, number]> = {};
  const add = (date: any, i: 0 | 1, amount: number) => {
    const m = String(date || '').slice(0, 7) || 'No date';
    (months[m] ||= [0, 0])[i] += amount;
  };
  payments.forEach(p => add(p[0], 0, p[4]));
  expenses.forEach(e => add(e.data.date, 1, num(e.data.amount)));
  addTable(wb, 'Monthly Summary', ['Month', 'Received', 'Spent', 'Net'],
    Object.keys(months).sort().map(m => [m, months[m][0], months[m][1], months[m][0] - months[m][1]]), [1, 2, 3]);
};

export const accountTotals = (ledger: RawDoc[], expenses: RawDoc[]) => {
  const collectedOf = (d: RawDoc) => num(d.data.advanceReceived) + num(d.data.balancePaymentReceived);
  const isScynex = (d: RawDoc) => String(d.data.paymentMode || '').toLowerCase().includes('scynex');
  const agreed = ledger.reduce((s, d) => s + num(d.data.agreedAmount), 0);
  const collected = ledger.reduce((s, d) => s + collectedOf(d), 0);
  const scynexCollected = ledger.filter(isScynex).reduce((s, d) => s + collectedOf(d), 0);
  const spent = expenses.reduce((s, d) => s + num(d.data.amount), 0);
  const scynexSpent = expenses.filter(d => d.data.paidFrom === 'Scynex').reduce((s, d) => s + num(d.data.amount), 0);
  return {
    'Total agreed amount': agreed,
    'Total collected': collected,
    'Total due from clients': agreed - collected,
    'Total expenses': spent,
    'Net profit (collected - expenses)': collected - spent,
    'Scynex account collected': scynexCollected,
    'Scynex account spent': scynexSpent,
    'Scynex account balance': scynexCollected - scynexSpent,
    'Personal account collected': collected - scynexCollected,
    'Personal account spent': spent - scynexSpent,
    'Personal account balance': collected - scynexCollected - (spent - scynexSpent),
  };
};

export const buildWorkbook = (wb: Workbook, data: ExportData, exportedBy: string) => {
  const keys = Object.keys(data);
  const hasAccounts = 'client_financials' in data && 'expenses' in data;

  const summary = wb.addWorksheet('Summary');
  summary.columns = [{ width: 38 }, { width: 30 }];
  const heading = (text: string) => { summary.addRow([text]).font = { bold: true, size: 13 }; };
  heading('Ascend Media Labs - Data Export');
  summary.addRow(['Exported on (IST)', new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })]);
  summary.addRow(['Exported by', exportedBy]);
  summary.addRow([]);
  heading('Record counts');
  keys.forEach(k => summary.addRow([SHEETS[k].name, data[k].length]));
  if (hasAccounts) {
    summary.addRow([]);
    heading('Account totals (all dates, INR)');
    Object.entries(accountTotals(data.client_financials, data.expenses)).forEach(([k, v]) => {
      summary.addRow([k, v]).getCell(2).numFmt = '#,##0.00';
    });
  }

  keys.forEach(k => addCollectionSheet(wb, k, data[k]));
  if (hasAccounts) addAccountSheets(wb, data.client_financials, data.expenses);

  const restore = keys.flatMap(k => data[k].flatMap(d =>
    split(toJson(d.data)).map((part, i) => [k, d.id, i + 1, part])));
  addTable(wb, RESTORE_SHEET, ['Collection', 'Record ID', 'Part', 'Data (do not edit)'], restore);
};

// Reads the written file back and confirms every record is inside it, unchanged
export const verifyWorkbook = (wb: Workbook, data: ExportData) => {
  const found = new Map<string, string>();
  wb.getWorksheet(RESTORE_SHEET)?.eachRow((row, n) => {
    if (n === 1) return;
    const key = `${row.getCell(1).value}/${row.getCell(2).value}`;
    found.set(key, (found.get(key) || '') + String(row.getCell(4).value));
  });
  const total = Object.values(data).reduce((s, docs) => s + docs.length, 0);
  const ok = found.size === total && Object.entries(data).every(([k, docs]) =>
    docs.every(d => found.get(`${k}/${d.id}`) === toJson(d.data)));
  if (!ok) throw new Error('Excel check failed: the file does not match the database. Nothing was downloaded.');
  return total;
};
