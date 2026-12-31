// Loads the Excel backup (its Restore_Data sheet) into MySQL. All records are saved, or none.
import express from 'express';
import ExcelJS from 'exceljs';
import { isDeepStrictEqual } from 'node:util';
import { TABLES, getPool, saveRecord, getRecord } from './db.js';
import { requireAdmin, isPrimaryWithOtp } from './auth.js';
import { safe } from './safe.js';

export const readBackup = async buffer => {
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(buffer);
  const sheet = workbook.getWorksheet('Restore_Data');
  if (!sheet) throw new Error('This file has no Restore_Data sheet. Use the Excel from "Download All Data".');
  const parts = new Map();
  sheet.eachRow((row, n) => {
    if (n === 1) return;
    const [table, id, part, text] = [1, 2, 3, 4].map(i => row.getCell(i).value);
    if (!Object.hasOwn(TABLES, table)) throw new Error(`Unknown collection "${table}" in row ${n}`);
    const key = JSON.stringify([table, String(id)]);
    if (!parts.has(key)) parts.set(key, []);
    parts.get(key)[Number(part) - 1] = String(text);
  });
  return [...parts].map(([key, texts]) => {
    const [table, id] = JSON.parse(key);
    try {
      return { table, id, data: JSON.parse(texts.join('')) };
    } catch {
      throw new Error(`Record ${table}/${id} in the file is damaged. Download the Excel again.`);
    }
  });
};

const totals = records => {
  const sum = (table, ...fields) => records.filter(r => r.table === table)
    .reduce((s, r) => s + fields.reduce((x, f) => x + (Number(r.data[f]) || 0), 0), 0);
  return {
    agreed: sum('client_financials', 'agreedAmount'),
    collected: sum('client_financials', 'advanceReceived', 'balancePaymentReceived'),
    expenses: sum('expenses', 'amount'),
  };
};

export const importRecords = async (db, records) => {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    for (const r of records) await saveRecord(conn, r.table, r.id, r.data);
    // Read every record back before keeping the changes
    for (const r of records) {
      if (!isDeepStrictEqual(await getRecord(conn, r.table, r.id), r.data)) {
        throw new Error(`Check failed for ${r.table}/${r.id}. Nothing was saved.`);
      }
    }
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
};

export const importRoutes = app => {
  const body = express.raw({ type: () => true, limit: '50mb' });
  app.post('/api/import', requireAdmin, body, safe(async (req, res) => {
    if (!isPrimaryWithOtp(req.session)) return res.status(403).json({ error: 'Verify the OTP to upload data.' });
    let records;
    try {
      records = await readBackup(req.body);
    } catch (err) {
      return res.status(400).json({ error: err.message });
    }
    if (req.query.save === '1') await importRecords(await getPool(), records);
    const counts = {};
    records.forEach(r => { counts[r.table] = (counts[r.table] || 0) + 1; });
    res.json({ total: records.length, counts, totals: totals(records), saved: req.query.save === '1' });
  }));
};
