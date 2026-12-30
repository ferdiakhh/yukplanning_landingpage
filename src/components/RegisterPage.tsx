import React, { useCallback, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  Gem,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Phone,
  QrCode,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
} from 'lucide-react';
import { API_BASE_URL } from '../config/env';
import { DEFAULT_PLAN_CODE, PublicServicePlan, ServicePlanCode } from '../config/catalog';
import {
  AuthUser,
  LandingSessionStatus,
  StoredSession,
  authFetchWithRefresh,
  extractApiError,
  hasFullAllInOne,
  loadStoredSession,
  openDashboardWithHandoff,
  saveStoredSession,
} from '../utils/onboardingSession';
import { AUTH_ROUTES, buildAuthRoute, navigateTo } from '../utils/navigation';
import { YukPlanningLogo } from './YukPlanningLogo';

interface RegisterPageProps {
  catalogPlans?: PublicServicePlan[];
  initialEmail?: string;
  nextPath?: string;
  planCode?: ServicePlanCode;
  planCodes?: ServicePlanCode[];
  sessionStatus: LandingSessionStatus;
  storedSession: StoredSession | null;
  paidDashboardUrl?: string;
  onLogout: () => void;
  onSessionExpired?: () => void;
}

type RegisterStep = 'form' | 'verify_otp' | 'verified_success';

const SHOWCASE_PILLARS = [
  {
    icon: BookOpen,
    title: 'Wedding Planner & Tabungan Berdua',
    subtitle: 'Pantau dana nikah, alokasi anggaran, todo list, vendor hub & seserahan bersama.',
  },
  {
    icon: QrCode,
    title: 'Undangan Digital & Buku Tamu QR',
    subtitle: 'Desain undangan di Studio, kirim WA + RSVP otomatis, hingga scan QR di meja resepsi.',
  },
  {
    icon: Smartphone,
    title: 'Satu Akun untuk Web & Android',
    subtitle: 'Data tersinkron real-time bersama pasangan dan panitia tanpa batas perangkat.',
  },
];

export const RegisterPage: React.FC<RegisterPageProps> = ({
  initialEmail = '',
  nextPath,
  planCode,
  planCodes,
  sessionStatus,
  storedSession,
  paidDashboardUrl,
  onLogout,
  onSessionExpired,
}) => {
  const effectivePlanCodes: ServicePlanCode[] | undefined =
    planCodes && planCodes.length > 0 ? planCodes : planCode ? [planCode] : undefined;
  const [step, setStep] = useState<RegisterStep>(() =>
    storedSession && !storedSession.user.is_email_verified ? 'verify_otp' : 'form'
  );
  const [session, setSession] = useState<StoredSession | null>(() => storedSession ?? loadStoredSession());

  // Form fields
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState(initialEmail);
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP fields
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState('');

  // Feedback state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isOpeningDashboard, setIsOpeningDashboard] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  const resolvePostVerifyTarget = useCallback(() => {
    if (nextPath && nextPath.startsWith(AUTH_ROUTES.checkout)) {
      return buildAuthRoute(AUTH_ROUTES.checkout, {
        planCodes: effectivePlanCodes,
        planCode: effectivePlanCodes?.[0] || DEFAULT_PLAN_CODE,
      });
    }
    return buildAuthRoute(AUTH_ROUTES.selectService, {
      planCodes: effectivePlanCodes,
      planCode,
    });
  }, [nextPath, planCode, effectivePlanCodes]);

  // Keep local session synced with parent storedSession & guard already-verified users
  useEffect(() => {
    // Keep the OTP celebration modal open until the user explicitly clicks its CTA
    if (step === 'verified_success') return;

    if (!storedSession && sessionStatus === 'guest') {
      setSession(null);
      setOtpCode('');
      setIsEditingEmail(false);
      setStep('form');
      return;
    }

    if (storedSession) {
      setSession(storedSession);
    }
    if (sessionStatus === 'unverified') {
      setStep('verify_otp');
      return;
    }
    if (sessionStatus === 'unpaid') {
      navigateTo(resolvePostVerifyTarget());
      return;
    }
    if (sessionStatus === 'pending_payment') {
      navigateTo(
        buildAuthRoute(AUTH_ROUTES.checkout, {
          waiting: true,
          planCode,
          planCodes: effectivePlanCodes,
        })
      );
      return;
    }
    // Partial-entitlement user arriving with purchase/upgrade intent -> continue smoothly
    if (
      sessionStatus === 'active' &&
      storedSession &&
      !hasFullAllInOne(storedSession.user) &&
      (nextPath?.startsWith(AUTH_ROUTES.checkout) ||
        nextPath?.startsWith(AUTH_ROUTES.selectService) ||
        (effectivePlanCodes && effectivePlanCodes.length > 0))
    ) {
      navigateTo(resolvePostVerifyTarget());
    }
  }, [step, sessionStatus, storedSession, resolvePostVerifyTarget, planCode, effectivePlanCodes, nextPath]);

  // Lock body scroll while OTP success celebration dialog is open
  useEffect(() => {
    if (step !== 'verified_success') return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [step]);

  // Countdown for OTP resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [resendCooldown]);

  const handleSessionExpired = useCallback(() => {
    if (onSessionExpired) {
      onSessionExpired();
    } else {
      saveStoredSession(null, true);
    }
    setSession(null);
    setOtpCode('');
    setIsEditingEmail(false);
    setErrorMessage('');
    setInfoMessage('');
    setStep('form');
  }, [onSessionExpired]);

  const authFetch = useCallback(
    async (
      path: string,
      init: RequestInit = {},
      overrideSession?: StoredSession | null
    ): Promise<{ res: Response; activeSession: StoredSession | null }> => {
      const current = overrideSession ?? session ?? loadStoredSession();
      if (!current) {
        throw new Error('Sesi autentikasi tidak ditemukan');
      }
      const result = await authFetchWithRefresh(path, current, init);
      if (!result.activeSession) {
        handleSessionExpired();
      } else if (result.activeSession.accessToken !== current.accessToken) {
        setSession(result.activeSession);
      }
      return result;
    },
    [session, handleSessionExpired]
  );

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;
    setErrorMessage('');
    setInfoMessage('');

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();
    const trimmedPhone = phone.trim();

    if (trimmedName.length < 2) {
      setErrorMessage('Nama lengkap minimal 2 karakter.');
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setErrorMessage('Mohon masukkan alamat email yang valid.');
      return;
    }
    if (trimmedPhone.length < 8) {
      setErrorMessage('Mohon masukkan nomor WhatsApp yang valid.');
      return;
    }
    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMessage('Password minimal 8 karakter dan wajib mengandung kombinasi huruf & angka.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Konfirmasi password tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          display_name: trimmedName,
          email: trimmedEmail,
          phone_number: trimmedPhone,
          password,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.data?.access_token) {
        setErrorMessage(extractApiError(json, 'Gagal mendaftarkan akun baru.'));
        return;
      }

      const newSession: StoredSession = {
        accessToken: json.data.access_token,
        refreshToken: json.data.refresh_token,
        user: json.data.user as AuthUser,
      };
      setSession(newSession);
      saveStoredSession(newSession, true);
      setOtpCode('');
      setResendCooldown(60);
      setInfoMessage(`Kode OTP 6 digit telah dikirim ke ${newSession.user.email}.`);
      setStep('verify_otp');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server YukPlanning saat ini.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || isSubmitting) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const { res, activeSession } = await authFetch('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ code: otpCode.trim() }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.data || !activeSession) {
        setErrorMessage(extractApiError(json, 'Kode OTP tidak valid atau sudah kadaluarsa.'));
        return;
      }

      const verifiedUser = json.data as AuthUser;
      const updated: StoredSession = { ...activeSession, user: verifiedUser };
      setSession(updated);
      // Set step before saving session so the parent status refresh doesn't skip the celebration modal
      setStep('verified_success');
      saveStoredSession(updated, true);
    } catch {
      setErrorMessage('Gagal memverifikasi kode OTP. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!session || resendCooldown > 0 || isSubmitting) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const { res } = await authFetch('/auth/resend-verification-otp', { method: 'POST' });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorMessage(extractApiError(json, 'Gagal mengirim ulang kode OTP.'));
        return;
      }
      setResendCooldown(Number(json?.data?.cooldown_seconds) || 60);
      setInfoMessage(`Kode OTP baru telah dikirim ke ${session.user.email}.`);
    } catch {
      setErrorMessage('Gagal mengirim ulang kode OTP.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePendingEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session || isSubmitting) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const { res } = await authFetch('/auth/pending-email', {
        method: 'PUT',
        body: JSON.stringify({ new_email: newEmailInput.trim() }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.data?.access_token) {
        setErrorMessage(extractApiError(json, 'Gagal memperbarui alamat email.'));
        return;
      }
      const updated: StoredSession = {
        accessToken: json.data.access_token,
        refreshToken: json.data.refresh_token,
        user: json.data.user as AuthUser,
      };
      setSession(updated);
      saveStoredSession(updated, true);
      setIsEditingEmail(false);
      setNewEmailInput('');
      setOtpCode('');
      setResendCooldown(60);
      setInfoMessage(`Email diperbarui ke ${updated.user.email} dan kode OTP baru telah dikirim.`);
    } catch {
      setErrorMessage('Gagal memperbarui alamat email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const loginLinkHref = buildAuthRoute(AUTH_ROUTES.login, {
    email: email.trim() || undefined,
    nextPath,
    planCode,
    planCodes: effectivePlanCodes,
  });

  const renderFormContent = () => {
    if (sessionStatus === 'active' && storedSession) {
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-[#EFF7F1] border border-[#C6E4CD] flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#226B3B] shrink-0 mt-0.5" />
            <div className="min-w-0">
              <p className="text-sm font-bold text-[#173B23]">
                Akun Anda Sudah Aktif, {storedSession.user.display_name}
              </p>
              <p className="text-xs text-[#2C5B3C] mt-0.5 break-all">
                Masuk sebagai <strong>{storedSession.user.email}</strong>
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isOpeningDashboard}
            onClick={async () => {
              setIsOpeningDashboard(true);
              try {
                await openDashboardWithHandoff(storedSession, paidDashboardUrl);
              } finally {
                setIsOpeningDashboard(false);
              }
            }}
            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-b from-[#2E7D4A] to-[#215E37] hover:brightness-105 text-white text-sm font-bold shadow-[0_4px_12px_-4px_rgba(33,94,55,0.24)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isOpeningDashboard ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Membuka Dashboard...</span>
              </>
            ) : (
              <>
                <span>Masuk Dashboard</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onLogout}
            className="w-full py-2.5 text-xs font-semibold text-[#7A545D] hover:text-[#341118] flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar &amp; Daftar Akun Lain</span>
          </button>
        </div>
      );
    }

    // STEP 2: VERIFY EMAIL OTP
    if (step === 'verify_otp' && session) {
      return (
        <div className="space-y-4">
          <div>
            <h2 className="text-[22px] sm:text-[26px] font-serif font-bold text-[#341118] tracking-[-0.015em]">
              Verifikasi Emailmu
            </h2>
            <p className="text-xs sm:text-[13px] text-[#6B5057] mt-1 leading-relaxed">
              Masukkan 6 digit kode OTP yang kami kirim ke{' '}
              <strong className="text-[#341118] break-all">{session.user.email}</strong>.
            </p>
          </div>

          {errorMessage && (
            <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#B91C1C] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {infoMessage && (
            <div className="p-3 rounded-xl bg-[#EFF7F1] border border-[#C6E4CD] text-xs font-semibold text-[#1E5631] flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{infoMessage}</span>
            </div>
          )}

          {!isEditingEmail ? (
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <label
                  htmlFor="register-otp"
                  className="block text-[12.5px] font-semibold text-[#341118] mb-1.5"
                >
                  Kode OTP 6 Digit
                </label>
                <input
                  id="register-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full px-4 py-3.5 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-center font-mono text-xl tracking-[0.45em] font-bold text-[#341118]"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting || otpCode.trim().length < 6}
                className="w-full py-3.5 rounded-xl bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 active:scale-[0.99] text-white text-sm font-bold shadow-[0_4px_12px_-4px_rgba(92,31,43,0.24)] border border-[#C89B54]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
              >
                {isSubmitting || isOpeningDashboard ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Memverifikasi Kode...</span>
                  </>
                ) : (
                  <>
                    <span>Verifikasi &amp; Lanjutkan</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setNewEmailInput(session.user.email);
                    setIsEditingEmail(true);
                    setErrorMessage('');
                  }}
                  className="inline-flex items-center gap-1 font-semibold text-[#7A545D] hover:text-[#341118] cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>Salah ketik email?</span>
                </button>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || isSubmitting}
                  onClick={() => void handleResendOtp()}
                  className="font-bold text-[#6A2330] hover:underline disabled:opacity-45 cursor-pointer"
                >
                  {resendCooldown > 0 ? `Kirim Ulang (${resendCooldown}s)` : 'Kirim Ulang OTP'}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleUpdatePendingEmail} className="space-y-4">
              <div>
                <label
                  htmlFor="register-new-email"
                  className="block text-[12.5px] font-semibold text-[#341118] mb-1.5"
                >
                  Alamat Email Baru
                </label>
                <div className="relative">
                  <Mail className="w-[18px] h-[18px] text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="register-new-email"
                    type="email"
                    required
                    value={newEmailInput}
                    onChange={(e) => setNewEmailInput(e.target.value)}
                    placeholder="emailbaru@example.com"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118]"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsEditingEmail(false)}
                  className="flex-1 py-3 rounded-xl border border-[#E2D1C8] text-xs font-semibold text-[#5E4248] hover:bg-[#FAF1ED] cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 py-3 rounded-xl bg-[#5C1F2B] hover:bg-[#46151F] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                >
                  {isSubmitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Simpan & Kirim OTP'}
                </button>
              </div>
            </form>
          )}

          <div className="pt-3 border-t border-[#EFE3DC] flex justify-center">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A6D74] hover:text-[#341118] cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Keluar &amp; Gunakan Akun Lain</span>
            </button>
          </div>
        </div>
      );
    }

    // STEP 1: CLEAN REGISTRATION FORM (No price wall, no cart)
    return (
      <div className="space-y-4">
        {nextPath && nextPath.startsWith(AUTH_ROUTES.checkout) && (
          <div className="p-3 rounded-xl bg-[#FAF1ED] border border-[#E8D5CB] text-xs text-[#5C222D] leading-relaxed">
            Buat akun &amp; verifikasi email dulu dalam 30 detik untuk melanjutkan pemesanan paketmu.
          </div>
        )}

        {errorMessage && (
          <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#B91C1C] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleRegisterSubmit} className="space-y-3.5">
          <div>
            <label
              htmlFor="register-name"
              className="block text-[12.5px] font-semibold text-[#341118] mb-1.5"
            >
              Nama Lengkap
            </label>
            <div className="relative">
              <User className="w-[18px] h-[18px] text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="register-name"
                type="text"
                required
                autoComplete="name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama panggilan atau lengkapmu"
                className="w-full pl-10 pr-3.5 py-2.5 sm:py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90] transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="register-email"
                className="block text-[12.5px] font-semibold text-[#341118] mb-1.5"
              >
                Email Aktif
              </label>
              <div className="relative">
                <Mail className="w-[18px] h-[18px] text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="register-email"
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@example.com"
                  className="w-full pl-10 pr-3.5 py-2.5 sm:py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90] transition-all"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="register-phone"
                className="block text-[12.5px] font-semibold text-[#341118] mb-1.5"
              >
                Nomor WhatsApp
              </label>
              <div className="relative">
                <Phone className="w-[18px] h-[18px] text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="register-phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="081234567890"
                  className="w-full pl-10 pr-3.5 py-2.5 sm:py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90] transition-all"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label
                htmlFor="register-password"
                className="block text-[12.5px] font-semibold text-[#341118] mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-[18px] h-[18px] text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="register-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 8 huruf & angka"
                  className="w-full pl-10 pr-10 py-2.5 sm:py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90] transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Sembunyikan password' : 'Tampilkan password'}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6D74] hover:text-[#341118] cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label
                htmlFor="register-confirm-password"
                className="block text-[12.5px] font-semibold text-[#341118] mb-1.5"
              >
                Ulangi Password
              </label>
              <div className="relative">
                <Lock className="w-[18px] h-[18px] text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="register-confirm-password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Ketik ulang password"
                  className="w-full pl-10 pr-3.5 py-2.5 sm:py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90] transition-all"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full mt-1 py-3.5 rounded-xl bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 active:scale-[0.99] text-white text-sm font-bold shadow-[0_4px_12px_-4px_rgba(92,31,43,0.24)] border border-[#C89B54]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Mendaftarkan Akun...</span>
              </>
            ) : (
              <>
                <span>Buat Akun &amp; Kirim OTP</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {/* Clean Footer Link -> /masuk */}
        <div className="pt-1 space-y-3">
          <div className="flex items-center gap-3">
            <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#E6D6CE]" />
            <span className="text-[11.5px] font-medium text-[#8A6D74] shrink-0">
              Sudah punya akun YukPlanning?
            </span>
            <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#E6D6CE]" />
          </div>

          <a
            href={loginLinkHref}
            onClick={(e) => {
              e.preventDefault();
              navigateTo(loginLinkHref);
            }}
            className="w-full py-3 px-4 rounded-xl bg-[#FAF1ED] hover:bg-[#F4E4DD] border border-[#E5C9C0] text-xs sm:text-[13px] font-bold text-[#6A2330] transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Masuk ke Akun Saya</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen relative bg-[#FAF6F1] text-[#2C1E21] flex flex-col justify-center overflow-x-clip">
      {/* Subtle Editorial Luxury Radial Glow */}
      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 75% 55% at 80% 12%, rgba(231, 200, 147, 0.22) 0%, transparent 60%), radial-gradient(ellipse 65% 50% at 14% 85%, rgba(232, 197, 200, 0.24) 0%, transparent 62%)',
        }}
      />

      {/* Top-Left Back to Home */}
      <div className="relative z-20 max-w-6xl w-full mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        <a
          href="/"
          aria-label="Kembali ke Beranda"
          onClick={(e) => {
            e.preventDefault();
            navigateTo('/');
          }}
          className="inline-flex items-center gap-2 text-xs font-semibold text-[#5E4248] hover:text-[#341118] transition-colors group"
        >
          <span className="w-9 h-9 rounded-full bg-white/85 backdrop-blur-md border border-[#E5D2C6] group-hover:border-[#C89B54] flex items-center justify-center shadow-2xs transition-colors">
            <ArrowLeft className="w-4 h-4 text-[#4A1721]" />
          </span>
          <span className="hidden sm:inline">Kembali ke Beranda</span>
        </a>
      </div>

      {/* Main Centered Auth Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-6 sm:py-10">
        {/* ==================== DESKTOP (lg+): LUXURY 2-COLUMN SPLIT CARD ==================== */}
        <div className="hidden lg:block w-full max-w-[940px] animate-fade-in">
          <div className="bg-white/88 backdrop-blur-xl rounded-[24px] p-2.5 border border-[#E8D7CB] shadow-[0_30px_70px_-24px_rgba(52,17,24,0.22)] grid grid-cols-12 items-stretch">
            {/* Left Panel: Velvet Burgundy Brand Showcase */}
            <div className="col-span-5 rounded-[16px] bg-gradient-to-b from-[#551B27] via-[#41141E] to-[#2B0C13] border border-[#C89B54]/40 p-7 xl:p-8 text-white flex flex-col justify-between">
              <div>
                <YukPlanningLogo variant="light" className="h-11 w-auto" />

                <div className="flex items-center gap-2.5 mt-5 mb-4">
                  <Gem className="w-3.5 h-3.5 text-[#F4DDB0]" />
                  <span className="w-20 h-px bg-gradient-to-r from-[#C89B54]/75 to-transparent" />
                </div>

                <h1 className="text-[20.5px] font-serif font-bold text-white leading-[1.3]">
                  Mulai Ruang Persiapan Pernikahanmu dalam 1 Menit
                </h1>

                <div className="mt-6 space-y-4">
                  {SHOWCASE_PILLARS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.title} className="flex items-start gap-3">
                        <span className="w-8 h-8 rounded-lg bg-white/10 border border-[#C89B54]/30 flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-4 h-4 text-[#F4DDB0]" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-[12.5px] font-bold text-white leading-snug">
                            {item.title}
                          </p>
                          <p className="text-[11px] text-[#E6CDD2]/85 leading-relaxed mt-0.5">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-7 pt-4">
                <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/8 border border-[#C89B54]/28 text-[11px] font-semibold text-[#F5E4D6]">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#F4DDB0] shrink-0" />
                  <span>Akun terverifikasi OTP · Data aman &amp; privat</span>
                </div>
              </div>
            </div>

            {/* Right Panel: Clean Registration / OTP Form */}
            <div className="col-span-7 px-9 py-8 flex flex-col justify-center">
              {step === 'form' && sessionStatus !== 'active' && (
                <div className="mb-5">
                  <h2 className="text-[26px] font-serif font-bold text-[#341118] tracking-[-0.015em]">
                    Daftar Akun YukPlanning
                  </h2>
                  <p className="text-[13px] text-[#6B5057] mt-1 leading-relaxed">
                    Buat akun terlebih dahulu, lalu pilih layanan sesuai kebutuhan acaramu.
                  </p>
                </div>
              )}

              {renderFormContent()}
            </div>
          </div>
        </div>

        {/* ==================== MOBILE (< lg): COHESIVE SINGLE-CARD EDITORIAL LOCKUP ==================== */}
        <div className="lg:hidden w-full max-w-[440px] animate-fade-in">
          <div className="text-center mb-5">
            <div className="flex justify-center">
              <YukPlanningLogo variant="burgundy" className="h-11 w-auto" />
            </div>

            <div className="flex items-center justify-center gap-2.5 my-3">
              <span className="w-9 h-px bg-gradient-to-r from-transparent to-[#C89B54]/70" />
              <Gem className="w-3.5 h-3.5 text-[#B48543]" />
              <span className="w-9 h-px bg-gradient-to-l from-transparent to-[#C89B54]/70" />
            </div>

            {step === 'form' && sessionStatus !== 'active' && (
              <>
                <h1 className="text-[24px] font-serif font-bold text-[#341118] tracking-[-0.015em]">
                  Daftar Akun YukPlanning
                </h1>
                <p className="text-xs text-[#6B5057] mt-1 leading-relaxed">
                  Buat akun &amp; verifikasi email dulu, lalu pilih layananmu
                </p>
              </>
            )}
          </div>

          <div className="bg-white/92 backdrop-blur-xl rounded-[24px] p-5 sm:p-6 border border-[#E8D7CB] shadow-[0_24px_54px_-22px_rgba(52,17,24,0.22)]">
            {renderFormContent()}
          </div>
        </div>
      </main>

      {/* Editorial OTP Verified Celebration Popup */}
      {step === 'verified_success' &&
        session &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="account-created-title"
            className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-[#1E080E]/60 backdrop-blur-sm animate-fade-in"
          >
            <div className="relative w-full max-w-[430px] rounded-[28px] bg-white border border-[#E8D7CB] shadow-[0_32px_76px_-20px_rgba(38,10,18,0.5)] overflow-hidden">
              {/* Luxury Velvet Burgundy Top Celebration Band */}
              <div className="relative bg-gradient-to-br from-[#521A26] via-[#3F131D] to-[#2B0C13] px-6 pt-8 pb-7 text-center text-white overflow-hidden">
                <div
                  aria-hidden="true"
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 0%, rgba(231, 200, 147, 0.25) 0%, transparent 65%)',
                  }}
                />

                <div className="relative z-10 flex flex-col items-center">
                  <div className="relative mb-4">
                    <div className="w-16 h-16 rounded-full bg-[#246A3C]/25 border border-[#8CE0A8]/45 flex items-center justify-center shadow-[0_0_32px_rgba(231,200,147,0.28)]">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-b from-[#349456] to-[#226B3B] text-white flex items-center justify-center shadow-inner">
                        <CheckCircle2 className="w-6 h-6" />
                      </div>
                    </div>
                    <span className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-[#E7C893] text-[#341118] flex items-center justify-center shadow-sm">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <h2
                    id="account-created-title"
                    className="text-[26px] font-serif font-bold text-white tracking-[-0.015em]"
                  >
                    Akunmu Berhasil Dibuat!
                  </h2>
                  <p className="text-xs sm:text-[13px] text-[#EAD6DA]/90 mt-1.5 leading-relaxed max-w-xs">
                    Email telah terverifikasi. Langkah berikutnya, pilih layanan YukPlanning sesuai
                    kebutuhan acaramu.
                  </p>
                </div>
              </div>

              {/* Clean Ivory Body with Verified Account Summary + Primary CTA */}
              <div className="p-6 sm:p-7 space-y-5">
                <div className="p-3.5 rounded-2xl bg-[#FAF6F1] border border-[#ECE0D6] flex items-center gap-3">
                  <span className="w-10 h-10 rounded-full bg-[#5C1F2B] text-[#F4DDB0] text-sm font-bold flex items-center justify-center shrink-0">
                    {(session.user.display_name || session.user.email).trim().charAt(0).toUpperCase()}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs font-bold text-[#341118] truncate">
                        {session.user.display_name}
                      </p>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[#EFF7F1] border border-[#C6E4CD] text-[#1E5631] shrink-0">
                        Terverifikasi
                      </span>
                    </div>
                    <p className="text-[11px] text-[#7A5E64] truncate mt-0.5">
                      {session.user.email}
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    disabled={isOpeningDashboard}
                    onClick={async () => {
                      if (hasFullAllInOne(session.user)) {
                        setIsOpeningDashboard(true);
                        try {
                          await openDashboardWithHandoff(session, paidDashboardUrl);
                        } finally {
                          setIsOpeningDashboard(false);
                        }
                        return;
                      }
                      navigateTo(resolvePostVerifyTarget());
                    }}
                    className="w-full py-3.5 px-6 rounded-full bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 active:scale-[0.99] text-white text-sm font-bold shadow-[0_4px_12px_-4px_rgba(92,31,43,0.24)] border border-[#C89B54]/35 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isOpeningDashboard ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Membuka Dashboard...</span>
                      </>
                    ) : (
                      <>
                        <span>
                          {hasFullAllInOne(session.user)
                            ? 'Masuk ke Dashboard'
                            : nextPath && nextPath.startsWith(AUTH_ROUTES.checkout)
                              ? 'Lanjut ke Pembayaran'
                              : 'Pilih Layanan Sekarang'}
                        </span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => navigateTo('/')}
                    className="w-full py-2 text-xs font-semibold text-[#7A5E64] hover:text-[#341118] transition-colors cursor-pointer"
                  >
                    Lihat Beranda Terlebih Dahulu
                  </button>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
};
