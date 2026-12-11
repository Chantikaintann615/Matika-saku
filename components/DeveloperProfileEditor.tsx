import React, { useEffect, useState } from 'react';
import { CheckCircle2, ImagePlus, LoaderCircle, Plus, Save, Trash2, UserRound, UsersRound } from 'lucide-react';
import { DeveloperMember, DeveloperProfile } from '../types';
import { resolveProfilePhoto } from '../utils/profilePhoto';

async function compressPhoto(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) throw new Error('Pilih file gambar seperti JPG, PNG, atau WebP.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Ukuran file maksimal 10 MB sebelum diproses.');

  const bitmap = await createImageBitmap(file);
  try {
    const maxEdge = 640;
    const initialScale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Browser tidak dapat memproses foto ini.');

    for (const scaleFactor of [1, 0.82, 0.66, 0.52]) {
      const scale = initialScale * scaleFactor;
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      context.clearRect(0, 0, canvas.width, canvas.height);
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);

      for (const quality of [0.82, 0.68, 0.54]) {
        const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', quality));
        if (blob && blob.size <= 300 * 1024) {
          return await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => typeof reader.result === 'string' ? resolve(reader.result) : reject(new Error('Foto gagal diproses.'));
            reader.onerror = () => reject(new Error('Foto gagal dibaca.'));
            reader.readAsDataURL(blob);
          });
        }
      }
    }
    throw new Error('Foto masih terlalu besar. Coba gambar yang lebih kecil.');
  } finally {
    bitmap.close();
  }
}

interface DeveloperProfileEditorProps {
  profile: DeveloperProfile;
  onSave: (profile: DeveloperProfile) => Promise<void>;
}

export const DeveloperProfileEditor: React.FC<DeveloperProfileEditorProps> = ({ profile, onSave }) => {
  const normalizedProfile = (value: DeveloperProfile): DeveloperProfile => ({
    ...value,
    groupPhotoUrl: value.groupPhotoUrl ?? '',
    members: value.members ?? [],
  });
  const [draft, setDraft] = useState(() => normalizedProfile(profile));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [processingPhoto, setProcessingPhoto] = useState(false);

  useEffect(() => setDraft(normalizedProfile(profile)), [profile]);

  const update = (field: keyof DeveloperProfile, value: string) => {
    setDraft((current) => ({ ...current, [field]: value }));
    setNotice(null);
    setError(null);
  };

  const handlePhotoFile = async (
    event: React.ChangeEvent<HTMLInputElement>,
    savePhoto: (photo: string) => void
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setProcessingPhoto(true);
    setPhotoError(null);
    try {
      const imageData = await compressPhoto(file);
      savePhoto(imageData);
    } catch (photoProblem) {
      setPhotoError(photoProblem instanceof Error ? photoProblem.message : 'Foto gagal diproses.');
    } finally {
      setProcessingPhoto(false);
    }
  };

  const updateMember = (id: string, field: keyof DeveloperMember, value: string) => {
    setDraft((current) => ({
      ...current,
      members: current.members.map((member) => member.id === id ? { ...member, [field]: value } : member),
    }));
    setNotice(null);
    setError(null);
  };

  const addMember = () => {
    if (draft.members.length >= 8) return;
    const id = typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID()
      : `member-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
    const member: DeveloperMember = { id, name: '', title: '', bio: '', photoUrl: '' };
    setDraft((current) => ({ ...current, members: [...current.members, member] }));
    setNotice(null);
    setError(null);
  };

  const removeMember = (id: string) => {
    setDraft((current) => ({ ...current, members: current.members.filter((member) => member.id !== id) }));
    setNotice(null);
    setError(null);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    setSaving(true);
    setNotice(null);
    setError(null);
    try {
      await onSave(draft);
      setNotice('Profil pengembang berhasil diperbarui di semua halaman.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Profil belum berhasil disimpan.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass = 'ms-form-input';
  const groupPhotoPreview = resolveProfilePhoto(draft.groupPhotoUrl);

  return (
    <section className="ms-card ms-card-interactive overflow-hidden">
      <div className="bg-gradient-to-r from-[#31219A] via-[#6347F5] to-[#19B8C9] p-5 sm:p-7 text-white">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25"><UsersRound className="h-6 w-6" /></span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-100">Identitas aplikasi</p>
            <h2 className="font-display text-xl font-extrabold sm:text-2xl">Profil Pengembang</h2>
          </div>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">Informasi ini tampil pada tombol Profil Pengembang di seluruh halaman Matika Saku.</p>
      </div>

      <form onSubmit={handleSave} className="grid gap-4 p-5 sm:grid-cols-2 sm:p-7">
        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          Nama tim
          <input className={inputClass} required maxLength={100} value={draft.name} onChange={(event) => update('name', event.target.value)} />
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          Keterangan tim
          <input className={inputClass} required maxLength={120} value={draft.title} onChange={(event) => update('title', event.target.value)} />
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-700 sm:col-span-2">
          Cerita tentang tim
          <textarea className={`${inputClass} min-h-28 resize-y`} maxLength={600} value={draft.bio} onChange={(event) => update('bio', event.target.value)} placeholder="Ceritakan tujuan atau proses membuat Matika Saku..." />
          <span className="block text-right font-normal text-slate-400">{draft.bio.length}/600</span>
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          Email kontak
          <input className={inputClass} type="email" maxLength={254} value={draft.email} onChange={(event) => update('email', event.target.value)} placeholder="nama@email.com" />
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          Situs web
          <input className={inputClass} type="url" maxLength={300} value={draft.website} onChange={(event) => update('website', event.target.value)} placeholder="https://..." />
        </label>
        <label className="space-y-1.5 text-xs font-semibold text-slate-700">
          Instagram (tautan atau @username)
          <input className={inputClass} maxLength={160} value={draft.instagram} onChange={(event) => update('instagram', event.target.value)} placeholder="@username" />
        </label>
        <div className="space-y-2 text-xs font-semibold text-slate-700">
          <label htmlFor="developer-group-photo" className="block">Foto kelompok</label>
          <label htmlFor="developer-group-photo" className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-violet-300 bg-violet-50 px-4 text-violet-800 hover:bg-violet-100">
            {processingPhoto ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
            {processingPhoto ? 'Memproses foto...' : 'Pilih foto kelompok'}
          </label>
          <input id="developer-group-photo" type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => void handlePhotoFile(event, (photo) => update('groupPhotoUrl', photo))} />
          <p className="font-normal leading-relaxed text-slate-500">Foto kelompok tampil di bagian atas profil. JPG, PNG, atau WebP; maksimal 10 MB sebelum diproses.</p>
          {photoError && <p role="alert" className="font-semibold text-rose-700">{photoError}</p>}
          {groupPhotoPreview && (
            <div className="flex items-center gap-3 pt-1">
              <img src={groupPhotoPreview} alt="Pratinjau foto kelompok" className="h-20 w-28 rounded-xl border border-slate-200 object-cover" />
              <button type="button" onClick={() => update('groupPhotoUrl', '')} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" />Hapus foto</button>
            </div>
          )}
        </div>

        <div className="space-y-4 sm:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-base font-extrabold text-[#141B38]">Anggota pengembang</h3>
              <p className="mt-1 text-xs font-normal text-slate-500">Tambahkan nama, peran, cerita singkat, dan foto masing-masing anggota (maksimal 8 orang).</p>
            </div>
            <button type="button" onClick={addMember} disabled={draft.members.length >= 8} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-violet-200 bg-violet-50 px-3.5 text-xs font-bold text-violet-800 hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50">
              <Plus className="h-4 w-4" />Tambah anggota
            </button>
          </div>

          {draft.members.length === 0 && (
            <p className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-xs font-normal text-slate-500">Belum ada anggota. Tekan “Tambah anggota” untuk mulai mengisi profil tim.</p>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            {draft.members.map((member, index) => {
              const memberPhoto = resolveProfilePhoto(member.photoUrl);
              const photoInputId = `developer-member-photo-${member.id}`;
              return (
                <article key={member.id} className="space-y-3 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h4 className="text-sm font-bold text-[#141B38]">Anggota {index + 1}</h4>
                    <button type="button" onClick={() => removeMember(member.id)} className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"><Trash2 className="h-3.5 w-3.5" />Hapus</button>
                  </div>
                  <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
                    Nama
                    <input className={inputClass} required maxLength={100} value={member.name} onChange={(event) => updateMember(member.id, 'name', event.target.value)} placeholder="Nama anggota" />
                  </label>
                  <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
                    Peran
                    <input className={inputClass} required maxLength={120} value={member.title} onChange={(event) => updateMember(member.id, 'title', event.target.value)} placeholder="Contoh: Desainer pembelajaran" />
                  </label>
                  <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
                    Cerita singkat (opsional)
                    <textarea className={`${inputClass} min-h-20 resize-y`} maxLength={300} value={member.bio} onChange={(event) => updateMember(member.id, 'bio', event.target.value)} placeholder="Kontribusi anggota dalam proyek ini" />
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    <input id={photoInputId} type="file" accept="image/png,image/jpeg,image/webp" className="sr-only" onChange={(event) => void handlePhotoFile(event, (photo) => updateMember(member.id, 'photoUrl', photo))} />
                    <label htmlFor={photoInputId} className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-dashed border-violet-300 bg-white px-3 text-xs font-semibold text-violet-800 hover:bg-violet-50">
                      {processingPhoto ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}
                      Pilih foto
                    </label>
                    {memberPhoto && <img src={memberPhoto} alt={`Pratinjau ${member.name || 'anggota'}`} className="h-12 w-12 rounded-full border border-slate-200 object-cover" />}
                    {memberPhoto && <button type="button" onClick={() => updateMember(member.id, 'photoUrl', '')} className="text-xs font-semibold text-rose-700 hover:underline">Hapus foto</button>}
                  </div>
                </article>
              );
            })}
          </div>
          {photoError && <p role="alert" className="text-xs font-semibold text-rose-700">{photoError}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-1 sm:col-span-2">
          <button type="submit" disabled={saving} className="ms-button-primary">
            {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            {saving ? 'Menyimpan...' : 'Simpan Profil'}
          </button>
          {notice && <span role="status" className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700"><CheckCircle2 className="h-4 w-4" />{notice}</span>}
          {error && <span role="alert" className="text-xs font-semibold text-rose-700">{error}</span>}
        </div>
      </form>
    </section>
  );
};
