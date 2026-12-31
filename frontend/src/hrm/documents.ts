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

const images = new Map<string, Promise<HTMLImageElement | null>>(); // so sliders can redraw without refetching
export const loadImage = (src: string): Promise<HTMLImageElement | null> => {
  const known = images.get(src);
  if (known) return known;
  const loading = new Promise<HTMLImageElement | null>(resolve => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => { images.delete(src); resolve(null); };
    img.src = src;
  });
  if (!src.startsWith('data:')) images.set(src, loading);
  return loading;
};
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

// CR80 card held upright, 53.98 x 85.60 mm, drawn at about 600 DPI
const W = 1275;
const H = 2022;
const CORAL = '#B45F52';
const DARK = '#3A1F1B';
const CREAM = '#F5F2ED';
const GOLD = '#D9A86C';
export type Crop = { zoom: number; x: number; y: number };
export const NO_CROP: Crop = { zoom: 1, x: 50, y: 15 }; // faces are usually near the top

const canvas = () => {
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d')!;
  g.fillStyle = '#FFFFFF'; g.fillRect(0, 0, W, H);
  return { c, g };
};
type Style = { bold?: boolean; color?: string; width?: number; align?: CanvasTextAlign };
const font = (g: CanvasRenderingContext2D, size: number, bold: boolean) => { g.font = `${bold ? '700' : '500'} ${size}px "Plus Jakarta Sans", Arial, sans-serif`; };
// one line, shrunk until it fits
const text = (g: CanvasRenderingContext2D, value: string, x: number, y: number, size: number, { bold = false, color = DARK, width = 1100, align = 'left' }: Style = {}) => {
  g.fillStyle = color; g.textAlign = align;
  let s = size;
  font(g, s, bold);
  while (g.measureText(value).width > width && s > 24) font(g, (s -= 2), bold);
  g.fillText(value, x, y);
  g.textAlign = 'left';
};
const lines = (g: CanvasRenderingContext2D, value: string, width: number, size: number, max: number) => {
  font(g, size, false);
  const out: string[] = [];
  for (const word of value.split(/\s+/).filter(Boolean)) {
    const next = out.length ? `${out[out.length - 1]} ${word}` : word;
    if (out.length && g.measureText(next).width <= width) out[out.length - 1] = next; else out.push(word);
  }
  return out.slice(0, max);
};
const contain = (g: CanvasRenderingContext2D, img: HTMLImageElement, x: number, y: number, w: number, h: number) => {
  const r = Math.min(w / img.naturalWidth, h / img.naturalHeight);
  g.drawImage(img, x + (w - img.naturalWidth * r) / 2, y + (h - img.naturalHeight * r) / 2, img.naturalWidth * r, img.naturalHeight * r);
};
const rounded = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) => { g.beginPath(); g.roundRect(x, y, w, h, r); };
// a filled shape from a start point and a list of curves
const shape = (g: CanvasRenderingContext2D, color: string, from: [number, number], curves: number[][]) => {
  g.fillStyle = color; g.beginPath(); g.moveTo(...from);
  for (const c of curves) {
    if (c.length === 2) g.lineTo(c[0], c[1]);
    else g.bezierCurveTo(c[0], c[1], c[2], c[3], c[4], c[5]);
  }
  g.closePath(); g.fill();
};
const heading = (g: CanvasRenderingContext2D, logo: HTMLImageElement | null, name: string, y: number) => {
  font(g, 76, true);
  const width = Math.min(g.measureText(name).width, 880);
  const x = (W - (190 + 30 + width)) / 2;
  if (logo) contain(g, logo, x, y, 190, 190);
  text(g, name, x + 220, y + 122, 76, { bold: true, width: 880 });
};
const ICONS: Record<string, (g: CanvasRenderingContext2D) => void> = {
  address: g => { g.beginPath(); g.arc(0, -8, 15, Math.PI * .8, Math.PI * .2); g.lineTo(0, 26); g.closePath(); g.stroke(); g.beginPath(); g.arc(0, -9, 5, 0, Math.PI * 2); g.stroke(); },
  phone: g => { g.beginPath(); g.roundRect(-13, -24, 26, 48, 6); g.stroke(); g.beginPath(); g.moveTo(-5, 15); g.lineTo(5, 15); g.stroke(); },
  email: g => { g.strokeRect(-23, -16, 46, 32); g.beginPath(); g.moveTo(-23, -16); g.lineTo(0, 3); g.lineTo(23, -16); g.stroke(); },
  website: g => { g.beginPath(); g.arc(0, 0, 23, 0, Math.PI * 2); g.ellipse(0, 0, 10, 23, 0, 0, Math.PI * 2); g.moveTo(-23, 0); g.lineTo(23, 0); g.stroke(); },
  emergency: g => { g.beginPath(); g.moveTo(0, -18); g.lineTo(0, 18); g.moveTo(-18, 0); g.lineTo(18, 0); g.stroke(); },
};

export async function drawIdCard(info: any, photoUrl: string | null, crop: Crop = info.employee.photoCrop || NO_CROP) {
  const [{ default: QRCode }, { default: JsBarcode }] = await Promise.all([import('qrcode'), import('jsbarcode')]);
  const { employee: e, company, card } = info;
  await document.fonts?.ready;
  const [logo, photo, sign] = await Promise.all([brand(company.logoId).then(l => l || loadImage(LOGO)), photoUrl ? loadImage(photoUrl) : null, brand(company.signatureId)]);

  // ---- front ----
  const front = canvas();
  let g = front.g;
  shape(g, GOLD, [760, 0], [[900, 25, 990, 140, 1275, 190], [1275, 0]]);
  shape(g, CORAL, [880, 0], [[980, 20, 1070, 100, 1275, 135], [1275, 0]]);
  heading(g, logo, company.name, 165);

  const fx = 362, fy = 400, fw = 550, fh = 640;
  g.save(); rounded(g, fx, fy, fw, fh, 60); g.clip();
  g.fillStyle = CREAM; g.fillRect(fx, fy, fw, fh);
  if (photo) {
    const r = Math.max(fw / photo.naturalWidth, fh / photo.naturalHeight) * crop.zoom;
    const sw = fw / r, sh = fh / r;
    g.drawImage(photo, (photo.naturalWidth - sw) * crop.x / 100, (photo.naturalHeight - sh) * crop.y / 100, sw, sh, fx, fy, fw, fh);
  } else text(g, e.name.split(' ').map((p: string) => p[0]).join('').slice(0, 2), W / 2, 790, 200, { bold: true, color: CORAL, align: 'center' });
  g.restore();
  g.strokeStyle = CORAL; g.lineWidth = 12; rounded(g, fx, fy, fw, fh, 60); g.stroke();

  text(g, e.name, W / 2, 1165, 100, { bold: true, align: 'center' });
  text(g, e.designation || '', W / 2, 1250, 62, { color: CORAL, align: 'center' });
  g.fillStyle = GOLD; g.fillRect(160, 1295, W - 320, 5);

  const details = [['EMP ID', e.code], ['DEPARTMENT', e.department], ['BLOOD GROUP', e.bloodGroup], ['JOINING DATE', e.joiningDate && dmy(e.joiningDate)], ['VALID UNTIL', card?.validUntil && dmy(card.validUntil)]].filter(d => d[1]);
  details.slice(0, 5).forEach(([label, value], i) => {
    const y = 1375 + i * 70;
    text(g, label!, 170, y, 46, { bold: true, width: 430 });
    text(g, ':', 640, y, 46, { bold: true });
    text(g, String(value), 690, y, 48, { width: 500 });
  });

  const bars = document.createElement('canvas');
  JsBarcode(bars, e.code, { format: 'CODE128', displayValue: false, margin: 0, width: 6, height: 130, lineColor: '#111111' });
  const bw = Math.min(bars.width, 900);
  g.drawImage(bars, (W - bw) / 2, 1710, bw, 110);

  shape(g, GOLD, [0, 1800], [[260, 1930, 620, 1910, 1275, 1810], [1275, H], [0, H]]);
  shape(g, DARK, [0, 1850], [[300, 1975, 680, 1940, 1275, 1850], [1275, H], [0, H]]);
  text(g, company.tagline || '', W / 2, 1978, 42, { bold: true, color: '#FFFFFF', align: 'center' });

  // ---- back ----
  const back = canvas();
  g = back.g;
  heading(g, logo, company.name, 110);
  text(g, company.tagline || '', W / 2, 360, 50, { color: CORAL, align: 'center' });
  g.fillStyle = GOLD; g.fillRect(200, 400, W - 400, 5);

  let y = 500;
  const rows: [string, string | null | undefined][] = [['address', company.address], ['phone', company.phone], ['email', company.email], ['website', company.website?.replace(/^https?:\/\//, '')], ['emergency', e.emergency && `Emergency: ${e.emergency}`]];
  for (const [icon, value] of rows) {
    if (!value) continue;
    const parts = lines(g, value, 940, 46, 3);
    g.fillStyle = CORAL; g.beginPath(); g.arc(150, y, 48, 0, Math.PI * 2); g.fill();
    g.save(); g.translate(150, y); g.strokeStyle = '#FFFFFF'; g.lineWidth = 6; g.lineJoin = 'round'; ICONS[icon](g); g.restore();
    parts.forEach((line, i) => text(g, line, 235, y + 16 + i * 58 - (parts.length - 1) * 14, 46, { width: 940 }));
    y += Math.max(122, parts.length * 58 + 56);
  }

  // rising steps, for "Ascend"
  [70, 115, 165, 225, 300].forEach((height, i) => {
    g.fillStyle = i % 2 ? '#EBD9CF' : '#F1E6DE';
    rounded(g, 150 + i * 205, 1420 - height, 160, height + 60, 24); g.fill();
  });

  shape(g, GOLD, [0, 1400], [[320, 1300, 800, 1520, 1275, 1380], [1275, H], [0, H]]);
  shape(g, DARK, [0, 1435], [[320, 1335, 800, 1555, 1275, 1415], [1275, H], [0, H]]);
  lines(g, info.note || '', 620, 40, 6).forEach((line, i) => text(g, line, 420, 1600 + i * 56, 40, { color: '#FFFFFF', align: 'center', width: 640 }));
  if (sign) { g.fillStyle = '#FFFFFF'; rounded(g, 220, 1800, 400, 100, 16); g.fill(); contain(g, sign, 230, 1805, 380, 90); }
  g.fillStyle = '#FFFFFF'; g.fillRect(200, 1915, 440, 3);
  text(g, 'Authorised Signature', 420, 1970, 40, { bold: true, color: '#FFFFFF', align: 'center' });
  if (card && !card.revoked) {
    const qr = await loadImage(await QRCode.toDataURL(`${location.origin}/verify/${card.token}`, { margin: 1, width: 380 }));
    g.fillStyle = '#FFFFFF'; rounded(g, 800, 1580, 400, 400, 30); g.fill();
    if (qr) g.drawImage(qr, 815, 1595, 370, 370);
  }
  return [front.c, back.c] as const;
}

export async function idCardsPdf(sides: (readonly [HTMLCanvasElement, HTMLCanvasElement])[], name: string, print = false) {
  const { jsPDF } = await import('jspdf');
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: [53.98, 85.6] });
  sides.flat().forEach((c, i) => {
    if (i) pdf.addPage([53.98, 85.6], 'portrait');
    pdf.addImage(c.toDataURL('image/jpeg', 0.95), 'JPEG', 0, 0, 53.98, 85.6);
  });
  if (print) { pdf.autoPrint(); window.open(pdf.output('bloburl'), '_blank'); } else pdf.save(name);
}
