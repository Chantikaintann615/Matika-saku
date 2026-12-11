import React, { useState } from 'react';
import { BADGES, LESSONS, TOPICS } from '../data/curriculum';
import { AppProgressState, PageId, StudentProfile, TopicId } from '../types';
import {
  computeLevel,
  getAverageScore,
  getOverallCompletionPercent,
  getTopicCompletionPercent,
} from '../utils/storage';
import { ScoreProgressChart } from './ScoreProgressChart';
import { PasswordChangeForm } from './PasswordChangeForm';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Download,
  FileBarChart,
  Flame,
  LogOut,
  Printer,
  Sparkles,
  UserCheck,
} from 'lucide-react';

interface ProgressPageProps {
  progress: AppProgressState;
  onNavigate: (page: PageId, opts?: { topicId?: TopicId }) => void;
}

export const ProgressPage: React.FC<ProgressPageProps> = ({
  progress,
  onNavigate,
}) => {
  const avgScore = getAverageScore(progress.quizHistory);
  const totalQuestions = progress.quizHistory.reduce(
    (sum, a) => sum + a.totalQuestions,
    0
  );
  const overallPct = getOverallCompletionPercent(progress);
  const levelInfo = computeLevel(progress.xp);

  const weakTopics = Array.from(
    new Set(progress.quizHistory.flatMap((q) => q.weakSubtopics))
  );
  const masteredLessons = LESSONS.filter((l) =>
    progress.completedLessonIds.includes(l.id)
  );

  return (
    <div className="space-y-6 animate-fade-slide">
      <div className="ms-hero-gradient text-white rounded-3xl p-5 sm:p-6 shadow-md flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display font-extrabold text-xl sm:text-2xl">
            Kemajuan Belajar
          </h1>
          <p className="text-xs sm:text-sm text-indigo-100">
            Pantau perkembangan nilai, penguasaan materi, dan pencapaian belajarmu.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('report')}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-[#6347F5] text-xs sm:text-sm font-bold hover:bg-indigo-50 shadow-xs cursor-pointer"
        >
          <FileBarChart className="w-4 h-4" />
          <span>Buka Laporan Belajar</span>
        </button>
      </div>

      {/* Top Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="text-xs text-slate-500">Rata-rata Nilai</div>
          <div className="font-mono font-bold text-2xl text-[#0F2547] tabular-nums mt-1">
            {progress.quizHistory.length > 0 ? avgScore : '—'}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            Dari {progress.quizHistory.length} latihan
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="text-xs text-slate-500">Soal Dikerjakan</div>
          <div className="font-mono font-bold text-2xl text-[#7C3AED] tabular-nums mt-1">
            {totalQuestions}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">Total butir soal</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="text-xs text-slate-500">Penyelesaian Materi</div>
          <div className="font-mono font-bold text-2xl text-[#0284C7] tabular-nums mt-1">
            {overallPct}%
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5">
            {progress.completedLessonIds.length}/{LESSONS.length} modul
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="text-xs text-slate-500">Level &amp; XP</div>
          <div className="font-mono font-bold text-2xl text-[#0F2547] tabular-nums mt-1">
            Lv.{levelInfo.level}
          </div>
          <div className="text-[11px] text-slate-500 mt-0.5 font-mono tabular-nums">
            {progress.xp} XP · {progress.streakDays} hari streak
          </div>
        </div>
      </div>

      {/* Chart + Topic Progress */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5">
          <h2 className="font-display font-bold text-base text-[#0F2547] mb-3">
            Grafik Perkembangan Nilai
          </h2>
          <ScoreProgressChart attempts={progress.quizHistory} />
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4">
          <h2 className="font-display font-bold text-base text-[#0F2547]">
            Progres per Topik
          </h2>

          <div className="space-y-4">
            {TOPICS.map((topic, index) => {
              const pct = getTopicCompletionPercent(progress, topic.id);
              const colors = ['#6347F5', '#06B6D4', '#10B981'];
              return <div key={topic.id}><div className="flex justify-between text-xs mb-1.5"><span className="font-semibold text-[#0F2547]">{topic.title}</span><span className="font-mono font-bold tabular-nums" style={{ color: colors[index % colors.length] }}>{pct}%</span></div><div className="h-2.5 bg-slate-100 rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-500" style={{ width: `${pct}%`, backgroundColor: colors[index % colors.length] }}/></div></div>;
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 space-y-3">
            <div>
              <div className="text-xs font-semibold text-emerald-700 mb-1">
                Materi Dikuasai
              </div>
              {masteredLessons.length > 0 ? (
                <p className="text-xs text-slate-700 leading-relaxed">
                  {masteredLessons.map((m) => m.title).join(' · ')}
                </p>
              ) : (
                <p className="text-xs text-slate-500">
                  Selesaikan modul pertamamu di menu Materi.
                </p>
              )}
            </div>

            <div>
              <div className="text-xs font-semibold text-amber-700 mb-1">
                Perlu Dipelajari Kembali
              </div>
              {weakTopics.length > 0 ? (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-xs text-slate-700">{weakTopics.join(' · ')}</p>
                  <button
                    type="button"
                    onClick={() => onNavigate('topics')}
                    className="text-xs font-semibold text-[#7C3AED] hover:underline cursor-pointer"
                  >
                    Ulas Materi →
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Belum ada catatan kesalahan khusus. Pertahankan!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Quiz History + Badges */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="font-display font-bold text-base text-[#0F2547]">
            Riwayat Latihan
          </h2>
          {progress.quizHistory.length === 0 ? (
            <div className="py-6 text-center text-xs text-slate-500">
              Belum ada riwayat latihan.{' '}
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="text-[#7C3AED] font-semibold underline cursor-pointer"
              >
                Mulai latihan sekarang
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {[...progress.quizHistory].reverse().map((att) => (
                <div key={att.id} className="py-3 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold text-[#0F2547]">
                      {att.topicFilter === 'campuran' ? 'Latihan Campuran' : `Latihan ${TOPICS.find((topic) => topic.id === att.topicFilter)?.title || 'Materi'}`}
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      {new Date(att.dateIso).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}{' '}
                      · {att.correctCount}/{att.totalQuestions} benar · {att.durationSeconds} dtk
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-mono font-bold text-lg text-[#0F2547] tabular-nums">
                      {att.score}
                    </div>
                    <div className="text-[11px] text-[#7C3AED] font-mono">+{att.xpEarned} XP</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-2xl p-5 space-y-3">
          <h2 className="font-display font-bold text-base text-[#0F2547]">
            Koleksi Badge Pencapaian
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {BADGES.map((badge) => {
              const unlocked = progress.unlockedBadges.includes(badge.id);
              return (
                <div
                  key={badge.id}
                  className={`p-3.5 rounded-xl border ${
                    unlocked
                      ? 'bg-sky-50/60 border-sky-200'
                      : 'bg-slate-50/70 border-slate-200 opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display font-bold text-xs text-[#0F2547]">
                      {badge.title}
                    </span>
                    <Award
                      className={`w-4 h-4 ${
                        unlocked ? 'text-[#7C3AED]' : 'text-slate-400'
                      }`}
                    />
                  </div>
                  <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                    {badge.description}
                  </p>
                  <div className="text-[10px] font-mono text-slate-500 mt-1.5">
                    {unlocked ? 'Terbuka' : badge.requirement}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

interface ReportPageProps {
  student: StudentProfile;
  progress: AppProgressState;
  onBack: () => void;
}

export const ReportPage: React.FC<ReportPageProps> = ({
  student,
  progress,
  onBack,
}) => {
  const avgScore = getAverageScore(progress.quizHistory);
  const overallPct = getOverallCompletionPercent(progress);
  const weakSubtopics = Array.from(
    new Set(progress.quizHistory.flatMap((q) => q.weakSubtopics))
  );

  const handleDownloadTxt = () => {
    const lines = [
      'LAPORAN HASIL BELAJAR — MATIKA SAKU',
      '======================================',
      `Nama Siswa   : ${student.name}`,
      `Kelas        : ${student.kelas}`,
      `Email        : ${student.email}`,
      `Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}`,
      '',
      'RINGKASAN CAPAIAN',
      `- Penyelesaian Materi : ${overallPct}% (${progress.completedLessonIds.length}/${LESSONS.length} modul)`,
      `- Rata-rata Nilai     : ${avgScore}`,
      `- Total XP & Streak   : ${progress.xp} XP · ${progress.streakDays} hari`,
      '',
      'MATERI TELAH DIPELAJARI',
      ...LESSONS.map(
        (l) =>
          `- [${progress.completedLessonIds.includes(l.id) ? 'SELESAI' : 'BELUM'}] ${l.title}`
      ),
      '',
      'RIWAYAT LATIHAN',
      ...(progress.quizHistory.length === 0
        ? ['- Belum ada sesi latihan.']
        : progress.quizHistory.map(
            (q, i) =>
              `${i + 1}. ${q.topicFilter} · Nilai ${q.score} (${q.correctCount}/${q.totalQuestions} benar)`
          )),
      '',
      'REKOMENDASI PEMBELAJARAN',
      weakSubtopics.length > 0
        ? `Perlu pendalaman kembali pada subtopik: ${weakSubtopics.join(', ')}.`
        : 'Pemahaman seimbang. Lanjutkan latihan tantangan dan eksplorasi Lab 3D.',
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan-MatikaSaku-${student.username}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 animate-fade-slide">
      <div className="no-print flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#0F2547] hover:bg-slate-50 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadTxt}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-xs font-semibold text-[#0F2547] hover:bg-slate-50 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Unduh Ringkasan (.txt)</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F2547] text-white text-xs font-semibold hover:bg-[#173566] cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak / PDF</span>
          </button>
        </div>
      </div>

      {/* Printable Report Sheet */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="text-xs font-semibold text-[#7C3AED]">
              Dokumen Evaluasi Pembelajaran
            </div>
            <h1 className="font-display font-extrabold text-2xl text-[#0F2547] mt-0.5">
              Laporan Hasil Belajar Matika Saku
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Diterbitkan pada {new Date().toLocaleDateString('id-ID', { dateStyle: 'long' })}
            </p>
          </div>
          <div className="bg-[#FAF9F5] border border-slate-200 rounded-2xl px-4 py-3 text-xs space-y-0.5">
            <div className="font-bold text-sm text-[#0F2547]">{student.name}</div>
            <div className="text-slate-600">{student.kelas}</div>
            <div className="font-mono text-slate-500">{student.email}</div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-slate-200">
            <div className="text-xs text-slate-500">Materi Tuntas</div>
            <div className="font-mono font-bold text-2xl text-[#0F2547] tabular-nums mt-1">
              {overallPct}%
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-slate-200">
            <div className="text-xs text-slate-500">Rata-rata Nilai</div>
            <div className="font-mono font-bold text-2xl text-[#0284C7] tabular-nums mt-1">
              {avgScore}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#FAF9F5] border border-slate-200">
            <div className="text-xs text-slate-500">Akumulasi XP</div>
            <div className="font-mono font-bold text-2xl text-[#7C3AED] tabular-nums mt-1">
              {progress.xp}
            </div>
          </div>
        </div>

        <div>
          <h2 className="font-display font-bold text-sm text-[#0F2547] mb-3">
            Status Materi Pembelajaran
          </h2>
          <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
            {LESSONS.map((l) => {
              const done = progress.completedLessonIds.includes(l.id);
              const topicTitle = TOPICS.find((t) => t.id === l.topicId)?.title;
              return (
                <div
                  key={l.id}
                  className="px-4 py-3 flex items-center justify-between text-xs sm:text-sm"
                >
                  <div>
                    <span className="font-semibold text-[#0F2547]">{l.title}</span>
                    <span className="text-slate-500 ml-2">· {topicTitle}</span>
                  </div>
                  <span
                    className={`font-semibold ${
                      done ? 'text-emerald-700' : 'text-slate-400'
                    }`}
                  >
                    {done ? 'Selesai' : 'Belum Selesai'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <h2 className="font-display font-bold text-sm text-[#0F2547] mb-3">
            Perkembangan Nilai Latihan
          </h2>
          <ScoreProgressChart attempts={progress.quizHistory} />
        </div>

        <div className="bg-sky-50/70 border border-sky-200 rounded-2xl p-4 text-sm text-[#0F2547]">
          <div className="font-display font-bold text-sm mb-1">
            Rekomendasi Pembelajaran Berikutnya
          </div>
          <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
            {weakSubtopics.length > 0
              ? `Disarankan mengulang materi dan contoh soal bertahap pada subtopik: ${weakSubtopics.join(
                  ', '
                )}, lalu kerjakan ulang latihan soal untuk memvalidasi peningkatan skor.`
              : 'Capaian belajarmu sudah sangat baik. Teruskan eksplorasi jaring-jaring di Lab Visualisasi 3D dan coba pertanyaan tingkat HOTS bersama Saku AI.'}
          </p>
        </div>
      </div>
    </div>
  );
};

interface ProfilePageProps {
  student: StudentProfile;
  progress: AppProgressState;
  onUpdateProfile: (updates: { name: string; kelas: string }) => Promise<void>;
  onOpenReport: () => void;
  onLogout: () => void;
}

export const ProfilePage: React.FC<ProfilePageProps> = ({
  student,
  progress,
  onUpdateProfile,
  onOpenReport,
  onLogout,
}) => {
  const [name, setName] = useState(student.name);
  const [kelas, setKelas] = useState(student.kelas);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const levelInfo = computeLevel(progress.xp);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) return;
    setSaveError(null);
    try {
      await onUpdateProfile({ name: name.trim(), kelas });
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Profil gagal disimpan.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6 animate-fade-slide">
      <div className="bg-[#0F2547] text-white rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#06B6D4] to-[#7C3AED] flex items-center justify-center font-display font-extrabold text-xl">
            {student.name.slice(0, 2).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display font-bold text-xl">{student.name}</h1>
            <p className="text-xs text-sky-200">
              {student.kelas} · {student.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-mono tabular-nums">
          <div className="flex items-center gap-1.5 text-amber-300">
            <Flame className="w-4 h-4" />
            <span>{progress.streakDays} Hari</span>
          </div>
          <div className="flex items-center gap-1.5 text-sky-300">
            <Sparkles className="w-4 h-4" />
            <span>
              Lv.{levelInfo.level} · {progress.xp} XP
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
        <form
          onSubmit={handleSave}
          className="md:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-4"
        >
          <h2 className="font-display font-bold text-base text-[#0F2547]">
            Identitas Siswa
          </h2>

          <div>
            <label htmlFor="prof-name" className="block text-xs font-semibold text-[#0F2547] mb-1">
              Nama Lengkap
            </label>
            <input
              id="prof-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#06B6D4]"
            />
          </div>

          <div>
            <label htmlFor="prof-kelas" className="block text-xs font-semibold text-[#0F2547] mb-1">
              Kelas SMA
            </label>
            <select
              id="prof-kelas"
              value={kelas}
              onChange={(e) => setKelas(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#06B6D4]"
            >
              <option value="X IPA 1">X IPA 1</option>
              <option value="XI IPA 1">XI IPA 1</option>
              <option value="XII IPA 1">XII IPA 1</option>
              <option value="XII IPA 2">XII IPA 2</option>
            </select>
          </div>

          <div className="flex items-center justify-between pt-1">
            {savedNotice ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="w-4 h-4" />
                Profil tersimpan
              </span>
            ) : (
              <span className="text-xs text-slate-500">
                Akun siswa terdaftar
              </span>
            )}
            {saveError && <span role="alert" className="text-xs text-rose-700">{saveError}</span>}
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl bg-[#0F2547] text-white text-xs font-semibold hover:bg-[#173566] cursor-pointer inline-flex items-center gap-1.5"
            >
              <UserCheck className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>

        <div className="md:col-span-5 space-y-3">
          <button
            type="button"
            onClick={onOpenReport}
            className="w-full bg-white border border-slate-200 rounded-2xl p-4 text-left hover:border-sky-300 transition-colors cursor-pointer flex items-center justify-between"
          >
            <div>
              <div className="font-display font-bold text-sm text-[#0F2547]">
                Laporan Hasil Belajar
              </div>
              <div className="text-xs text-slate-600 mt-0.5">
                Lihat &amp; cetak ringkasan capaianmu
              </div>
            </div>
            <FileBarChart className="w-5 h-5 text-[#7C3AED]" />
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full bg-rose-50/70 border border-rose-200 rounded-2xl p-4 text-left hover:bg-rose-100/70 transition-colors cursor-pointer flex items-center justify-between text-rose-800"
          >
            <div>
              <div className="font-display font-bold text-sm">Keluar Akun</div>
              <div className="text-xs text-rose-700/80 mt-0.5">
                Ganti akun atau daftar siswa baru
              </div>
            </div>
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </div>
      <PasswordChangeForm />
    </div>
  );
};
