/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useState } from 'react';
import { ASSET_PATHS, BADGES, LESSONS, TOPICS } from './data/curriculum';
import { DEFAULT_DEVELOPER_PROFILE } from './data/developerProfile';
import {
  AppProgressState,
  BadgeDef,
  ChatMessage,
  DeveloperProfile,
  PageId,
  QuizAttempt,
  SolidType,
  StudentProfile,
  TopicId,
} from './types';
import {
  applyLearningActivityStreak,
  evaluateUnlockedBadges,
  getAverageScore,
  getTodayStr,
  loadProgress,
  saveProgress,
  syncStreakForToday,
} from './utils/storage';
import { AppMenu } from './components/AppMenu';
import {
  getCurrentUser,
  getDeveloperProfile,
  getOwnProgress,
  getStudents,
  getStudentProgresses,
  logout as logoutFromServer,
  saveOwnProgress,
  saveDeveloperProfile,
  updateOwnProfile,
} from './utils/api';
import { SplashScreen, AuthPage } from './components/SplashAndAuth';
import { AdminDashboard } from './components/AdminDashboard';
import { HomeDashboard } from './components/HomeDashboard';
import { LessonPage, TopicsPage } from './components/LearningPages';
import { VisualHubPage } from './components/VisualHubPage';
import { ExamplesPage } from './components/ExamplesPage';
import { QuizFlow } from './components/QuizFlow';
import { AiChatPage } from './components/AiChatPage';
import {
  ProfilePage,
  ProgressPage,
  ReportPage,
} from './components/AnalyticsAndProfilePages';
import {
  ArrowLeft,
  Award,
  BookOpen,
  ClipboardCheck,
  Flame,
  Home,
  LineChart,
  MessageSquare,
  User,
  X,
} from 'lucide-react';

async function loadStudentProgress(user: StudentProfile): Promise<AppProgressState> {
  const normalize = (state: AppProgressState): AppProgressState => {
    const lesson = LESSONS.find((item) => item.id === state.lastLessonId);
    const topic = TOPICS.find((item) => item.id === (lesson?.topicId || state.lastTopicId)) || TOPICS[0];
    const nextLesson = lesson || LESSONS.find((item) => item.topicId === topic.id) || LESSONS[0];
    const validLessons = new Set(LESSONS.map((item) => item.id));
    return {
      ...state,
      completedLessonIds: state.completedLessonIds.filter((id) => validLessons.has(id)),
      lastTopicId: nextLesson.topicId,
      lastLessonId: nextLesson.id,
    };
  };
  try {
    const serverProgress = await getOwnProgress();
    if (serverProgress) {
      const synced = syncStreakForToday(normalize(serverProgress));
      saveProgress(user.id, synced);
      return synced;
    }

    // Migrate existing browser progress to the server on the first sign-in after this update.
    return normalize(loadProgress(user));
  } catch (error) {
    console.error('Gagal memuat progres dari server; memakai salinan perangkat ini:', error);
    return normalize(loadProgress(user));
  }
}

export default function App() {
  const [users, setUsers] = useState<StudentProfile[]>([]);
  const [studentProgresses, setStudentProgresses] = useState<Record<string, AppProgressState>>({});
  const [currentUser, setCurrentUser] = useState<StudentProfile | null>(null);
  const [page, setPage] = useState<PageId>('splash');
  const [progress, setProgress] = useState<AppProgressState | null>(null);
  const [progressReady, setProgressReady] = useState(false);
  const [sessionLoading, setSessionLoading] = useState(true);
  const [splashFinished, setSplashFinished] = useState(false);
  const [startupError, setStartupError] = useState<string | null>(null);
  const [developerProfile, setDeveloperProfile] = useState<DeveloperProfile>(DEFAULT_DEVELOPER_PROFILE);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    try {
      return localStorage.getItem('matika-saku-theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });

  const [activeTopicId, setActiveTopicId] = useState<TopicId>('kekongruenan');
  const [activeLessonId, setActiveLessonId] = useState<string>(LESSONS[0].id);
  const [activeSolid, setActiveSolid] = useState<SolidType>('kubus');
  const [activeExampleId, setActiveExampleId] = useState<string | undefined>(undefined);
  const [quizTopic, setQuizTopic] = useState<TopicId | 'campuran'>('campuran');
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);
  const [badgeToast, setBadgeToast] = useState<BadgeDef | null>(null);
  const [streakToast, setStreakToast] = useState<number | null>(null);
  const [logoErr, setLogoErr] = useState(false);

  useEffect(() => {
    let active = true;
    void getCurrentUser()
      .then(async (user) => {
        if (!active || !user) return;
        let adminStudents: StudentProfile[] = [];
        let adminProgress: Record<string, AppProgressState> = {};
        if (user.role === 'admin') {
          [adminStudents, adminProgress] = await Promise.all([
            getStudents(),
            getStudentProgresses().catch((error: unknown) => {
              console.error('Progres siswa dari server belum tersedia:', error);
              return {};
            }),
          ]);
        }
        if (!active) return;
        setCurrentUser(user);
        setUsers(adminStudents);
        setStudentProgresses(adminProgress);
        if (user.role === 'student') {
          const loaded = await loadStudentProgress(user);
          if (!active) return;
          setProgress(loaded);
          setProgressReady(true);
          setActiveTopicId(loaded.lastTopicId);
          setActiveLessonId(loaded.lastLessonId);
        }
      })
      .catch((error: unknown) => {
        if (active) {
          setStartupError(
            error instanceof Error
              ? error.message
              : 'Server login tidak dapat dihubungi. Pastikan aplikasi dan MySQL berjalan.'
          );
        }
      })
      .finally(() => {
        if (active) setSessionLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (currentUser?.role !== 'admin') return;
    let active = true;
    const refreshStudentProgress = () => {
      void getStudentProgresses()
        .then((records) => {
          if (active) setStudentProgresses(records);
        })
        .catch((error: unknown) => console.error('Gagal memuat progres siswa dari server:', error));
    };
    const interval = window.setInterval(refreshStudentProgress, 30_000);
    window.addEventListener('focus', refreshStudentProgress);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener('focus', refreshStudentProgress);
    };
  }, [currentUser]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    try {
      localStorage.setItem('matika-saku-theme', theme);
    } catch {
      // Keep the selected theme for this session when storage is unavailable.
    }
  }, [theme]);

  useEffect(() => {
    let active = true;
    void getDeveloperProfile()
      .then((profile) => {
        if (active) setDeveloperProfile(profile);
      })
      .catch((error: unknown) => console.error('Profil pengembang belum dapat dimuat:', error));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!progressReady || !progress || currentUser?.role !== 'student') return;
    const timer = window.setTimeout(() => {
      void saveOwnProgress(progress).catch((error: unknown) => {
        console.error('Progres belum tersinkron ke server:', error);
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [currentUser, progress, progressReady]);

  useEffect(() => {
    if (!splashFinished || sessionLoading) return;
    if (!currentUser) setPage('auth');
    else setPage(currentUser.role === 'admin' ? 'admin' : 'home');
  }, [splashFinished, sessionLoading, currentUser]);

  // Sync progress updates to localStorage, evaluate badges, and update real-time streak on real learning activity
  const commitProgress = useCallback(
    (
      updater: (prev: AppProgressState) => AppProgressState,
      countAsActivity: boolean | ((prev: AppProgressState) => boolean) = false
    ) => {
      if (!currentUser || currentUser.role === 'admin') return;
      setProgress((prev) => {
        if (!prev) return prev;
        const nextRaw = updater(prev);
        const shouldCount =
          typeof countAsActivity === 'function' ? countAsActivity(prev) : countAsActivity;

        let syncedNext: AppProgressState;
        if (shouldCount) {
          const { nextProgress, streakIncremented } = applyLearningActivityStreak(nextRaw);
          syncedNext = nextProgress;
          if (streakIncremented) {
            setStreakToast(nextProgress.streakDays);
          }
        } else {
          syncedNext = syncStreakForToday(nextRaw);
        }

        const evaluatedBadges = evaluateUnlockedBadges(syncedNext);
        const newlyUnlocked = evaluatedBadges.find(
          (b) => !prev.unlockedBadges.includes(b)
        );
        if (newlyUnlocked) {
          const def = BADGES.find((item) => item.id === newlyUnlocked);
          if (def) setBadgeToast(def);
        }
        const finalNext: AppProgressState = {
          ...syncedNext,
          unlockedBadges: evaluatedBadges,
          lastActiveDate: getTodayStr(),
        };
        saveProgress(currentUser.id, finalNext);
        return finalNext;
      });
    },
    [currentUser]
  );

  // Real-time streak validation on window focus, visibility change, and 60s clock check
  useEffect(() => {
    if (!currentUser || currentUser.role === 'admin') return;

    const checkRealTimeStreak = () => {
      setProgress((prev) => {
        if (!prev) return prev;
        const synced = syncStreakForToday(prev);
        if (synced.streakDays !== prev.streakDays) {
          saveProgress(currentUser.id, synced);
          return synced;
        }
        return prev;
      });
    };

    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkRealTimeStreak();
      }
    };

    window.addEventListener('focus', checkRealTimeStreak);
    document.addEventListener('visibilitychange', handleVisibility);
    const interval = setInterval(checkRealTimeStreak, 60_000);

    return () => {
      window.removeEventListener('focus', checkRealTimeStreak);
      document.removeEventListener('visibilitychange', handleVisibility);
      clearInterval(interval);
    };
  }, [currentUser]);

  useEffect(() => {
    if (!badgeToast) return;
    const t = setTimeout(() => setBadgeToast(null), 4500);
    return () => clearTimeout(t);
  }, [badgeToast]);

  useEffect(() => {
    if (streakToast === null) return;
    const t = setTimeout(() => setStreakToast(null), 4500);
    return () => clearTimeout(t);
  }, [streakToast]);

  const handleSplashFinish = useCallback(() => setSplashFinished(true), []);

  const handleLoginSuccess = async (user: StudentProfile) => {
    let adminStudents: StudentProfile[] = [];
    let adminProgress: Record<string, AppProgressState> = {};
    if (user.role === 'admin') {
      [adminStudents, adminProgress] = await Promise.all([
        getStudents(),
        getStudentProgresses().catch((error: unknown) => {
          console.error('Progres siswa dari server belum tersedia:', error);
          return {};
        }),
      ]);
    }
    setCurrentUser(user);
    setStartupError(null);
    setUsers(adminStudents);
    setStudentProgresses(adminProgress);
    if (user.role === 'admin') {
      setProgress(null);
      setProgressReady(false);
      setPage('admin');
      return;
    }
    setProgressReady(false);
    const loaded = await loadStudentProgress(user);
    setProgress(loaded);
    setProgressReady(true);
    setActiveTopicId(loaded.lastTopicId);
    setActiveLessonId(loaded.lastLessonId);
    setPage('home');
  };

  const handleLogout = async () => {
    try {
      await logoutFromServer();
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : 'Tidak dapat keluar dari akun. Coba kembali.'
      );
      return;
    }
    setCurrentUser(null);
    setProgress(null);
    setProgressReady(false);
    setUsers([]);
    setStudentProgresses({});
    setStartupError(null);
    setPage('auth');
  };

  const handleNavigate = (
    target: PageId,
    opts?: {
      topicId?: TopicId;
      lessonId?: string;
      solid?: SolidType;
      exampleId?: string;
    }
  ) => {
    if (target === 'admin') return; // Never accessible from student navigation
    if (opts?.topicId) {
      setActiveTopicId(opts.topicId);
      if (target === 'quiz') setQuizTopic(opts.topicId);
    } else if (target === 'quiz') {
      setQuizTopic('campuran');
    }

    if (opts?.lessonId) {
      setActiveLessonId(opts.lessonId);
    } else if (opts?.topicId && target === 'lesson') {
      const firstOfTopic = LESSONS.find((l) => l.topicId === opts.topicId);
      if (firstOfTopic) setActiveLessonId(firstOfTopic.id);
    }

    if (opts?.solid) setActiveSolid(opts.solid);
    if (opts?.exampleId) setActiveExampleId(opts.exampleId);

    setPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteLesson = (lessonId: string) => {
    const lesson = LESSONS.find((l) => l.id === lessonId);
    commitProgress((prev) => {
      if (prev.completedLessonIds.includes(lessonId)) return prev;
      return {
        ...prev,
        xp: prev.xp + 50,
        completedLessonIds: [...prev.completedLessonIds, lessonId],
        lastTopicId: lesson?.topicId || prev.lastTopicId,
        lastLessonId: lessonId,
      };
    }, true);
  };

  const handleSolidExplored = useCallback(
    (solid: SolidType) => {
      commitProgress(
        (prev) => {
          if (prev.exploredSolids3D.includes(solid)) return prev;
          return {
            ...prev,
            xp: prev.xp + 10,
            exploredSolids3D: [...prev.exploredSolids3D, solid],
          };
        },
        (prev) => !prev.exploredSolids3D.includes(solid)
      );
    },
    [commitProgress]
  );

  const handleQuestionAnswered = useCallback(() => {
    commitProgress((prev) => prev, true);
  }, [commitProgress]);

  const handleExampleStepRevealed = useCallback(() => {
    commitProgress((prev) => prev, true);
  }, [commitProgress]);

  const handleFinishQuizAttempt = (attempt: QuizAttempt) => {
    commitProgress(
      (prev) => ({
        ...prev,
        xp: prev.xp + attempt.xpEarned,
        quizHistory: [...prev.quizHistory, attempt],
      }),
      true
    );
  };

  const handleCompleteDailyChallenge = () => {
    const today = getTodayStr();
    commitProgress(
      (prev) => {
        if (prev.dailyChallengeDoneDate === today) return prev;
        return {
          ...prev,
          xp: prev.xp + 30,
          dailyChallengeDoneDate: today,
        };
      },
      true
    );
  };

  const handleUpdateChatMessages = (msgs: ChatMessage[]) => {
    commitProgress(
      (prev) => ({
        ...prev,
        chatHistory: msgs,
      }),
      (prev) =>
        msgs.length > prev.chatHistory.length &&
        msgs[msgs.length - 1]?.role === 'user'
    );
  };

  const handleUpdateProfile = async (updates: { name: string; kelas: string }) => {
    const updatedUser = await updateOwnProfile(updates);
    setCurrentUser(updatedUser);
  };

  const handleSaveDeveloperProfile = async (profile: DeveloperProfile) => {
    const saved = await saveDeveloperProfile(profile);
    setDeveloperProfile(saved);
  };

  const toggleTheme = () => setTheme((current) => current === 'dark' ? 'light' : 'dark');

  const studentMenuItems = [
    { label: 'Beranda', onClick: () => handleNavigate('home') },
    { label: 'Materi Belajar', onClick: () => handleNavigate('topics') },
    { label: 'Visual', onClick: () => handleNavigate('visual') },
    { label: 'Contoh Soal', onClick: () => handleNavigate('examples') },
    { label: 'Latihan', onClick: () => handleNavigate('quiz') },
    { label: 'Kemajuan', onClick: () => handleNavigate('progress') },
    { label: 'Profil Siswa', onClick: () => handleNavigate('profile') },
    { label: 'Tanya Saku', onClick: () => handleNavigate('ai-chat') },
  ];

  if (page === 'splash') {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  if (page === 'auth' || !currentUser) {
    return (
      <div className="ms-app-background min-h-screen">
      <AuthPage
        onLoginSuccess={handleLoginSuccess}
        initialError={startupError}
      />
      <AppMenu profile={developerProfile} theme={theme} onToggleTheme={toggleTheme} floating />
      </div>
    );
  }

  // Strictly isolated Admin Dashboard: ONLY rendered when logged in as admin
  if (currentUser.role === 'admin') {
    return (
      <div className="ms-app-background min-h-screen">
      <AdminDashboard
        admin={currentUser}
        users={users}
        studentProgresses={studentProgresses}
        onUsersUpdated={setUsers}
        onLogout={handleLogout}
        developerProfile={developerProfile}
        onSaveDeveloperProfile={handleSaveDeveloperProfile}
        theme={theme}
        onToggleTheme={toggleTheme}
      />
      </div>
    );
  }

  if (!progress) {
    return (
      <div className="ms-app-background min-h-screen">
        <AuthPage onLoginSuccess={handleLoginSuccess} initialError={startupError} />
        <AppMenu profile={developerProfile} theme={theme} onToggleTheme={toggleTheme} floating />
      </div>
    );
  }

  const isSubPage =
    page === 'lesson' ||
    page === 'visual' ||
    page === 'examples' ||
    page === 'ai-chat' ||
    page === 'report';

  const mobileTabGroup = (p: PageId): 'home' | 'topics' | 'quiz' | 'progress' | 'profile' => {
    if (p === 'topics' || p === 'lesson' || p === 'visual') return 'topics';
    if (p === 'quiz' || p === 'examples' || p === 'feedback' || p === 'results') return 'quiz';
    if (p === 'progress' || p === 'report') return 'progress';
    if (p === 'profile') return 'profile';
    return 'home';
  };

  const activeMobileTab = mobileTabGroup(page);

  return (
    <div className="ms-app-background min-h-screen text-[#141B38] flex flex-col">
      {/* Top Bar (3-Zone Desktop Contract / Compact Mobile Top Bar) */}
      <header className="no-print sticky top-0 z-[70] h-[52px] sm:h-16 bg-white/95 border-b border-slate-200/70 px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8 shadow-[0_2px_12px_rgba(30,37,99,0.04)]">
        {/* Zone 1: Brand Title / Back on Mobile Subpage */}
        <div className="flex items-center gap-2.5 shrink-0">
          {isSubPage && (
            <button
              type="button"
              onClick={() => handleNavigate('home')}
              className="lg:hidden min-h-[36px] min-w-[36px] rounded-lg hover:bg-slate-100 flex items-center justify-center text-[#0F2547] cursor-pointer"
              aria-label="Kembali ke Beranda"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => handleNavigate('home')}
            className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
          >
            {!logoErr ? (
              <img
                src={ASSET_PATHS.logo}
                alt="Matika Saku"
                referrerPolicy="no-referrer"
                onError={() => setLogoErr(true)}
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg object-contain"
              />
            ) : null}
            <span className="font-display font-bold text-base sm:text-lg tracking-tight text-[#0F2547]">
              Matika Saku
            </span>
          </button>
        </div>

        {/* Zone 2: Clean Single-Line Nav Links (Desktop) */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-600">
          {(
            [
              { id: 'home', label: 'Beranda' },
              { id: 'topics', label: 'Materi Belajar' },
              { id: 'visual', label: 'Visual' },
              { id: 'examples', label: 'Contoh Soal' },
              { id: 'quiz', label: 'Latihan' },
              { id: 'progress', label: 'Kemajuan' },
            ] as const
          ).map((navItem) => {
            const active = page === navItem.id;
            return (
              <button
                key={navItem.id}
                type="button"
                onClick={() => handleNavigate(navItem.id)}
                className={`whitespace-nowrap shrink-0 py-1 transition-colors cursor-pointer border-b-2 ${
                  active
                    ? 'text-[#6347F5] font-bold border-[#6347F5]'
                    : 'border-transparent hover:text-[#141B38]'
                }`}
              >
                {navItem.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Primary Action (AI Saku + Profile Access) */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => handleNavigate('ai-chat')}
            aria-label="Tanya Saku"
            className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors inline-flex items-center gap-1.5 cursor-pointer ${
              page === 'ai-chat'
                ? 'bg-[#5235E4] text-white shadow-sm'
                : 'bg-[#6347F5] text-white hover:bg-[#5235E4] shadow-xs shadow-[#6347F5]/20'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Tanya Saku</span>
          </button>

          <AppMenu profile={developerProfile} theme={theme} onToggleTheme={toggleTheme} items={studentMenuItems} />

          <button
            type="button"
            onClick={() => handleNavigate('profile')}
            aria-label="Profil Siswa"
            className="hidden sm:flex w-9 h-9 rounded-xl bg-sky-50 border border-sky-200 text-[#0F2547] font-display font-bold text-xs items-center justify-center hover:bg-sky-100 cursor-pointer"
          >
            {currentUser.name.slice(0, 2).toUpperCase()}
          </button>
        </div>
      </header>

      {/* Real-time Streak & Achievement Toasts */}
      <div className="no-print fixed top-16 right-4 z-50 flex flex-col gap-2.5 max-w-xs">
        {streakToast !== null && (
          <div className="bg-gradient-to-r from-[#4F39E8] to-[#7C5CFA] text-white rounded-2xl p-4 shadow-xl border border-indigo-300/30 flex items-start gap-3 animate-fade-slide">
            <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Flame className="w-5 h-5 text-amber-300" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-semibold text-indigo-100">
                Streak Harian Bertambah!
              </div>
              <div className="font-display font-bold text-sm">
                {streakToast} Hari Beruntun
              </div>
              <p className="text-xs text-indigo-100 mt-0.5">
                Pertahankan belajarmu setiap hari agar streak tetap menyala.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setStreakToast(null)}
              className="text-indigo-200 hover:text-white cursor-pointer"
              aria-label="Tutup notifikasi streak"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {badgeToast && (
          <div className="bg-[#0F2547] text-white rounded-2xl p-4 shadow-xl border border-sky-400/30 flex items-start gap-3 animate-fade-slide">
            <div className="w-9 h-9 rounded-xl bg-[#7C3AED] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[11px] font-semibold text-[#38BDF8]">
                Badge Baru Terbuka!
              </div>
              <div className="font-display font-bold text-sm">{badgeToast.title}</div>
              <p className="text-xs text-sky-100 mt-0.5">{badgeToast.description}</p>
            </div>
            <button
              type="button"
              onClick={() => setBadgeToast(null)}
              className="text-sky-200 hover:text-white cursor-pointer"
              aria-label="Tutup notifikasi"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24 lg:pb-10">
        {page === 'home' && (
          <HomeDashboard
            student={currentUser}
            progress={progress}
            onCompleteDailyChallenge={handleCompleteDailyChallenge}
            onNavigate={handleNavigate}
          />
        )}

        {page === 'topics' && (
          <TopicsPage
            progress={progress}
            onSelectTopic={(topicId, lessonId) =>
              handleNavigate('lesson', { topicId, lessonId })
            }
            onBack={() => handleNavigate('home')}
          />
        )}

        {page === 'lesson' && (
          <LessonPage
            topicId={activeTopicId}
            lessonId={activeLessonId}
            progress={progress}
            onChangeLesson={(lid) => {
              setActiveLessonId(lid);
              commitProgress((prev) => ({
                ...prev,
                lastLessonId: lid,
                lastTopicId: activeTopicId,
              }));
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onCompleteLesson={handleCompleteLesson}
            onNavigate={handleNavigate}
          />
        )}

        {page === 'visual' && <VisualHubPage onBack={() => handleNavigate('home')} />}

        {page === 'examples' && (
          <ExamplesPage
            initialExampleId={activeExampleId}
            onStepRevealed={handleExampleStepRevealed}
            onNavigate={handleNavigate}
          />
        )}

        {page === 'quiz' && (
          <QuizFlow
            studentName={currentUser.name}
            studentKelas={currentUser.kelas}
            initialTopic={quizTopic}
            onQuestionAnswered={handleQuestionAnswered}
            onFinishAttempt={handleFinishQuizAttempt}
            onAskAiAboutQuestion={(questionPrompt) => {
              setPendingAiPrompt(questionPrompt);
              handleNavigate('ai-chat');
            }}
            onNavigate={handleNavigate}
          />
        )}

        {page === 'progress' && (
          <ProgressPage progress={progress} onNavigate={handleNavigate} />
        )}

        {page === 'ai-chat' && (
          <AiChatPage
            studentName={currentUser.name}
            currentTopic={activeTopicId}
            averageScore={getAverageScore(progress.quizHistory)}
            completedLessons={progress.completedLessonIds.length}
            messages={progress.chatHistory}
            pendingQuestionPrompt={pendingAiPrompt}
            onClearPendingPrompt={() => setPendingAiPrompt(null)}
            onUpdateMessages={handleUpdateChatMessages}
            onBack={() => handleNavigate('home')}
          />
        )}

        {page === 'report' && (
          <ReportPage
            student={currentUser}
            progress={progress}
            onBack={() => handleNavigate('progress')}
          />
        )}

        {page === 'profile' && (
          <ProfilePage
            student={currentUser}
            progress={progress}
            onUpdateProfile={handleUpdateProfile}
            onOpenReport={() => handleNavigate('report')}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Mobile Bottom Navigation (5 Tabs: Beranda, Materi, Latihan, Kemajuan, Profil) */}
      <nav
        aria-label="Navigasi Utama"
        className="no-print lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-white border-t border-slate-100 shadow-[0_-4px_20px_rgba(30,37,99,0.06)] grid grid-cols-5 items-center px-1"
      >
        {(
          [
            { id: 'home', label: 'Beranda', icon: Home },
            { id: 'topics', label: 'Materi Belajar', icon: BookOpen },
            { id: 'quiz', label: 'Latihan', icon: ClipboardCheck },
            { id: 'progress', label: 'Kemajuan', icon: LineChart },
            { id: 'profile', label: 'Profil', icon: User },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeMobileTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleNavigate(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                active ? 'text-[#6347F5] font-bold' : 'text-slate-400 hover:text-[#141B38]'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] tracking-tight">{tab.label}</span>
            </button>
          );
        })}
      </nav>
    </div>
  );
}
