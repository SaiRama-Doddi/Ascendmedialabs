import { collection, getDocsFromServer } from 'firebase/firestore';
import { db } from '../firebase';
import { buildWorkbook, verifyWorkbook, ExportData } from './excelWorkbook';

export const ALL_COLLECTIONS = [
  'client_financials', 'expenses', 'inquiries', 'edutech_registrations', 'projects', 'brands', 'google_reviews',
];

export async function downloadExcel(collections: string[], fileLabel: string, exportedBy: string): Promise<number> {
  // Read straight from the server. Any failure stops the export, so a partial file is never produced.
  const data: ExportData = {};
  for (const name of collections) {
    const snapshot = await getDocsFromServer(collection(db, name));
    data[name] = snapshot.docs.map(d => ({ id: d.id, data: d.data() }));
  }

  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  buildWorkbook(workbook, data, exportedBy);
  const buffer = await workbook.xlsx.writeBuffer();

  const check = new ExcelJS.Workbook();
  await check.xlsx.load(buffer);
  const records = verifyWorkbook(check, data);

  const url = URL.createObjectURL(new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  }));
  const link = document.createElement('a');
  link.href = url;
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
  link.download = `AscendMediaLabs_${fileLabel}_${today}.xlsx`;
  link.click();
  URL.revokeObjectURL(url);
  return records;
}
