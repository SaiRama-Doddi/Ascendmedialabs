import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { hrm, dateTime } from './api';
import { Button } from './ui';
import { onLive } from './live';

// api: '/me' for employees, '/admin/comms' for staff
export default function NotificationBell({ api, base }: { api: string; base: string }) {
  const [data, setData] = useState<{ rows: any[]; unread: number }>({ rows: [], unread: 0 });
  const [open, setOpen] = useState(false);
  const go = useNavigate();
  const load = () => hrm(`${api}/notifications`).then(setData).catch(() => {});
  useEffect(() => { load(); const t = setInterval(load, 60000); const off = onLive(load); return () => { clearInterval(t); off(); }; }, [api]);
  const read = (id?: number) => hrm(`${api}/notifications/read`, 'POST', { id }).then(load);
  return (
    <div className="relative">
      <button type="button" aria-label={`Notifications, ${data.unread} unread`} onClick={() => setOpen(!open)} className="relative p-2 rounded-xl border border-ink/10 bg-white cursor-pointer">
        <Bell size={18} />
        {data.unread > 0 && <span className="absolute -top-1.5 -right-1.5 min-w-5 rounded-full bg-maroon text-white text-[10px] font-bold px-1">{data.unread}</span>}
      </button>
      {open && (
        <div className="absolute right-0 mt-2 w-80 max-w-[85vw] max-h-96 overflow-y-auto bg-white border border-ink/10 rounded-2xl shadow-xl z-40">
          <div className="flex justify-between items-center px-3 py-2 border-b border-ink/8"><b className="text-sm">Notifications</b><Button small kind="ghost" onClick={() => read()}>Mark all read</Button></div>
          {!data.rows.length && <p className="text-sm text-ink/45 p-4">No notifications.</p>}
          {data.rows.map(n => (
            <button key={n.id} type="button" onClick={() => { read(n.id); setOpen(false); if (n.link) go(n.link.startsWith('manage/') ? `/employee/${n.link}` : `${base}/${n.link}`); }}
              className={`block w-full text-left px-3 py-2 border-b border-ink/5 cursor-pointer hover:bg-cream/50 ${n.read_at ? '' : 'bg-maroon/5'}`}>
              <p className="text-[13px] font-bold">{n.title}</p>
              {n.body && <p className="text-[12px] text-ink/60">{n.body}</p>}
              <p className="text-[11px] text-ink/40">{dateTime(n.created_at)}</p>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
