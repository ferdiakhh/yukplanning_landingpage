import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
  Phone,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Tag,
  User,
  X,
} from 'lucide-react';
import {
  API_BASE_URL,
  DASHBOARD_URL as DEFAULT_DASHBOARD_URL,
  SUPPORT_WHATSAPP,
} from '../config/env';
import {
  AuthUser,
  CheckoutData,
  MyOrderResponse,
  OrderStatusData,
  StoredSession,
  authFetchWithRefresh,
  extractApiError,
  formatRupiah,
  getRemainingCountdown,
  launchMidtransPaymentUrl,
  loadStoredSession,
  openDashboardWithHandoff,
  saveStoredSession,
} from '../utils/onboardingSession';
import { AUTH_ROUTES, navigateTo } from '../utils/navigation';
import { YukPlanningLogo } from './YukPlanningLogo';

interface CheckoutPageProps {
  basePrice?: number;
  originalPrice?: number;
  planName?: string;
  preferWaitingView?: boolean;
  maintenanceMode?: boolean;
  supportWhatsapp?: string;
  onLogout: () => void;
}

interface AppliedPromoData {
  code: string;
  description: string;
  original_amount: number;
  discount_amount: number;
  final_amount: number;
}

type CheckoutStep = 'register' | 'verify_otp' | 'activate' | 'waiting_payment' | 'paid';

const ALL_IN_ONE_BENEFITS = [
  'Wedding Planner lengkap: tabungan berdua, anggaran & DP vendor, 10 milestone, & seserahan',
  'Undangan Digital Studio + kirim WA & RSVP + Kios Buku Tamu QR dalam 1 alur',
  'Akses bersama pasangan & panitia di Web Dashboard maupun Android',
  'Sekali bayar selamanya tanpa tagihan bulanan + prioritas fitur YukMoment',
];

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  basePrice: initialBasePrice = 40000,
  originalPrice: initialOriginalPrice = 149000,
  planName = 'Paket All-in-One Lifetime',
  preferWaitingView = false,
  maintenanceMode = false,
  supportWhatsapp,
  onLogout,
}) => {
  const [step, setStep] = useState<CheckoutStep>('register');
  const [session, setSession] = useState<StoredSession | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [mobileSummaryExpanded, setMobileSummaryExpanded] = useState(false);

  // Registration fields
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP verification fields
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState('');

  // Pricing & promo
  const [basePrice, setBasePrice] = useState<number>(initialBasePrice);
  const [originalPrice, setOriginalPrice] = useState<number>(initialOriginalPrice);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromoData | null>(null);
  const [promoError, setPromoError] = useState('');
  const [isValidatingPromo, setIsValidatingPromo] = useState(false);

  // Payment & order state
  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [pendingOrder, setPendingOrder] = useState<OrderStatusData | null>(null);
  const [paidOrder, setPaidOrder] = useState<OrderStatusData | null>(null);
  const [countdownLabel, setCountdownLabel] = useState<string | null>(null);

  // Action feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [isOpeningDashboard, setIsOpeningDashboard] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  // OTP resend timer
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = window.setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(t);
  }, [resendCooldown]);

  // Live countdown for active pending invoice
  useEffect(() => {
    const expiresAt = checkoutData?.expires_at || pendingOrder?.expires_at;
    if (!expiresAt) {
      setCountdownLabel(null);
      return;
    }
    const update = () => {
      setCountdownLabel(getRemainingCountdown(expiresAt)?.label ?? null);
    };
    update();
    const t = window.setInterval(update, 1000);
    return () => window.clearInterval(t);
  }, [checkoutData?.expires_at, pendingOrder?.expires_at]);

  const handleResetLocalSession = useCallback(() => {
    onLogout();
    setSession(null);
    setCheckoutData(null);
    setPendingOrder(null);
    setPaidOrder(null);
    setOtpCode('');
    setIsEditingEmail(false);
    setErrorMessage('');
    setInfoMessage('');
    setStep('register');
  }, [onLogout]);

  const authFetch = useCallback(
    async (
      path: string,
      init: RequestInit = {},
      overrideSession?: StoredSession | null
    ): Promise<{ res: Response; activeSession: StoredSession | null }> => {
      const current = overrideSession ?? session;
      if (!current) {
        throw new Error('Sesi autentikasi tidak ditemukan');
      }
      const result = await authFetchWithRefresh(path, current, init);
      if (!result.activeSession) {
        handleResetLocalSession();
      } else if (result.activeSession.accessToken !== current.accessToken) {
        setSession(result.activeSession);
      }
      return result;
    },
    [session, handleResetLocalSession]
  );

  const syncMyOrder = useCallback(
    async (
      overrideSession?: StoredSession | null,
      options?: { silent?: boolean }
    ): Promise<MyOrderResponse | null> => {
      const active = overrideSession ?? session;
      if (!active) return null;

      if (!options?.silent) setIsCheckingStatus(true);
      try {
        const { res, activeSession } = await authFetch('/payments/my-order', { method: 'GET' }, active);
        if (!res.ok || !activeSession) return null;
        const json = await res.json();
        const data = json?.data as MyOrderResponse | undefined;
        if (!data) return null;

        if (data.has_active_access || data.is_lifetime_active) {
          const updatedSession: StoredSession = {
            ...activeSession,
            user: {
              ...activeSession.user,
              is_lifetime_active: data.is_lifetime_active,
              has_active_access: true,
            },
          };
          setSession(updatedSession);
          saveStoredSession(updatedSession, true);
          if (data.active_order && data.active_order.status === 'PAID') {
            setPaidOrder(data.active_order);
          }
          setPendingOrder(null);
          setStep('paid');
          return data;
        }

        const latest = data.active_order ?? null;
        if (latest && latest.status === 'PENDING' && getRemainingCountdown(latest.expires_at)) {
          setPendingOrder(latest);
        } else {
          setPendingOrder(null);
          if (
            step === 'waiting_payment' &&
            latest &&
            (latest.status === 'EXPIRED' || latest.status === 'FAILED')
          ) {
            setErrorMessage(
              `Sesi pembayaran sebelumnya telah berakhir (${latest.status}). Silakan buat sesi pembayaran baru di bawah.`
            );
            setStep('activate');
          }
        }
        return data;
      } catch {
        return null;
      } finally {
        if (!options?.silent) setIsCheckingStatus(false);
      }
    },
    [session, authFetch, step]
  );

  // Fetch dynamic price & restore any saved onboarding session on mount
  useEffect(() => {
    let active = true;

    fetch(`${API_BASE_URL}/public/app-config`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        const p = Number(json.data.lifetime_price_idr);
        const orig = Number(json.data.original_price_idr);
        if (Number.isFinite(p) && p > 0) setBasePrice(p);
        if (Number.isFinite(orig) && orig > 0) setOriginalPrice(orig);
      })
      .catch(() => {});

    const stored = loadStoredSession();
    if (!stored) {
      setIsRestoringSession(false);
      return;
    }

    setSession(stored);
    (async () => {
      try {
        const { res, activeSession } = await authFetch('/auth/me', { method: 'GET' }, stored);
        if (!active) return;
        if (!res.ok || !activeSession) {
          handleResetLocalSession();
          return;
        }

        const json = await res.json();
        const freshUser = json?.data as AuthUser | undefined;
        if (!freshUser) {
          handleResetLocalSession();
          return;
        }

        const updated: StoredSession = { ...activeSession, user: freshUser };
        setSession(updated);
        saveStoredSession(updated, false);

        if (!freshUser.is_email_verified) {
          setStep('verify_otp');
        } else if (freshUser.has_active_access || freshUser.is_lifetime_active) {
          await syncMyOrder(updated, { silent: true });
          setStep('paid');
        } else {
          const orderState = await syncMyOrder(updated, { silent: true });
          if (!active) return;
          if (orderState?.has_active_access || orderState?.is_lifetime_active) {
            setStep('paid');
          } else if (
            preferWaitingView &&
            orderState?.active_order &&
            orderState.active_order.status === 'PENDING' &&
            getRemainingCountdown(orderState.active_order.expires_at)
          ) {
            setStep('waiting_payment');
          } else {
            setStep('activate');
          }
        }
      } catch {
        if (active) handleResetLocalSession();
      } finally {
        if (active) setIsRestoringSession(false);
      }
    })();

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Poll order status every 2.5s while waiting_payment or when a pendingOrder exists
  useEffect(() => {
    if (!session) return;
    const shouldPoll =
      step === 'waiting_payment' || (step === 'activate' && Boolean(pendingOrder));
    if (!shouldPoll) return;

    const timer = window.setInterval(() => {
      void syncMyOrder(session, { silent: true });
    }, 2500);
    return () => window.clearInterval(timer);
  }, [session, step, pendingOrder, syncMyOrder]);

  const launchMidtransPayment = async (
    target: Pick<
      CheckoutData,
      'payment_url' | 'snap_token' | 'midtrans_client_key' | 'is_production' | 'is_simulator_mode'
    >
  ) => {
    await launchMidtransPaymentUrl(target, () => {
      void syncMyOrder(session);
    });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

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
          display_name: customerName.trim(),
          email: customerEmail.trim(),
          phone_number: customerPhone.trim(),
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
    if (!session) return;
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
        setErrorMessage(extractApiError(json, 'Kode OTP tidak valid.'));
        return;
      }

      const verifiedUser = json.data as AuthUser;
      const updated: StoredSession = { ...activeSession, user: verifiedUser };
      setSession(updated);
      saveStoredSession(updated, true);

      if (verifiedUser.has_active_access || verifiedUser.is_lifetime_active) {
        setStep('paid');
      } else {
        await syncMyOrder(updated, { silent: true });
        setInfoMessage('Email berhasil diverifikasi! Silakan selesaikan pembayaran di bawah.');
        setStep('activate');
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setErrorMessage('Gagal memverifikasi kode OTP. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!session || resendCooldown > 0) return;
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
    if (!session) return;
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

  const handleApplyPromo = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoError('');
    setIsValidatingPromo(true);
    try {
      const res = await fetch(`${API_BASE_URL}/payments/validate-promo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.data) {
        setAppliedPromo(null);
        setPromoError(extractApiError(json, 'Kode promo tidak valid atau sudah berakhir.'));
        return;
      }
      setAppliedPromo(json.data as AppliedPromoData);
      setPromoInput(json.data.code);
    } catch {
      setPromoError('Gagal memvalidasi kode promo saat ini.');
    } finally {
      setIsValidatingPromo(false);
    }
  };

  const handleCreateCheckout = async (forceNew = false) => {
    if (!session || maintenanceMode) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);

    try {
      const { res } = await authFetch('/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({
          client_platform: 'web',
          ...(appliedPromo ? { promo_code: appliedPromo.code } : {}),
          force_new: forceNew,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.data) {
        setErrorMessage(extractApiError(json, 'Gagal membuat sesi pembayaran.'));
        return;
      }

      const data = json.data as CheckoutData;
      setCheckoutData(data);

      if (data.status === 'PAID') {
        await syncMyOrder(session);
        setStep('paid');
        return;
      }

      setPendingOrder({
        order_id: data.order_id,
        invoice_number: data.invoice_number,
        customer_name: data.customer_name,
        customer_email: data.customer_email,
        customer_phone: data.customer_phone,
        amount: data.amount,
        original_amount: data.original_amount,
        discount_amount: data.discount_amount,
        promo_code: data.promo_code,
        status: data.status,
        payment_url: data.payment_url,
        snap_token: data.snap_token,
        is_simulator_mode: data.is_simulator_mode,
        dashboard_url: DEFAULT_DASHBOARD_URL,
        expires_at: data.expires_at,
      });

      setStep('waiting_payment');
      saveStoredSession(session, true);
      await launchMidtransPayment(data);
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server pembayaran Midtrans/API saat ini.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelPendingOrder = async (invoiceNumber: string) => {
    if (!session) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const { res } = await authFetch(
        `/payments/orders/${encodeURIComponent(invoiceNumber)}/cancel`,
        { method: 'POST' }
      );
      const json = await res.json().catch(() => null);
      if (!res.ok) {
        setErrorMessage(extractApiError(json, 'Gagal membatalkan sesi pembayaran.'));
        await syncMyOrder(session, { silent: true });
        return;
      }
      setPendingOrder(null);
      setCheckoutData(null);
      saveStoredSession(session, true);
      setInfoMessage('Tagihan sebelumnya dibatalkan. Anda dapat mengganti promo atau membuat sesi baru.');
      setStep('activate');
    } catch {
      setErrorMessage('Gagal menghubungi server untuk membatalkan transaksi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDashboard = async () => {
    setIsOpeningDashboard(true);
    try {
      await openDashboardWithHandoff(session, paidOrder?.dashboard_url);
    } finally {
      setIsOpeningDashboard(false);
    }
  };

  const displayAmount =
    step === 'waiting_payment' && (checkoutData?.amount ?? pendingOrder?.amount) !== undefined
      ? (checkoutData?.amount ?? pendingOrder?.amount ?? basePrice)
      : appliedPromo
        ? appliedPromo.final_amount
        : basePrice;

  const showOriginalStrike = originalPrice > basePrice;
  const activeInvoice = checkoutData?.invoice_number || pendingOrder?.invoice_number || '';
  const cleanWaPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
  const waHelpUrl = cleanWaPhone
    ? `https://wa.me/${cleanWaPhone}?text=${encodeURIComponent(
        `Halo Tim YukPlanning, saya butuh bantuan aktivasi/pembayaran untuk email ${
          session?.user.email || customerEmail || '-'
        }${activeInvoice ? ` (Invoice: ${activeInvoice})` : ''}.`
      )}`
    : '';

  const currentStepNumber =
    step === 'register' ? 1 : step === 'verify_otp' ? 2 : 3;

  const canEditPromo = step === 'register' || step === 'verify_otp' || step === 'activate';

  return (
    <div className="min-h-screen bg-[#FAF6F1] text-[#2C1E21] flex flex-col">
      {/* Minimal Focused Checkout Header Bar */}
      <header className="sticky top-0 z-40 bg-[#FAF6F1]/92 backdrop-blur-md border-b border-[#EADBD0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a
            href="/"
            aria-label="Kembali ke Beranda"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E4248] hover:text-[#341118] transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Kembali</span>
          </a>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            aria-label="YukPlanning Beranda"
            className="hover:opacity-90 transition-opacity"
          >
            <YukPlanningLogo variant="burgundy" className="h-8 sm:h-9 w-auto" />
          </a>

          <div className="flex items-center justify-end shrink-0">
            {session ? (
              <button
                type="button"
                onClick={handleResetLocalSession}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-[11.5px] font-semibold text-[#7A5A62] hover:text-[#341118] hover:bg-[#F2E5DE] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Ganti Akun</span>
              </button>
            ) : (
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#3C694B]">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">Midtrans Resmi</span>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main 2-Column Editorial Checkout Canvas */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-10">
        {maintenanceMode && (
          <div className="mb-6 p-4 rounded-2xl bg-[#FFF6EB] border border-[#F0D3A8] text-xs sm:text-sm text-[#6C4212] flex items-start gap-2.5">
            <Lock className="w-4 h-4 shrink-0 mt-0.5 text-[#B4701E]" />
            <span>
              <strong>Pemeliharaan Terjadwal:</strong> Pembelian paket baru sedang ditutup sementara.
              Jika Anda sudah memiliki akun aktif, silakan masuk melalui halaman{' '}
              <button
                type="button"
                onClick={() => navigateTo(AUTH_ROUTES.login)}
                className="underline font-bold cursor-pointer"
              >
                Masuk
              </button>
              .
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* ==================== LEFT COLUMN: ORDER SUMMARY & TRUST ==================== */}
          <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
            <div className="rounded-[24px] overflow-hidden border border-[#DFC6B3] bg-white shadow-[0_22px_50px_-24px_rgba(52,17,24,0.20)]">
              {/* Velvet Burgundy Luxury Package Header */}
              <div className="bg-gradient-to-br from-[#541B27] via-[#3E131D] to-[#2B0C13] text-white p-5 sm:p-6 border-b border-[#C89B54]/30">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <span className="inline-block text-[10px] font-bold uppercase tracking-[0.2em] text-[#E7C893]">
                      Ringkasan Pesanan
                    </span>
                    <h1 className="text-lg sm:text-xl font-serif font-bold text-white mt-1 leading-snug">
                      {planName}
                    </h1>
                    <p className="text-[11.5px] text-[#E6CDD2] mt-1">
                      Sekali bayar · Aktif selamanya tanpa langganan
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    {showOriginalStrike && (
                      <div className="text-[11px] text-[#D3ACB4] line-through">
                        {formatRupiah(originalPrice)}
                      </div>
                    )}
                    <div className="text-xl sm:text-2xl font-serif font-bold text-[#F9E3B8] leading-tight">
                      {formatRupiah(displayAmount)}
                    </div>
                  </div>
                </div>

                {/* Mobile Expandable Benefits Toggle */}
                <button
                  type="button"
                  onClick={() => setMobileSummaryExpanded((prev) => !prev)}
                  className="lg:hidden mt-4 pt-3 border-t border-white/12 w-full flex items-center justify-between text-[11.5px] font-semibold text-[#F4DDB0] cursor-pointer"
                >
                  <span>{mobileSummaryExpanded ? 'Sembunyikan rincian paket' : 'Lihat apa saja yang didapat'}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${mobileSummaryExpanded ? 'rotate-180' : ''}`}
                  />
                </button>
              </div>

              {/* Package Benefits + Promo Code + Price Breakdown */}
              <div className="p-5 sm:p-6 space-y-5">
                <ul
                  className={`space-y-2.5 ${
                    mobileSummaryExpanded ? 'block' : 'hidden lg:block'
                  }`}
                >
                  {ALL_IN_ONE_BENEFITS.map((benefit) => (
                    <li
                      key={benefit}
                      className="flex items-start gap-2.5 text-xs text-[#543A40] leading-relaxed"
                    >
                      <span className="w-4 h-4 rounded-full bg-[#F8EAEB] border border-[#E7C7CD] text-[#6A2330] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-2.5 h-2.5 stroke-[2.75]" />
                      </span>
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>

                {/* Interactive Promo Code Input */}
                {canEditPromo && (
                  <div className="pt-4 border-t border-[#F1E4DC]">
                    <label
                      htmlFor="checkout-promo"
                      className="block text-[11.5px] font-bold text-[#4A2028] mb-2"
                    >
                      Punya Kode Promo?
                    </label>
                    {appliedPromo ? (
                      <div className="p-3 rounded-xl bg-[#EFF7F1] border border-[#C6E4CD] flex items-center justify-between gap-2 text-xs">
                        <div className="min-w-0">
                          <div className="font-bold text-[#1E5631] flex items-center gap-1.5">
                            <Tag className="w-3.5 h-3.5 shrink-0" />
                            <span className="font-mono">{appliedPromo.code}</span>
                          </div>
                          <p className="text-[11px] text-[#2A6F40] truncate mt-0.5">
                            {appliedPromo.description || `Hemat ${formatRupiah(appliedPromo.discount_amount)}`}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedPromo(null);
                            setPromoInput('');
                            setPromoError('');
                          }}
                          aria-label="Hapus kode promo"
                          className="p-1.5 rounded-lg text-[#2A6F40] hover:bg-[#2A6F40]/10 cursor-pointer shrink-0"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleApplyPromo} className="flex gap-2">
                        <input
                          id="checkout-promo"
                          type="text"
                          value={promoInput}
                          onChange={(e) => {
                            setPromoInput(e.target.value.toUpperCase());
                            if (promoError) setPromoError('');
                          }}
                          placeholder="Masukkan kode promo"
                          className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-[#FDF7F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:outline-none text-xs font-mono uppercase text-[#341118] placeholder:normal-case placeholder:font-sans placeholder:text-[#A48A90]"
                        />
                        <button
                          type="submit"
                          disabled={isValidatingPromo || !promoInput.trim()}
                          className="px-4 py-2.5 rounded-xl bg-[#FAF0EB] hover:bg-[#5C1F2B] text-[#5C1F2B] hover:text-white border border-[#E4C9C0] text-xs font-bold transition-colors disabled:opacity-45 cursor-pointer shrink-0"
                        >
                          {isValidatingPromo ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            'Pakai'
                          )}
                        </button>
                      </form>
                    )}
                    {promoError && (
                      <p className="mt-1.5 text-[11px] font-semibold text-[#B91C1C]">{promoError}</p>
                    )}
                  </div>
                )}

                {/* Price Breakdown */}
                <div className="pt-4 border-t border-[#F1E4DC] space-y-2 text-xs">
                  <div className="flex items-center justify-between text-[#6B5057]">
                    <span>Harga Paket</span>
                    <span className="font-semibold text-[#341118]">{formatRupiah(basePrice)}</span>
                  </div>
                  {appliedPromo && appliedPromo.discount_amount > 0 && (
                    <div className="flex items-center justify-between text-[#2A7545]">
                      <span>Diskon ({appliedPromo.code})</span>
                      <span className="font-bold">
                        -{formatRupiah(appliedPromo.discount_amount)}
                      </span>
                    </div>
                  )}
                  <div className="pt-2.5 border-t border-dashed border-[#E6D5CA] flex items-baseline justify-between">
                    <span className="font-bold text-[#341118] text-sm">Total Bayar</span>
                    <span className="text-xl font-serif font-bold text-[#5C1F2B]">
                      {formatRupiah(displayAmount)}
                    </span>
                  </div>
                </div>

                {/* Trust Strip */}
                <div className="pt-3 border-t border-[#F3E9E2] space-y-2">
                  <div className="flex items-center gap-2 text-[11px] text-[#6E545A]">
                    <ShieldCheck className="w-4 h-4 text-[#2A7545] shrink-0" />
                    <span>Midtrans Resmi · QRIS, GoPay, ShopeePay &amp; Virtual Account</span>
                  </div>
                  {waHelpUrl && (
                    <a
                      href={waHelpUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#5C1F2B] hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5 text-[#208A47]" />
                      <span>Butuh bantuan? Chat Tim YukPlanning di WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            </div>
          </aside>

          {/* ==================== RIGHT COLUMN: TRANSPARENT 3-STEP FLOW ==================== */}
          <section className="lg:col-span-7">
            <div className="bg-white rounded-[24px] border border-[#E8D7CB] shadow-[0_22px_54px_-24px_rgba(52,17,24,0.18)] overflow-hidden">
              {/* Honest 3-Step Horizontal Stepper */}
              <div className="px-5 sm:px-7 py-4 bg-[#FDF9F6] border-b border-[#EFE2D9]">
                <ol className="flex items-center justify-between gap-2 text-[11px] sm:text-xs font-semibold">
                  {[
                    { num: 1, shortLabel: 'Akun', label: 'Data Akun' },
                    { num: 2, shortLabel: 'OTP', label: 'Verifikasi Email' },
                    { num: 3, shortLabel: 'Bayar', label: 'Pembayaran' },
                  ].map((item, idx) => {
                    const isDone =
                      (item.num === 1 && Boolean(session)) ||
                      (item.num === 2 && Boolean(session?.user.is_email_verified)) ||
                      (item.num === 3 && step === 'paid');
                    const isCurrent = currentStepNumber === item.num && !isDone;
                    return (
                      <React.Fragment key={item.num}>
                        <li className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                          <span
                            className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 transition-colors ${
                              isDone
                                ? 'bg-[#2A7545] text-white'
                                : isCurrent
                                  ? 'bg-[#5C1F2B] text-white shadow-xs'
                                  : 'bg-[#F0E3DC] text-[#9A7F85]'
                            }`}
                          >
                            {isDone ? <Check className="w-3.5 h-3.5 stroke-[2.75]" /> : item.num}
                          </span>
                          <span
                            className={`whitespace-nowrap ${
                              isCurrent
                                ? 'text-[#341118] font-bold'
                                : isDone
                                  ? 'text-[#2A7545]'
                                  : 'text-[#9A7F85]'
                            }`}
                          >
                            <span className="sm:hidden">{item.shortLabel}</span>
                            <span className="hidden sm:inline">{item.label}</span>
                          </span>
                        </li>
                        {idx < 2 && (
                          <span
                            aria-hidden="true"
                            className="flex-1 h-px bg-[#E7D8CE] min-w-[14px]"
                          />
                        )}
                      </React.Fragment>
                    );
                  })}
                </ol>
              </div>

              {/* Dynamic Step Body */}
              <div className="p-5 sm:p-7">
                {isRestoringSession ? (
                  <div className="py-16 flex flex-col items-center justify-center text-center gap-3">
                    <Loader2 className="w-7 h-7 text-[#6A2330] animate-spin" />
                    <p className="text-xs sm:text-sm font-medium text-[#6B5057]">
                      Memeriksa sesi dan status aktivasi Anda...
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {errorMessage && (
                      <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#B91C1C] flex items-start gap-2.5">
                        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{errorMessage}</span>
                      </div>
                    )}

                    {infoMessage && (
                      <div className="p-3.5 rounded-xl bg-[#EFF7F1] border border-[#C6E4CD] text-xs font-semibold text-[#1E5631] flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>{infoMessage}</span>
                      </div>
                    )}

                    {/* ==================== STEP 1: DATA AKUN ==================== */}
                    {step === 'register' && (
                      <div className="space-y-5">
                        <div>
                          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#341118]">
                            Buat Akun YukPlanning
                          </h2>
                          <p className="text-xs sm:text-[13.5px] text-[#6B5057] mt-1 leading-relaxed">
                            Akun ini akan langsung aktif untuk mengakses seluruh layanan YukPlanning
                            begitu pembayaran selesai.
                          </p>
                        </div>

                        <form onSubmit={handleRegister} className="space-y-4">
                          <div>
                            <label
                              htmlFor="reg-name"
                              className="block text-xs font-semibold text-[#341118] mb-1.5"
                            >
                              Nama Lengkap
                            </label>
                            <div className="relative">
                              <User className="w-4 h-4 text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                              <input
                                id="reg-name"
                                type="text"
                                required
                                autoComplete="name"
                                value={customerName}
                                onChange={(e) => setCustomerName(e.target.value)}
                                placeholder="Contoh: Rania Putri"
                                className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90]"
                              />
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="reg-email"
                                className="block text-xs font-semibold text-[#341118] mb-1.5"
                              >
                                Alamat Email
                              </label>
                              <div className="relative">
                                <Mail className="w-4 h-4 text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                  id="reg-email"
                                  type="email"
                                  required
                                  autoComplete="email"
                                  value={customerEmail}
                                  onChange={(e) => setCustomerEmail(e.target.value)}
                                  placeholder="nama@example.com"
                                  className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90]"
                                />
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="reg-phone"
                                className="block text-xs font-semibold text-[#341118] mb-1.5"
                              >
                                Nomor WhatsApp
                              </label>
                              <div className="relative">
                                <Phone className="w-4 h-4 text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                  id="reg-phone"
                                  type="tel"
                                  required
                                  autoComplete="tel"
                                  value={customerPhone}
                                  onChange={(e) => setCustomerPhone(e.target.value)}
                                  placeholder="0812xxxxxxxx"
                                  className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90]"
                                />
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                              <label
                                htmlFor="reg-password"
                                className="block text-xs font-semibold text-[#341118] mb-1.5"
                              >
                                Password Akun
                              </label>
                              <div className="relative">
                                <Lock className="w-4 h-4 text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                  id="reg-password"
                                  type={showPassword ? 'text' : 'password'}
                                  required
                                  autoComplete="new-password"
                                  value={password}
                                  onChange={(e) => setPassword(e.target.value)}
                                  placeholder="Min. 8 karakter"
                                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90]"
                                />
                                <button
                                  type="button"
                                  onClick={() => setShowPassword((prev) => !prev)}
                                  aria-label="Tampilkan password"
                                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8C6D74] hover:text-[#341118] cursor-pointer"
                                >
                                  {showPassword ? (
                                    <EyeOff className="w-4 h-4" />
                                  ) : (
                                    <Eye className="w-4 h-4" />
                                  )}
                                </button>
                              </div>
                            </div>

                            <div>
                              <label
                                htmlFor="reg-confirm-password"
                                className="block text-xs font-semibold text-[#341118] mb-1.5"
                              >
                                Konfirmasi Password
                              </label>
                              <div className="relative">
                                <Lock className="w-4 h-4 text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                                <input
                                  id="reg-confirm-password"
                                  type={showPassword ? 'text' : 'password'}
                                  required
                                  autoComplete="new-password"
                                  value={confirmPassword}
                                  onChange={(e) => setConfirmPassword(e.target.value)}
                                  placeholder="Ulangi password"
                                  className="w-full pl-10 pr-3.5 py-3 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-sm text-[#341118] placeholder:text-[#A48A90]"
                                />
                              </div>
                            </div>
                          </div>

                          <p className="text-[11px] text-[#7D6067]">
                            Gunakan minimal 8 karakter dengan kombinasi huruf dan angka.
                          </p>

                          <button
                            type="submit"
                            disabled={isSubmitting || maintenanceMode}
                            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 text-white text-sm font-bold shadow-[0_14px_30px_-10px_rgba(92,31,43,0.45)] border border-[#C89B54]/25 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed"
                          >
                            {isSubmitting ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Membuat Akun &amp; Mengirim OTP...</span>
                              </>
                            ) : (
                              <>
                                <span>Lanjut ke Verifikasi Email</span>
                                <ArrowRight className="w-4 h-4" />
                              </>
                            )}
                          </button>
                        </form>

                        <div className="pt-3 border-t border-[#F3E8E2] text-center text-xs text-[#6B5057]">
                          Sudah punya akun YukPlanning?{' '}
                          <a
                            href={AUTH_ROUTES.login}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateTo(AUTH_ROUTES.login);
                            }}
                            className="font-bold text-[#6A2330] hover:underline"
                          >
                            Masuk di sini
                          </a>
                        </div>
                      </div>
                    )}

                    {/* ==================== STEP 2: VERIFIKASI EMAIL (OTP) ==================== */}
                    {step === 'verify_otp' && session && (
                      <div className="space-y-5">
                        <div>
                          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#341118]">
                            Verifikasi Email Anda
                          </h2>
                          <p className="text-xs sm:text-[13.5px] text-[#6B5057] mt-1 leading-relaxed">
                            Masukkan kode OTP 6 digit yang telah kami kirimkan ke{' '}
                            <strong className="text-[#341118]">{session.user.email}</strong>.
                            Periksa juga folder Spam/Promosi jika belum masuk.
                          </p>
                        </div>

                        {isEditingEmail ? (
                          <form
                            onSubmit={handleUpdatePendingEmail}
                            className="p-4 rounded-2xl bg-[#FAF4F0] border border-[#E8D5CB] space-y-3"
                          >
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-[#341118]">
                                Perbaiki Alamat Email
                              </span>
                              <button
                                type="button"
                                onClick={() => {
                                  setIsEditingEmail(false);
                                  setNewEmailInput('');
                                }}
                                className="text-xs text-[#7D5A62] hover:text-[#341118] cursor-pointer"
                              >
                                Batal
                              </button>
                            </div>
                            <input
                              type="email"
                              required
                              value={newEmailInput}
                              onChange={(e) => setNewEmailInput(e.target.value)}
                              placeholder="email.benar@example.com"
                              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-[#E5D3CB] focus:border-[#7A2838] focus:outline-none text-sm text-[#341118]"
                            />
                            <button
                              type="submit"
                              disabled={isSubmitting}
                              className="w-full py-2.5 rounded-xl bg-[#5C1F2B] hover:bg-[#46151F] text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                            >
                              {isSubmitting ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <span>Simpan Email &amp; Kirim OTP Baru</span>
                              )}
                            </button>
                          </form>
                        ) : (
                          <form onSubmit={handleVerifyOtp} className="space-y-4">
                            <div>
                              <label
                                htmlFor="checkout-otp"
                                className="block text-xs font-semibold text-[#341118] mb-1.5"
                              >
                                Kode OTP 6 Digit
                              </label>
                              <input
                                id="checkout-otp"
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                maxLength={6}
                                required
                                value={otpCode}
                                onChange={(e) =>
                                  setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                                }
                                placeholder="000000"
                                className="w-full px-4 py-3.5 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:ring-2 focus:ring-[#7A2838]/15 focus:outline-none text-center font-mono text-2xl tracking-[0.45em] font-bold text-[#341118]"
                              />
                            </div>

                            <button
                              type="submit"
                              disabled={isSubmitting || otpCode.trim().length !== 6}
                              className="w-full py-3.5 rounded-xl bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 text-white text-sm font-bold shadow-[0_14px_30px_-10px_rgba(92,31,43,0.45)] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
                            >
                              {isSubmitting ? (
                                <>
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                  <span>Memverifikasi...</span>
                                </>
                              ) : (
                                <>
                                  <span>Verifikasi &amp; Lanjut Pembayaran</span>
                                  <ArrowRight className="w-4 h-4" />
                                </>
                              )}
                            </button>
                          </form>
                        )}

                        <div className="pt-2 flex flex-wrap items-center justify-between gap-3 text-xs border-t border-[#F3E8E2]">
                          <button
                            type="button"
                            onClick={() => {
                              setNewEmailInput(session.user.email);
                              setIsEditingEmail(true);
                              setErrorMessage('');
                            }}
                            className="inline-flex items-center gap-1 font-semibold text-[#6B5057] hover:text-[#341118] cursor-pointer"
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
                            {resendCooldown > 0
                              ? `Kirim Ulang (${resendCooldown}s)`
                              : 'Kirim Ulang Kode OTP'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* ==================== STEP 3A: SIAP BAYAR (ACTIVATE) ==================== */}
                    {step === 'activate' && session && (
                      <div className="space-y-5">
                        <div>
                          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#341118]">
                            Selesaikan Pembayaran
                          </h2>
                          <p className="text-xs sm:text-[13.5px] text-[#6B5057] mt-1 leading-relaxed">
                            Akun Anda sudah terverifikasi. Lakukan pembayaran sekali saja untuk
                            mengaktifkan akses selamanya secara otomatis.
                          </p>
                        </div>

                        {/* Verified Account Summary */}
                        <div className="p-4 rounded-2xl bg-[#FAF5F1] border border-[#EBDCD3] flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <div className="text-xs font-bold text-[#341118] truncate">
                              {session.user.display_name}
                            </div>
                            <div className="text-[11.5px] text-[#6B5057] truncate">
                              {session.user.email}
                            </div>
                          </div>
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#EFF7F1] border border-[#C6E4CD] text-[10.5px] font-bold text-[#1E5631] shrink-0">
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Terverifikasi</span>
                          </span>
                        </div>

                        {/* Existing Pending Invoice Option */}
                        {pendingOrder && countdownLabel && (
                          <div className="p-4 rounded-2xl bg-[#FFF8EC] border border-[#F0D6A8] space-y-3">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="text-xs font-bold text-[#6A4310]">
                                  Anda memiliki tagihan aktif yang belum dibayar
                                </p>
                                <p className="text-[11.5px] text-[#80551B] mt-0.5 font-mono">
                                  {pendingOrder.invoice_number} · {formatRupiah(pendingOrder.amount)}
                                </p>
                              </div>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#FDECC8] text-[#7A4B0E] font-mono text-[10.5px] font-bold shrink-0">
                                <Clock className="w-3 h-3" />
                                {countdownLabel}
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setStep('waiting_payment');
                                  void launchMidtransPayment({
                                    payment_url: pendingOrder.payment_url,
                                    snap_token: pendingOrder.snap_token,
                                    is_simulator_mode: pendingOrder.is_simulator_mode,
                                  });
                                }}
                                className="flex-1 py-2.5 px-3.5 rounded-xl bg-[#5C1F2B] hover:bg-[#46151F] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                              >
                                <span>Lanjutkan Tagihan Ini</span>
                                <ExternalLink className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={isSubmitting}
                                onClick={() =>
                                  void handleCancelPendingOrder(pendingOrder.invoice_number)
                                }
                                className="py-2.5 px-3.5 rounded-xl bg-white hover:bg-[#FAF1EC] border border-[#E6CFC5] text-[#6A2330] text-xs font-bold cursor-pointer"
                              >
                                Batalkan
                              </button>
                            </div>
                          </div>
                        )}

                        <button
                          type="button"
                          disabled={isSubmitting || maintenanceMode}
                          onClick={() => void handleCreateCheckout(false)}
                          className="animate-shimmer w-full py-4 px-5 rounded-xl bg-gradient-to-r from-[#5C1F2B] via-[#6D2534] to-[#4A1721] hover:brightness-105 text-white text-sm font-extrabold shadow-[0_16px_34px_-12px_rgba(92,31,43,0.5)] border border-[#C89B54]/35 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
                        >
                          {isSubmitting ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Menyiapkan Pembayaran Midtrans...</span>
                            </>
                          ) : (
                            <>
                              <CreditCard className="w-4 h-4 text-[#F4DDB0]" />
                              <span>Bayar Sekarang — {formatRupiah(displayAmount)}</span>
                            </>
                          )}
                        </button>

                        <p className="text-center text-[11px] text-[#7D6067]">
                          Setelah pembayaran terkonfirmasi, akses Dashboard aktif otomatis dalam
                          hitungan detik.
                        </p>
                      </div>
                    )}

                    {/* ==================== STEP 3B: MENUNGGU PEMBAYARAN ==================== */}
                    {step === 'waiting_payment' && session && (
                      <div className="space-y-5">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9A6E4A] mb-1">
                              <span className="w-2 h-2 rounded-full bg-[#D99B38] animate-pulse" />
                              <span>Menunggu Pembayaran</span>
                            </div>
                            <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#341118]">
                              Selesaikan di Jendela Midtrans
                            </h2>
                          </div>
                          {countdownLabel && (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#FAF0E6] border border-[#E5CEB2] text-[#7A4B14] font-mono text-xs font-bold shrink-0">
                              <Clock className="w-3.5 h-3.5" />
                              <span>{countdownLabel}</span>
                            </span>
                          )}
                        </div>

                        <div className="p-4 rounded-2xl bg-[#FAF5F1] border border-[#EBDCD3] space-y-2 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[#7A5A62]">Nomor Invoice</span>
                            <strong className="font-mono text-[#341118]">{activeInvoice || '-'}</strong>
                          </div>
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[#7A5A62]">Akun Tujuan</span>
                            <span className="font-semibold text-[#341118] truncate">
                              {session.user.email}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-[#E4D1C7]">
                            <span className="font-bold text-[#341118]">Total Tagihan</span>
                            <strong className="text-base font-serif font-bold text-[#5C1F2B]">
                              {formatRupiah(displayAmount)}
                            </strong>
                          </div>
                        </div>

                        <div className="space-y-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              const target = checkoutData || pendingOrder;
                              if (target) {
                                void launchMidtransPayment({
                                  payment_url: target.payment_url,
                                  snap_token: target.snap_token,
                                  midtrans_client_key: checkoutData?.midtrans_client_key,
                                  is_production: checkoutData?.is_production,
                                  is_simulator_mode: target.is_simulator_mode,
                                });
                              }
                            }}
                            className="w-full py-3.5 px-5 rounded-xl bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 text-white text-sm font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer"
                          >
                            <CreditCard className="w-4 h-4 text-[#F4DDB0]" />
                            <span>Buka Jendela Pembayaran Midtrans</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            disabled={isCheckingStatus}
                            onClick={() => void syncMyOrder(session)}
                            className="w-full py-3 px-4 rounded-xl bg-[#FAF2EE] hover:bg-[#F3E5DE] border border-[#E6CFC5] text-xs font-bold text-[#5C222D] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                          >
                            <RefreshCw
                              className={`w-3.5 h-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`}
                            />
                            <span>
                              {isCheckingStatus
                                ? 'Memeriksa Status...'
                                : 'Saya Sudah Bayar — Cek Status Sekarang'}
                            </span>
                          </button>
                        </div>

                        <div className="pt-2 border-t border-[#F3E8E2] flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="text-[#7D6067] text-[11px]">
                            Status diperiksa otomatis setiap beberapa detik.
                          </span>
                          {activeInvoice && (
                            <button
                              type="button"
                              disabled={isSubmitting}
                              onClick={() => void handleCancelPendingOrder(activeInvoice)}
                              className="font-semibold text-[#8C4552] hover:text-[#341118] hover:underline cursor-pointer"
                            >
                              Batalkan &amp; Ganti Promo
                            </button>
                          )}
                        </div>
                      </div>
                    )}

                    {/* ==================== STEP 3C: PEMBAYARAN LUNAS (PAID) ==================== */}
                    {step === 'paid' && session && (
                      <div className="py-3 text-center space-y-5">
                        <div className="w-16 h-16 rounded-full bg-[#EAF6EE] border border-[#BCE2C6] text-[#2A7545] flex items-center justify-center mx-auto">
                          <Sparkles className="w-7 h-7" />
                        </div>

                        <div>
                          <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#2A7545] mb-1.5">
                            Aktivasi Berhasil
                          </span>
                          <h2 className="text-2xl font-serif font-bold text-[#341118]">
                            Selamat! Akses Lifetime Anda Sudah Aktif
                          </h2>
                          <p className="text-xs sm:text-sm text-[#6B5057] mt-1.5 max-w-md mx-auto leading-relaxed">
                            Halo <strong>{session.user.display_name}</strong>, ruang pernikahan
                            digital YukPlanning Anda sudah siap digunakan di Web maupun Android.
                          </p>
                        </div>

                        <div className="p-4 rounded-2xl bg-[#FAF6F1] border border-[#EBDCD3] text-left text-xs space-y-1.5 max-w-md mx-auto">
                          <div className="flex items-center justify-between">
                            <span className="text-[#7A5A62]">Email Akun</span>
                            <strong className="text-[#341118]">{session.user.email}</strong>
                          </div>
                          {paidOrder?.invoice_number && (
                            <div className="flex items-center justify-between">
                              <span className="text-[#7A5A62]">No. Invoice</span>
                              <span className="font-mono font-semibold text-[#341118]">
                                {paidOrder.invoice_number}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="text-[#7A5A62]">Status</span>
                            <span className="font-bold text-[#2A7545]">Aktif Selamanya</span>
                          </div>
                        </div>

                        <div className="max-w-md mx-auto space-y-2.5 pt-1">
                          <button
                            type="button"
                            disabled={isOpeningDashboard}
                            onClick={() => void handleOpenDashboard()}
                            className="w-full py-4 px-6 rounded-xl bg-[#2A7545] hover:bg-[#215E37] text-white text-sm font-extrabold shadow-lg transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                          >
                            {isOpeningDashboard ? (
                              <>
                                <Loader2 className="w-4 h-4 animate-spin" />
                                <span>Menyiapkan Sesi Dashboard...</span>
                              </>
                            ) : (
                              <>
                                <span>Masuk ke Dashboard YukPlanning</span>
                                <ArrowRight className="w-4 h-4" />
                              </>
                            )}
                          </button>

                          <button
                            type="button"
                            onClick={() => navigateTo('/')}
                            className="w-full py-2.5 text-xs font-semibold text-[#6B5057] hover:text-[#341118] cursor-pointer"
                          >
                            Kembali ke Beranda
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
};
