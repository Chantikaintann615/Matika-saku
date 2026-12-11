import React, { useEffect, useState } from 'react';
import { ASSET_PATHS } from '../data/curriculum';
import unesaSplashLogo from '../assets/images/logo-unesa.png';
import teknologiPendidikanSplashLogo from '../assets/images/logo-teknologi-pendidikan.png';
import { StudentProfile } from '../types';
import { login } from '../utils/api';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, Mail } from 'lucide-react';

interface SplashScreenProps {
  onFinish: () => void;
}

const SPLASH_LOGO_PATHS = {
  unesa: unesaSplashLogo,
  teknologiPendidikan: teknologiPendidikanSplashLogo,
} as const;

export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const [campusLogoErr, setCampusLogoErr] = useState(false);
  const [programLogoErr, setProgramLogoErr] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(onFinish, 1900);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <div className="flex min-h-screen min-h-[100svh] items-center justify-center bg-white px-6 text-[#17305e]">
      <div className="flex w-full max-w-sm flex-col items-center text-center animate-fade-slide">
        <div className="mb-8 flex items-center justify-center gap-7 sm:gap-10">
          {campusLogoErr ? (
            <span className="grid h-24 w-24 place-items-center text-xs font-extrabold tracking-tight text-[#17305e]">
              UNESA
            </span>
          ) : (
            <img
              src={SPLASH_LOGO_PATHS.unesa}
              alt="Logo Universitas Negeri Surabaya"
              onError={() => setCampusLogoErr(true)}
              className="h-24 w-24 object-contain"
            />
          )}
          {programLogoErr ? (
            <span className="grid h-16 w-36 place-items-center text-xs font-extrabold tracking-tight text-[#17305e]">
              TP
            </span>
          ) : (
            <img
              src={SPLASH_LOGO_PATHS.teknologiPendidikan}
              alt="Logo Program Studi Teknologi Pendidikan"
              onError={() => setProgramLogoErr(true)}
              className="h-16 w-36 object-contain"
            />
          )}
        </div>
        <p className="font-display text-lg font-bold tracking-wide sm:text-xl">Teknologi Pendidikan</p>
        <p className="mt-1 text-sm font-medium tracking-wide text-slate-600 sm:text-base">
          Universitas Negeri Surabaya
        </p>
      </div>
    </div>
  );
};

interface AuthPageProps {
  onLoginSuccess: (user: StudentProfile) => Promise<void>;
  initialError?: string | null;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onLoginSuccess, initialError }) => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showForgotPasswordHelp, setShowForgotPasswordHelp] = useState(false);
  const [error, setError] = useState<string | null>(initialError ?? null);
  const [submitting, setSubmitting] = useState(false);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    setError(null);
    const trimmedIdentifier = identifier.trim();
    if (!trimmedIdentifier || !password) {
      setError('Masukkan username/email dan kata sandi.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login(trimmedIdentifier, password);
      await onLoginSuccess(user);
    } catch (loginError) {
      setError(
        loginError instanceof TypeError
          ? 'Server login tidak dapat dihubungi. Pastikan XAMPP dan aplikasi sedang berjalan.'
          : loginError instanceof Error
            ? loginError.message
            : 'Login gagal. Silakan coba kembali.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="ms-app-background min-h-screen flex flex-col lg:flex-row">
      <div className="ms-hero-gradient text-white p-6 sm:p-10 lg:w-5/12 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <img
              src={ASSET_PATHS.logo}
              alt="Matika Saku"
              referrerPolicy="no-referrer"
              className="w-11 h-11 rounded-2xl bg-white p-1.5 object-contain shadow-sm"
            />
            <span className="font-display font-extrabold text-xl tracking-tight">Matika Saku</span>
          </div>
          <h1 className="font-display font-extrabold text-2xl sm:text-3xl mt-8 leading-snug text-balance">
            Halo, Pelajar Hebat! Siap Taklukkan Matematika SMA?
          </h1>
          <p className="text-sm text-indigo-100 mt-3 leading-relaxed max-w-md">
            Pelajari Kekongruenan, Kesebangunan, dan SPLDV melalui visual interaktif serta audio pembelajaran
            demi langkah bersama Saku AI Personal.
          </p>
        </div>

        <div className="relative z-10 mt-8 pt-6 border-t border-white/20 space-y-2.5 text-xs text-indigo-50">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
            <span>Visual 3D Kesebangunan &amp; Grafik SPLDV Interaktif</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
            <span>Umpan Balik Konseptual &amp; Pendamping AI Saku</span>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#38BDF8] shrink-0" />
            <span>Grafik Kemajuan &amp; Laporan Hasil Belajar</span>
          </div>
        </div>
      </div>

      <div className="flex-1 flex items-center justify-center p-5 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-3xl p-6 sm:p-8 shadow-[0_14px_40px_-10px_rgba(30,37,99,0.1)] border border-slate-100">
          <h2 className="font-display font-bold text-xl text-[#141B38]">Masuk ke Akunmu</h2>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            Gunakan akun yang sudah dibuat oleh administrator.
          </p>

          {error && (
            <div
              role="alert"
              className="mb-4 px-3.5 py-2.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs leading-relaxed"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="login-id" className="block text-xs font-semibold text-[#141B38] mb-1.5">
                Email atau Username
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-id"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(event) => setIdentifier(event.target.value)}
                  placeholder="email atau username"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F5F6FC]/60 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6347F5]"
                />
              </div>
            </div>

            <div>
              <div className="mb-1.5 flex items-center justify-between gap-2">
                <label htmlFor="login-pass" className="block text-xs font-semibold text-[#141B38]">Kata Sandi</label>
                <button type="button" onClick={() => setShowForgotPasswordHelp((shown) => !shown)} aria-expanded={showForgotPasswordHelp} className="text-xs font-semibold text-[#6347F5] hover:text-[#4329C7] hover:underline cursor-pointer">Lupa kata sandi?</button>
              </div>
              <div className="relative">
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="login-pass"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  placeholder="Masukkan kata sandi"
                  required
                  className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#F5F6FC]/60 border border-slate-200 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6347F5]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((visible) => !visible)}
                  aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-[#141B38] p-1 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            {showForgotPasswordHelp && <div role="status" className="-mt-1 rounded-xl border border-violet-200 bg-violet-50 p-3 text-xs leading-relaxed text-violet-950">Hubungi administrator untuk meminta reset kata sandi. Admin dapat membuka <strong>Dashboard Admin → Monitoring Siswa → detail akunmu</strong> untuk membuat kata sandi sementara.</div>}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 px-4 rounded-xl bg-[#6347F5] text-white text-sm font-bold hover:bg-[#5235E4] disabled:opacity-60 shadow-md shadow-[#6347F5]/20 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>{submitting ? 'Memeriksa akun...' : 'Masuk Sekarang'}</span>
              {!submitting && <ArrowRight className="w-4 h-4" />}
            </button>
          </form>

          <p className="mt-5 pt-4 border-t border-slate-100 text-xs text-slate-500 text-center">
            Belum punya akun? Minta administrator membuatkan akun untukmu.
          </p>
        </div>
      </div>
    </div>
  );
};
