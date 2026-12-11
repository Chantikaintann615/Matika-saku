import React, { useEffect, useState } from 'react';
import { LESSONS, TOPICS, WORKED_EXAMPLES } from '../data/curriculum';
import { AppProgressState, LessonContentOverride, PageId, SolidType, TopicId } from '../types';
import { getTopicCompletionPercent } from '../utils/storage';
import { getLessonContentOverrides, hasLessonAudio, hasLessonVideo } from '../utils/api';
import { normalizeAiMath } from '../utils/normalizeAiMath';
import { GeometryDiagram } from './GeometryDiagrams';
import {
  CongruenceSandbox,
  InteractiveVideoPlayer,
  SolidCalculatorSandbox,
} from './LessonInteractiveSandboxes';
import { SPLDVGraph } from './SPLDVGraph';
import { SPLDVStory } from './SPLDVStory';
import { SimilaritySandbox } from './SimilaritySandbox';
import { SakuMascot } from './SakuMascot';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileText,
  Headphones,
  Pause,
  Play,
  Square,
  Target,
  Volume2,
} from 'lucide-react';

interface TopicsPageProps {
  progress: AppProgressState;
  onSelectTopic: (topicId: TopicId, lessonId?: string) => void;
  onBack: () => void;
}

function makeNarrationFriendly(text: string): string {
  return normalizeAiMath(text)
    .replace(/Δ\s*([A-Z]{2,3})/g, 'segitiga $1')
    .replace(/∠\s*([A-Z])/g, 'sudut $1')
    .replace(/([A-Za-z0-9]+)\s*≅\s*([A-Za-z0-9]+)/g, '$1 kongruen dengan $2')
    .replace(/≅/g, 'sama bentuk dan ukurannya')
    .replace(/⟺/g, 'jika dan hanya jika')
    .replace(/~/g, 'sebangun')
    .replace(/√/g, 'akar dari ')
    .replace(/≤/g, 'kurang dari atau sama dengan')
    .replace(/≥/g, 'lebih dari atau sama dengan')
    .replace(/≠/g, 'tidak sama dengan')
    .replace(/=/g, ' sama dengan ')
    .replace(/&/g, ' dan ')
    .replace(/\bSSS\b/g, 'sisi-sisi-sisi')
    .replace(/\bSAS\b/g, 'sisi-sudut-sisi')
    .replace(/\bASA\b/g, 'sudut-sisi-sudut')
    .replace(/\bAAS\b/g, 'sudut-sudut-sisi')
    .replace(/\bAAA\b/g, 'sudut-sudut-sudut')
    .replace(/\bSSA\b/g, 'sisi-sisi-sudut')
    .replace(/\bkorespondensi\b/gi, 'pasangan yang bersesuaian')
    .replace(/\bkriteria\b/gi, 'syarat')
    .replace(/\bdeduktif\b/gi, 'berdasarkan alasan yang runtut')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export const TopicsPage: React.FC<TopicsPageProps> = ({
  progress,
  onSelectTopic,
  onBack,
}) => {
  const [activeTab, setActiveTab] = useState<'all' | TopicId>('all');
  const [lessonTitles, setLessonTitles] = useState<Record<string, LessonContentOverride>>({});

  useEffect(() => {
    let active = true;
    void getLessonContentOverrides().then((overrides) => { if (active) setLessonTitles(overrides); }).catch(() => {});
    return () => { active = false; };
  }, []);

  const visibleTopics = TOPICS.filter(
    (t) => activeTab === 'all' || t.id === activeTab
  );

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Curved Violet Header with Segmented Filter */}
      <div className="ms-hero-gradient text-white rounded-3xl p-5 sm:p-7 shadow-md space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
              aria-label="Kembali"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <h1 className="font-display font-extrabold text-xl sm:text-2xl">
                Materi Belajar
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100">
                Pilih topik utama untuk menjalani jalur belajar interaktif.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1 p-1 bg-white/15 rounded-xl">
            {(
              [{ id: 'all' as const, label: 'Semua Materi' }, ...TOPICS.map((topic) => ({ id: topic.id, label: topic.title }))]
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  activeTab === tab.id
                    ? 'bg-white text-[#6347F5] shadow-xs'
                    : 'text-white/90 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {visibleTopics.map((topic) => {
          const pct = getTopicCompletionPercent(progress, topic.id);
          const topicLessons = LESSONS.filter((l) => l.topicId === topic.id);
          const nextLesson =
            topicLessons.find((l) => !progress.completedLessonIds.includes(l.id)) ||
            topicLessons[0];

          return (
            <div
              key={topic.id}
              className="ms-card overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
            >
              <div className="relative h-48 sm:h-52 bg-[#0F2547] overflow-hidden">
                <img
                  src={topic.heroImage}
                  alt={topic.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#141B38]/90 via-[#141B38]/30 to-transparent" />
                <div className="absolute bottom-4 left-5 right-5 text-white">
                  <div className="text-xs text-sky-200">{topic.subtitle}</div>
                  <h2 className="font-display font-extrabold text-2xl mt-0.5">
                    {topic.title}
                  </h2>
                </div>
              </div>

              <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-5">
                <div className="space-y-4">
                  <p className="text-sm text-slate-600 leading-relaxed">
                    {topic.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-[#6347F5]" />
                      Estimasi {topic.estimatedTime}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums font-semibold text-[#141B38]">
                      {topicLessons.filter((l) => progress.completedLessonIds.includes(l.id)).length}/
                      {topicLessons.length} Modul Selesai
                    </span>
                  </div>

                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between text-xs mb-1.5">
                      <span className="font-semibold text-[#141B38]">Tingkat Penyelesaian</span>
                      <span className="font-mono font-bold text-[#6347F5] tabular-nums">{pct}%</span>
                    </div>
                    <div className="h-2.5 bg-[#EEF2FF] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#6347F5] to-[#06B6D4] rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>

                  {/* Sub-modules interactive rows */}
                  <div className="space-y-2 pt-1">
                    {topic.id === 'spldv' && <h3 className="px-1 pb-1 text-xs font-bold uppercase tracking-wider text-[#6347F5]">Daftar Subbab SPLDV</h3>}
                    {topicLessons.map((lesson) => {
                      const done = progress.completedLessonIds.includes(lesson.id);
                      return (
                        <button
                          key={lesson.id}
                          type="button"
                          onClick={() => onSelectTopic(topic.id, lesson.id)}
                          className="w-full px-3.5 py-3 rounded-2xl bg-[#F5F6FC] hover:bg-indigo-50/70 border border-slate-200/70 text-left flex items-center justify-between gap-3 transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0 text-[#6347F5]">
                              <BookOpen className="h-4 w-4" />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs sm:text-sm font-semibold text-[#141B38] truncate">
                                {lessonTitles[lesson.id]?.title || lesson.title}
                              </div>
                              <div className="text-[11px] text-slate-500">
                                {lesson.durationMinutes} menit
                              </div>
                            </div>
                          </div>
                          {done ? (
                            <span className="w-6 h-6 rounded-full bg-emerald-500 text-white flex items-center justify-center shrink-0">
                              <CheckCircle2 className="w-4 h-4" />
                            </span>
                          ) : (
                            <ArrowRight className="w-4 h-4 text-[#6347F5] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectTopic(topic.id, nextLesson?.id)}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#6347F5] text-white text-sm font-bold hover:bg-[#5235E4] shadow-md shadow-[#6347F5]/20 transition-all flex items-center justify-center gap-2 cursor-pointer"
                >
                  <BookOpen className="w-4 h-4" />
                  <span>
                    {pct > 0 && pct < 100
                      ? 'Lanjutkan Belajar'
                      : pct === 100
                      ? 'Ulas Kembali Materi'
                      : 'Mulai Belajar'}
                  </span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface LessonPageProps {
  topicId: TopicId;
  lessonId: string;
  progress: AppProgressState;
  onChangeLesson: (lessonId: string) => void;
  onCompleteLesson: (lessonId: string) => void;
  onNavigate: (
    page: PageId,
    opts?: { solid?: SolidType; topicId?: TopicId; exampleId?: string }
  ) => void;
}

export const LessonPage: React.FC<LessonPageProps> = ({
  topicId,
  lessonId,
  progress,
  onChangeLesson,
  onCompleteLesson,
  onNavigate,
}) => {
  const topicLessons = LESSONS.filter((l) => l.topicId === topicId);
  const currentIdx = Math.max(
    0,
    topicLessons.findIndex((l) => l.id === lessonId)
  );
  const baseLesson = topicLessons[currentIdx] || topicLessons[0];
  const [lessonTitles, setLessonTitles] = useState<Record<string, LessonContentOverride>>({});
  useEffect(() => {
    let active = true;
    void getLessonContentOverrides().then((overrides) => {
      if (active) setLessonTitles(overrides);
    }).catch(() => { if (active) setLessonTitles({}); });
    return () => { active = false; };
  }, []);
  const lessonOverride = lessonTitles[lessonId] || null;
  const lesson = lessonOverride ? {
    ...baseLesson,
    title: lessonOverride.title,
    subtitle: lessonOverride.subtitle,
    objectives: lessonOverride.objectives,
    conceptSummary: [{ heading: lessonOverride.coreHeading, body: lessonOverride.coreContent, formula: lessonOverride.formula || undefined, keyTakeaway: lessonOverride.conclusion }],
  } : baseLesson;
  const topicInfo = TOPICS.find((topic) => topic.id === topicId);
  const defaultExample = WORKED_EXAMPLES.find((example) => example.id === lesson.linkedExampleId);
  const linkedExample = lessonOverride && defaultExample ? {
    ...defaultExample,
    title: lessonOverride.exampleTitle,
    question: lessonOverride.exampleQuestion,
    steps: lessonOverride.exampleSteps.map((content, index): (typeof defaultExample.steps)[number] => ({ label: String(index + 1), title: `Langkah ${index + 1}`, content })),
  } : defaultExample;
  const lessonVideoUrl = lessonOverride?.videoUrl || lesson.videoUrl || topicInfo?.videoUrl || '';
  const lessonVideoTitle = lessonOverride?.videoTitle || lesson.videoTitle || topicInfo?.videoTitle;
  const youtubeSearchUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(
    `${lesson.title} ${topicInfo?.title || ''} matematika SMP`
  )}`;
  const isLocalLessonVideo = Boolean(lessonVideoUrl && /^\/media\/lesson-videos\//.test(lessonVideoUrl));
  const isCompleted = progress.completedLessonIds.includes(lesson.id);

  const nextLesson =
    currentIdx < topicLessons.length - 1 ? topicLessons[currentIdx + 1] : null;

  const topicPct = getTopicCompletionPercent(progress, topicId);
  const [audioState, setAudioState] = useState<'idle' | 'playing' | 'paused'>('idle');
  const [audioFinished, setAudioFinished] = useState(false);
  const [hasRecordedAudio, setHasRecordedAudio] = useState(false);
  const [hasUploadedVideo, setHasUploadedVideo] = useState(false);
  const audioSupported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    setAudioState('idle');
    setAudioFinished(false);
    setHasRecordedAudio(false);
    setHasUploadedVideo(false);
    let active = true;
    void hasLessonAudio(lesson.id).then((available) => {
      if (active) setHasRecordedAudio(available);
    });
    void hasLessonVideo(lesson.id).then((available) => {
      if (active) setHasUploadedVideo(available);
    });
    return () => {
      active = false;
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    };
  }, [lesson.id, lessonId]);

  const playLessonAudio = () => {
    if (!audioSupported) return;
    window.speechSynthesis.cancel();
    const narration = [
      `Hai, yuk kita belajar ${makeNarrationFriendly(lesson.title)}. Kita bahas pelan-pelan, ya.`,
      ...lesson.conceptSummary.flatMap((block) => [
        `Kita mulai dari ${makeNarrationFriendly(block.heading)}.`,
        makeNarrationFriendly(block.body),
        block.formula ? `Rumusnya, ${makeNarrationFriendly(block.formula)}.` : '',
        block.keyTakeaway ? `Ingat, ${makeNarrationFriendly(block.keyTakeaway)}.` : '',
      ]),
      ...(linkedExample
        ? [
            `Sekarang kita coba contoh soal. ${makeNarrationFriendly(linkedExample.question)}`,
            ...linkedExample.steps.map((step, index) =>
              `Langkah ${index + 1}. ${makeNarrationFriendly(step.content)} ${step.math ? makeNarrationFriendly(step.math) : ''}`
            ),
          ]
        : []),
      'Sip, itu inti materi hari ini. Semangat belajar!',
    ].filter(Boolean).join(' ');
    const utterance = new SpeechSynthesisUtterance(narration);
    utterance.lang = 'id-ID';
    const indonesianVoice = window.speechSynthesis.getVoices().find((voice) => /^id(-|_)/i.test(voice.lang));
    if (indonesianVoice) utterance.voice = indonesianVoice;
    utterance.rate = 0.96;
    utterance.pitch = 1.08;
    utterance.onend = () => { setAudioState('idle'); setAudioFinished(true); };
    utterance.onerror = () => setAudioState('idle');
    setAudioState('playing');
    setAudioFinished(false);
    window.speechSynthesis.speak(utterance);
  };

  const toggleLessonAudio = () => {
    if (!audioSupported) return;
    if (audioState === 'playing') {
      window.speechSynthesis.pause();
      setAudioState('paused');
    } else if (audioState === 'paused') {
      window.speechSynthesis.resume();
      setAudioState('playing');
    } else {
      playLessonAudio();
    }
  };

  const stopLessonAudio = () => {
    if (audioSupported) window.speechSynthesis.cancel();
    setAudioState('idle');
    setAudioFinished(false);
  };

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Learning Journey Curved Header */}
      <div className="ms-hero-gradient text-white rounded-3xl p-5 sm:p-6 space-y-4 shadow-md">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate('topics')}
              className="min-h-[40px] min-w-[40px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
              aria-label="Kembali ke Materi Belajar"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-indigo-100">Materi Belajar</div>
              <h1 className="font-display font-extrabold text-lg sm:text-2xl">
                {topicInfo?.title || 'Materi'}
              </h1>
              <p className="mt-1 max-w-2xl text-xs text-indigo-100 sm:text-sm">{topicInfo?.description}</p>
              <p className="mt-1 text-xs font-semibold text-white">Subbab: {lesson.title} · {lesson.subtitle}</p>
            </div>
          </div>

          <div className="bg-white/15 rounded-xl px-3.5 py-2 text-right">
            <div className="text-[11px] text-indigo-100">Progres Topik</div>
            <div className="font-mono font-bold text-base text-white tabular-nums">
              {topicPct}%
            </div>
          </div>
        </div>

        {/* Step Journey Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {topicLessons.map((item) => {
            const active = item.id === lesson.id;
            const done = progress.completedLessonIds.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onChangeLesson(item.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-white text-[#6347F5] shadow-xs'
                    : done
                    ? 'bg-emerald-500/25 text-white border border-emerald-300/40'
                    : 'bg-white/10 text-indigo-100 hover:bg-white/20'
                }`}
              >
                {done && <CheckCircle2 className="w-3.5 h-3.5" />}
                <span>
                  {lessonTitles[item.id]?.title || item.title}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <section id="capaian-pembelajaran" className="ms-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-violet-100 text-violet-700 font-extrabold">2</span><div><p className="text-xs font-bold uppercase tracking-wider text-violet-600">Bagian 2</p><h2 className="font-display text-lg font-extrabold text-[#141B38]">Capaian Pembelajaran (CP)</h2></div></div>
        <ul className="grid gap-3 sm:grid-cols-2">{lesson.objectives.map((objective) => <li key={objective} className="flex items-start gap-2.5 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"/>{objective}</li>)}</ul>
        <SakuMascot expression={isCompleted ? 'celebrating' : 'explaining'} message={isCompleted ? 'Kamu sudah menuntaskan modul ini. Yuk lanjutkan ke bagian berikutnya!' : 'Ikuti urutan materi, lalu coba contoh dan grafik interaktifnya.'} onActionClick={() => onNavigate('ai-chat')} actionLabel="Tanya Saku Jika Bingung" />
      </section>

      <section id="materi-inti" className="ms-card p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-cyan-100 text-cyan-700 font-extrabold">3</span><div><p className="text-xs font-bold uppercase tracking-wider text-cyan-700">Bagian 3</p><h2 className="font-display text-lg font-extrabold text-[#141B38]">Materi Inti</h2></div></div>
        <div className="grid gap-4 md:grid-cols-2">{lesson.conceptSummary.map((block, index) => <article key={block.heading} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><div className="text-xs font-bold text-[#6347F5]">KONSEP 0{index + 1}</div><h3 className="mt-1 font-display font-bold text-[#141B38]">{block.heading}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{block.body}</p><p className="mt-3 rounded-xl bg-indigo-50 p-3 text-xs leading-relaxed text-indigo-950"><strong>Ingat:</strong> {block.keyTakeaway}</p></article>)}</div>
        {topicId === 'spldv' && lesson.id === 'spldv-konsep' && !lessonOverride && <SPLDVStory />}
        {lesson.interactiveType === 'similarity-sandbox' && <SimilaritySandbox />}
        {lesson.interactiveType === 'congruence-sandbox' && <CongruenceSandbox />}
        {lesson.interactiveType === 'solid-calculator' && lesson.solidType && <div className="grid grid-cols-1 items-center gap-5 lg:grid-cols-12"><div className="ms-card p-4 lg:col-span-4"><GeometryDiagram type={lesson.solidType} className="h-40 w-full"/></div><div className="lg:col-span-8"><SolidCalculatorSandbox solidType={lesson.solidType} onOpen3D={(solid) => onNavigate('visual', { solid })}/></div></div>}
        <InteractiveVideoPlayer steps={lesson.videoSteps} />
        <section className="space-y-3" aria-label="Audio materi">
          <div className="flex items-center gap-3"><span className="grid h-8 w-8 place-items-center rounded-xl bg-pink-100 text-pink-700 text-sm font-extrabold">4</span><div><p className="text-[10px] font-bold uppercase tracking-wider text-pink-700">Bagian 4</p><h3 className="font-display font-bold text-[#141B38]">Audio Materi</h3></div></div>
          <div className="ms-audio-card">
          <div className="flex min-w-0 items-center gap-3"><div className={`ms-audio-icon ${audioState === 'playing' ? 'is-speaking' : ''}`}>{audioState === 'playing' ? <Volume2 className="h-5 w-5"/> : <Headphones className="h-5 w-5"/>}</div><div><div className="font-display text-sm font-extrabold text-[#141B38]">Audio Materi</div><p className="text-xs text-slate-500">Dengarkan penjelasan otomatis atau putar rekaman jika tersedia.</p></div></div>
          <div className="flex min-w-0 flex-wrap items-center gap-2">{hasRecordedAudio && <audio controls preload="none" controlsList="nodownload" className="h-10 max-w-full" src={`/api/lessons/${encodeURIComponent(lesson.id)}/audio`} onError={() => setHasRecordedAudio(false)} onEnded={() => setAudioFinished(true)} onPlay={() => setAudioFinished(false)} aria-label={`Rekaman audio ${lesson.title}`}/>} {audioSupported && <div className="flex shrink-0 items-center gap-2"><button type="button" onClick={toggleLessonAudio} className="ms-audio-play" aria-label={audioState === 'playing' ? 'Jeda penjelasan' : audioState === 'paused' ? 'Lanjutkan penjelasan' : 'Dengarkan penjelasan'}>{audioState === 'playing' ? <Pause className="h-4 w-4"/> : <Play className="h-4 w-4 fill-current"/>}<span>{audioState === 'playing' ? 'Jeda' : audioState === 'paused' ? 'Lanjutkan' : 'Dengarkan penjelasan'}</span></button>{audioState !== 'idle' && <button type="button" onClick={stopLessonAudio} className="ms-audio-stop" aria-label="Hentikan penjelasan"><Square className="h-4 w-4 fill-current"/></button>}</div>}</div>
          {audioFinished && <SakuMascot compact expression="lovely" message="Selesai membaca materi. Semoga membantu!" />}
          {!audioSupported && !hasRecordedAudio && <span className="text-xs text-slate-500">Audio tidak didukung browser ini.</span>}
          </div>
        </section>
      </section>

      <section id="video-pembelajaran" className="ms-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-rose-100 text-rose-700 font-extrabold">5</span><div><p className="text-xs font-bold uppercase tracking-wider text-rose-600">Bagian 5</p><h2 className="font-display text-lg font-extrabold text-[#141B38]">Video Pembelajaran</h2></div></div>
        {hasUploadedVideo ? <><p className="text-sm text-slate-600">{lessonVideoTitle || `Video pendukung ${topicInfo?.title || ''}`}</p><video className="aspect-video w-full rounded-2xl bg-slate-950" src={`/api/lessons/${encodeURIComponent(lesson.id)}/video`} controls preload="metadata" playsInline aria-label={lessonVideoTitle || 'Video pembelajaran'} /></> : lessonVideoUrl ? <><p className="text-sm text-slate-600">{lessonVideoTitle || `Video pendukung ${topicInfo?.title || ''}`}</p>{isLocalLessonVideo ? <video className="aspect-video w-full rounded-2xl bg-slate-950" src={lessonVideoUrl} controls preload="metadata" playsInline aria-label={lessonVideoTitle || 'Video pembelajaran'} /> : <iframe className="aspect-video w-full rounded-2xl bg-slate-100" src={lessonVideoUrl} title={lessonVideoTitle || topicInfo?.title || 'Video pembelajaran'} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen/>}</> : <div className="space-y-3 rounded-xl bg-amber-50 p-4"><p className="text-sm text-amber-800">Belum ada video khusus untuk subbab ini.</p><a className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-4 py-2.5 text-sm font-bold text-white hover:bg-rose-700" href={youtubeSearchUrl} target="_blank" rel="noopener noreferrer">Cari video materi ini di YouTube<ExternalLink className="h-4 w-4"/></a></div>}
      </section>

      <section id="rumus-rumus" className="ms-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-amber-100 text-amber-700 font-extrabold">6</span><div><p className="text-xs font-bold uppercase tracking-wider text-amber-700">Bagian 6</p><h2 className="font-display text-lg font-extrabold text-[#141B38]">Rumus-Rumus</h2></div></div>
        <div className="grid gap-3 sm:grid-cols-2">{lesson.conceptSummary.filter((block) => block.formula).map((block) => <article key={block.heading} className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4"><div className="text-xs font-semibold text-amber-800">{block.heading}</div><div className="mt-2 rounded-xl border border-amber-200 bg-white px-3 py-3 font-mono text-sm font-bold text-[#141B38]">{block.formula}</div><p className="mt-2 text-xs leading-relaxed text-slate-600">{topicId === 'spldv' ? 'x dan y adalah variabel; a dan b adalah koefisien; c adalah konstanta. Gunakan persamaan ini untuk menyatakan hubungan dua variabel.' : topicId === 'kesebangunan' ? 'Sisi yang dibandingkan harus bersesuaian. k menyatakan faktor skala.' : 'Gunakan informasi sisi dan sudut yang bersesuaian untuk memeriksa kekongruenan.'}</p></article>)}{lesson.conceptSummary.every((block) => !block.formula) && <p className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-sm leading-relaxed text-slate-700">Topik ini lebih banyak menggunakan aturan dan hubungan antarbangun daripada rumus hitung. Periksa sisi dan sudut yang bersesuaian, lalu gunakan konsep tersebut untuk menentukan jawabannya.</p>}</div>
      </section>

      <section id="cara-penyelesaian" className="ms-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-100 text-emerald-700 font-extrabold">7</span><div><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Bagian 7</p><h2 className="font-display text-lg font-extrabold text-[#141B38]">Cara Penyelesaian</h2></div></div>
        {linkedExample ? <article className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5"><div className="text-xs font-bold uppercase tracking-wider text-[#6347F5]">{linkedExample.subtopic} · {linkedExample.difficulty}</div><h3 className="mt-1 font-display font-bold text-[#141B38]">{linkedExample.title}</h3><p className="mt-3 rounded-xl bg-slate-50 p-3 text-sm leading-relaxed text-slate-700">{linkedExample.question}</p><ol className="mt-4 space-y-3">{linkedExample.steps.map((step, index) => <li key={`${step.label}-${step.title}`} className="flex gap-3"><span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-bold text-emerald-800">{index + 1}</span><div><h4 className="text-sm font-bold text-[#141B38]">{step.title}</h4><p className="mt-0.5 text-sm leading-relaxed text-slate-600">{step.content}</p>{step.math && <div className="mt-2 inline-block rounded-lg bg-indigo-50 px-3 py-2 font-mono text-sm font-semibold text-indigo-950">{step.math}</div>}</div></li>)}</ol></article> : <p className="text-sm text-slate-600">Contoh soal untuk modul ini belum tersedia.</p>}
        {lesson.interactiveType === 'spldv-graph' && lesson.id === 'spldv-konsep' && <SPLDVGraph />}
      </section>

      <section id="kesimpulan-materi" className="rounded-3xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-cyan-50 p-5 sm:p-6 space-y-4">
        <div className="flex items-center gap-3"><span className="grid h-10 w-10 place-items-center rounded-2xl bg-emerald-600 text-white font-extrabold">8</span><div><p className="text-xs font-bold uppercase tracking-wider text-emerald-700">Bagian 8</p><h2 className="font-display text-lg font-extrabold text-[#141B38]">Kesimpulan Materi</h2></div></div>
        <ul className="grid gap-2 sm:grid-cols-2">{lesson.conceptSummary.map((block) => <li key={block.keyTakeaway} className="flex items-start gap-2 rounded-xl bg-white/80 p-3 text-sm leading-relaxed text-slate-700"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600"/>{block.keyTakeaway}</li>)}</ul>
      </section>

      {/* Contoh Soal Bertahap Link + Complete & Navigate Controls */}
      <div className="ms-card p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => onNavigate('topics')} className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#141B38] hover:bg-slate-50 cursor-pointer inline-flex items-center gap-1.5"><ArrowLeft className="w-3.5 h-3.5" /><span>Kembali ke Daftar Materi</span></button>

          <button
            type="button"
            onClick={() =>
              onNavigate('examples', { exampleId: lesson.linkedExampleId })
            }
            className="px-4 py-2.5 rounded-xl bg-indigo-50 border border-indigo-200 text-[#6347F5] text-xs font-semibold hover:bg-indigo-100 cursor-pointer inline-flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
              <span>Contoh Soal Lainnya</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {!isCompleted ? (
            <button
              type="button"
              onClick={() => onCompleteLesson(lesson.id)}
              className="px-5 py-2.5 rounded-xl bg-emerald-500 text-white text-xs sm:text-sm font-bold hover:bg-emerald-600 transition-colors inline-flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Tandai Selesai (+50 XP)</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 px-3 py-2">
              <CheckCircle2 className="w-4 h-4" />
              Modul Selesai
            </span>
          )}

          {nextLesson ? (
            <button
              type="button"
              onClick={() => onChangeLesson(nextLesson.id)}
              className="px-5 py-2.5 rounded-xl bg-[#6347F5] text-white text-xs sm:text-sm font-semibold hover:bg-[#5235E4] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Subbab Selanjutnya</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onNavigate('quiz', { topicId })}
              className="px-5 py-2.5 rounded-xl bg-[#6347F5] text-white text-xs sm:text-sm font-semibold hover:bg-[#5235E4] transition-colors inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Mulai Latihan Topik Ini</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
