// Payslip PDF and ID card drawing.
import { dmy, monthName } from './api';
import { LOGO } from '../constants';

const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const two = (n: number): string => (n < 20 ? ONES[n] : `${TENS[Math.floor(n / 10)]} ${ONES[n % 10]}`.trim());
const words = (n: number): string => {
  const out: string[] = [];
  for (const [size, name] of [[10000000, 'Crore'], [100000, 'Lakh'], [1000, 'Thousand'], [100, 'Hundred']] as const) {
    if (n >= size) { out.push(`${words(Math.floor(n / size))} ${name}`); n %= size; }
  }
  if (n) out.push(two(n));
  return out.join(' ');
};
export const amountInWords = (value: number) => {
  const rupees = Math.floor(Math.abs(value));
  const paise = Math.round((Math.abs(value) - rupees) * 100);
  return `${value < 0 ? 'Minus ' : ''}Rupees ${words(rupees) || 'Zero'}${paise ? ` and ${two(paise)} Paise` : ''} Only`;
};

export const loadImage = (src: string) => new Promise<HTMLImageElement | null>(resolve => {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => resolve(img);
  img.onerror = () => resolve(null);
  img.src = src;
});
const brand = (id: number | null | undefined) => (id ? loadImage(`/api/hrm/public/brand/${id}`) : Promise.resolve(null));
const asPng = (img: HTMLImageElement) => {
  const c = document.createElement('canvas');
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  c.getContext('2d')!.drawImage(img, 0, 0);
  return c.toDataURL('image/png');
};

export async function payslipPdf(slip: any) {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const { data, company } = slip;
  const rs = (n: number) => `Rs ${Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`;
  const pdf = new jsPDF();
  const logo = (await brand(company.logoId)) || (await loadImage(LOGO));
  if (logo) pdf.addImage(asPng(logo), 'PNG', 14, 10, 18, 18 * logo.naturalHeight / logo.naturalWidth);
  pdf.setFontSize(16).setTextColor(180, 95, 82).text(company.name, 36, 16);
  pdf.setFontSize(9).setTextColor(80).text([company.address || '', `${company.phone || ''}  ${company.email || ''}`], 36, 21);
  pdf.setFontSize(12).setTextColor(20).text(`Payslip for ${monthName(slip.month)}`, 14, 38);
  const e = data.employee;
  const grid = (body: string[][], y: number) => autoTable(pdf, { startY: y, body, theme: 'grid', styles: { fontSize: 8.5 }, columnStyles: { 0: { fontStyle: 'bold' }, 2: { fontStyle: 'bold' } } });
  grid([['Employee', e.name, 'Employee ID', e.code], ['Department', e.department, 'Designation', e.designation],
    ['Date of joining', dmy(e.joiningDate), 'Bank account', e.account || '-'], ['Salary period', `${dmy(data.from)} to ${dmy(data.to)}`, 'Days in period', String(data.calendarDays)],
    ['Working days', String(data.attendance.scheduled), 'Payable days', String(data.payableDays)],
    ['Paid leaves', String(data.attendance.paidLeave), 'Unpaid leaves / LOP days', `${data.attendance.unpaidLeave} / ${data.lopDays}`]], 42);
  const length = Math.max(data.earnings.length, data.deductions.length);
  autoTable(pdf, {
    startY: (pdf as any).lastAutoTable.finalY + 6, styles: { fontSize: 9 }, headStyles: { fillColor: [180, 95, 82] }, footStyles: { fillColor: [245, 242, 237], textColor: 20 },
    head: [['Earnings', 'Amount', 'Deductions', 'Amount']],
    body: Array.from({ length }, (_, i) => [data.earnings[i]?.label || '', data.earnings[i] ? rs(data.earnings[i].amount) : '', data.deductions[i]?.label || '', data.deductions[i] ? rs(data.deductions[i].amount) : '']),
    foot: [['Total earnings', rs(data.gross + data.additions), 'Total deductions', rs(data.totalDeductions)]],
  });
  let y = (pdf as any).lastAutoTable.finalY + 10;
  pdf.setFontSize(12).text(`Net salary: ${rs(slip.net)}`, 14, y);
  pdf.setFontSize(9).text(pdf.splitTextToSize(amountInWords(slip.net), 180), 14, y + 6);
  const paid = slip.payments?.at(-1);
  pdf.text(`Payment status: ${slip.status === 'Finalized' ? 'Pending' : slip.status}${paid ? `   Paid: ${rs(slip.paid)}   Last payment: ${dmy(paid.date)}` : ''}`, 14, y + 16);
  y += 40;
  const sign = await brand(company.signatureId);
  if (sign) pdf.addImage(asPng(sign), 'PNG', 150, y - 16, 35, 35 * sign.naturalHeight / sign.naturalWidth);
  pdf.line(145, y, 195, y);
  pdf.text('Authorized Signatory', 155, y + 5);
  pdf.save(`Payslip_${e.code}_${slip.month}.pdf`);
}

// CR80 card, 85.60 x 53.98 mm, drawn at about 600 DPI
const W = 2022;
const H = 1275;
const canvas = () => {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
  return { c, g };
};
const text = (g: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, { bold = false, color = '#1C1412', width = 1200 } = {}) => {
  g.fillStyle = color;
  let s = size;
  do { g.font = `${bold ? '700' : '500'} ${s}px "Plus Jakarta Sans", Arial, sans-serif`; s -= 2; } while (g.measureText(value).width > width && s > 20);
  g.fillText(value, x, y);
};
const contain = (g: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) => {
  const r = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  g.drawImage(img, x + (w - img.naturalWidth * r) / 2, y + (h - img.naturalHeight * r) / 2, img.naturalWidth * r, img.naturalHeight * r);
};

export async function drawIdCard(info: any, photoUrl: string | null) {
  const { default: QRCode } = await import('qrcode');
  const { employee: e, company, card } = info;
  await document.fonts?.ready;
  const [logo, photo, sign] = await Promise.all([brand(company.logoId).then(l => l || loadImage(LOGO)), photoUrl ? loadImage(photoUrl) : null, brand(company.signatureId)]);
  const front = canvas();
  let g = front.g;
  g.fillStyle = '#B45F52'; g.fillRect(0, 0, W, 260);
  g.fillStyle = '#FFFFFF'; g.fillRect(70, 40, 180, 180);
  if (logo) contain(g, logo, 80, 50, 160, 160);
  text(g, company.name, 290, 160, 92, { bold: true, color: '#FFFFFF', width: 1600 });
  g.fillStyle = '#F5F2ED'; g.fillRect(70, 330, 480, 600);
  if (photo) { // fill the frame and crop the extra
    const r = Math.max(480 / photo.naturalWidth, 600 / photo.naturalHeight);
    const sw = 480 / r, sh = 600 / r;
    g.drawImage(photo, (photo.naturalWidth - sw) / 2, (photo.naturalHeight - sh) / 2, sw, sh, 70, 330, 480, 600);
  } else text(g, e.name.split(' ').map((p: string) => p[0]).join('').slice(0, 2), 200, 690, 190, { bold: true, color: '#B45F52' });
  text(g, e.name, 620, 420, 100, { bold: true, width: 1330 });
  text(g, e.designation || '', 620, 510, 62, { color: '#B45F52', width: 900 });
  text(g, e.department || '', 620, 590, 56, { color: '#666666', width: 900 });
  text(g, 'Employee ID', 620, 730, 44, { color: '#888888' });
  text(g, e.code, 620, 820, 84, { bold: true, width: 850 });
  if (card && !card.revoked) {
    const qr = await loadImage(await QRCode.toDataURL(`${location.origin}/verify/${card.token}`, { margin: 1, width: 480 }));
    if (qr) g.drawImage(qr, 1500, 660, 450, 450);
  }
  if (sign) contain(g, sign, 620, 960, 500, 160);
  g.fillStyle = '#1C1412'; g.fillRect(620, 1125, 500, 4);
  text(g, 'Authorized Signature', 620, 1190, 44, { color: '#666666' });
  g.fillStyle = '#B45F52'; g.fillRect(0, H - 50, W, 50);

  const back = canvas();
  g = back.g;
  g.fillStyle = '#F5F2ED'; g.fillRect(0, 0, W, H);
  g.fillStyle = '#B45F52'; g.fillRect(0, 0, W, 60);
  let y = 200;
  const row = (label: string, value?: string | null) => {
    if (!value) return;
    text(g, label, 100, y, 52, { color: '#888888', width: 500 });
    text(g, value, 660, y, 56, { bold: true, width: 1270 });
    y += 115;
  };
  row('Blood group', e.bloodGroup);
  row('Emergency', e.emergency);
  row('Date of joining', e.joiningDate && dmy(e.joiningDate));
  row('Valid until', card?.validUntil && dmy(card.validUntil));
  row('Address', company.address);
  row('Contact', `${company.phone || ''}  ${company.email || ''}`);
  row('Website', company.website);
  text(g, info.note || '', 100, H - 120, 46, { color: '#666666', width: 1820 });
  g.fillStyle = '#B45F52'; g.fillRect(0, H - 50, W, 50);
  return [front.c, back.c] as const;
}

export async function idCardsPdf(sides: (readonly [HTMLCanvasElement, HTMLCanvasElement])[], name: string, print = false) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'landscape', unit: 'mm', format: [85.6, 53.98] });
  sides.flat().forEach((c, i) => {
    if (i) pdf.addPage([85.6, 53.98], 'landscape');
    pdf.addImage(c.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 85.6, 53.98);
  });
  if (print) { pdf.autoPrint(); window.open(pdf.output('bloburl'), '_blank'); } else pdf.save(name);
}
