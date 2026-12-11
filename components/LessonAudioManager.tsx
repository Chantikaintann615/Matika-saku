import React, { useEffect, useMemo, useState } from 'react';
import { AudioLines, CheckCircle2, Headphones, LoaderCircle, Music2, Trash2, Upload } from 'lucide-react';
import { LESSONS } from '../data/curriculum';
import { deleteLessonAudio, getLessonAudios, getLessonContentOverrides, LessonAudioInfo, uploadLessonAudio } from '../utils/api';
import { LessonContentOverride } from '../types';

const ACCEPTED_AUDIO = new Set(['audio/mpeg', 'audio/mp4', 'audio/wav', 'audio/ogg', 'audio/webm']);

function formatBytes(bytes: number): string {
  return bytes < 1024 * 1024 ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export const LessonAudioManager: React.FC = () => {
  const [selectedLessonId, setSelectedLessonId] = useState(LESSONS[0]?.id ?? '');
  const [file, setFile] = useState<File | null>(null);
  const [audios, setAudios] = useState<LessonAudioInfo[]>([]);
  const [lessonOverrides, setLessonOverrides] = useState<Record<string, LessonContentOverride>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedLesson = LESSONS.find((lesson) => lesson.id === selectedLessonId) ?? LESSONS[0];
  const audioByLesson = useMemo(() => new Map(audios.map((audio) => [audio.lessonId, audio])), [audios]);
  const selectedAudio = audioByLesson.get(selectedLessonId);

  const refresh = async () => {
    setLoading(true);
    try {
      setAudios(await getLessonAudios());
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Daftar audio belum dapat dimuat.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void refresh();
    void getLessonContentOverrides().then(setLessonOverrides).catch(() => {});
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nextFile = event.target.files?.[0] ?? null;
    event.target.value = '';
    setNotice(null);
    setError(null);
    if (!nextFile) return;
    if (!ACCEPTED_AUDIO.has(nextFile.type)) {
      setFile(null);
      setError('Pilih file audio MP3, M4A, WAV, OGG, atau WebM.');
      return;
    }
    if (nextFile.size > 12 * 1024 * 1024) {
      setFile(null);
      setError('Ukuran audio maksimal 12 MB.');
      return;
    }
    setFile(nextFile);
  };

  const handleUpload = async () => {
    if (!file || !selectedLesson) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await uploadLessonAudio(selectedLesson.id, file);
      setFile(null);
      await refresh();
      setNotice(`Audio untuk “${selectedLesson.title}” berhasil disimpan.`);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Audio belum berhasil diunggah.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedLesson || !selectedAudio) return;
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await deleteLessonAudio(selectedLesson.id);
      await refresh();
      setNotice('Audio materi dihapus. Siswa akan tetap dapat memakai pembaca otomatis.');
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : 'Audio belum berhasil dihapus.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="ms-card ms-card-interactive overflow-hidden">
      <div className="bg-gradient-to-r from-[#31219A] via-[#6347F5] to-[#19B8C9] p-5 text-white sm:p-7">
        <div className="flex items-center gap-3">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/25"><AudioLines className="h-6 w-6" /></span>
          <div><p className="text-xs font-semibold uppercase tracking-[0.16em] text-cyan-100">Belajar dengan mendengar</p><h2 className="font-display text-xl font-extrabold sm:text-2xl">Audio Materi</h2></div>
        </div>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/85">Unggah narasi audio untuk tiap materi. Siswa dapat memutar rekaman; materi yang belum punya rekaman tetap bisa dibacakan otomatis.</p>
      </div>

      <div className="grid gap-5 p-5 lg:grid-cols-[minmax(0,1fr)_minmax(18rem,.85fr)] lg:p-7">
        <div className="space-y-4">
          <label className="block space-y-1.5 text-xs font-semibold text-slate-700">
            Pilih materi
            <select className="ms-form-input" value={selectedLessonId} onChange={(event) => { setSelectedLessonId(event.target.value); setFile(null); setError(null); setNotice(null); }}>
              {LESSONS.map((lesson) => <option key={lesson.id} value={lesson.id}>{lessonOverrides[lesson.id]?.title || lesson.title}</option>)}
            </select>
          </label>

          <div className="rounded-2xl border border-violet-100 bg-violet-50/70 p-4">
            <div className="flex items-center gap-2 text-sm font-bold text-violet-900"><Music2 className="h-4 w-4" />{selectedAudio ? 'Audio sudah tersedia' : 'Belum ada audio rekaman'}</div>
            {selectedAudio ? <p className="mt-1 text-xs text-violet-800">{selectedAudio.originalName} · {formatBytes(selectedAudio.sizeBytes)}</p> : <p className="mt-1 text-xs leading-relaxed text-violet-800">Pilih rekaman narasi untuk materi ini. Pemutar suara otomatis tetap tersedia sampai kamu menambahkan rekaman.</p>}
          </div>

          <label htmlFor="lesson-audio-file" className="block space-y-1.5 text-xs font-semibold text-slate-700">
            {selectedAudio ? 'Ganti rekaman audio' : 'Pilih file audio'}
            <input id="lesson-audio-file" className="ms-form-input file:mr-3 file:rounded-lg file:border-0 file:bg-violet-100 file:px-3 file:py-2 file:text-xs file:font-bold file:text-violet-800" type="file" accept="audio/mpeg,audio/mp4,audio/wav,audio/ogg,audio/webm,.mp3,.m4a,.wav,.ogg,.webm" onChange={handleFileChange} />
          </label>
          <p className="text-xs leading-relaxed text-slate-500">MP3 disarankan. Maksimal 12 MB per materi. Audio disimpan di database dan dapat diputar pada perangkat siswa.</p>

          {file && <div className="rounded-xl bg-slate-50 px-3 py-2 text-xs text-slate-600">Siap diunggah: <strong>{file.name}</strong> · {formatBytes(file.size)}</div>}
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" disabled={!file || saving} onClick={() => void handleUpload()} className="ms-button-primary">
              {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {saving ? 'Menyimpan...' : 'Simpan Audio'}
            </button>
            {selectedAudio && <button type="button" disabled={saving} onClick={() => void handleDelete()} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-rose-200 px-4 text-xs font-bold text-rose-700 hover:bg-rose-50"><Trash2 className="h-4 w-4" />Hapus</button>}
          </div>
          {notice && <p role="status" className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-700"><CheckCircle2 className="h-4 w-4" />{notice}</p>}
          {error && <p role="alert" className="text-xs font-semibold text-rose-700">{error}</p>}
        </div>

        <aside className="rounded-2xl bg-gradient-to-br from-cyan-50 to-violet-50 p-5">
          <div className="flex items-center gap-2 font-display text-sm font-extrabold text-[#141B38]"><Headphones className="h-4 w-4 text-violet-600" />Daftar audio</div>
          {loading ? <div className="mt-4 flex items-center gap-2 text-xs text-slate-500"><LoaderCircle className="h-4 w-4 animate-spin" />Memuat daftar...</div> : (
            <ul className="mt-3 space-y-2">
              {LESSONS.map((lesson) => {
                const audio = audioByLesson.get(lesson.id);
                return <li key={lesson.id} className="flex items-center justify-between gap-3 rounded-xl bg-white/80 px-3 py-2.5 text-xs">
                  <span className="min-w-0 truncate font-medium text-slate-700">{lessonOverrides[lesson.id]?.title || lesson.title}</span>
                  <span className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-bold ${audio ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>{audio ? 'Ada' : 'Otomatis'}</span>
                </li>;
              })}
            </ul>
          )}
        </aside>
      </div>
    </section>
  );
};
