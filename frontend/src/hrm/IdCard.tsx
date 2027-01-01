// ID card preview with download and print. Used by admin and employee.
import React, { useEffect, useState } from 'react';
import { hrm, dmy, upload } from './api';
import { Button, Load, useLoad, useFeedback, card } from './ui';
import { drawIdCard, idCardsPdf, NO_CROP, type Crop } from './documents';

export default function IdCard({ employeeId, manage = true }: { employeeId?: number; manage?: boolean }) {
  const admin = employeeId !== undefined;
  const path = admin ? `/admin/idcards/${employeeId}` : '/me/idcard';
  const state = useLoad<any>(() => hrm(path), [path]);
  const { run, confirm } = useFeedback();
  const [sides, setSides] = useState<readonly [HTMLCanvasElement, HTMLCanvasElement] | null>(null);
  const [validUntil, setValidUntil] = useState('');
  const [crop, setCrop] = useState<Crop | null>(null); // unsaved slider position
  const photoId = state.data?.employee.photoId;

  useEffect(() => { setSides(null); setCrop(null); }, [state.data]);
  useEffect(() => {
    let stale = false;
    const d = state.data;
    if (d) drawIdCard(d, d.employee.photoId ? `/api/hrm/${admin ? 'admin' : 'me'}/files/${d.employee.photoId}` : null, crop || d.employee.photoCrop || NO_CROP)
      .then(result => { if (!stale) setSides(result); });
    return () => { stale = true; };
  }, [state.data, crop]);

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
        <div className="flex flex-col lg:flex-row gap-5">
        <div className="order-1 lg:order-2 flex-1 min-w-0 flex flex-wrap justify-center content-start gap-5 rounded-2xl bg-ink/4 p-4">
          {sides ? sides.map((c, i) => (
            <figure key={i} className="w-full max-w-[260px] flex flex-col items-center gap-2">
              <img src={c.toDataURL('image/png')} alt={i ? 'ID card back' : 'ID card front'} className="w-full rounded-2xl shadow-lg" />
              <figcaption className="text-[11px] font-bold text-ink/50">{i ? 'BACK' : 'FRONT'}</figcaption>
            </figure>
          )) : <p className="text-sm text-ink/45">Preparing preview…</p>}
        </div>
        {admin && manage && (
          <div className="order-2 lg:order-1 w-full lg:w-72 shrink-0 flex flex-col gap-3">
            <p className="text-sm font-bold">Photo on the card</p>
            <label className="text-xs font-semibold text-ink/60">{photoId ? 'Change photo' : 'Add photo'} (JPG or PNG, passport style)
              <input type="file" accept=".jpg,.jpeg,.png" className="block mt-1 text-sm" onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) run(async () => { await upload(`/admin/employees/${employeeId}/files?kind=photo`, f); state.reload(); }, 'Photo updated'); }} />
            </label>
            {photoId && ([['zoom', 'Zoom', 1, 4, 0.05], ['x', 'Left / right', 0, 100, 1], ['y', 'Up / down', 0, 100, 1]] as const).map(([key, label, min, max, step]) => {
              const value: Crop = crop || d.employee.photoCrop || NO_CROP;
              return (
                <label key={key} className="grid grid-cols-[6rem_1fr] items-center gap-2 text-xs">{label}
                  <input type="range" min={min} max={max} step={step} value={value[key]} onChange={e => setCrop({ ...value, [key]: Number(e.target.value) })} className="w-full accent-[#B45F52]" />
                </label>
              );
            })}
            {photoId && <Button small className="self-start" disabled={!crop} onClick={() => run(async () => { await hrm(`${path}/photo-crop`, 'POST', crop); state.reload(); }, 'Photo position saved')}>Save photo position</Button>}
          </div>
        )}
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <Button small disabled={!sides} onClick={() => run(() => idCardsPdf([sides!], `IDCard_${d.employee.code}.pdf`))}>Download PDF</Button>
          <Button small kind="ghost" disabled={!sides} onClick={png}>Download PNG</Button>
          <Button small kind="ghost" disabled={!sides} onClick={() => run(() => idCardsPdf([sides!], '', true))}>Print</Button>
          {admin && manage && <>
            <label className="text-xs text-ink/50">Valid until (optional) <input type="date" value={validUntil} min={new Date().toLocaleDateString('en-CA')} onChange={e => setValidUntil(e.target.value)} className="px-2 py-1 text-sm" /></label>
            <Button small kind="ghost" onClick={() => post({ validUntil }, 'New card generated')}>Regenerate</Button>
            <Button small kind="danger" onClick={async () => { if (await confirm('Revoke this ID card? Its QR code will stop verifying.')) post({ revoke: true }, 'Card revoked'); }}>Revoke</Button>
          </>}
        </div>
      </div>
    )}</Load>
  );
}
