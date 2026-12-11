import React, { useEffect, useMemo, useState } from 'react';
import { loadCustomQuestions, saveCustomQuestions } from '../utils/storage';
import { getCustomQuizQuestions } from '../utils/api';
import { QUIZ_QUESTIONS, TOPICS } from '../data/curriculum';
import {
  PageId,
  QuizAnswerRecord,
  QuizAttempt,
  QuizQuestion,
  TopicId,
} from '../types';
import { GeometryDiagram } from './GeometryDiagrams';
import { SakuMascot } from './SakuMascot';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';

interface QuizFlowProps {
  studentName?: string;
  studentKelas?: string;
  initialTopic?: TopicId | 'campuran';
  onQuestionAnswered?: () => void;
  onFinishAttempt: (attempt: QuizAttempt) => void;
  onAskAiAboutQuestion: (questionPrompt: string) => void;
  onNavigate: (page: PageId, opts?: { topicId?: TopicId }) => void;
}

type QuizStage = 'setup' | 'active' | 'feedback' | 'results';

export const QuizFlow: React.FC<QuizFlowProps> = ({
  studentName = 'Siswa Matika',
  studentKelas = 'Kelas XII IPA',
  initialTopic = 'campuran',
  onQuestionAnswered,
  onFinishAttempt,
  onAskAiAboutQuestion,
  onNavigate,
}) => {
  const [stage, setStage] = useState<QuizStage>('setup');
  const [topicFilter, setTopicFilter] = useState<TopicId | 'campuran'>(initialTopic);
  const [timerEnabled, setTimerEnabled] = useState<boolean>(true);
  const [questionCountOpt, setQuestionCountOpt] = useState<number>(5);

  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [checkedQuestions, setCheckedQuestions] = useState<Record<string, boolean>>({});
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [completedAttempt, setCompletedAttempt] = useState<QuizAttempt | null>(null);
  const [customQuestions, setCustomQuestions] = useState<QuizQuestion[]>(() => loadCustomQuestions());
  const [loadingCustomQuestions, setLoadingCustomQuestions] = useState(true);

  useEffect(() => {
    let active = true;
    void getCustomQuizQuestions().then((remoteQuestions) => {
      if (!active) return;
      const merged = new Map(remoteQuestions.map((question) => [question.id, question]));
      for (const localQuestion of loadCustomQuestions()) {
        if (!merged.has(localQuestion.id)) merged.set(localQuestion.id, localQuestion);
      }
      const questions = [...merged.values()];
      setCustomQuestions(questions);
      saveCustomQuestions(questions);
    }).catch(() => {
      // Keep the built-in bank and any locally cached custom questions available offline.
    }).finally(() => { if (active) setLoadingCustomQuestions(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (stage !== 'active' && stage !== 'feedback') return;
    const id = setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => clearInterval(id);
  }, [stage]);

  const availableQuestions = useMemo(() => {
    const all = [...QUIZ_QUESTIONS, ...customQuestions];
    if (topicFilter === 'campuran') return all;
    return all.filter((q) => q.topicId === topicFilter);
  }, [topicFilter, customQuestions]);

  const startQuiz = () => {
    const pool = [...availableQuestions].sort(() => Math.random() - 0.5);
    const count = Math.min(questionCountOpt, pool.length);
    setQuestions(pool.slice(0, count));
    setCurrentIdx(0);
    setSelectedAnswers({});
    setCheckedQuestions({});
    setElapsedSeconds(0);
    setCompletedAttempt(null);
    setStage('active');
  };

  const currentQuestion = questions[currentIdx];
  const currentSelected = currentQuestion ? selectedAnswers[currentQuestion.id] : undefined;

  const handleSelectOption = (optIdx: number) => {
    if (!currentQuestion) return;
    if (checkedQuestions[currentQuestion.id]) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [currentQuestion.id]: optIdx,
    }));
  };

  const handleCheckCurrentAnswer = () => {
    if (!currentQuestion || currentSelected === undefined) return;
    setCheckedQuestions((prev) => ({
      ...prev,
      [currentQuestion.id]: true,
    }));
    onQuestionAnswered?.();
    setStage('feedback');
  };

  const finalizeQuiz = () => {
    const records: QuizAnswerRecord[] = questions.map((q) => {
      const sel = selectedAnswers[q.id] ?? -1;
      return {
        questionId: q.id,
        selectedIndex: sel,
        isCorrect: sel === q.correctIndex,
      };
    });

    const correctCount = records.filter((r) => r.isCorrect).length;
    const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

    const weakSet = new Set<string>();
    records.forEach((rec) => {
      if (!rec.isCorrect) {
        const q = questions.find((item) => item.id === rec.questionId);
        if (q) weakSet.add(q.subtopic);
      }
    });

    const xpEarned = correctCount * 20 + (score === 100 ? 40 : 15);
    const attempt: QuizAttempt = {
      id: `attempt-${Date.now()}`,
      dateIso: new Date().toISOString(),
      topicFilter,
      score,
      correctCount,
      totalQuestions: questions.length,
      durationSeconds: elapsedSeconds,
      xpEarned,
      answers: records,
      weakSubtopics: Array.from(weakSet),
    };

    setCompletedAttempt(attempt);
    setShowConfirmModal(false);
    onFinishAttempt(attempt);
    setStage('results');
  };

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  // STAGE 1: SETUP
  if (stage === 'setup') {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-fade-slide">
        <div className="ms-hero-gradient text-white rounded-3xl p-5 sm:p-7 shadow-md flex items-center gap-3.5">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="min-h-[40px] min-w-[40px] rounded-xl bg-white/15 hover:bg-white/25 flex items-center justify-center text-white cursor-pointer"
            aria-label="Kembali"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-xl sm:text-2xl">
              Latihan Soal Interaktif
            </h1>
            <p className="text-xs sm:text-sm text-indigo-100">
              Pilih topik dan mode pengerjaan. Setiap soal langsung mendapat umpan balik konseptual!
            </p>
          </div>
        </div>

        <SakuMascot
          expression="happy"
          message="Siap menguji pemahamanmu? Kalau ada jawaban yang keliru, aku akan memberimu petunjuk langkah demi langkah."
        />

        <div className="ms-card p-5 sm:p-6 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#141B38] mb-2">
              1. Pilih Cakupan Materi
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {(
                [{ id: 'campuran' as const, title: 'Campuran', desc: 'Semua materi' }, ...TOPICS.map((topic) => ({ id: topic.id, title: topic.title, desc: topic.subtitle }))]
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTopicFilter(opt.id)}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
                    topicFilter === opt.id
                      ? 'bg-[#6347F5] text-white border-[#6347F5] shadow-md shadow-[#6347F5]/20'
                      : 'bg-[#F5F6FC] text-[#141B38] border-slate-200 hover:border-[#6347F5]'
                  }`}
                >
                  <div className="font-display font-bold text-sm">{opt.title}</div>
                  <div className={`text-xs mt-0.5 ${topicFilter === opt.id ? 'text-indigo-100' : 'text-slate-600'}`}>
                    {opt.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-100">
            <div>
              <label className="block text-xs font-semibold text-[#141B38] mb-2">
                2. Jumlah Soal ({availableQuestions.length} tersedia)
              </label>
              <div className="flex items-center gap-2">
                {[4, 5, Math.min(8, availableQuestions.length)].map((num, i) => (
                  <button
                    key={`${num}-${i}`}
                    type="button"
                    onClick={() => setQuestionCountOpt(num)}
                    className={`px-4 py-2 rounded-xl text-xs font-semibold border cursor-pointer tabular-nums ${
                      questionCountOpt === num
                        ? 'bg-[#6347F5] text-white border-[#6347F5]'
                        : 'bg-white text-[#141B38] border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {num} Soal
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#141B38] mb-2">
                3. Pengatur Waktu (Opsional)
              </label>
              <button
                type="button"
                onClick={() => setTimerEnabled((v) => !v)}
                className={`w-full px-4 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between cursor-pointer ${
                  timerEnabled
                    ? 'bg-indigo-50 border-indigo-200 text-[#6347F5]'
                    : 'bg-white border-slate-200 text-slate-600'
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Clock className="w-4 h-4" />
                  <span>{timerEnabled ? 'Tampilkan Timer Pengerjaan' : 'Mode Santai (Tanpa Timer)'}</span>
                </span>
                <span>{timerEnabled ? 'Aktif' : 'Nonaktif'}</span>
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={startQuiz}
            disabled={loadingCustomQuestions}
            className="w-full py-3.5 px-5 rounded-xl bg-[#6347F5] text-white text-sm font-bold hover:bg-[#5235E4] shadow-md shadow-[#6347F5]/20 transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-wait cursor-pointer"
          >
            <span>{loadingCustomQuestions ? 'Memuat Bank Soal…' : 'Mulai Latihan Sekarang'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // STAGE 2: ACTIVE QUESTION OR STAGE 3: FEEDBACK
  if ((stage === 'active' || stage === 'feedback') && currentQuestion) {
    const answeredCount = Object.keys(selectedAnswers).length;
    const isChecked = Boolean(checkedQuestions[currentQuestion.id]);
    const isCorrect = currentSelected === currentQuestion.correctIndex;
    const isLastQuestion = currentIdx === questions.length - 1;

    return (
      <div className="max-w-3xl mx-auto space-y-5 animate-fade-slide">
        {/* Top Progress Header */}
        <div className="ms-card p-4 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(true)}
                className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
              >
                Akhiri
              </button>
              <span className="text-xs font-semibold text-[#141B38] font-mono tabular-nums">
                Soal {currentIdx + 1} / {questions.length}
              </span>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-600 font-mono tabular-nums">
              <span>{currentQuestion.subtopic}</span>
              {timerEnabled && (
                <span className="inline-flex items-center gap-1 text-[#6347F5] font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  {formatTime(elapsedSeconds)}
                </span>
              )}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="h-2 bg-[#EEF2FF] rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#6347F5] to-[#06B6D4] transition-all duration-300"
              style={{ width: `${((currentIdx + 1) / questions.length) * 100}%` }}
            />
          </div>

          {/* Question Number Indicators */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {questions.map((q, idx) => {
              const checked = checkedQuestions[q.id];
              const right = selectedAnswers[q.id] === q.correctIndex;
              const isCurr = idx === currentIdx;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => {
                    setCurrentIdx(idx);
                    setStage(checkedQuestions[q.id] ? 'feedback' : 'active');
                  }}
                  className={`w-8 h-8 rounded-lg text-xs font-mono font-bold shrink-0 cursor-pointer border transition-colors ${
                    isCurr
                      ? 'bg-[#6347F5] text-white border-[#6347F5]'
                      : checked
                      ? right
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                      : selectedAnswers[q.id] !== undefined
                      ? 'bg-indigo-50 text-[#6347F5] border-indigo-200'
                      : 'bg-white text-slate-600 border-slate-200'
                  }`}
                >
                  {idx + 1}
                </button>
              );
            })}
          </div>
        </div>

        {/* Question Card */}
        <div className="ms-card p-5 sm:p-6 space-y-5">
          {currentQuestion.diagramType && (
            <div className="max-w-xs mx-auto">
              <GeometryDiagram type={currentQuestion.diagramType} className="w-full h-36" />
            </div>
          )}

          <h2 className="font-display font-bold text-base sm:text-lg text-[#141B38] leading-relaxed">
            {currentQuestion.question}
          </h2>

          {/* Options */}
          <div className="space-y-2.5">
            {currentQuestion.options.map((opt, idx) => {
              const letter = ['A', 'B', 'C', 'D'][idx];
              const isSelected = currentSelected === idx;
              const showAsCorrect = isChecked && idx === currentQuestion.correctIndex;
              const showAsWrong = isChecked && isSelected && !isCorrect;

              return (
                <button
                  key={opt}
                  type="button"
                  disabled={isChecked}
                  onClick={() => handleSelectOption(idx)}
                  className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-left text-sm flex items-center gap-3 transition-all ${
                    showAsCorrect
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950 font-semibold'
                      : showAsWrong
                      ? 'bg-rose-50 border-rose-400 text-rose-950'
                      : isSelected
                      ? 'bg-indigo-50 border-[#6347F5] text-[#141B38] font-semibold ring-1 ring-[#6347F5]'
                      : 'bg-[#F5F6FC] border-slate-200 text-[#141B38] hover:border-[#6347F5]/60'
                  } ${isChecked ? 'cursor-default' : 'cursor-pointer'}`}
                >
                  <span
                    className={`w-7 h-7 rounded-lg text-xs font-mono font-bold flex items-center justify-center shrink-0 ${
                      showAsCorrect
                        ? 'bg-emerald-600 text-white'
                        : showAsWrong
                        ? 'bg-rose-600 text-white'
                        : isSelected
                        ? 'bg-[#6347F5] text-white'
                        : 'bg-white border border-slate-200 text-slate-600'
                    }`}
                  >
                    {letter}
                  </span>
                  <span className="flex-1">{opt}</span>
                  {showAsCorrect && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
                  {showAsWrong && <XCircle className="w-5 h-5 text-rose-600 shrink-0" />}
                </button>
              );
            })}
          </div>

          {!isChecked && (
            <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={currentIdx === 0}
                onClick={() => {
                  const prevIdx = currentIdx - 1;
                  setCurrentIdx(prevIdx);
                  setStage(checkedQuestions[questions[prevIdx].id] ? 'feedback' : 'active');
                }}
                className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-semibold text-[#141B38] disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
              >
                Sebelumnya
              </button>

              <button
                type="button"
                disabled={currentSelected === undefined}
                onClick={handleCheckCurrentAnswer}
                className="px-5 py-2.5 rounded-xl bg-[#6347F5] text-white text-sm font-semibold disabled:opacity-40 hover:bg-[#5235E4] transition-colors cursor-pointer"
              >
                Periksa Jawaban
              </button>
            </div>
          )}
        </div>

        {/* PAGE I: HALAMAN UMPAN BALIK */}
        {stage === 'feedback' && isChecked && (
          <div
            className={`rounded-2xl border p-5 space-y-4 animate-fade-slide ${
              isCorrect
                ? 'bg-emerald-50/80 border-emerald-200'
                : 'bg-amber-50/80 border-amber-200'
            }`}
          >
            <div className="flex items-center gap-2.5">
              {isCorrect ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
              ) : (
                <HelpCircle className="w-6 h-6 text-amber-600 shrink-0" />
              )}
              <h3 className="font-display font-bold text-base text-[#141B38]">
                {isCorrect ? 'Jawabanmu Benar! +20 XP' : 'Belum Tepat — Yuk Pahami Konsepnya'}
              </h3>
            </div>

            <SakuMascot
              expression={isCorrect ? 'correct' : 'wrong'}
              message={
                isCorrect
                  ? currentQuestion.correctFeedback
                  : `${currentQuestion.wrongConceptExplanation} Petunjuk: ${currentQuestion.hint}`
              }
            />

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              {!isCorrect && (
                <button
                  type="button"
                  onClick={() =>
                    onAskAiAboutQuestion(
                      `Bantu aku memahami soal ini tanpa langsung memberi jawaban saja: "${currentQuestion.question}". Aku sempat memilih "${
                        currentQuestion.options[currentSelected ?? 0]
                      }".`
                    )
                  }
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#6347F5] text-white text-xs font-semibold hover:bg-[#5235E4] cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Tanya AI Personal Saku</span>
                </button>
              )}

              <div className="ml-auto flex items-center gap-2">
                {!isLastQuestion ? (
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = currentIdx + 1;
                      setCurrentIdx(nextIdx);
                      setStage(checkedQuestions[questions[nextIdx].id] ? 'feedback' : 'active');
                    }}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0F2547] text-white text-xs sm:text-sm font-semibold hover:bg-[#173566] cursor-pointer"
                  >
                    <span>Soal Berikutnya</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowConfirmModal(true)}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#6347F5] text-white text-xs sm:text-sm font-semibold hover:bg-[#5235E4] cursor-pointer"
                  >
                    <span>Selesaikan &amp; Lihat Nilai</span>
                    <Award className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Confirm Modal */}
        {showConfirmModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl border border-slate-200 max-w-sm w-full p-5 space-y-4 shadow-xl animate-fade-slide">
              <h3 className="font-display font-bold text-lg text-[#141B38]">
                Akhiri Sesi Latihan?
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Kamu telah menjawab{' '}
                <strong className="font-mono text-[#141B38]">
                  {answeredCount} dari {questions.length}
                </strong>{' '}
                soal. Hasil dan nilai akan langsung tersimpan ke riwayat belajarmu.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowConfirmModal(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Lanjutkan Latihan
                </button>
                <button
                  type="button"
                  onClick={finalizeQuiz}
                  className="px-4 py-2 rounded-xl bg-[#6347F5] text-white text-xs font-semibold hover:bg-[#5235E4] cursor-pointer"
                >
                  Ya, Lihat Hasil
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // PAGE J: HALAMAN HASIL LATIHAN (Styled after the reference's Hasil Quiz card layout!)
  if (stage === 'results' && completedAttempt) {
    const wrongCount = completedAttempt.totalQuestions - completedAttempt.correctCount;
    const accuracy = completedAttempt.score;
    const evaluationLabel =
      accuracy >= 85
        ? 'Sangat Menguasai'
        : accuracy >= 65
        ? 'Cukup Baik — Terus Pertajam'
        : 'Perlu Penguatan Konsep';

    const recommendedTopic: TopicId = completedAttempt.topicFilter === 'campuran'
      ? 'kekongruenan'
      : completedAttempt.topicFilter;

    return (
      <div className="max-w-2xl mx-auto space-y-5 animate-fade-slide">
        {/* Curved Violet Header + Overlapping Centered Student Avatar Card */}
        <div className="ms-card overflow-hidden">
          <div className="ms-hero-gradient text-white pt-5 pb-14 px-6 text-center relative">
            <h1 className="font-display font-bold text-lg">Hasil Latihan</h1>
            <p className="text-xs text-indigo-100 mt-0.5">{evaluationLabel}</p>
          </div>

          <div className="-mt-10 px-5 pb-6 flex flex-col items-center">
            <div className="w-16 h-16 rounded-full bg-white p-1 shadow-md">
              <div className="w-full h-full rounded-full bg-gradient-to-br from-[#06B6D4] to-[#6347F5] text-white font-display font-extrabold text-lg flex items-center justify-center">
                {studentName.slice(0, 2).toUpperCase()}
              </div>
            </div>

            <h2 className="font-display font-bold text-base text-[#141B38] mt-2">
              {studentName}
            </h2>
            <p className="text-xs text-slate-500">{studentKelas}</p>

            {/* 3 + 2 Metric Grid (matching reference!) */}
            <div className="w-full grid grid-cols-3 gap-2.5 mt-5">
              <div className="bg-[#F5F6FC] border border-slate-200/70 rounded-xl p-3 text-center">
                <div className="font-mono font-extrabold text-2xl text-[#6347F5] tabular-nums">
                  {completedAttempt.score}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Nilai Akhir</div>
              </div>
              <div className="bg-[#F5F6FC] border border-slate-200/70 rounded-xl p-3 text-center">
                <div className="font-mono font-extrabold text-2xl text-emerald-600 tabular-nums">
                  {completedAttempt.correctCount}/{completedAttempt.totalQuestions}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Jawaban Benar</div>
              </div>
              <div className="bg-[#F5F6FC] border border-slate-200/70 rounded-xl p-3 text-center">
                <div className="font-mono font-extrabold text-2xl text-rose-500 tabular-nums">
                  {wrongCount}/{completedAttempt.totalQuestions}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Jawaban Salah</div>
              </div>
            </div>

            <div className="w-full grid grid-cols-2 gap-2.5 mt-2.5">
              <div className="bg-[#F5F6FC] border border-slate-200/70 rounded-xl p-3 text-center">
                <div className="font-mono font-extrabold text-xl text-[#141B38] tabular-nums flex items-center justify-center gap-1">
                  <Sparkles className="w-4 h-4 text-[#6347F5]" />
                  <span>+{completedAttempt.xpEarned} XP</span>
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Poin Didapatkan</div>
              </div>
              <div className="bg-[#F5F6FC] border border-slate-200/70 rounded-xl p-3 text-center">
                <div className="font-mono font-extrabold text-xl text-[#141B38] tabular-nums">
                  {formatTime(completedAttempt.durationSeconds)}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">Durasi Pengerjaan</div>
              </div>
            </div>
          </div>
        </div>

        {/* Saku Recommendation & Action Rows */}
        <SakuMascot
          expression={completedAttempt.score >= 70 ? 'correct' : 'wrong'}
          message={
            completedAttempt.weakSubtopics.length > 0
              ? `Rekomendasi Saku: Fokus pelajari ulang bagian "${completedAttempt.weakSubtopics.join(
                  ', '
                )}" agar nilaimu makin sempurna!`
              : 'Luar biasa! Kamu menguasai seluruh soal pada sesi ini tanpa celah.'
          }
        />

        {/* 4 Required Navigation Actions */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setStage('setup')}
            className="py-3 px-4 rounded-xl bg-white border border-slate-200 text-[#141B38] text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4 text-[#6347F5]" />
            <span>Ulangi Latihan</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('topics', { topicId: recommendedTopic })}
            className="py-3 px-4 rounded-xl bg-[#6347F5] text-white text-xs sm:text-sm font-bold hover:bg-[#5235E4] shadow-md shadow-[#6347F5]/20 transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>Pelajari Materi</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="py-3 px-4 rounded-xl bg-white border border-slate-200 text-[#141B38] text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Lihat Kemajuan
          </button>

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="py-3 px-4 rounded-xl bg-white border border-slate-200 text-[#141B38] text-xs sm:text-sm font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
          >
            Kembali ke Beranda
          </button>
        </div>
      </div>
    );
  }

  return null;
};
