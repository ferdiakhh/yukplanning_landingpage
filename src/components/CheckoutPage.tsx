import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Clock,
  CreditCard,
  ExternalLink,
  Loader2,
  LogOut,
  MessageCircle,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Tag,
  X,
} from 'lucide-react';
import {
  API_BASE_URL,
  DASHBOARD_URL as DEFAULT_DASHBOARD_URL,
  SUPPORT_WHATSAPP,
} from '../config/env';
import {
  DEFAULT_PLAN_CODE,
  ServicePlanCode,
  getCatalogItem,
  resolveAvailablePlanCode,
} from '../config/catalog';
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
import { AUTH_ROUTES, buildAuthRoute, navigateTo } from '../utils/navigation';
import { YukPlanningLogo } from './YukPlanningLogo';

interface CheckoutPageProps {
  basePrice?: number;
  originalPrice?: number;
  planCode?: ServicePlanCode;
  planName?: string;
  preferWaitingView?: boolean;
  maintenanceMode?: boolean;
  supportWhatsapp?: string;
  onLogout: () => void;
  onSessionExpired?: () => void;
}

interface AppliedPromoData {
  code: string;
  description: string;
  original_amount: number;
  discount_amount: number;
  final_amount: number;
}

type CheckoutStep = 'review_pay' | 'waiting_payment' | 'paid';

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  basePrice: initialBasePrice = 40000,
  originalPrice: initialOriginalPrice = 149000,
  planCode: initialPlanCode,
  planName,
  preferWaitingView = false,
  maintenanceMode = false,
  supportWhatsapp,
  onLogout,
  onSessionExpired,
}) => {
  const activePlanCode = resolveAvailablePlanCode(initialPlanCode);
  const catalogPlan = getCatalogItem(activePlanCode);
  const effectivePlanName = planName || catalogPlan.name;

  const [step, setStep] = useState<CheckoutStep>('review_pay');
  const [session, setSession] = useState<StoredSession | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [mobileSummaryExpanded, setMobileSummaryExpanded] = useState(false);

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

  const redirectToRegister = useCallback(() => {
    navigateTo(
      buildAuthRoute(AUTH_ROUTES.register, {
        nextPath: AUTH_ROUTES.checkout,
        planCode: activePlanCode,
      })
    );
  }, [activePlanCode]);

  const handleSessionExpired = useCallback(() => {
    if (onSessionExpired) {
      onSessionExpired();
    } else {
      saveStoredSession(null, true);
    }
    setSession(null);
    setCheckoutData(null);
    setPendingOrder(null);
    setPaidOrder(null);
    setErrorMessage('');
    setInfoMessage('');
    navigateTo(AUTH_ROUTES.login);
  }, [onSessionExpired]);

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
        handleSessionExpired();
      } else if (result.activeSession.accessToken !== current.accessToken) {
        setSession(result.activeSession);
      }
      return result;
    },
    [session, handleSessionExpired]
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
            setStep('review_pay');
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

  // Strict Auth & OTP Guard + Dynamic Price & Order Restore on mount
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
      redirectToRegister();
      return;
    }

    setSession(stored);
    (async () => {
      try {
        const { res, activeSession } = await authFetch('/auth/me', { method: 'GET' }, stored);
        if (!active) return;
        if (!res.ok || !activeSession) {
          redirectToRegister();
          return;
        }

        const json = await res.json();
        const freshUser = json?.data as AuthUser | undefined;
        if (!freshUser) {
          redirectToRegister();
          return;
        }

        const updated: StoredSession = { ...activeSession, user: freshUser };
        setSession(updated);
        saveStoredSession(updated, false);

        if (!freshUser.is_email_verified) {
          redirectToRegister();
          return;
        }

        if (freshUser.has_active_access || freshUser.is_lifetime_active) {
          await syncMyOrder(updated, { silent: true });
          if (active) setStep('paid');
          return;
        }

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
          setStep('review_pay');
        }
      } catch {
        if (active) redirectToRegister();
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
      step === 'waiting_payment' || (step === 'review_pay' && Boolean(pendingOrder));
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
          plan_code: activePlanCode || DEFAULT_PLAN_CODE,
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
        plan_code: data.plan_code || activePlanCode,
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
      setStep('review_pay');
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
  const activePaymentTarget = checkoutData || pendingOrder;
  const cleanWaPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
  const waHelpUrl = cleanWaPhone
    ? `https://wa.me/${cleanWaPhone}?text=${encodeURIComponent(
        `Halo Tim YukPlanning, saya butuh bantuan pembayaran untuk email ${
          session?.user.email || '-'
        }${activeInvoice ? ` (Invoice: ${activeInvoice})` : ''}.`
      )}`
    : '';

  const userInitial = (session?.user.display_name || session?.user.email || 'Y')
    .trim()
    .charAt(0)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-[#FAF6F1] text-[#2C1E21] flex flex-col">
      {/* Focused Checkout Header */}
      <header className="sticky top-0 z-40 bg-[#FAF6F1]/92 backdrop-blur-md border-b border-[#EADBD0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a
            href={AUTH_ROUTES.selectService}
            onClick={(e) => {
              e.preventDefault();
              navigateTo(buildAuthRoute(AUTH_ROUTES.selectService, { planCode: activePlanCode }));
            }}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5E4248] hover:text-[#341118] transition-colors shrink-0"
          >
            <ArrowLeft className="w-4 h-4" />
            <span className="hidden sm:inline">Ganti Layanan</span>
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

          <div className="flex items-center justify-end gap-2 shrink-0">
            {session && (
              <>
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E7D5C9]">
                  <span className="w-6 h-6 rounded-full bg-[#5C1F2B] text-[#F4DDB0] text-[11px] font-bold flex items-center justify-center">
                    {userInitial}
                  </span>
                  <span className="text-xs font-semibold text-[#341118] max-w-[110px] truncate">
                    {session.user.display_name}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={onLogout}
                  title="Keluar"
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[11.5px] font-semibold text-[#7A5A62] hover:text-[#341118] hover:bg-[#F2E5DE] transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Keluar</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-9">
        {/* Mobile Collapsible Order Summary (< lg) */}
        {!isRestoringSession && step !== 'paid' && (
          <div className="lg:hidden mb-5 bg-white rounded-2xl border border-[#E8D7CB] overflow-hidden shadow-2xs">
            <button
              type="button"
              onClick={() => setMobileSummaryExpanded((prev) => !prev)}
              className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <div className="flex items-center gap-2 min-w-0">
                <ShoppingBag className="w-4 h-4 text-[#6A2330] shrink-0" />
                <span className="text-xs font-bold text-[#341118] truncate">
                  {effectivePlanName}
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[#8A6D74] transition-transform shrink-0 ${
                    mobileSummaryExpanded ? 'rotate-180' : ''
                  }`}
                />
              </div>
              <span className="text-[15.5px] font-serif font-bold text-[#4A1721] shrink-0">
                {formatRupiah(displayAmount)}
              </span>
            </button>

            {mobileSummaryExpanded && (
              <div className="px-4 pb-4 pt-2 border-t border-[#F1E6DD] space-y-2.5 text-xs">
                {catalogPlan.benefits.map((b) => (
                  <div key={b} className="flex items-start gap-2 text-[#5E4248]">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C89B54] shrink-0 mt-0.5" />
                    <span>{b}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {isRestoringSession ? (
          <div className="max-w-md mx-auto py-20 text-center space-y-3">
            <Loader2 className="w-7 h-7 text-[#6A2330] animate-spin mx-auto" />
            <p className="text-xs font-semibold text-[#6B5057]">
              Menyiapkan keranjang &amp; status pembayaranmu...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
            {/* LEFT COLUMN: Active Transaction Stage */}
            <div className="lg:col-span-7 bg-white rounded-[24px] border border-[#E8D7CB] shadow-[0_24px_60px_-28px_rgba(52,17,24,0.2)] p-5 sm:p-7 space-y-5">
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-semibold text-[#B91C1C] flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {infoMessage && (
                <div className="p-3.5 rounded-xl bg-[#EFF7F1] border border-[#C6E4CD] text-xs font-semibold text-[#1E5631] flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{infoMessage}</span>
                </div>
              )}

              {/* STEP: REVIEW & PAY */}
              {step === 'review_pay' && session && (
                <div className="space-y-5">
                  <div>
                    <h1 className="text-[22px] sm:text-[26px] font-serif font-bold text-[#341118] tracking-[-0.015em]">
                      Konfirmasi &amp; Pembayaran
                    </h1>
                    <p className="text-xs sm:text-[13px] text-[#6B5057] mt-1 leading-relaxed">
                      Periksa kembali item keranjang dan akun penerima sebelum melanjutkan ke
                      Midtrans.
                    </p>
                  </div>

                  {/* Verified Account Recipient Box */}
                  <div className="p-4 rounded-2xl bg-[#FAF6F1] border border-[#EADCD2] flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#226B3B] mb-1">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Akun Terverifikasi OTP</span>
                      </div>
                      <p className="text-sm font-bold text-[#341118] truncate">
                        {session.user.display_name}
                      </p>
                      <p className="text-xs text-[#6B5057] truncate">
                        {session.user.email}
                        {session.user.phone_number ? ` · ${session.user.phone_number}` : ''}
                      </p>
                    </div>
                  </div>

                  {/* Modular Cart Line Item */}
                  <div className="p-4 rounded-2xl border border-[#E8D7CB] bg-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A6D74]">
                        Item di Keranjang
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          navigateTo(
                            buildAuthRoute(AUTH_ROUTES.selectService, { planCode: activePlanCode })
                          )
                        }
                        className="text-[11.5px] font-bold text-[#6A2330] hover:underline cursor-pointer"
                      >
                        Ganti Layanan
                      </button>
                    </div>
                    <div className="flex items-start justify-between gap-3 pt-2 border-t border-[#F4EAE2]">
                      <div className="min-w-0">
                        <p className="text-[15.5px] font-serif font-bold text-[#341118]">
                          {effectivePlanName}
                        </p>
                        <p className="text-xs text-[#6B5057] mt-0.5">{catalogPlan.tagline}</p>
                      </div>
                      <div className="text-right shrink-0">
                        {showOriginalStrike && (
                          <p className="text-[11px] text-[#9A7F86] line-through">
                            {formatRupiah(originalPrice)}
                          </p>
                        )}
                        <p className="text-[17.5px] font-serif font-bold text-[#4A1721]">
                          {formatRupiah(basePrice)}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Existing Pending Invoice Shortcut (if user came back to review_pay) */}
                  {pendingOrder && countdownLabel && (
                    <div className="p-4 rounded-2xl bg-[#FFFBEB] border border-[#F5D78E] space-y-2.5">
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-bold text-[#78350F] inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          Tagihan Pending Masih Aktif ({countdownLabel})
                        </span>
                        <span className="font-mono text-[11px] font-bold text-[#92400E]">
                          {pendingOrder.invoice_number}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setStep('waiting_payment')}
                          className="px-3.5 py-2 rounded-xl bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-bold cursor-pointer"
                        >
                          Lanjutkan Tagihan Ini ({formatRupiah(pendingOrder.amount)})
                        </button>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => void handleCancelPendingOrder(pendingOrder.invoice_number)}
                          className="px-3 py-2 rounded-xl text-xs font-semibold text-[#78350F] hover:bg-[#FEF3C7] cursor-pointer"
                        >
                          Batalkan Tagihan Lama
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Promo Code Input */}
                  <div className="space-y-2">
                    <label
                      htmlFor="checkout-promo"
                      className="block text-xs font-semibold text-[#341118]"
                    >
                      Punya Kode Promo / Voucher? (Opsional)
                    </label>
                    <form onSubmit={handleApplyPromo} className="flex gap-2">
                      <div className="relative flex-1">
                        <Tag className="w-4 h-4 text-[#8C4552] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          id="checkout-promo"
                          type="text"
                          value={promoInput}
                          onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                          placeholder="Masukkan kode promo"
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl bg-[#FDF6F4] border border-[#E5D3CB] focus:border-[#7A2838] focus:outline-none text-xs sm:text-sm font-semibold uppercase tracking-wide text-[#341118]"
                        />
                      </div>
                      {appliedPromo ? (
                        <button
                          type="button"
                          onClick={() => {
                            setAppliedPromo(null);
                            setPromoInput('');
                            setPromoError('');
                          }}
                          className="px-3.5 py-2.5 rounded-xl border border-[#E5D3CB] text-xs font-bold text-[#7A545D] hover:bg-[#FAF1ED] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      ) : (
                        <button
                          type="submit"
                          disabled={isValidatingPromo || !promoInput.trim()}
                          className="px-4 py-2.5 rounded-xl bg-[#FAF1ED] hover:bg-[#F3E2DA] border border-[#E2C9BF] text-xs font-bold text-[#5C1F2B] cursor-pointer disabled:opacity-50"
                        >
                          {isValidatingPromo ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                          ) : (
                            'Terapkan'
                          )}
                        </button>
                      )}
                    </form>
                    {promoError && (
                      <p className="text-[11.5px] font-semibold text-[#B91C1C]">{promoError}</p>
                    )}
                    {appliedPromo && (
                      <p className="text-[11.5px] font-semibold text-[#226B3B] flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          Promo <strong>{appliedPromo.code}</strong> aktif — hemat{' '}
                          {formatRupiah(appliedPromo.discount_amount)}!
                        </span>
                      </p>
                    )}
                  </div>

                  {/* Primary Pay CTA */}
                  <button
                    type="button"
                    disabled={isSubmitting || maintenanceMode}
                    onClick={() => void handleCreateCheckout(false)}
                    className="w-full py-4 px-6 rounded-full bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 active:scale-[0.99] text-white text-sm font-bold shadow-[0_4px_12px_-4px_rgba(92,31,43,0.24)] border border-[#C89B54]/35 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Menyiapkan Pembayaran Midtrans...</span>
                      </>
                    ) : (
                      <>
                        <CreditCard className="w-4 h-4" />
                        <span>Bayar Sekarang — {formatRupiah(displayAmount)}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>

                  <p className="text-[11px] text-center text-[#7F646B]">
                    Mendukung QRIS, Virtual Account (BCA, Mandiri, BNI, BRI), GoPay &amp; ShopeePay.
                    Akun otomatis aktif instan setelah lunas.
                  </p>
                </div>
              )}

              {/* STEP: WAITING PAYMENT */}
              {step === 'waiting_payment' && session && (
                <div className="space-y-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFFBEB] border border-[#F5D78E] text-[11px] font-bold text-[#92400E] mb-2">
                        <Clock className="w-3.5 h-3.5" />
                        <span>
                          Menunggu Pembayaran{countdownLabel ? ` · ${countdownLabel}` : ''}
                        </span>
                      </span>
                      <h1 className="text-[22px] sm:text-[26px] font-serif font-bold text-[#341118]">
                        Selesaikan Pembayaranmu
                      </h1>
                    </div>
                  </div>

                  <div className="p-4 rounded-2xl bg-[#FAF6F1] border border-[#EADCD2] space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#7A5E64]">Nomor Invoice</span>
                      <span className="font-mono font-bold text-[#341118]">{activeInvoice}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#7A5E64]">Layanan</span>
                      <span className="font-semibold text-[#341118]">{effectivePlanName}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#7A5E64]">Akun Penerima</span>
                      <span className="font-semibold text-[#341118] truncate">
                        {session.user.email}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-dashed border-[#E2D0C4]">
                      <span className="font-bold text-[#341118]">Total Tagihan</span>
                      <span className="text-[17.5px] font-serif font-bold text-[#4A1721]">
                        {formatRupiah(displayAmount)}
                      </span>
                    </div>
                  </div>

                  {activePaymentTarget && (
                    <button
                      type="button"
                      onClick={() => void launchMidtransPayment(activePaymentTarget)}
                      className="w-full py-3.5 px-5 rounded-full bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 text-white text-sm font-bold shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <span>Buka Halaman Pembayaran Midtrans</span>
                      <ExternalLink className="w-4 h-4" />
                    </button>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isCheckingStatus}
                      onClick={() => void syncMyOrder(session)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF1ED] hover:bg-[#F3E2DA] text-xs font-bold text-[#5C1F2B] cursor-pointer disabled:opacity-55"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`} />
                      <span>Cek Status Pembayaran</span>
                    </button>

                    {activeInvoice && (
                      <button
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => void handleCancelPendingOrder(activeInvoice)}
                        className="text-xs font-semibold text-[#7A545D] hover:text-[#B91C1C] cursor-pointer"
                      >
                        Batalkan &amp; Ubah Promo
                      </button>
                    )}
                  </div>

                  <p className="text-[11px] text-[#7F646B] leading-relaxed">
                    Halaman ini otomatis memeriksa status pembayaran setiap beberapa detik. Begitu
                    pembayaran diterima, akunmu langsung aktif tanpa perlu refresh.
                  </p>
                </div>
              )}

              {/* STEP: PAID / ACTIVE */}
              {step === 'paid' && session && (
                <div className="py-4 text-center space-y-5">
                  <div className="w-16 h-16 rounded-full bg-[#EFF7F1] border border-[#C6E4CD] text-[#226B3B] flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8" />
                  </div>

                  <div>
                    <h1 className="text-[26px] font-serif font-bold text-[#341118]">
                      Selamat! Akunmu Sudah Aktif
                    </h1>
                    <p className="text-xs sm:text-sm text-[#6B5057] mt-1.5 max-w-md mx-auto leading-relaxed">
                      <strong>{effectivePlanName}</strong> untuk{' '}
                      <strong className="text-[#341118]">{session.user.email}</strong> telah aktif
                      selamanya.
                    </p>
                    {paidOrder?.invoice_number && (
                      <p className="text-[11px] font-mono text-[#8A6D74] mt-2">
                        Invoice: {paidOrder.invoice_number}
                      </p>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={isOpeningDashboard}
                    onClick={() => void handleOpenDashboard()}
                    className="w-full max-w-sm mx-auto py-3.5 px-6 rounded-full bg-gradient-to-b from-[#2E7D4A] to-[#215E37] hover:brightness-105 text-white text-sm font-bold shadow-[0_4px_12px_-4px_rgba(33,94,55,0.24)] flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {isOpeningDashboard ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Menyiapkan Dashboard...</span>
                      </>
                    ) : (
                      <>
                        <span>Masuk Dashboard</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN (Desktop): Clean Order & Benefit Summary */}
            <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <div className="bg-gradient-to-b from-[#4E1824] via-[#3B111B] to-[#290B12] text-white rounded-[24px] border border-[#C89B54]/40 shadow-[0_24px_56px_-22px_rgba(52,17,24,0.45)] p-6 space-y-5">
                <div className="pb-4 border-b border-white/12">
                  <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#E7C893]">
                    Ringkasan Pesanan
                  </p>
                  <h2 className="text-[19.5px] font-serif font-bold text-white mt-1">
                    {effectivePlanName}
                  </h2>
                  <p className="text-xs text-[#EAD6DA]/85 mt-0.5">{catalogPlan.tagline}</p>
                </div>

                <ul className="space-y-2.5 text-xs text-[#F3E5E8]/92">
                  {catalogPlan.benefits.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <CheckCircle2 className="w-4 h-4 text-[#E7C893] shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-white/12 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-[#EAD6DA]/85">
                    <span>Harga Normal</span>
                    <span className={showOriginalStrike ? 'line-through' : ''}>
                      {formatRupiah(originalPrice)}
                    </span>
                  </div>
                  {appliedPromo && (
                    <div className="flex items-center justify-between text-[#F5DEAF]">
                      <span>Voucher ({appliedPromo.code})</span>
                      <span>− {formatRupiah(appliedPromo.discount_amount)}</span>
                    </div>
                  )}
                  <div className="pt-2 border-t border-white/12 flex items-center justify-between">
                    <span className="font-bold text-white">Total Bayar</span>
                    <span className="text-[26px] font-serif font-bold text-[#F5DEAF]">
                      {formatRupiah(displayAmount)}
                    </span>
                  </div>
                </div>

                <div className="pt-1 flex items-center gap-2 text-[11px] text-[#EAD6DA]/85">
                  <ShieldCheck className="w-4 h-4 text-[#E7C893] shrink-0" />
                  <span>Transaksi terenkripsi resmi melalui Midtrans</span>
                </div>
              </div>

              {waHelpUrl && (
                <a
                  href={waHelpUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-3 px-4 rounded-2xl bg-white border border-[#E8D7CB] hover:border-[#C89B54] text-xs font-semibold text-[#5E4248] hover:text-[#341118] flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageCircle className="w-4 h-4 text-[#258B4D]" />
                  <span>Butuh bantuan pembayaran? Chat WhatsApp</span>
                </a>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
};
