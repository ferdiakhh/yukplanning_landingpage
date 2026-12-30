import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Gem,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  Mail,
  QrCode,
  ShieldCheck,
  Smartphone,
  Timer,
  AlertCircle,
} from 'lucide-react';
import { API_BASE_URL } from '../config/env';
import {
  AuthUser,
  LandingSessionStatus,
  MyOrderResponse,
  StoredSession,
  authFetchWithRefresh,
  extractApiError,
  getRemainingCountdown,
  hasFullAllInOne,
  openDashboardWithHandoff,
  saveStoredSession,
} from '../utils/onboardingSession';
import { PublicServicePlan, ServicePlanCode } from '../config/catalog';
import { AUTH_ROUTES, buildAuthRoute, navigateTo } from '../utils/navigation';
import { YukPlanningLogo } from './YukPlanningLogo';

interface LoginPageProps {
  catalogPlans?: PublicServicePlan[];
  initialEmail?: string;
  loggedOutNotice?: boolean;
  nextPath?: string;
  planCode?: ServicePlanCode;
  planCodes?: ServicePlanCode[];
  sessionStatus: LandingSessionStatus;
  storedSession: StoredSession | null;
  paidDashboardUrl?: string;
  onLogout: () => void;
}

type LoginView = 'login' | 'forgot_password';

const SHOWCASE_PILLARS = [
  {
    icon: BookOpen,
    title: 'Wedding Planner & Tabungan Berdua',
    subtitle: 'Pantau dana nikah, DP vendor, 10 fase milestone, & daftar seserahan secara transparan.',
  },
  {
    icon: QrCode,
    title: 'Undangan Digital & Buku Tamu QR',
    subtitle: 'Studio undangan elegan, kirim WA + RSVP otomatis, hingga kios scan QR hari-H.',
  },
  {
    icon: Smartphone,
    title: 'Sinkron di HP & Browser Web',
    subtitle: 'Kolaborasi real-time bersama pasangan & panitia kapan saja tanpa batas perangkat.',
  },
];

export const LoginPage: React.FC<LoginPageProps> = ({
  initialEmail = '',
  loggedOutNotice = false,
  nextPath,
  planCode,
  planCodes,
  sessionStatus,
  storedSession,
  paidDashboardUrl,
  onLogout,
}) => {
  const effectivePlanCodes: ServicePlanCode[] | undefined =
    planCodes && planCodes.length > 0 ? planCodes : planCode ? [planCode] : undefined;
  const wantsPurchaseFlow = Boolean(
    nextPath?.startsWith(AUTH_ROUTES.checkout) ||
      nextPath?.startsWith(AUTH_ROUTES.selectService) ||
      (effectivePlanCodes && effectivePlanCodes.length > 0)
  );
  const [view, setView] = useState<LoginView>('login');

  // Login fields
  const [email, setEmail] = useState(initialEmail);
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Forgot password fields
  const [forgotStage, setForgotStage] = useState<'request' | 'confirm'>('request');
  const [forgotEmail, setForgotEmail] = useState(initialEmail);
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Status feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRedirectingDashboard, setIsRedirectingDashboard] = useState(false);
  const [rateLimitSeconds, setRateLimitSeconds] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState(
    loggedOutNotice ? 'Anda telah keluar dari akun YukPlanning.' : ''
  );

  useEffect(() => {
    if (loggedOutNotice) {
      setInfoMessage('Anda telah keluar dari akun YukPlanning.');
    }
  }, [loggedOutNotice]);

  const resolvePostLoginUnpaidTarget = () => {
    if (nextPath && nextPath.startsWith(AUTH_ROUTES.checkout)) {
      return buildAuthRoute(AUTH_ROUTES.checkout, {
        planCode,
        planCodes: effectivePlanCodes,
      });
    }
    return buildAuthRoute(AUTH_ROUTES.selectService, {
      planCode,
      planCodes: effectivePlanCodes,
    });
  };

  // If user is already logged in with incomplete onboarding/payment or partial upgrade intent, route smoothly
  useEffect(() => {
    if (!storedSession) return;
    if (sessionStatus === 'unverified') {
      navigateTo(
        buildAuthRoute(AUTH_ROUTES.register, {
          nextPath,
          planCode,
          planCodes: effectivePlanCodes,
        })
      );
    } else if (sessionStatus === 'unpaid') {
      navigateTo(resolvePostLoginUnpaidTarget());
    } else if (sessionStatus === 'pending_payment') {
      navigateTo(
        buildAuthRoute(AUTH_ROUTES.checkout, {
          waiting: true,
          planCode,
          planCodes: effectivePlanCodes,
        })
      );
    } else if (
      sessionStatus === 'active' &&
      wantsPurchaseFlow &&
      !hasFullAllInOne(storedSession.user)
    ) {
      navigateTo(resolvePostLoginUnpaidTarget());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sessionStatus, storedSession]);

  // Countdown for login rate-limit (HTTP 429)
  useEffect(() => {
    if (rateLimitSeconds <= 0) return;
    const t = window.setInterval(() => {
      setRateLimitSeconds((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [rateLimitSeconds]);

  // Countdown for forgot-password OTP resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [resendCooldown]);

  const handleOpenActiveDashboard = async (
    targetSession: StoredSession | null = storedSession,
    dashboardUrl?: string
  ) => {
    setIsRedirectingDashboard(true);
    try {
      await openDashboardWithHandoff(targetSession, dashboardUrl || paidDashboardUrl);
    } finally {
      setIsRedirectingDashboard(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || rateLimitSeconds > 0) return;

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes('@') || !trimmedEmail.includes('.')) {
      setErrorMessage('Mohon masukkan alamat email yang valid.');
      return;
    }
    if (!password) {
      setErrorMessage('Password wajib diisi.');
      return;
    }

    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);

    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: trimmedEmail,
          password,
        }),
      });

      const json = await res.json().catch(() => null);

      if (res.status === 429) {
        const retryHeader = Number(res.headers.get('retry-after'));
        const retryBody = Number(json?.retry_after_seconds);
        const waitSec =
          Number.isFinite(retryBody) && retryBody > 0
            ? retryBody
            : Number.isFinite(retryHeader) && retryHeader > 0
              ? retryHeader
              : 30;
        setRateLimitSeconds(waitSec);
        setErrorMessage(
          extractApiError(json, `Terlalu banyak percobaan login. Coba lagi dalam ${waitSec} detik.`)
        );
        return;
      }

      if (!res.ok || !json?.data?.access_token) {
        setErrorMessage(extractApiError(json, 'Email atau password tidak cocok.'));
        return;
      }

      const loggedSession: StoredSession = {
        accessToken: json.data.access_token,
        refreshToken: json.data.refresh_token,
        user: json.data.user as AuthUser,
      };
      saveStoredSession(loggedSession, true);

      // 1. Belum verifikasi OTP email -> langsung ke Step 2 di /daftar
      if (!loggedSession.user.is_email_verified) {
        navigateTo(
          buildAuthRoute(AUTH_ROUTES.register, {
            nextPath,
            planCode,
            planCodes: effectivePlanCodes,
          })
        );
        return;
      }

      // 2. Sudah aktif / lunas: jika punya partial entitlements & datang untuk upgrade/checkout, arahkan ke sana
      if (loggedSession.user.has_active_access || loggedSession.user.is_lifetime_active) {
        if (!hasFullAllInOne(loggedSession.user) && wantsPurchaseFlow) {
          navigateTo(resolvePostLoginUnpaidTarget());
          return;
        }
        setInfoMessage('Login berhasil! Mengarahkan Anda ke Dashboard YukPlanning...');
        await handleOpenActiveDashboard(loggedSession);
        return;
      }

      // 3. Cek order terbaru agar arah redirect akurat (aktif / pending / belum bayar)
      try {
        const { res: orderRes, activeSession } = await authFetchWithRefresh(
          '/payments/my-order',
          loggedSession,
          { method: 'GET' }
        );
        if (orderRes.ok && activeSession) {
          const orderJson = await orderRes.json();
          const orderData = orderJson?.data as MyOrderResponse | undefined;
          if (orderData?.has_active_access || orderData?.is_lifetime_active) {
            const activated: StoredSession = {
              ...activeSession,
              user: {
                ...activeSession.user,
                is_lifetime_active: orderData.is_lifetime_active,
                has_active_access: true,
              },
            };
            saveStoredSession(activated, true);
            if (!hasFullAllInOne(activated.user) && wantsPurchaseFlow) {
              navigateTo(resolvePostLoginUnpaidTarget());
              return;
            }
            setInfoMessage('Login berhasil! Mengarahkan Anda ke Dashboard YukPlanning...');
            await handleOpenActiveDashboard(activated, orderData.active_order?.dashboard_url);
            return;
          }
          const latest = orderData?.active_order;
          if (latest && latest.status === 'PENDING' && getRemainingCountdown(latest.expires_at)) {
            navigateTo(
              buildAuthRoute(AUTH_ROUTES.checkout, {
                waiting: true,
                planCode,
                planCodes: effectivePlanCodes,
              })
            );
            return;
          }
        }
      } catch {
        // Fallback aman ke halaman pilih layanan / checkout
      }

      navigateTo(resolvePostLoginUnpaidTarget());
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server YukPlanning saat ini.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = forgotEmail.trim();
    if (!trimmed || !trimmed.includes('@')) {
      setErrorMessage('Masukkan alamat email akun yang terdaftar.');
      return;
    }

    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: trimmed }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorMessage(extractApiError(json, 'Gagal mengirim kode OTP reset password.'));
        return;
      }
      setForgotStage('confirm');
      setResendCooldown(Number(json?.data?.cooldown_seconds) || 60);
      setInfoMessage('Jika email terdaftar, kode OTP 6 digit telah dikirim ke inbox Anda.');
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server saat ini.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (forgotOtp.trim().length !== 6) {
      setErrorMessage('Kode OTP harus terdiri dari 6 digit angka.');
      return;
    }
    if (
      forgotNewPassword.length < 8 ||
      !/[a-zA-Z]/.test(forgotNewPassword) ||
      !/[0-9]/.test(forgotNewPassword)
    ) {
      setErrorMessage('Password baru minimal 8 karakter dan wajib mengandung huruf & angka.');
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setErrorMessage('Konfirmasi password baru tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          code: forgotOtp.trim(),
          new_password: forgotNewPassword,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorMessage(extractApiError(json, 'Gagal mengatur ulang password.'));
        return;
      }

      setEmail(forgotEmail.trim());
      setPassword('');
      setForgotOtp('');
      setForgotNewPassword('');
      setForgotConfirmPassword('');
      setForgotStage('request');
      setView('login');
      setInfoMessage('Password berhasil diperbarui! Silakan masuk menggunakan password baru Anda.');
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server saat ini.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isDisabled = isSubmitting || isRedirectingDashboard || rateLimitSeconds > 0;

  const renderFormContent = () => {
    // Active session welcome card (prevents trapping users who want to switch accounts)
    if (sessionStatus === 'active' && storedSession) {
      return (
        <div className="space-y-5">
          <div className="p-4 rounded-2xl bg-[#EFF7F1] border border-[#C6E4CD] flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#2A7545] shrink-0 mt-0.5" />
            <div className="min-w-0 text-xs sm:text-[13px] text-[#1E5631] leading-relaxed">
              <p className="font-bold text-[#174225]">Sesi Aktif Terdeteksi</p>
              <p className="mt-0.5 break-words">
                Masuk sebagai <strong>{storedSession.user.display_name}</strong>{' '}
                <span className="break-all">({storedSession.user.email})</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            disabled={isRedirectingDashboard}
            onClick={() => void handleOpenActiveDashboard()}
            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 text-white text-sm font-bold shadow-[0_4px_12px_-4px_rgba(92,31,43,0.24)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {isRedirectingDashboard ? (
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

          {!hasFullAllInOne(storedSession.user) && (
            <button
              type="button"
              onClick={() => navigateTo(resolvePostLoginUnpaidTarget())}
              className="w-full py-3 px-4 rounded-xl bg-[#FAF1ED] hover:bg-[#F3E2DA] border border-[#E2C9BF] text-xs font-bold text-[#6A2330] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Upgrade / Tambah Layanan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onLogout();
              setErrorMessage('');
              setInfoMessage('');
            }}
            className="w-full py-3 px-4 rounded-xl bg-[#FAF2EE] hover:bg-[#F4E6DF] border border-[#E6CFC5] text-xs font-bold text-[#5C222D] transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      );
    }

    if (view === 'forgot_password') {
      return (
        <div className="space-y-4">
          <button
            type="button"
            onClick={() => {
              setView('login');
              setErrorMessage('');
              setInfoMessage('');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#7A545D] hover:text-[#341118] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Login</span>
          </button>

          <div>
            <h2 className="text-[22px] sm:text-[24px] font-serif font-bold text-[#341118]">
              Atur Ulang Password
            </h2>
            <p className="text-xs sm:text-[13px] text-[#6B5057] mt-1 leading-relaxed">
              {forgotStage === 'request'
                ? 'Masukkan email akun YukPlanning Anda. Kami akan mengirimkan kode OTP 6 digit.'
                : `Masukkan kode OTP 6 digit yang dikirim ke ${forgotEmail} beserta password baru Anda.`}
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

          {forgotStage === 'request' ? (
            <form onSubmit={handleForgotRequest} className="space-y-4">
              <div>
                <label
                  htmlFor="forgot-email"
                  className="block text-xs font-semibold text-[#3B151C] mb-1.5"
                >
                  Email Terdaftar
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="forgot-email"
                    type="email"
                    required
                    autoComplete="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="nama@example.com"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90] transition-all"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 text-white text-sm font-bold shadow-[0_4px_12px_-4px_rgba(92,31,43,0.24)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    <span>Kirim Kode OTP Reset</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleResetConfirm} className="space-y-3.5">
              <div>
                <label
                  htmlFor="forgot-otp"
                  className="block text-xs font-semibold text-[#3B151C] mb-1.5"
                >
                  Kode OTP 6 Digit
                </label>
                <input
                  id="forgot-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  value={forgotOtp}
                  onChange={(e) => setForgotOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  className="w-full px-4 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-center font-mono text-lg tracking-[0.4em] font-bold text-[#341118]"
                />
              </div>

              <div>
                <label
                  htmlFor="forgot-new-password"
                  className="block text-xs font-semibold text-[#3B151C] mb-1.5"
                >
                  Password Baru
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="forgot-new-password"
                    type={showForgotPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={forgotNewPassword}
                    onChange={(e) => setForgotNewPassword(e.target.value)}
                    placeholder="Minimal 8 karakter (huruf & angka)"
                    className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowForgotPassword((prev) => !prev)}
                    aria-label="Tampilkan password"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6D74] hover:text-[#341118] cursor-pointer"
                  >
                    {showForgotPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div>
                <label
                  htmlFor="forgot-confirm-password"
                  className="block text-xs font-semibold text-[#3B151C] mb-1.5"
                >
                  Konfirmasi Password Baru
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="forgot-confirm-password"
                    type={showForgotPassword ? 'text' : 'password'}
                    autoComplete="new-password"
                    required
                    value={forgotConfirmPassword}
                    onChange={(e) => setForgotConfirmPassword(e.target.value)}
                    placeholder="Ulangi password baru"
                    className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 text-white text-sm font-bold shadow-[0_4px_12px_-4px_rgba(92,31,43,0.24)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <span>Simpan Password Baru</span>
                )}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setForgotStage('request');
                    setErrorMessage('');
                    setInfoMessage('');
                  }}
                  className="font-semibold text-[#7A545D] hover:text-[#341118] cursor-pointer"
                >
                  Ubah Email
                </button>
                <button
                  type="button"
                  disabled={resendCooldown > 0 || isSubmitting}
                  onClick={(e) => void handleForgotRequest(e)}
                  className="font-bold text-[#6A2330] hover:underline disabled:opacity-45 cursor-pointer"
                >
                  {resendCooldown > 0 ? `Kirim Ulang (${resendCooldown}s)` : 'Kirim Ulang OTP'}
                </button>
              </div>
            </form>
          )}
        </div>
      );
    }

    // Default: Clean Login Form (1:1 parity with Flutter login_page.dart)
    return (
      <div className="space-y-5">
        {errorMessage && (
          <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#B91C1C] flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {rateLimitSeconds > 0 && (
          <div className="p-3 rounded-xl bg-[#FFFBEB] border border-[#FDE68A] text-xs font-semibold text-[#92400E] flex items-center gap-2">
            <Timer className="w-4 h-4 shrink-0" />
            <span>Terlalu banyak percobaan. Coba lagi dalam {rateLimitSeconds} detik...</span>
          </div>
        )}

        {infoMessage && (
          <div className="p-3 rounded-xl bg-[#EFF7F1] border border-[#C6E4CD] text-xs font-semibold text-[#1E5631] flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{infoMessage}</span>
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="block text-[12.5px] font-semibold text-[#341118] mb-1.5"
            >
              Email
            </label>
            <div className="relative">
              <Mail className="w-[18px] h-[18px] text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@example.com"
                className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90] transition-all"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="login-password"
                className="block text-[12.5px] font-semibold text-[#341118]"
              >
                Password
              </label>
              <button
                type="button"
                disabled={isDisabled}
                onClick={() => {
                  setForgotEmail(email.trim());
                  setForgotStage('request');
                  setErrorMessage('');
                  setInfoMessage('');
                  setView('forgot_password');
                }}
                className="text-[11.5px] font-bold text-[#7A2838] hover:text-[#4A1721] hover:underline disabled:opacity-50 cursor-pointer"
              >
                Lupa Password?
              </button>
            </div>
            <div className="relative">
              <Lock className="w-[18px] h-[18px] text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90] transition-all"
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

          <button
            type="submit"
            disabled={isDisabled}
            className="w-full py-3.5 rounded-xl bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 active:scale-[0.99] text-white text-sm font-bold shadow-[0_4px_12px_-4px_rgba(92,31,43,0.24)] border border-[#C89B54]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
          >
            {isSubmitting || isRedirectingDashboard ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{isRedirectingDashboard ? 'Membuka Dashboard...' : 'Memeriksa Akun...'}</span>
              </>
            ) : rateLimitSeconds > 0 ? (
              <span>Terkunci ({rateLimitSeconds}s)</span>
            ) : (
              <span>Masuk Sekarang</span>
            )}
          </button>
        </form>

        {/* Clean Footer CTA -> /daftar (Account-first registration without price wall) */}
        <div className="pt-1 space-y-3">
          <div className="flex items-center gap-3">
            <span className="flex-1 h-px bg-gradient-to-r from-transparent to-[#E6D6CE]" />
            <span className="text-[11.5px] font-medium text-[#8A6D74] shrink-0">
              Belum punya akun YukPlanning?
            </span>
            <span className="flex-1 h-px bg-gradient-to-l from-transparent to-[#E6D6CE]" />
          </div>

          <a
            href={buildAuthRoute(AUTH_ROUTES.register, {
              email: email.trim() || undefined,
              nextPath,
              planCode,
              planCodes: effectivePlanCodes,
            })}
            onClick={(e) => {
              e.preventDefault();
              navigateTo(
                buildAuthRoute(AUTH_ROUTES.register, {
                  email: email.trim() || undefined,
                  nextPath,
                  planCode,
                  planCodes: effectivePlanCodes,
                })
              );
            }}
            className="w-full py-3 px-4 rounded-xl bg-[#FAF1ED] hover:bg-[#F4E4DD] border border-[#E5C9C0] text-xs sm:text-[13px] font-bold text-[#6A2330] transition-colors flex items-center justify-center gap-1.5"
          >
            <span>Daftar Akun Baru</span>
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

      {/* Top-Left Back to Home Button (Matches Flutter LoginPage back button) */}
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
        <div className="hidden lg:block w-full max-w-[900px] animate-fade-in">
          <div className="bg-white/88 backdrop-blur-xl rounded-[24px] p-2.5 border border-[#E8D7CB] shadow-[0_30px_70px_-24px_rgba(52,17,24,0.22)] grid grid-cols-12 items-stretch">
            {/* Left Panel (46%): Velvet Burgundy Brand Showcase */}
            <div className="col-span-5 rounded-[16px] bg-gradient-to-b from-[#551B27] via-[#41141E] to-[#2B0C13] border border-[#C89B54]/40 p-7 xl:p-8 text-white flex flex-col justify-between">
              <div>
                <YukPlanningLogo variant="light" className="h-11 w-auto" />

                {/* Diamond + Champagne Hairline Ornament */}
                <div className="flex items-center gap-2.5 mt-5 mb-4">
                  <Gem className="w-3.5 h-3.5 text-[#F4DDB0]" />
                  <span className="w-20 h-px bg-gradient-to-r from-[#C89B54]/75 to-transparent" />
                </div>

                <h1 className="text-[20.5px] font-serif font-bold text-white leading-[1.3]">
                  Rencanakan Hari Bahagia dengan Tenang &amp; Teratur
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
                  <span>Sekali bayar untuk 1 acara · Tanpa langganan bulanan</span>
                </div>
              </div>
            </div>

            {/* Right Panel (54%): Clean Editorial Form */}
            <div className="col-span-7 px-9 py-8 flex flex-col justify-center">
              {view === 'login' && sessionStatus !== 'active' && (
                <div className="mb-6">
                  <h2 className="text-[26px] font-serif font-bold text-[#341118] tracking-[-0.015em]">
                    Selamat Datang Kembali
                  </h2>
                  <p className="text-[13px] text-[#6B5057] mt-1 leading-relaxed">
                    Masuk untuk melanjutkan rencana pernikahan sakralmu
                  </p>
                </div>
              )}

              {renderFormContent()}
            </div>
          </div>
        </div>

        {/* ==================== MOBILE (< lg): COHESIVE SINGLE-CARD EDITORIAL LOCKUP ==================== */}
        <div className="lg:hidden w-full max-w-[430px] animate-fade-in">
          <div className="text-center mb-6">
            <div className="flex justify-center">
              <YukPlanningLogo variant="burgundy" className="h-11 w-auto" />
            </div>

            <div className="flex items-center justify-center gap-2.5 my-3.5">
              <span className="w-9 h-px bg-gradient-to-r from-transparent to-[#C89B54]/70" />
              <Gem className="w-3.5 h-3.5 text-[#B48543]" />
              <span className="w-9 h-px bg-gradient-to-l from-transparent to-[#C89B54]/70" />
            </div>

            {view === 'login' && sessionStatus !== 'active' && (
              <>
                <h1 className="text-[24px] font-serif font-bold text-[#341118] tracking-[-0.015em]">
                  Selamat Datang Kembali
                </h1>
                <p className="text-xs text-[#6B5057] mt-1 leading-relaxed">
                  Masuk untuk melanjutkan rencana pernikahan sakralmu
                </p>
              </>
            )}
          </div>

          <div className="bg-white/92 backdrop-blur-xl rounded-[24px] p-5 sm:p-6 border border-[#E8D7CB] shadow-[0_24px_54px_-22px_rgba(52,17,24,0.22)]">
            {renderFormContent()}
          </div>
        </div>
      </main>
    </div>
  );
};
