import React, { useEffect, useMemo, useState } from 'react';
import { LESSONS, QUIZ_QUESTIONS, TOPICS } from '../data/curriculum';
import { AppProgressState, DeveloperProfile, QuizQuestion, StudentProfile, TopicId } from '../types';
import {
  createFreshProgress,
  getAverageScore,
  getOverallCompletionPercent,
  getTodayStr,
  loadCustomQuestions,
  loadProgress,
  saveCustomQuestions,
  saveProgress,
} from '../utils/storage';
import { createStudent, createStudentsBulk, deleteAdminQuizQuestion, deleteStudent, getAdminQuizQuestions, resetStudentPassword, saveAdminQuizQuestions, type BulkStudentCredential } from '../utils/api';
import {
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  Flame,
  KeyRound,
  LoaderCircle,
  LogOut,
  Plus,
  RotateCcw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { DeveloperProfileEditor } from './DeveloperProfileEditor';
import { AppMenu } from './AppMenu';
import { LessonAudioManager } from './LessonAudioManager';
import { LessonContentManager } from './LessonContentManager';
import { PasswordChangeForm } from './PasswordChangeForm';
import { QuestionDocumentImporter } from './QuestionDocumentImporter';

interface AdminDashboardProps {
  admin: StudentProfile;
  users: StudentProfile[];
  studentProgresses: Record<string, AppProgressState>;
  onUsersUpdated: (nextUsers: StudentProfile[]) => void;
  onLogout: () => void;
  developerProfile: DeveloperProfile;
  onSaveDeveloperProfile: (profile: DeveloperProfile) => Promise<void>;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  admin,
  users,
  studentProgresses,
  onUsersUpdated,
  onLogout,
  developerProfile,
  onSaveDeveloperProfile,
  theme,
  onToggleTheme,
}) => {
  const [activeTab, setActiveTab] = useState<'students' | 'questions' | 'profile' | 'developer' | 'audio' | 'lessons'>('students');
  const [searchQuery, setSearchQuery] = useState('');
  const [kelasFilter, setKelasFilter] = useState<string>('Semua');
  const [selectedStudent, setSelectedStudent] = useState<{
    profile: StudentProfile;
    progress: AppProgressState;
  } | null>(null);
  const [showAddStudentModal, setShowAddStudentModal] = useState(false);
  const [showBulkStudentModal, setShowBulkStudentModal] = useState(false);
  const [bulkStudentCount, setBulkStudentCount] = useState('1');
  const [bulkStudentAccounts, setBulkStudentAccounts] = useState<BulkStudentCredential[]>([]);
  const [bulkStudentError, setBulkStudentError] = useState<string | null>(null);
  const [creatingBulkStudents, setCreatingBulkStudents] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  // Add student form state
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newKelas, setNewKelas] = useState('XII IPA 1');
  const [newPassword, setNewPassword] = useState('');
  const [studentFormErr, setStudentFormErr] = useState<string | null>(null);
  const [accountError, setAccountError] = useState<string | null>(null);
  const [creatingStudent, setCreatingStudent] = useState(false);
  const [resetPassword, setResetPassword] = useState('');
  const [resetPasswordConfirm, setResetPasswordConfirm] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [showResetPasswordConfirm, setShowResetPasswordConfirm] = useState(false);
  const [resetPasswordError, setResetPasswordError] = useState<string | null>(null);
  const [resetPasswordSaved, setResetPasswordSaved] = useState(false);
  const [resettingPassword, setResettingPassword] = useState(false);

  // Custom question state
  const [customQuestions, setCustomQuestions] = useState<QuizQuestion[]>(() =>
    loadCustomQuestions()
  );
  const [legacyQuestionSeed] = useState<QuizQuestion[]>(() => loadCustomQuestions());
  const [qTopic, setQTopic] = useState<TopicId>('kekongruenan');
  const [qSubtopic, setQSubtopic] = useState('Bangun kongruen');
  const [qText, setQText] = useState('');
  const [qOptA, setQOptA] = useState('');
  const [qOptB, setQOptB] = useState('');
  const [qOptC, setQOptC] = useState('');
  const [qOptD, setQOptD] = useState('');
  const [qCorrectIdx, setQCorrectIdx] = useState(0);
  const [qHint, setQHint] = useState('');
  const [qNotice, setQNotice] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    void (async () => {
      try {
        const remoteQuestions = await getAdminQuizQuestions();
        const merged = new Map(remoteQuestions.map((question) => [question.id, question]));
        for (const question of legacyQuestionSeed) {
          if (!merged.has(question.id)) merged.set(question.id, question);
        }
        const questions = [...merged.values()];
        if (legacyQuestionSeed.some((question) => !remoteQuestions.some((remote) => remote.id === question.id))) {
          await saveAdminQuizQuestions(legacyQuestionSeed);
        }
        if (active) {
          setCustomQuestions(questions);
          saveCustomQuestions(questions);
        }
      } catch (error) {
        if (active) setQNotice(error instanceof Error ? `Bank soal belum dapat dimuat dari database: ${error.message}` : 'Bank soal belum dapat dimuat dari database.');
      }
    })();
    return () => { active = false; };
  }, [legacyQuestionSeed]);

  const today = getTodayStr();

  const studentRows = useMemo(() => {
    void refreshTick;
    return users
      .filter((u) => u.role !== 'admin')
      .map((u) => {
        const prog = studentProgresses[u.id] ?? loadProgress(u);
        return {
          profile: u,
          progress: prog,
          completionPct: getOverallCompletionPercent(prog),
          avgScore: getAverageScore(prog.quizHistory),
          activeToday: prog.lastActivityDate === today,
        };
      });
  }, [users, studentProgresses, today, refreshTick]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return studentRows.filter((row) => {
      const matchesSearch =
        !q ||
        row.profile.name.toLowerCase().includes(q) ||
        row.profile.email.toLowerCase().includes(q) ||
        row.profile.username.toLowerCase().includes(q);
      const matchesKelas = kelasFilter === 'Semua' || row.profile.kelas === kelasFilter;
      return matchesSearch && matchesKelas;
    });
  }, [studentRows, searchQuery, kelasFilter]);

  const classStats = useMemo(() => {
    const totalStudents = studentRows.length;
    const activeTodayCount = studentRows.filter((r) => r.activeToday).length;
    const withQuiz = studentRows.filter((r) => r.progress.quizHistory.length > 0);
    const avgClassScore =
      withQuiz.length > 0
        ? Math.round(withQuiz.reduce((s, r) => s + r.avgScore, 0) / withQuiz.length)
        : 0;
    const totalQuizzes = studentRows.reduce((s, r) => s + r.progress.quizHistory.length, 0);
    return { totalStudents, activeTodayCount, avgClassScore, totalQuizzes };
  }, [studentRows]);

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setStudentFormErr(null);
    const nameTrim = newName.trim();
    const emailTrim = newEmail.trim().toLowerCase();
    if (nameTrim.length < 3) {
      setStudentFormErr('Nama siswa minimal 3 karakter.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailTrim)) {
      setStudentFormErr('Format email tidak valid.');
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === emailTrim)) {
      setStudentFormErr('Email sudah terdaftar.');
      return;
    }
    if (newPassword.length < 8) {
      setStudentFormErr('Kata sandi harus minimal 8 karakter.');
      return;
    }

    setCreatingStudent(true);
    try {
      const newStudent = await createStudent({
        name: nameTrim,
        email: emailTrim,
        kelas: newKelas,
        password: newPassword,
      });
      saveProgress(newStudent.id, createFreshProgress(newStudent.name));
      onUsersUpdated([...users, newStudent]);
      setNewName('');
      setNewEmail('');
      setNewPassword('');
      setShowAddStudentModal(false);
    } catch (error) {
      setStudentFormErr(error instanceof Error ? error.message : 'Akun siswa gagal dibuat.');
    } finally {
      setCreatingStudent(false);
    }
  };

  const handleCreateBulkStudents = async (event: React.FormEvent) => {
    event.preventDefault();
    setBulkStudentError(null);
    const count = Number(bulkStudentCount);
    if (!Number.isInteger(count) || count < 1 || count > 200) {
      setBulkStudentError('Masukkan jumlah bilangan bulat dari 1 sampai 200.');
      return;
    }
    setCreatingBulkStudents(true);
    try {
      const accounts = await createStudentsBulk(count);
      setBulkStudentAccounts(accounts);
      const students = accounts.map(({ password: _password, ...student }) => student);
      onUsersUpdated([...users, ...students]);
    } catch (error) {
      setBulkStudentError(error instanceof Error ? error.message : 'Akun massal belum berhasil dibuat.');
    } finally {
      setCreatingBulkStudents(false);
    }
  };

  const downloadBulkStudentsCsv = () => {
    if (bulkStudentAccounts.length === 0) return;
    const csvCell = (value: string) => `"${value.replace(/"/g, '""')}"`;
    const rows = [
      ['Nama', 'Username', 'Email', 'Password Awal'],
      ...bulkStudentAccounts.map((account) => [account.name, account.username, account.email, account.password]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(csvCell).join(',')).join('\r\n')}`;
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `akun-siswa-${new Date().toISOString().slice(0, 10)}.csv`;
    anchor.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const openBulkStudentModal = () => {
    setBulkStudentCount('1');
    setBulkStudentAccounts([]);
    setBulkStudentError(null);
    setShowBulkStudentModal(true);
  };

  const closeBulkStudentModal = () => {
    if (creatingBulkStudents) return;
    setShowBulkStudentModal(false);
    setBulkStudentAccounts([]);
    setBulkStudentError(null);
  };

  const handleResetStudentProgress = (student: StudentProfile) => {
    const fresh = createFreshProgress(student.name);
    saveProgress(student.id, fresh);
    setRefreshTick((t) => t + 1);
    if (selectedStudent?.profile.id === student.id) {
      setSelectedStudent({ profile: student, progress: fresh });
    }
  };

  const handleResetStudentPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedStudent) return;
    setResetPasswordError(null);
    setResetPasswordSaved(false);
    if (resetPassword.length < 8) {
      setResetPasswordError('Kata sandi sementara minimal 8 karakter.');
      return;
    }
    if (resetPassword !== resetPasswordConfirm) {
      setResetPasswordError('Konfirmasi kata sandi belum sama.');
      return;
    }
    setResettingPassword(true);
    try {
      await resetStudentPassword(selectedStudent.profile.id, resetPassword);
      setResetPassword('');
      setResetPasswordConfirm('');
      setResetPasswordSaved(true);
    } catch (error) {
      setResetPasswordError(error instanceof Error ? error.message : 'Kata sandi siswa belum berhasil direset.');
    } finally {
      setResettingPassword(false);
    }
  };

  const handleDeleteStudent = async (studentId: string) => {
    if (!window.confirm('Hapus akun siswa ini? Siswa tidak dapat masuk lagi.')) return;
    setAccountError(null);
    try {
      await deleteStudent(studentId);
      onUsersUpdated(users.filter((user) => user.id !== studentId));
      if (selectedStudent?.profile.id === studentId) {
        setSelectedStudent(null);
      }
    } catch (error) {
      setAccountError(error instanceof Error ? error.message : 'Akun siswa gagal dihapus.');
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qText.trim() || !qOptA.trim() || !qOptB.trim() || !qOptC.trim() || !qOptD.trim()) {
      setQNotice('Lengkapi pertanyaan dan keempat pilihan jawaban.');
      return;
    }
    const newQ: QuizQuestion = {
      id: `custom-q-${Date.now()}`,
      topicId: qTopic,
      subtopic: qSubtopic,
      question: qText.trim(),
      options: [qOptA.trim(), qOptB.trim(), qOptC.trim(), qOptD.trim()],
      correctIndex: qCorrectIdx,
      correctFeedback: `Tepat sekali! Jawaban benar adalah ${[qOptA, qOptB, qOptC, qOptD][qCorrectIdx].trim()}.`,
      wrongConceptExplanation: `Periksa kembali rumus dan langkah perhitungan pada materi ${qSubtopic}.`,
      hint: qHint.trim() || `Tinjau ulang konsep dasar pada subtopik ${qSubtopic}.`,
    };
    try {
      const nextCustom = await saveAdminQuizQuestions([newQ]);
      saveCustomQuestions(nextCustom);
      setCustomQuestions(nextCustom);
    } catch (error) {
      setQNotice(error instanceof Error ? error.message : 'Soal belum dapat disimpan ke database.');
      return;
    }
    setQText('');
    setQOptA('');
    setQOptB('');
    setQOptC('');
    setQOptD('');
    setQHint('');
    setQNotice('Soal baru berhasil ditambahkan ke bank latihan siswa.');
    setTimeout(() => setQNotice(null), 3500);
  };

  const handleImportQuestions = async (questions: QuizQuestion[]) => {
    const savedQuestions = await saveAdminQuizQuestions(questions);
    setCustomQuestions(savedQuestions);
    saveCustomQuestions(savedQuestions);
  };

  const handleDeleteCustomQuestion = async (qId: string) => {
    try {
      await deleteAdminQuizQuestion(qId);
      const nextCustom = customQuestions.filter((q) => q.id !== qId);
      saveCustomQuestions(nextCustom);
      setCustomQuestions(nextCustom);
    } catch (error) {
      setQNotice(error instanceof Error ? error.message : 'Soal belum dapat dihapus dari database.');
    }
  };

  const allQuestions = [...QUIZ_QUESTIONS, ...customQuestions];

  return (
    <div className="ms-app-background min-h-screen text-[#141B38] flex flex-col">
      {/* Dedicated Admin Top Bar */}
      <header className="sticky top-0 z-[70] h-16 bg-white border-b border-slate-200/80 px-4 sm:px-6 flex items-center justify-between gap-4 shadow-[0_2px_12px_rgba(30,37,99,0.04)]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl ms-hero-gradient text-white flex items-center justify-center shadow-xs">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <span className="font-display font-extrabold text-base text-[#141B38] block leading-none">
              Matika Saku Admin
            </span>
            <span className="text-[11px] text-slate-500">Panel Pengelola Pembelajaran</span>
          </div>
        </div>

        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
          {(
            [
              { id: 'students', label: 'Monitoring Siswa' },
              { id: 'questions', label: 'Bank Soal' },
              { id: 'profile', label: 'Akun Admin' },
              { id: 'developer', label: 'Profil Pengembang' },
              { id: 'audio', label: 'Audio Materi' },
              { id: 'lessons', label: 'Kelola Materi' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`py-1 border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === t.id
                  ? 'border-[#6347F5] text-[#6347F5] font-bold'
                  : 'border-transparent hover:text-[#141B38]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <AppMenu
            profile={developerProfile}
            theme={theme}
            onToggleTheme={onToggleTheme}
            items={[
              { label: 'Monitoring Siswa', onClick: () => setActiveTab('students') },
              { label: 'Bank Soal', onClick: () => setActiveTab('questions') },
              { label: 'Akun Admin', onClick: () => setActiveTab('profile') },
              { label: 'Profil Pengembang', onClick: () => setActiveTab('developer') },
              { label: 'Audio Materi', onClick: () => setActiveTab('audio') },
              { label: 'Kelola Materi', onClick: () => setActiveTab('lessons') },
            ]}
          />

          <button
            type="button"
            onClick={onLogout}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold hover:bg-rose-100 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      {/* Mobile Admin Tab Switcher */}
      <div className="md:hidden px-4 pt-4">
        <div className="grid grid-cols-3 gap-1 p-1 bg-white border border-slate-200 rounded-xl">
          {(
            [
              { id: 'students', label: 'Siswa' },
              { id: 'questions', label: 'Bank Soal' },
              { id: 'profile', label: 'Admin' },
              { id: 'developer', label: 'Pengembang' },
              { id: 'audio', label: 'Audio' },
              { id: 'lessons', label: 'Materi' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                activeTab === t.id ? 'bg-[#6347F5] text-white' : 'text-slate-600'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-6 animate-fade-slide">
        {accountError && (
          <div
            role="alert"
            className="px-4 py-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm"
          >
            {accountError}
          </div>
        )}
        {/* Curved Admin Banner + KPIs */}
        <section className="ms-hero-gradient text-white rounded-3xl p-5 sm:p-7 shadow-md space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="text-xs text-indigo-100">Dashboard Khusus Administrator</div>
              <h1 className="font-display font-extrabold text-2xl sm:text-3xl mt-0.5">
                Selamat Datang, {admin.name}
              </h1>
              <p className="text-xs sm:text-sm text-indigo-100 mt-1">
                Pantau aktivitas belajar, kelola akun siswa, dan susun pengalaman belajar yang lebih seru.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAddStudentModal(true)}
                className="px-4 py-2.5 rounded-xl bg-white text-[#6347F5] text-xs sm:text-sm font-bold hover:bg-indigo-50 shadow-xs inline-flex items-center gap-2 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>Tambah Siswa</span>
              </button>
              <button
                type="button"
                onClick={openBulkStudentModal}
                className="px-4 py-2.5 rounded-xl bg-[#31219A] text-white text-xs sm:text-sm font-bold hover:bg-[#241777] shadow-xs inline-flex items-center gap-2 cursor-pointer"
              >
                <Users className="w-4 h-4" />
                <span>Buat Akun Massal</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
            <div className="bg-white/15 border border-white/20 rounded-2xl p-4">
              <div className="text-xs text-indigo-100 flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5" />
                <span>Total Siswa</span>
              </div>
              <div className="font-mono font-extrabold text-2xl mt-1 tabular-nums">
                {classStats.totalStudents}
              </div>
            </div>

            <div className="bg-white/15 border border-white/20 rounded-2xl p-4">
              <div className="text-xs text-indigo-100 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-300" />
                <span>Aktif Hari Ini</span>
              </div>
              <div className="font-mono font-extrabold text-2xl mt-1 tabular-nums">
                {classStats.activeTodayCount}
              </div>
            </div>

            <div className="bg-white/15 border border-white/20 rounded-2xl p-4">
              <div className="text-xs text-indigo-100 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
                <span>Rata-rata Nilai</span>
              </div>
              <div className="font-mono font-extrabold text-2xl mt-1 tabular-nums">
                {classStats.avgClassScore}
              </div>
            </div>

            <div className="bg-white/15 border border-white/20 rounded-2xl p-4">
              <div className="text-xs text-indigo-100 flex items-center gap-1.5">
                <ClipboardList className="w-3.5 h-3.5 text-[#38BDF8]" />
                <span>Sesi Latihan</span>
              </div>
              <div className="font-mono font-extrabold text-2xl mt-1 tabular-nums">
                {classStats.totalQuizzes}
              </div>
            </div>
          </div>
        </section>

        {/* TAB 1: MONITORING SISWA */}
        {activeTab === 'students' && (
          <section className="ms-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[220px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama, username, atau email siswa..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F5F6FC] border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6347F5]"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto">
                {['Semua', 'X IPA 1', 'XI IPA 1', 'XII IPA 1', 'XII IPA 2'].map((kls) => (
                  <button
                    key={kls}
                    type="button"
                    onClick={() => setKelasFilter(kls)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer border ${
                      kelasFilter === kls
                        ? 'bg-[#6347F5] text-white border-[#6347F5]'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {kls}
                  </button>
                ))}
              </div>
            </div>

            {filteredStudents.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                Tidak ada data siswa yang sesuai filter pencarian.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-500">
                      <th className="py-3 px-3 font-semibold">Siswa</th>
                      <th className="py-3 px-3 font-semibold">Kelas</th>
                      <th className="py-3 px-3 font-semibold">Materi</th>
                      <th className="py-3 px-3 font-semibold">Rata-rata</th>
                      <th className="py-3 px-3 font-semibold">Streak Real-Time</th>
                      <th className="py-3 px-3 font-semibold">XP</th>
                      <th className="py-3 px-3 font-semibold text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-sm">
                    {filteredStudents.map((row) => (
                      <tr key={row.profile.id} className="hover:bg-[#F5F6FC]/60 transition-colors">
                        <td className="py-3.5 px-3">
                          <div className="font-semibold text-[#141B38]">{row.profile.name}</div>
                          <div className="text-xs text-slate-500 font-mono">{row.profile.email}</div>
                          <div className="text-[11px] text-slate-400">
                            Username: {row.profile.username}
                          </div>
                        </td>
                        <td className="py-3.5 px-3 text-xs font-medium text-slate-700 whitespace-nowrap">
                          {row.profile.kelas}
                        </td>
                        <td className="py-3.5 px-3 font-mono font-semibold text-xs tabular-nums text-[#6347F5]">
                          {row.completionPct}%
                        </td>
                        <td className="py-3.5 px-3 font-mono font-bold tabular-nums text-[#141B38]">
                          {row.progress.quizHistory.length > 0 ? row.avgScore : '—'}
                        </td>
                        <td className="py-3.5 px-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5 text-xs font-mono tabular-nums">
                            <Flame
                              className={`w-4 h-4 ${
                                row.progress.streakDays > 0 ? 'text-amber-500' : 'text-slate-300'
                              }`}
                            />
                            <span className="font-bold text-[#141B38]">
                              {row.progress.streakDays} hari
                            </span>
                            <span className="text-slate-400">·</span>
                            <span
                              className={
                                row.activeToday
                                  ? 'text-emerald-600 font-sans font-semibold'
                                  : row.progress.streakDays > 0
                                  ? 'text-amber-600 font-sans'
                                  : 'text-slate-400 font-sans'
                              }
                            >
                              {row.activeToday
                                ? 'Aktif hari ini'
                                : row.progress.streakDays > 0
                                ? 'Belum aktif hari ini'
                                : 'Streak kosong'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3.5 px-3 font-mono font-semibold text-xs tabular-nums">
                          {row.progress.xp} XP
                        </td>
                        <td className="py-3.5 px-3 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                setSelectedStudent({
                                  profile: row.profile,
                                  progress: row.progress,
                                })
                              }
                              className="p-2 rounded-lg bg-indigo-50 text-[#6347F5] hover:bg-indigo-100 cursor-pointer"
                              title="Lihat detail siswa"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleResetStudentProgress(row.profile)}
                              className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                              title="Reset progres siswa"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleDeleteStudent(row.profile.id)}
                              className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                              title="Hapus akun siswa"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* TAB 2: BANK SOAL */}
        {activeTab === 'questions' && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <QuestionDocumentImporter onImport={handleImportQuestions} />
            <form onSubmit={handleAddQuestion} className="lg:col-span-5 ms-card p-5 space-y-3.5">
              <div className="flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#6347F5]" />
                <h2 className="font-display font-bold text-base text-[#141B38]">
                  Tambah Soal Latihan Baru
                </h2>
              </div>

              {qNotice && (
                <div className="px-3 py-2 rounded-xl bg-indigo-50 border border-indigo-200 text-xs text-[#5235E4] font-medium">
                  {qNotice}
                </div>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">Topik</label>
                  <select
                    value={qTopic}
                    onChange={(e) => {
                      const val = e.target.value as TopicId;
                      setQTopic(val);
                      setQSubtopic(TOPICS.find((topic) => topic.id === val)?.subtopics[0] || 'Materi');
                    }}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F6FC] border border-slate-200 text-xs"
                  >
                    {TOPICS.map((topic) => <option key={topic.id} value={topic.id}>{topic.title}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Subtopik</label>
                  <select
                    value={qSubtopic}
                    onChange={(e) => setQSubtopic(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F6FC] border border-slate-200 text-xs"
                  >
                    {(TOPICS.find((topic) => topic.id === qTopic)?.subtopics || []).map((subtopic) => <option key={subtopic} value={subtopic}>{subtopic}</option>)}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Pertanyaan</label>
                <textarea
                  rows={3}
                  value={qText}
                  onChange={(e) => setQText(e.target.value)}
                  placeholder="Tulis soal matematika di sini..."
                  className="w-full px-3 py-2 rounded-xl bg-[#F5F6FC] border border-slate-200 text-xs focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6347F5]"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={qOptA}
                  onChange={(e) => setQOptA(e.target.value)}
                  placeholder="Opsi A"
                  className="px-3 py-2 rounded-xl bg-[#F5F6FC] border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={qOptB}
                  onChange={(e) => setQOptB(e.target.value)}
                  placeholder="Opsi B"
                  className="px-3 py-2 rounded-xl bg-[#F5F6FC] border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={qOptC}
                  onChange={(e) => setQOptC(e.target.value)}
                  placeholder="Opsi C"
                  className="px-3 py-2 rounded-xl bg-[#F5F6FC] border border-slate-200 text-xs"
                />
                <input
                  type="text"
                  value={qOptD}
                  onChange={(e) => setQOptD(e.target.value)}
                  placeholder="Opsi D"
                  className="px-3 py-2 rounded-xl bg-[#F5F6FC] border border-slate-200 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold mb-1">Kunci Jawaban</label>
                  <select
                    value={qCorrectIdx}
                    onChange={(e) => setQCorrectIdx(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F6FC] border border-slate-200 text-xs"
                  >
                    <option value={0}>Opsi A</option>
                    <option value={1}>Opsi B</option>
                    <option value={2}>Opsi C</option>
                    <option value={3}>Opsi D</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">Petunjuk (Hint)</label>
                  <input
                    type="text"
                    value={qHint}
                    onChange={(e) => setQHint(e.target.value)}
                    placeholder="Petunjuk jika siswa salah"
                    className="w-full px-3 py-2 rounded-xl bg-[#F5F6FC] border border-slate-200 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 px-4 rounded-xl bg-[#6347F5] text-white text-xs font-bold hover:bg-[#5235E4] cursor-pointer"
              >
                Simpan ke Bank Soal
              </button>
            </form>

            <div className="lg:col-span-7 ms-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-[#141B38]">
                  Daftar Soal Aktif ({allQuestions.length})
                </h2>
                <span className="text-xs text-slate-500">
                  {customQuestions.length} soal tambahan admin
                </span>
              </div>

              <div className="divide-y divide-slate-100 max-h-[520px] overflow-y-auto pr-1">
                {allQuestions.map((item, idx) => {
                  const isCustom = item.id.startsWith('custom-q-');
                  return (
                    <div key={item.id} className="py-3 flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="text-[11px] text-slate-500 font-mono">
                          #{idx + 1} · {item.subtopic} · {isCustom ? 'Tambahan Admin' : 'Kurikulum Inti'}
                        </div>
                        <p className="text-xs sm:text-sm font-semibold text-[#141B38]">
                          {item.question}
                        </p>
                        <p className="text-xs text-emerald-700">
                          Kunci: {item.options[item.correctIndex]}
                        </p>
                      </div>
                      {isCustom && (
                        <button
                          type="button"
                          onClick={() => void handleDeleteCustomQuestion(item.id)}
                          className="p-2 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 shrink-0 cursor-pointer"
                          title="Hapus soal ini"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: PROFIL ADMIN */}
        {activeTab === 'profile' && (
          <section className="max-w-xl ms-card p-6 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="w-14 h-14 rounded-2xl ms-hero-gradient text-white flex items-center justify-center">
                <ShieldCheck className="w-7 h-7" />
              </div>
              <div>
                <h2 className="font-display font-bold text-lg text-[#141B38]">{admin.name}</h2>
                <p className="text-xs text-slate-500">
                  {admin.email} · Username: <span className="font-mono">{admin.username}</span>
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              Halaman dashboard ini hanya dapat diakses saat masuk menggunakan akun dengan peran{' '}
              <strong>Admin</strong>. Akun siswa tidak memiliki akses maupun tautan ke panel pengelola ini.
            </p>
            <button
              type="button"
              onClick={onLogout}
              className="px-4 py-2.5 rounded-xl bg-rose-600 text-white text-xs font-semibold hover:bg-rose-700 cursor-pointer inline-flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar dari Sesi Admin</span>
            </button>
          </section>
        )}
        {activeTab === 'profile' && <PasswordChangeForm />}

        {activeTab === 'developer' && (
          <DeveloperProfileEditor profile={developerProfile} onSave={onSaveDeveloperProfile} />
        )}

        {activeTab === 'audio' && <LessonAudioManager />}
        {activeTab === 'lessons' && <LessonContentManager />}
      </main>

      {/* Detail Modal */}
      {selectedStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-xl animate-fade-slide max-h-[85vh] overflow-y-auto">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display font-bold text-lg text-[#141B38]">
                  {selectedStudent.profile.name}
                </h3>
                <p className="text-xs text-slate-500">
                  {selectedStudent.profile.kelas} · {selectedStudent.profile.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedStudent(null)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-center">
              <div className="bg-[#F5F6FC] rounded-xl p-3">
                <div className="font-mono font-bold text-lg text-[#6347F5] tabular-nums">
                  {getOverallCompletionPercent(selectedStudent.progress)}%
                </div>
                <div className="text-[11px] text-slate-500">Materi</div>
              </div>
              <div className="bg-[#F5F6FC] rounded-xl p-3">
                <div className="font-mono font-bold text-lg text-[#141B38] tabular-nums">
                  {selectedStudent.progress.streakDays} hr
                </div>
                <div className="text-[11px] text-slate-500">Streak</div>
              </div>
              <div className="bg-[#F5F6FC] rounded-xl p-3">
                <div className="font-mono font-bold text-lg text-emerald-600 tabular-nums">
                  {selectedStudent.progress.xp} XP
                </div>
                <div className="text-[11px] text-slate-500">Total Poin</div>
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-[#141B38] mb-2 flex items-center gap-1.5">
                <BookOpen className="w-3.5 h-3.5 text-[#6347F5]" />
                <span>Modul Diselesaikan ({selectedStudent.progress.completedLessonIds.length}/{LESSONS.length})</span>
              </div>
              <div className="space-y-1 text-xs text-slate-600">
                {LESSONS.map((l) => (
                  <div key={l.id} className="flex items-center justify-between py-1 border-b border-slate-100">
                    <span>{l.title}</span>
                    <span className={selectedStudent.progress.completedLessonIds.includes(l.id) ? 'text-emerald-600 font-semibold' : 'text-slate-400'}>
                      {selectedStudent.progress.completedLessonIds.includes(l.id) ? 'Selesai' : 'Belum'}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-xs font-bold text-[#141B38] mb-2">
                Riwayat Latihan ({selectedStudent.progress.quizHistory.length})
              </div>
              {selectedStudent.progress.quizHistory.length === 0 ? (
                <p className="text-xs text-slate-500">Belum pernah mengerjakan latihan.</p>
              ) : (
                <div className="space-y-1.5 text-xs">
                  {selectedStudent.progress.quizHistory.map((q) => (
                    <div key={q.id} className="flex justify-between bg-[#F5F6FC] rounded-lg px-3 py-2">
                      <span>{q.topicFilter}</span>
                      <span className="font-mono font-bold tabular-nums">
                        Nilai {q.score} ({q.correctCount}/{q.totalQuestions})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <form onSubmit={handleResetStudentPassword} className="space-y-3 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-amber-950"><KeyRound className="h-4 w-4"/>Reset kata sandi siswa</div>
              <p className="text-xs leading-relaxed text-amber-900">Buat kata sandi sementara dan berikan kepada siswa melalui jalur pribadi.</p>
              <div className="grid gap-2 sm:grid-cols-2">
                <div className="relative">
                  <input type={showResetPassword ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={resetPassword} onChange={(event) => setResetPassword(event.target.value)} placeholder="Kata sandi baru (min. 8)" className="w-full rounded-xl border border-amber-200 bg-white py-2.5 pl-3 pr-10 text-xs outline-none focus:ring-2 focus:ring-amber-200"/>
                  <button type="button" onClick={() => setShowResetPassword((visible) => !visible)} aria-label={showResetPassword ? 'Sembunyikan kata sandi baru' : 'Lihat kata sandi baru'} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-amber-50">{showResetPassword ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}</button>
                </div>
                <div className="relative">
                  <input type={showResetPasswordConfirm ? 'text' : 'password'} autoComplete="new-password" minLength={8} required value={resetPasswordConfirm} onChange={(event) => setResetPasswordConfirm(event.target.value)} placeholder="Ulangi kata sandi" className="w-full rounded-xl border border-amber-200 bg-white py-2.5 pl-3 pr-10 text-xs outline-none focus:ring-2 focus:ring-amber-200"/>
                  <button type="button" onClick={() => setShowResetPasswordConfirm((visible) => !visible)} aria-label={showResetPasswordConfirm ? 'Sembunyikan konfirmasi kata sandi' : 'Lihat konfirmasi kata sandi'} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-500 hover:bg-amber-50">{showResetPasswordConfirm ? <EyeOff className="h-4 w-4"/> : <Eye className="h-4 w-4"/>}</button>
                </div>
              </div>
              {resetPasswordError && <p role="alert" className="text-xs text-rose-700">{resetPasswordError}</p>}
              {resetPasswordSaved && <p role="status" className="text-xs font-semibold text-emerald-700">Kata sandi berhasil direset dan disimpan.</p>}
              <button type="submit" disabled={resettingPassword} className="rounded-xl bg-amber-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-amber-800 disabled:opacity-60">{resettingPassword ? 'Menyimpan...' : 'Simpan Kata Sandi Baru'}</button>
            </form>
          </div>
        </div>
      )}

      {/* Add Student Modal */}
      {showAddStudentModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleAddStudent}
            className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4 shadow-xl animate-fade-slide"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-lg text-[#141B38]">
                Tambah Akun Siswa
              </h3>
              <button
                type="button"
                onClick={() => setShowAddStudentModal(false)}
                className="p-2 rounded-xl hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {studentFormErr && (
              <div className="px-3 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {studentFormErr}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold mb-1">Nama Lengkap</label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Nama siswa"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FC] border border-slate-200 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Email</label>
              <input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="siswa@sma.sch.id"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F5F6FC] border border-slate-200 text-sm"
              />
              <p className="mt-1 text-[11px] text-slate-500">
                Username dibuat otomatis dari bagian email sebelum tanda @.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold mb-1">Kelas</label>
                <select
                  value={newKelas}
                  onChange={(e) => setNewKelas(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F5F6FC] border border-slate-200 text-sm"
                >
                  <option value="X IPA 1">X IPA 1</option>
                  <option value="XI IPA 1">XI IPA 1</option>
                  <option value="XII IPA 1">XII IPA 1</option>
                  <option value="XII IPA 2">XII IPA 2</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Kata Sandi Awal</label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  minLength={8}
                  required
                  className="w-full px-3 py-2.5 rounded-xl bg-[#F5F6FC] border border-slate-200 text-sm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={creatingStudent}
              className="w-full py-3 rounded-xl bg-[#6347F5] text-white text-sm font-bold hover:bg-[#5235E4] cursor-pointer"
            >
              {creatingStudent ? 'Menyimpan...' : 'Buat Akun Siswa'}
            </button>
          </form>
        </div>
      )}

      {showBulkStudentModal && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4">
          <section className="max-h-[90vh] w-full max-w-lg space-y-5 overflow-y-auto rounded-3xl bg-white p-6 shadow-xl animate-fade-slide">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#141B38]">Buat Akun Massal</h3>
                <p className="mt-1 text-xs text-slate-500">Buat 1–200 akun siswa dengan data dan password acak.</p>
              </div>
              <button type="button" onClick={closeBulkStudentModal} disabled={creatingBulkStudents} aria-label="Tutup" className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"><X className="h-4 w-4"/></button>
            </div>

            {bulkStudentAccounts.length > 0 ? (
              <div className="space-y-4">
                <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                  <p className="font-bold text-emerald-900">{bulkStudentAccounts.length} akun berhasil dibuat ({bulkStudentAccounts[0]?.username}–{bulkStudentAccounts[bulkStudentAccounts.length - 1]?.username}).</p>
                  <p className="mt-1 text-xs leading-relaxed text-emerald-800">Daftar siswa sudah diperbarui. Unduh CSV sekarang untuk mendapatkan password awal; password tidak akan ditampilkan kembali setelah jendela ini ditutup.</p>
                </div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950"><strong>Simpan CSV dengan aman.</strong> File berisi kredensial siswa. Bagikan hanya kepada siswa yang bersangkutan dan hapus salinan yang tidak diperlukan.</div>
                <div className="flex flex-wrap justify-end gap-2">
                  <button type="button" onClick={closeBulkStudentModal} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50">Tutup</button>
                  <button type="button" onClick={downloadBulkStudentsCsv} className="inline-flex items-center gap-2 rounded-xl bg-[#6347F5] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#5235E4]"><Download className="h-4 w-4"/>Unduh CSV Kredensial</button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleCreateBulkStudents} className="space-y-4">
                <label className="block text-xs font-semibold text-slate-700">Jumlah akun<input type="number" min={1} max={200} step={1} required value={bulkStudentCount} onChange={(event) => setBulkStudentCount(event.target.value)} className="mt-1.5 w-full rounded-xl border border-slate-200 bg-[#F5F6FC] px-3.5 py-2.5 text-sm outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"/></label>
                <div className="rounded-2xl border border-violet-100 bg-violet-50 p-4 text-xs leading-relaxed text-violet-950">Nomor akun akan melanjutkan urutan tertinggi yang sudah ada, misalnya setelah <strong>siswa002</strong> berikutnya <strong>siswa003</strong>. Nama, username, dan email dibuat berurutan; kelas <strong>Belum ditentukan</strong> dan role siswa.</div>
                <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-amber-950">Password acak hanya diberikan sekali dalam CSV setelah akun berhasil dibuat. Simpan file tersebut dengan aman.</div>
                {bulkStudentError && <p role="alert" className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">{bulkStudentError}</p>}
                <div className="flex flex-wrap justify-end gap-2">
                  <button type="button" onClick={closeBulkStudentModal} disabled={creatingBulkStudents} className="rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50">Batal</button>
                  <button type="submit" disabled={creatingBulkStudents} className="inline-flex items-center gap-2 rounded-xl bg-[#6347F5] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#5235E4] disabled:opacity-60">{creatingBulkStudents ? <LoaderCircle className="h-4 w-4 animate-spin"/> : <Users className="h-4 w-4"/>}{creatingBulkStudents ? 'Membuat dan mengamankan akun...' : 'Buat Akun'}</button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </div>
  );
};
