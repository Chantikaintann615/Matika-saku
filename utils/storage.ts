import { BADGES, LESSONS, QUIZ_QUESTIONS, computeLevel } from '../data/curriculum';
import {
  AppProgressState,
  BadgeId,
  QuizAttempt,
  QuizQuestion,
  StudentProfile,
  TopicId,
} from '../types';

export { computeLevel };

const PROGRESS_PREFIX = 'matika_saku_progress_v1_';
const CUSTOM_QUESTIONS_KEY = 'matika_saku_custom_questions_v1';

export function formatLocalDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayStr(): string {
  return formatLocalDate(new Date());
}

export function getYesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return formatLocalDate(d);
}

export function syncStreakForToday(progress: AppProgressState): AppProgressState {
  const today = getTodayStr();
  const yesterday = getYesterdayStr();
  const lastAct = progress.lastActivityDate ?? null;

  if (!lastAct) {
    return progress.streakDays === 0 ? progress : { ...progress, streakDays: 0 };
  }
  if (lastAct !== today && lastAct !== yesterday && progress.streakDays !== 0) {
    // Student missed a day without using or working in the app -> reset streak
    return {
      ...progress,
      streakDays: 0,
    };
  }
  return progress;
}

export function applyLearningActivityStreak(progress: AppProgressState): {
  nextProgress: AppProgressState;
  streakIncremented: boolean;
} {
  const synced = syncStreakForToday(progress);
  const today = getTodayStr();
  const yesterday = getYesterdayStr();

  if (synced.lastActivityDate === today) {
    return { nextProgress: synced, streakIncremented: false };
  }

  const nextStreak =
    synced.lastActivityDate === yesterday ? Math.max(synced.streakDays, 0) + 1 : 1;

  return {
    nextProgress: {
      ...synced,
      streakDays: nextStreak,
      lastActivityDate: today,
      lastActiveDate: today,
    },
    streakIncremented: true,
  };
}

export function createFreshProgress(studentName: string): AppProgressState {
  return {
    xp: 0,
    streakDays: 0,
    lastActiveDate: getTodayStr(),
    lastActivityDate: null,
    dailyChallengeDoneDate: null,
    completedLessonIds: [],
    exploredSolids3D: [],
    unlockedBadges: [],
    lastTopicId: 'kekongruenan',
    lastLessonId: 'kk-konsep',
    quizHistory: [],
    chatHistory: [
      {
        id: 'chat-welcome',
        role: 'assistant',
        text: `Halo ${studentName}! Selamat datang di Matika Saku. Mulai belajar atau kerjakan soal untuk membangun streak harianmu!`,
        timestamp: new Date().toISOString(),
      },
    ],
  };
}

export function loadProgress(user: StudentProfile): AppProgressState {
  try {
    const raw = localStorage.getItem(PROGRESS_PREFIX + user.id);
    if (!raw) {
      const seed = createFreshProgress(user.name);
      localStorage.setItem(PROGRESS_PREFIX + user.id, JSON.stringify(seed));
      return syncStreakForToday(seed);
    }
    const parsed = JSON.parse(raw) as AppProgressState;
    // Backfill lastActivityDate for older records if missing
    const normalized: AppProgressState = {
      ...parsed,
      lastActivityDate:
        parsed.lastActivityDate !== undefined
          ? parsed.lastActivityDate
          : parsed.streakDays > 0
          ? getYesterdayStr()
          : null,
    };
    const synced = syncStreakForToday(normalized);
    if (synced.streakDays !== parsed.streakDays) {
      localStorage.setItem(PROGRESS_PREFIX + user.id, JSON.stringify(synced));
    }
    return synced;
  } catch {
    return createFreshProgress(user.name);
  }
}

export function saveProgress(userId: string, progress: AppProgressState): void {
  try {
    localStorage.setItem(PROGRESS_PREFIX + userId, JSON.stringify(progress));
  } catch {
    // ignore
  }
}

export function loadCustomQuestions(): QuizQuestion[] {
  try {
    const raw = localStorage.getItem(CUSTOM_QUESTIONS_KEY);
    if (!raw) return [];
    return JSON.parse(raw) as QuizQuestion[];
  } catch {
    return [];
  }
}

export function saveCustomQuestions(questions: QuizQuestion[]): void {
  try {
    localStorage.setItem(CUSTOM_QUESTIONS_KEY, JSON.stringify(questions));
  } catch {
    // ignore
  }
}

export function getAllQuizQuestions(): QuizQuestion[] {
  return [...QUIZ_QUESTIONS, ...loadCustomQuestions()];
}

export function evaluateUnlockedBadges(progress: AppProgressState): BadgeId[] {
  const unlocked = new Set<BadgeId>(progress.unlockedBadges);

  if (progress.completedLessonIds.length >= 1) {
    unlocked.add('first-step');
  }

  const completedTopics = new Set(
    progress.completedLessonIds
      .map((lid) => LESSONS.find((l) => l.id === lid)?.topicId)
      .filter(Boolean)
  );
  if (completedTopics.size >= 2) {
    unlocked.add('math-explorer');
  }

  const totalAnswered = progress.quizHistory.reduce((acc, q) => acc + q.totalQuestions, 0);
  if (totalAnswered >= 10) {
    unlocked.add('problem-solver');
  }

  if (progress.quizHistory.some((q) => q.score === 100)) {
    unlocked.add('perfect-score');
  }

  if (progress.exploredSolids3D.length >= 4) {
    unlocked.add('spatial-architect');
  }

  return BADGES.map((b) => b.id).filter((id) => unlocked.has(id));
}

export function getTopicCompletionPercent(progress: AppProgressState, topicId: TopicId): number {
  const topicLessons = LESSONS.filter((l) => l.topicId === topicId);
  if (topicLessons.length === 0) return 0;
  const done = topicLessons.filter((l) => progress.completedLessonIds.includes(l.id)).length;
  return Math.round((done / topicLessons.length) * 100);
}

export function getOverallCompletionPercent(progress: AppProgressState): number {
  if (LESSONS.length === 0) return 0;
  return Math.round((progress.completedLessonIds.length / LESSONS.length) * 100);
}

export function getAverageScore(history: QuizAttempt[]): number {
  if (history.length === 0) return 0;
  const total = history.reduce((sum, item) => sum + item.score, 0);
  return Math.round(total / history.length);
}

export function getRecommendedNextStep(progress: AppProgressState): {
  topicId: TopicId;
  lessonId: string;
  reason: string;
} {
  const latest = progress.quizHistory[progress.quizHistory.length - 1];
  if (latest && latest.weakSubtopics.length > 0) {
    const weakSub = latest.weakSubtopics[0];
    const matchedQuestion = getAllQuizQuestions().find((q) => q.subtopic === weakSub);
    if (matchedQuestion) {
      const targetLesson =
        LESSONS.find(
          (l) =>
            l.topicId === matchedQuestion.topicId &&
            (l.title.toLowerCase().includes(weakSub.split(' ')[0].toLowerCase()) ||
              l.subtitle.toLowerCase().includes(weakSub.split(' ')[0].toLowerCase()))
        ) || LESSONS.find((l) => l.topicId === matchedQuestion.topicId)!;
      return {
        topicId: targetLesson.topicId,
        lessonId: targetLesson.id,
        reason: `Perkuat konsep "${weakSub}" dari hasil latihan terakhirmu`,
      };
    }
  }

  const nextIncomplete = LESSONS.find((l) => !progress.completedLessonIds.includes(l.id));
  if (nextIncomplete) {
    return {
      topicId: nextIncomplete.topicId,
      lessonId: nextIncomplete.id,
      reason: 'Lanjutkan materi berikutnya di jalur belajarmu',
    };
  }

  return {
    topicId: 'kekongruenan',
    lessonId: 'kk-segitiga',
    reason: 'Semua modul selesai! Pertajam pemahaman dengan pembuktian segitiga',
  };
}
