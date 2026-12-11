import React, { useState } from 'react';
import { ASSET_PATHS, LESSONS, TOPICS } from '../data/curriculum';
import { AppProgressState, PageId, SolidType, StudentProfile, TopicId } from '../types';
import {
  computeLevel,
  getAverageScore,
  getOverallCompletionPercent,
  getRecommendedNextStep,
  getTodayStr,
} from '../utils/storage';
import { GeometryDiagram } from './GeometryDiagrams';
import { SakuMascot } from './SakuMascot';
import {
  ArrowRight,
  Award,
  BookOpen,
  Box,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileBarChart,
  FileText,
  Flame,
  LineChart,
  MessageSquare,
  Sparkles,
} from 'lucide-react';

interface HomeDashboardProps {
  student: StudentProfile;
  progress: AppProgressState;
  onCompleteDailyChallenge: () => void;
  onNavigate: (
    page: PageId,
    opts?: { topicId?: TopicId; lessonId?: string; solid?: SolidType }
  ) => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  student,
  progress,
  onCompleteDailyChallenge,
  onNavigate,
}) => {
  const [challengeChoice, setChallengeChoice] = useState<number | null>(null);
  const [challengeMsg, setChallengeMsg] = useState<string | null>(null);

  const levelInfo = computeLevel(progress.xp);
  const overallPct = getOverallCompletionPercent(progress);
  const avgScore = getAverageScore(progress.quizHistory);
  const totalQuestions = progress.quizHistory.reduce((s, a) => s + a.totalQuestions, 0);
  const totalCorrect = progress.quizHistory.reduce((s, a) => s + a.correctCount, 0);

  const lastLesson =
    LESSONS.find((l) => l.id === progress.lastLessonId) || LESSONS[0];
  const lastTopic = TOPICS.find((t) => t.id === lastLesson.topicId) || TOPICS[0];
  const recommended = getRecommendedNextStep(progress);
  const recLesson =
    LESSONS.find((l) => l.id === recommended.lessonId) || LESSONS[0];

  const todayStr = getTodayStr();
  const isDailyDone = progress.dailyChallengeDoneDate === todayStr;

  const handleDailySubmit = (idx: number) => {
    setChallengeChoice(idx);
    if (idx === 1) {
      setChallengeMsg('Tepat! V_kerucut = ⅓ × πr²t = ⅓ × 3,14 × 9 × 4 = 37,68 cm³. (+30 XP)');
      if (!isDailyDone) {
        onCompleteDailyChallenge();
      }
    } else {
      setChallengeMsg('Belum tepat — ingat rumus kerucut memiliki faktor ⅓ × π × r² × t.');
    }
  };

  // Multi-segment SVG Donut chart proportions (matching PelajarIn floating summary card)
  const donutSegments = [
    {
      label: 'Materi dipelajari',
      value: progress.completedLessonIds.length,
      color: '#10B981', // Emerald
      display: `${progress.completedLessonIds.length}/${LESSONS.length}`,
    },
    {
      label: 'Soal terselesaikan',
      value: Math.max(totalQuestions, 1),
      color: '#06B6D4', // Cyan
      display: `${totalQuestions}`,
    },
    {
      label: 'Jawaban benar',
      value: Math.max(totalCorrect, 1),
      color: '#6347F5', // Indigo-Violet
      display: `${totalCorrect}`,
    },
    {
      label: 'Model 3D dijelajahi',
      value: Math.max(progress.exploredSolids3D.length, 1),
      color: '#F59E0B', // Amber
      display: `${progress.exploredSolids3D.length}/7`,
    },
  ];
  const totalWeight = donutSegments.reduce((acc, s) => acc + Math.max(s.value, 1), 0);
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  const subjectMenuTiles: {
    id: string;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    tileBg: string;
    iconColor: string;
    onClick: () => void;
  }[] = [
    {
      id: 'kesebangunan',
      label: 'Kesebangunan',
      icon: Box,
      tileBg: 'bg-sky-50 border-sky-100',
      iconColor: 'text-[#0284C7]',
      onClick: () => onNavigate('lesson', { topicId: 'kesebangunan', lessonId: 'ks-konsep' }),
    },
    {
      id: 'kekongruenan',
      label: 'Kekongruenan',
      icon: Compass,
      tileBg: 'bg-indigo-50 border-indigo-100',
      iconColor: 'text-[#6347F5]',
      onClick: () => onNavigate('lesson', { topicId: 'kekongruenan', lessonId: 'kk-konsep' }),
    },
    {
      id: 'spldv', label: 'SPLDV', icon: LineChart,
      tileBg: 'bg-emerald-50 border-emerald-100', iconColor: 'text-emerald-600',
      onClick: () => onNavigate('lesson', { topicId: 'spldv', lessonId: 'spldv-konsep' }),
    },
    {
      id: 'visual',
      label: 'Visual',
      icon: Sparkles,
      tileBg: 'bg-cyan-50 border-cyan-100',
      iconColor: 'text-[#0891B2]',
      onClick: () => onNavigate('visual'),
    },
    {
      id: 'examples',
      label: 'Contoh Soal',
      icon: FileText,
      tileBg: 'bg-amber-50 border-amber-100',
      iconColor: 'text-amber-600',
      onClick: () => onNavigate('examples'),
    },
    {
      id: 'quiz',
      label: 'Latihan Soal',
      icon: ClipboardCheck,
      tileBg: 'bg-emerald-50 border-emerald-100',
      iconColor: 'text-emerald-600',
      onClick: () => onNavigate('quiz'),
    },
    {
      id: 'ai-chat',
      label: 'AI Saku',
      icon: MessageSquare,
      tileBg: 'bg-violet-50 border-violet-100',
      iconColor: 'text-[#6347F5]',
      onClick: () => onNavigate('ai-chat'),
    },
    {
      id: 'progress',
      label: 'Kemajuan',
      icon: LineChart,
      tileBg: 'bg-rose-50 border-rose-100',
      iconColor: 'text-rose-600',
      onClick: () => onNavigate('progress'),
    },
    {
      id: 'report',
      label: 'Laporan',
      icon: FileBarChart,
      tileBg: 'bg-slate-100 border-slate-200',
      iconColor: 'text-[#0F2547]',
      onClick: () => onNavigate('report'),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-slide">
      {/* Curved Indigo-Violet Header + Floating Summary Donut Card */}
      <section className="relative">
        <div className="ms-hero-gradient text-white rounded-3xl px-5 pt-5 pb-20 sm:px-8 sm:pt-7 sm:pb-24 shadow-md relative overflow-hidden">
          <svg
            viewBox="0 0 600 160"
            className="absolute right-0 top-0 h-full w-1/2 opacity-15 pointer-events-none"
            aria-hidden="true"
          >
            <circle cx="460" cy="40" r="110" fill="white" />
            <circle cx="530" cy="140" r="70" fill="#38BDF8" />
          </svg>

          <div className="relative z-10 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white text-[#6347F5] font-display font-extrabold text-base sm:text-lg flex items-center justify-center shadow-sm shrink-0">
                {student.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <h1 className="font-display font-extrabold text-xl sm:text-2xl text-white leading-tight">
                  Hai, {student.name}
                </h1>
                <p className="text-xs sm:text-sm text-indigo-100">
                  {student.kelas} · Level {levelInfo.level} ({levelInfo.title})
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div
                title={
                  progress.lastActivityDate === todayStr
                    ? 'Streak hari ini aktif!'
                    : 'Kerjakan materi, latihan, atau tantangan hari ini untuk menambah streak'
                }
                className="bg-white/15 border border-white/20 rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-xs font-mono tabular-nums"
              >
                <Flame
                  className={`w-4 h-4 ${
                    progress.lastActivityDate === todayStr ? 'text-amber-300' : 'text-white/70'
                  }`}
                />
                <span>{progress.streakDays} Hari</span>
              </div>
              <div className="bg-white/15 border border-white/20 rounded-xl px-3 py-1.5 flex items-center gap-1.5 text-xs font-mono tabular-nums">
                <Sparkles className="w-4 h-4 text-[#38BDF8]" />
                <span>{progress.xp} XP</span>
              </div>
            </div>
          </div>
        </div>

        {/* Overlapping White Donut Progress Card + Saku Companion */}
        <div className="-mt-14 sm:-mt-16 px-2 sm:px-5 relative z-20 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-7 ms-card p-4 sm:p-5 flex flex-col sm:flex-row items-center gap-5">
            {/* Multi-Segment Donut Chart */}
            <div className="relative w-28 h-28 shrink-0 flex items-center justify-center">
              <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90" aria-label="Ringkasan aktivitas belajar">
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="none"
                  stroke="#EEF2FF"
                  strokeWidth="12"
                />
                {donutSegments.map((seg) => {
                  const segLen = (Math.max(seg.value, 1) / totalWeight) * circumference;
                  const dashArray = `${segLen} ${circumference - segLen}`;
                  const dashOffset = -runningOffset;
                  runningOffset += segLen;
                  return (
                    <circle
                      key={seg.label}
                      cx="50"
                      cy="50"
                      r={radius}
                      fill="none"
                      stroke={seg.color}
                      strokeWidth="12"
                      strokeDasharray={dashArray}
                      strokeDashoffset={dashOffset}
                      strokeLinecap="butt"
                    />
                  );
                })}
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="font-mono font-extrabold text-lg text-[#141B38] tabular-nums leading-none">
                  {overallPct}%
                </span>
                <span className="text-[10px] text-slate-500 mt-0.5">Progres</span>
              </div>
            </div>

            {/* 4-line Color Legend */}
            <div className="flex-1 w-full grid grid-cols-2 sm:grid-cols-1 gap-x-4 gap-y-2">
              {donutSegments.map((seg) => (
                <div key={seg.label} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: seg.color }}
                    />
                    <span className="text-slate-600 truncate">{seg.label}</span>
                  </div>
                  <span className="font-mono font-bold text-[#141B38] tabular-nums shrink-0">
                    {seg.display}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 ms-card p-4 sm:p-5 flex items-center">
            <SakuMascot
              expression="happy"
              message="Halo! Siap belajar matematika hari ini? Pilih menu di bawah atau tanyakan soal yang bikin bingung."
              onActionClick={() => onNavigate('ai-chat')}
              actionLabel="Chat AI Personal"
            />
          </div>
        </div>
      </section>

      {/* Menu Belajar Grid (Colorful Square Icon Tiles) */}
      <section className="ms-card p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display font-bold text-base sm:text-lg text-[#141B38]">
              Menu Belajar Matika Saku
            </h2>
            <p className="text-xs text-slate-500">
              Akses tiga materi, visual interaktif, contoh soal, dan evaluasi
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('topics')}
            className="text-xs font-semibold text-[#6347F5] hover:underline cursor-pointer shrink-0"
          >
            Semua Topik →
          </button>
        </div>

        <div className="grid grid-cols-4 lg:grid-cols-8 gap-3 sm:gap-4">
          {subjectMenuTiles.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={item.onClick}
                className="group flex flex-col items-center text-center gap-2 cursor-pointer"
              >
                <div
                  className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl border flex items-center justify-center transition-all group-hover:-translate-y-1 group-hover:shadow-md group-active:scale-95 ${item.tileBg}`}
                >
                  <Icon className={`w-6 h-6 sm:w-7 sm:h-7 ${item.iconColor}`} />
                </div>
                <span className="text-[11px] sm:text-xs font-semibold text-[#141B38] leading-tight">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Highlight Horizontal Cards: Tantangan Harian + Terakhir Dipelajari + Rekomendasi */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Tantangan Harian Banner Card */}
        <div className="lg:col-span-5 ms-card overflow-hidden flex flex-col justify-between">
          <div className="ms-hero-gradient text-white px-5 py-4 flex items-center justify-between">
            <div>
              <div className="text-[11px] text-indigo-100">Tantangan Harian</div>
              <h3 className="font-display font-bold text-base">Hitung Cepat Kerucut</h3>
            </div>
            <div className="px-2.5 py-1 rounded-lg bg-white/15 font-mono text-xs font-bold">
              +30 XP
            </div>
          </div>

          <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Sebuah kerucut memiliki jari-jari <strong>r = 3 cm</strong> dan tinggi{' '}
              <strong>t = 4 cm</strong> (π = 3,14). Berapakah volumenya?
            </p>

            {isDailyDone ? (
              <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center gap-3 text-emerald-800">
                <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
                <div className="text-xs leading-relaxed">
                  <strong>Tantangan hari ini selesai!</strong> +30 XP dan streak harianmu telah tercatat.
                </div>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="grid grid-cols-2 gap-2">
                  {['113,04 cm³', '37,68 cm³', '28,26 cm³', '56,52 cm³'].map((opt, idx) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleDailySubmit(idx)}
                      className={`py-2.5 px-3 rounded-xl border text-xs font-mono font-semibold cursor-pointer transition-colors ${
                        challengeChoice === idx
                          ? idx === 1
                            ? 'bg-emerald-600 text-white border-emerald-600'
                            : 'bg-rose-50 text-rose-800 border-rose-300'
                          : 'bg-[#F5F6FC] text-[#141B38] border-slate-200 hover:border-[#6347F5]'
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {challengeMsg && (
                  <p
                    className={`text-xs leading-relaxed ${
                      challengeChoice === 1 ? 'text-emerald-700 font-semibold' : 'text-amber-800'
                    }`}
                  >
                    {challengeMsg}
                  </p>
                )}
              </div>
            )}

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
              <span className="text-slate-500 font-mono tabular-nums">
                Rata-rata nilai: {progress.quizHistory.length > 0 ? avgScore : '—'}
              </span>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="font-semibold text-[#6347F5] hover:underline cursor-pointer"
              >
                Latihan Lengkap →
              </button>
            </div>
          </div>
        </div>

        {/* Terakhir Dipelajari & Rekomendasi */}
        <div className="lg:col-span-7 space-y-4 flex flex-col justify-between">
          <div className="ms-card p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-full sm:w-36 shrink-0">
              <GeometryDiagram
                type={lastLesson.solidType || 'kongruen-intro'}
                className="w-full h-28"
              />
            </div>
            <div className="flex-1 space-y-2">
              <div className="text-xs text-slate-500">
                Terakhir Dipelajari · {lastTopic.title}
              </div>
              <h3 className="font-display font-bold text-base sm:text-lg text-[#141B38]">
                {lastLesson.title}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {lastLesson.subtitle}
              </p>
              <button
                type="button"
                onClick={() =>
                  onNavigate('lesson', {
                    topicId: lastLesson.topicId,
                    lessonId: lastLesson.id,
                  })
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#6347F5] text-white text-xs font-semibold hover:bg-[#5235E4] shadow-xs cursor-pointer"
              >
                <span>Lanjutkan Materi</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-r from-[#0F2547] to-[#1E3A8A] text-white rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
            <div className="space-y-1 max-w-md">
              <div className="text-xs text-[#38BDF8] font-semibold">
                Rekomendasi Berikutnya
              </div>
              <h3 className="font-display font-bold text-base">{recLesson.title}</h3>
              <p className="text-xs text-sky-100/90">{recommended.reason}</p>
            </div>
            <button
              type="button"
              onClick={() =>
                onNavigate('lesson', {
                  topicId: recLesson.topicId,
                  lessonId: recLesson.id,
                })
              }
              className="px-4 py-2.5 rounded-xl bg-white text-[#0F2547] text-xs font-bold hover:bg-sky-50 transition-colors cursor-pointer shrink-0"
            >
              Mulai Sekarang →
            </button>
          </div>

          {/* Quick Badges & Real-Time Streak Strip */}
          <div className="ms-card px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <Award className="w-4 h-4 text-[#6347F5]" />
              <span className="font-semibold text-[#141B38]">
                {progress.unlockedBadges.length} Badge Terkumpul
              </span>
              <span className="text-slate-400">·</span>
              <span
                className={
                  progress.lastActivityDate === todayStr
                    ? 'text-emerald-700 font-semibold'
                    : 'text-amber-700 font-medium'
                }
              >
                {progress.lastActivityDate === todayStr
                  ? `Streak hari ini aktif (${progress.streakDays} hari)`
                  : 'Kerjakan materi/latihan hari ini untuk tambah streak'}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('progress')}
              className="text-xs font-semibold text-[#6347F5] hover:underline cursor-pointer"
            >
              Lihat Detail →
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
