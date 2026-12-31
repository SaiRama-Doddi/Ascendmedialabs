import React, { useState } from 'react';
import { Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { changePassword } from '../../services/auth';

const FIELDS = [
  { key: 'current', label: 'Current password', autoComplete: 'current-password' },
  { key: 'next', label: 'New password (at least 8 characters)', autoComplete: 'new-password' },
  { key: 'confirm', label: 'Confirm new password', autoComplete: 'new-password' },
] as const;

const ChangePassword = () => {
  const [values, setValues] = useState({ current: '', next: '', confirm: '' });
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (values.next.length < 8) return setError('New password must be at least 8 characters.');
    if (values.next !== values.confirm) return setError('New password and confirmation do not match.');
    setBusy(true);
    try {
      await changePassword(values.current, values.next); // signs out, which opens the login page
    } catch (err: any) {
      setError(err.message);
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="bg-white border border-ink/5 p-8 rounded-sm shadow-sm flex flex-col gap-4">
      <div className="flex items-center gap-2 mb-2 text-maroon border-b border-ink/5 pb-4">
        <Lock size={18} />
        <h3 className="text-base font-serif">Change admin password</h3>
      </div>

      {FIELDS.map(f => (
        <label key={f.key} className="flex flex-col gap-1.5">
          <span className="text-[10px] uppercase tracking-widest font-bold text-ink/50">{f.label}</span>
          <input
            type={show ? 'text' : 'password'}
            autoComplete={f.autoComplete}
            required
            value={values[f.key]}
            onChange={e => setValues({ ...values, [f.key]: e.target.value })}
            className="rounded-sm py-2 px-3 text-sm"
          />
        </label>
      ))}

      <button type="button" onClick={() => setShow(!show)} className="self-start flex items-center gap-1.5 text-xs font-semibold text-ink/60 hover:text-maroon cursor-pointer">
        {show ? <EyeOff size={14} /> : <Eye size={14} />} {show ? 'Hide passwords' : 'Show passwords'}
      </button>

      {error && <p role="alert" className="flex gap-2 items-center bg-red-500/10 text-red-700 text-xs p-3 rounded-sm"><AlertCircle size={15} className="shrink-0" />{error}</p>}

      <button type="submit" disabled={busy} className="bg-maroon text-white rounded-sm py-3 text-xs font-bold uppercase tracking-wider hover:bg-maroon/90 disabled:opacity-50 cursor-pointer">
        {busy ? 'Saving...' : 'Change password'}
      </button>
      <p className="text-xs text-ink/45">You will be logged out everywhere and must log in again with the new password.</p>
    </form>
  );
};

export default ChangePassword;
