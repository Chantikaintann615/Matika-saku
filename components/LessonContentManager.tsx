import React, { useEffect, useMemo, useState } from 'react';
import { LESSONS, TOPICS, WORKED_EXAMPLES } from '../data/curriculum';
import { LessonContentOverride } from '../types';
import { deleteLessonContentOverride, deleteLessonVideo, getLessonContentOverrides, getLessonVideos, LessonVideoInfo, saveLessonContentOverride, uploadLessonVideo } from '../utils/api';
import { BookOpen, CheckCircle2, Film, LoaderCircle, RotateCcw, Save, Trash2, Upload, Video } from 'lucide-react';

function defaultsFor(lessonId: string): LessonContentOverride {
  const lesson = LESSONS.find((item) => item.id === lessonId) || LESSONS[0];
  const topic = TOPICS.find((item) => item.id === lesson.topicId);
  const example = WORKED_EXAMPLES.find((item) => item.id === lesson.linkedExampleId);
  const concept = lesson.conceptSummary[0];
  return {
    title: lesson.title,
    subtitle: lesson.subtitle,
    objectives: lesson.objectives,
    coreHeading: lesson.conceptSummary.map((item) => item.heading).join(' · ') || 'Materi inti',
    coreContent: lesson.conceptSummary.map((item) => `${item.heading}\n${item.body}\n${item.keyTakeaway}`).join('\n\n'),
    formula: lesson.conceptSummary.map((item) => item.formula).filter(Boolean).join('\n'),
    exampleTitle: example?.title || 'Contoh soal',
    exampleQuestion: example?.question || '',
    exampleSteps: example?.steps.map((step) => `${step.title}: ${step.content}${step.math ? ` (${step.math})` : ''}`) || [],
    conclusion: lesson.conceptSummary.map((item) => item.keyTakeaway).join('\n'),
    videoTitle: topic?.videoTitle || `Video pembelajaran ${topic?.title || ''}`,
    videoUrl: topic?.videoUrl || '',
  };
}

function youtubeEmbedUrl(raw: string): string {
  if (!raw.trim()) return '';
  const url = new URL(raw.trim());
  const host = url.hostname.toLowerCase();
  const validHosts = ['youtube.com', 'www.youtube.com', 'youtube-nocookie.com', 'www.youtube-nocookie.com', 'youtu.be', 'www.youtu.be'];
  if (url.protocol !== 'https:' || !validHosts.includes(host)) throw new Error('Gunakan tautan video YouTube yang diawali https://.');
  const id = host.includes('youtu.be')
    ? url.pathname.split('/').filter(Boolean)[0]
    : url.pathname.startsWith('/embed/')
    ? url.pathname.split('/')[2]
    : url.searchParams.get('v');
  if (!id || !/^[\w-]{6,20}$/.test(id)) throw new Error('Tautan YouTube belum berisi ID video yang valid.');
  return `https://www.youtube-nocookie.com/embed/${id}`;
}

const fieldClass = 'mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-[#141B38] outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100';
const labelClass = 'block text-xs font-bold text-slate-700';

export const LessonContentManager: React.FC = () => {
  const [selectedId, setSelectedId] = useState(LESSONS[0]?.id || '');
  const [overrides, setOverrides] = useState<Record<string, LessonContentOverride>>({});
  const [form, setForm] = useState<LessonContentOverride>(() => defaultsFor(LESSONS[0]?.id || ''));
  const [videos, setVideos] = useState<LessonVideoInfo[]>([]);
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoSaving, setVideoSaving] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const selectedLesson = LESSONS.find((item) => item.id === selectedId) || LESSONS[0];
  const hasOverride = Boolean(overrides[selectedId]);
  const selectedVideo = videos.find((video) => video.lessonId === selectedId);
  const groupedLessons = useMemo(() => TOPICS.map((topic) => ({ topic, lessons: LESSONS.filter((lesson) => lesson.topicId === topic.id) })), []);

  useEffect(() => {
    let active = true;
    getLessonContentOverrides().then((data) => {
      if (active) setOverrides(data);
    }).catch((error) => {
      if (active) setNotice({ type: 'error', text: error instanceof Error ? error.message : 'Materi belum dapat dimuat.' });
    }).finally(() => { if (active) setLoading(false); });
    getLessonVideos().then((data) => { if (active) setVideos(data); }).catch(() => {});
    return () => { active = false; };
  }, []);

  useEffect(() => {
    setForm(overrides[selectedId] || defaultsFor(selectedId));
    setNotice(null);
  }, [selectedId, overrides]);

  const update = <K extends keyof LessonContentOverride>(key: K, value: LessonContentOverride[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const chooseVideo = (file: File | null) => {
    setVideoFile(null);
    setNotice(null);
    if (!file) return;
    if (!['video/mp4', 'video/webm'].includes(file.type)) {
      setNotice({ type: 'error', text: 'Pilih video MP4 atau WebM.' });
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setNotice({ type: 'error', text: 'Ukuran video maksimal 25 MB.' });
      return;
    }
    setVideoFile(file);
  };

  const uploadVideo = async () => {
    if (!videoFile) return;
    setVideoSaving(true);
    setNotice(null);
    try {
      await uploadLessonVideo(selectedId, videoFile);
      setVideos(await getLessonVideos());
      setVideoFile(null);
      setNotice({ type: 'success', text: 'Video berhasil diunggah. Video ini akan diputar sebagai pengganti YouTube untuk subbab ini.' });
    } catch (error) {
      setNotice({ type: 'error', text: error instanceof Error ? error.message : 'Video belum berhasil diunggah.' });
    } finally {
      setVideoSaving(false);
    }
  };

  const removeVideo = async () => {
    setVideoSaving(true);
    setNotice(null);
    try {
      await deleteLessonVideo(selectedId);
      setVideos(await getLessonVideos());
      setNotice({ type: 'success', text: 'Video unggahan dihapus. Jika ada tautan YouTube, video YouTube akan digunakan kembali.' });
    } catch (error) {
      setNotice({ type: 'error', text: error instanceof Error ? error.message : 'Video belum berhasil dihapus.' });
    } finally {
      setVideoSaving(false);
    }
  };

  const save = async () => {
    setSaving(true); setNotice(null);
    try {
      const content: LessonContentOverride = {
        ...form,
        objectives: form.objectives.map((item) => item.trim()).filter(Boolean),
        exampleSteps: form.exampleSteps.map((item) => item.trim()).filter(Boolean),
        videoUrl: youtubeEmbedUrl(form.videoUrl),
      };
      await saveLessonContentOverride(selectedId, content);
      setOverrides((current) => ({ ...current, [selectedId]: content }));
      setNotice({ type: 'success', text: 'Materi berhasil disimpan. Perubahan tampil untuk siswa.' });
    } catch (error) {
      setNotice({ type: 'error', text: error instanceof Error ? error.message : 'Materi belum berhasil disimpan.' });
    } finally { setSaving(false); }
  };

  const reset = async () => {
    if (!hasOverride) return;
    setSaving(true); setNotice(null);
    try {
      await deleteLessonContentOverride(selectedId);
      setOverrides((current) => { const next = { ...current }; delete next[selectedId]; return next; });
      setNotice({ type: 'success', text: 'Materi dikembalikan ke isi bawaan aplikasi.' });
    } catch (error) {
      setNotice({ type: 'error', text: error instanceof Error ? error.message : 'Materi belum berhasil direset.' });
    } finally { setSaving(false); }
  };

  if (loading) return <div className="ms-card p-8 text-center text-sm text-slate-500">Memuat daftar materi…</div>;

  return <div className="space-y-5">
    <header className="ms-hero-gradient rounded-3xl p-5 text-white sm:p-7">
      <div className="flex items-center gap-3"><span className="grid h-11 w-11 place-items-center rounded-2xl bg-white/15"><BookOpen className="h-5 w-5"/></span><div><h1 className="font-display text-xl font-extrabold sm:text-2xl">Kelola Materi</h1><p className="mt-1 text-sm text-white/80">Atur teks pelajaran, contoh, video, dan audio siswa dari sini.</p></div></div>
      <p className="mt-4 rounded-xl bg-white/10 p-3 text-xs leading-relaxed">Audio rekaman diatur melalui menu <strong>Audio Materi</strong>. Perubahan teks dan video disimpan ke database dan berlaku untuk semua siswa.</p>
    </header>

    <section className="ms-card space-y-5 p-5 sm:p-6">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end">
        <label className={labelClass}>Pilih subbab<select className={fieldClass} value={selectedId} onChange={(event) => setSelectedId(event.target.value)}>{groupedLessons.map(({ topic, lessons }) => <optgroup key={topic.id} label={topic.title}>{lessons.map((lesson) => <option key={lesson.id} value={lesson.id}>{lesson.title}</option>)}</optgroup>)}</select></label>
        <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-bold ${hasOverride ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-600'}`}>{hasOverride ? <CheckCircle2 className="h-3.5 w-3.5"/> : <BookOpen className="h-3.5 w-3.5"/>}{hasOverride ? 'Sudah disesuaikan' : 'Isi bawaan'}</span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className={labelClass}>Judul subbab<input className={fieldClass} maxLength={160} value={form.title} onChange={(event) => update('title', event.target.value)}/></label>
        <label className={labelClass}>Deskripsi singkat<input className={fieldClass} maxLength={300} value={form.subtitle} onChange={(event) => update('subtitle', event.target.value)}/></label>
      </div>
      <label className={labelClass}>Capaian pembelajaran (satu capaian per baris)<textarea className={fieldClass} rows={4} value={form.objectives.join('\n')} onChange={(event) => update('objectives', event.target.value.split('\n'))}/></label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className={labelClass}>Judul materi inti<input className={fieldClass} value={form.coreHeading} onChange={(event) => update('coreHeading', event.target.value)}/></label>
        <label className={labelClass}>Rumus-rumus penting<textarea className={fieldClass} rows={3} placeholder="Satu rumus per baris; kosongkan jika tidak ada." value={form.formula} onChange={(event) => update('formula', event.target.value)}/></label>
      </div>
      <label className={labelClass}>Penjelasan materi inti<textarea className={fieldClass} rows={6} maxLength={6000} value={form.coreContent} onChange={(event) => update('coreContent', event.target.value)}/></label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className={labelClass}>Judul contoh soal<input className={fieldClass} value={form.exampleTitle} onChange={(event) => update('exampleTitle', event.target.value)}/></label>
        <label className={labelClass}>Pertanyaan contoh soal<input className={fieldClass} value={form.exampleQuestion} onChange={(event) => update('exampleQuestion', event.target.value)}/></label>
      </div>
      <label className={labelClass}>Langkah penyelesaian (satu langkah per baris)<textarea className={fieldClass} rows={5} value={form.exampleSteps.join('\n')} onChange={(event) => update('exampleSteps', event.target.value.split('\n'))}/></label>
      <label className={labelClass}>Kesimpulan subbab<textarea className={fieldClass} rows={3} value={form.conclusion} onChange={(event) => update('conclusion', event.target.value)}/></label>
      <div className="grid gap-4 md:grid-cols-2">
        <label className={labelClass}>Judul video<input className={fieldClass} maxLength={200} value={form.videoTitle} onChange={(event) => update('videoTitle', event.target.value)}/></label>
        <label className={labelClass}>Tautan YouTube<input className={fieldClass} type="url" placeholder="https://youtu.be/..." value={form.videoUrl} onChange={(event) => update('videoUrl', event.target.value)}/></label>
      </div>
      <div className="space-y-3 rounded-2xl border border-violet-100 bg-violet-50/60 p-4">
        <div className="flex items-center gap-2 text-sm font-bold text-violet-950"><Film className="h-4 w-4"/>Atau unggah video dari perangkat</div>
        <p className="text-xs leading-relaxed text-slate-600">Format MP4 atau WebM, maksimal 25 MB. Video unggahan akan diprioritaskan di halaman siswa; tautan YouTube tetap tersimpan dan digunakan jika video unggahan dihapus.</p>
        {selectedVideo && <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-white p-3 text-xs"><span className="min-w-0 truncate font-semibold text-slate-700">Video tersimpan: {selectedVideo.originalName} ({(selectedVideo.sizeBytes / 1024 / 1024).toFixed(1)} MB)</span><button type="button" onClick={() => void removeVideo()} disabled={videoSaving} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-bold text-rose-700 hover:bg-rose-50 disabled:opacity-50"><Trash2 className="h-3.5 w-3.5"/>Hapus video</button></div>}
        <div className="flex flex-wrap items-center gap-3"><input type="file" accept="video/mp4,video/webm,.mp4,.webm" onChange={(event) => { chooseVideo(event.target.files?.[0] || null); event.target.value = ''; }} className="block max-w-full text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-white file:px-3 file:py-2 file:text-xs file:font-bold file:text-violet-800"/><button type="button" onClick={() => void uploadVideo()} disabled={!videoFile || videoSaving} className="inline-flex items-center gap-2 rounded-xl bg-violet-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-800 disabled:opacity-50">{videoSaving ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <Upload className="h-4 w-4"/>}{selectedVideo ? 'Ganti video' : 'Unggah video'}</button></div>
        {videoFile && <p className="text-xs text-slate-600">Dipilih: {videoFile.name} · {(videoFile.size / 1024 / 1024).toFixed(1)} MB</p>}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
        <p className="flex items-center gap-2 text-xs text-slate-500"><Video className="h-4 w-4 text-violet-600"/>Pilih YouTube atau unggah video MP4/WebM.</p>
        <div className="flex gap-2"><button type="button" onClick={reset} disabled={!hasOverride || saving} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"><RotateCcw className="h-4 w-4"/>Kembalikan bawaan</button><button type="button" onClick={save} disabled={saving} className="inline-flex items-center gap-2 rounded-xl bg-[#6347F5] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#5235E4] disabled:opacity-60">{saving ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <Save className="h-4 w-4"/>}Simpan Materi</button></div>
      </div>
      {notice && <p role="status" className={`rounded-xl p-3 text-sm ${notice.type === 'success' ? 'bg-emerald-50 text-emerald-800' : 'bg-rose-50 text-rose-700'}`}>{notice.text}</p>}
      {selectedLesson && <p className="text-[11px] text-slate-400">Audio subbab ini bisa diunggah atau diganti pada tab Audio Materi. {selectedVideo ? 'Video unggahan tersimpan.' : form.videoUrl ? 'Video YouTube sudah ditautkan.' : 'Belum ada video.'}</p>}
    </section>
  </div>;
};
