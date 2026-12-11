import React, { useState } from 'react';
import { KeyRound, LoaderCircle, Save } from 'lucide-react';
import { changeOwnPassword } from '../utils/api';

export const PasswordChangeForm: React.FC = () => {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ error: boolean; text: string } | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage(null);
    if (newPassword.length < 8) {
      setMessage({ error: true, text: 'Kata sandi baru minimal 8 karakter.' });
      return;
    }
    if (newPassword !== confirmation) {
      setMessage({ error: true, text: 'Konfirmasi kata sandi belum sama.' });
      return;
    }
    setBusy(true);
    try {
      await changeOwnPassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmation('');
      setMessage({ error: false, text: 'Kata sandi berhasil diganti dan disimpan.' });
    } catch (error) {
      setMessage({ error: true, text: error instanceof Error ? error.message : 'Kata sandi belum berhasil diganti.' });
    } finally {
      setBusy(false);
    }
  };

  const inputClass = 'w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100';

  return (
    <form onSubmit={handleSubmit} className="ms-card max-w-3xl space-y-4 p-5">
      <div className="flex items-center gap-2.5">
        <span className="grid h-9 w-9 place-items-center rounded-xl bg-violet-100 text-violet-700"><KeyRound className="h-4 w-4"/></span>
        <div><h2 className="font-display text-base font-bold text-[#141B38]">Ganti Kata Sandi</h2><p className="text-xs text-slate-500">Perubahan tersimpan di akunmu.</p></div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="space-y-1 text-xs font-semibold text-slate-700">Kata sandi saat ini<input className={inputClass} type="password" autoComplete="current-password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required/></label>
        <label className="space-y-1 text-xs font-semibold text-slate-700">Kata sandi baru<input className={inputClass} type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required/></label>
        <label className="space-y-1 text-xs font-semibold text-slate-700">Ulangi kata sandi baru<input className={inputClass} type="password" autoComplete="new-password" minLength={8} value={confirmation} onChange={(event) => setConfirmation(event.target.value)} required/></label>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {message ? <p role="status" className={`text-xs ${message.error ? 'text-rose-700' : 'text-emerald-700'}`}>{message.text}</p> : <span className="text-xs text-slate-500">Gunakan minimal 8 karakter.</span>}
        <button type="submit" disabled={busy} className="inline-flex items-center gap-2 rounded-xl bg-[#6347F5] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#5235E4] disabled:opacity-60">{busy ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <Save className="h-4 w-4"/>}Simpan Kata Sandi</button>
      </div>
    </form>
  );
};
