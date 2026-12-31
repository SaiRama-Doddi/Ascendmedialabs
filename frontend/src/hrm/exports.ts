// Excel, CSV, PDF and print from plain columns and rows.
type Table = { title: string; columns: string[]; rows: unknown[][]; totals?: unknown[] | null; subtitle?: string };

const save = (blob: Blob, name: string) => {
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
const fileName = (title: string, ext: string) => `${title.replace(/[^\w]+/g, '_')}_${new Date().toLocaleDateString('en-CA')}.${ext}`;
const all = (t: Table) => (t.totals ? [...t.rows, t.totals] : t.rows);
// stops a typed value from being run as a spreadsheet formula
const safeCell = (v: unknown) => (typeof v === 'string' && /^[=+\-@\t\r]/.test(v) ? `'${v}` : v ?? '');

export async function toExcel(t: Table) {
  const { default: ExcelJS } = await import('exceljs');
  const book = new ExcelJS.Workbook();
  const sheet = book.addWorksheet('Report');
  sheet.addRow([`Ascend Media Labs - ${t.title}`]).font = { bold: true, size: 14 };
  if (t.subtitle) sheet.addRow([t.subtitle]);
  const head = sheet.addRow(t.columns);
  head.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  head.eachCell(c => (c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFB45F52' } }));
  all(t).forEach(r => sheet.addRow(r.map(safeCell)));
  if (t.totals) sheet.lastRow!.font = { bold: true };
  sheet.columns.forEach((c, i) => (c.width = Math.min(40, Math.max(10, ...[t.columns[i], ...t.rows.slice(0, 200).map(r => r[i])].map(v => String(v ?? '').length + 2)))));
  save(new Blob([await book.xlsx.writeBuffer()]), fileName(t.title, 'xlsx'));
}

export function toCsv(t: Table) {
  const cell = (v: unknown) => `"${String(safeCell(v)).replace(/"/g, '""')}"`;
  const text = [t.columns, ...all(t)].map(r => r.map(cell).join(',')).join('\r\n');
  save(new Blob(['﻿' + text], { type: 'text/csv;charset=utf-8' }), fileName(t.title, 'csv'));
}

export async function toPdf(t: Table, print = false) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const size = t.columns.length > 18 ? 'a3' : 'a4';
  const pdf = new jsPDF({ orientation: t.columns.length > 6 ? 'landscape' : 'portrait', format: size });
  pdf.setFontSize(14);
  pdf.text(`Ascend Media Labs - ${t.title}`, 12, 14);
  pdf.setFontSize(9);
  if (t.subtitle) pdf.text(t.subtitle, 12, 20);
  autoTable(pdf, {
    startY: 24, head: [t.columns], body: all(t).map(r => r.map(v => String(v ?? '').replace(/₹/g, 'Rs '))),
    styles: { fontSize: t.columns.length > 14 ? 6 : 8, cellPadding: 1.2 }, headStyles: { fillColor: [180, 95, 82] }, margin: { left: 8, right: 8 },
  });
  if (print) {
    pdf.autoPrint();
    window.open(pdf.output('bloburl'), '_blank');
  } else pdf.save(fileName(t.title, 'pdf'));
}
