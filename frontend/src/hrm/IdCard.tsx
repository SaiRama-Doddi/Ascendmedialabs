// ID card preview with download and print. Used by admin and employee.
import React, { useEffect, useState } from 'react';
import { hrm, dmy } from './api';
import { Button, Load, useLoad, useFeedback, card } from './ui';
import { drawIdCard, idCardsPdf } from './documents';

export default function IdCard({ employeeId, manage = true }: { employeeId?: number; manage?: boolean }) {
  const admin = employeeId !== undefined;
  const path = admin ? `/admin/idcards/${employeeId}` : '/me/idcard';
  const state = useLoad<any>(() => hrm(path), [path]);
  const { run, confirm } = useFeedback();
  const [sides, setSides] = useState<readonly [HTMLCanvasElement, HTMLCanvasElement] | null>(null);
  const [validUntil, setValidUntil] = useState('');

  useEffect(() => {
    setSides(null);
    const d = state.data;
    if (d) drawIdCard(d, d.employee.photoId ? `/api/hrm/${admin ? 'admin' : 'me'}/files/${d.employee.photoId}` : null).then(setSides);
  }, [state.data]);

  const png = () => sides!.forEach((c, i) => {
    const a = document.createElement('a');
    a.href = c.toDataURL('image/png');
    a.download = `${state.data.employee.code}_${i ? 'back' : 'front'}.png`;
    a.click();
  });
  const post = (body: object, done: string) => run(async () => { await hrm(path, 'POST', body); state.reload(); }, done);

  return (
    <Load state={state}>{d => (
      <div className={`${card} p-5 flex flex-col gap-4`}>
        <p className="text-sm">{!d.card || d.card.revoked ? <b className="text-red-600">No active card (revoked or employee not active).</b> : <>Issued {dmy(d.card.issuedAt)}{d.card.validUntil && ` · valid until ${dmy(d.card.validUntil)}`}</>}</p>
        <div className="grid md:grid-cols-2 gap-4">
          {sides ? sides.map((c, i) => <img key={i} src={c.toDataURL('image/png')} alt={i ? 'ID card back' : 'ID card front'} className="w-full rounded-xl border border-ink/10 shadow" />) : <p className="text-sm text-ink/45">Preparing preview…</p>}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Button small disabled={!sides} onClick={() => run(() => idCardsPdf([sides!], `IDCard_${d.employee.code}.pdf`))}>Download PDF</Button>
          <Button small kind="ghost" disabled={!sides} onClick={png}>Download PNG</Button>
          <Button small kind="ghost" disabled={!sides} onClick={() => run(() => idCardsPdf([sides!], '', true))}>Print</Button>
          {admin && manage && <>
            <label className="text-xs text-ink/50">Valid until (optional) <input type="date" value={validUntil} onChange={e => setValidUntil(e.target.value)} className="px-2 py-1 text-sm" /></label>
            <Button small kind="ghost" onClick={() => post({ validUntil }, 'New card generated')}>Regenerate</Button>
            <Button small kind="danger" onClick={async () => { if (await confirm('Revoke this ID card? Its QR code will stop verifying.')) post({ revoke: true }, 'Card revoked'); }}>Revoke</Button>
          </>}
        </div>
      </div>
    )}</Load>
  );
}
