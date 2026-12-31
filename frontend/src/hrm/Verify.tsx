// Public page opened by the QR code on an ID card. Shows only the minimum.
import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { BadgeCheck, BadgeX } from 'lucide-react';
import { hrm } from './api';

export default function Verify() {
  const { token } = useParams();
  const [data, setData] = useState<any>(null);
  useEffect(() => { hrm(`/public/verify/${encodeURIComponent(token!)}`).then(setData).catch(e => setData({ error: e.message })); }, [token]);
  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl shadow-xl p-8 w-full max-w-sm text-center">
        {!data ? <p>Checking…</p> : data.error ? <p className="text-red-600">{data.error}</p> : data.valid ? <>
          <BadgeCheck size={52} className="mx-auto text-emerald-600" /><h1 className="text-xl font-bold mt-2">Valid employee</h1>
          <p className="text-2xl font-bold mt-4">{data.name}</p><p className="text-maroon font-semibold">{data.designation}</p><p className="text-sm text-ink/55">{data.department}</p>
          <p className="mt-3 text-sm">{data.code} · {data.company}</p>
        </> : <><BadgeX size={52} className="mx-auto text-red-600" /><h1 className="text-xl font-bold mt-2">Not a valid ID card</h1><p className="text-sm text-ink/55 mt-2">This card is not recognised or is no longer active{data.company ? ` at ${data.company}` : ''}.</p></>}
      </div>
    </div>
  );
}
