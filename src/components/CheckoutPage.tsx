import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  DEFAULT_PUBLIC_PLANS,
  PublicServicePlan,
  ServicePlanCode,
  resolveAvailablePlanCode,
  resolveAvailablePlanCodes,
  summarizeSmartCart,
} from '../config/catalog';
import {
  AuthUser,
  CheckoutData,
  MyOrderResponse,
  OrderStatusData,
  PaymentQuoteData,
  StoredSession,
  authFetchWithRefresh,
  extractApiError,
  fetchPublicCatalog,
  formatRupiah,
  getRemainingCountdown,
  getUserEntitlements,
  hasFullAllInOne,
  launchMidtransPaymentUrl,
  loadStoredSession,
  openDashboardWithHandoff,
  saveStoredSession,
} from '../utils/onboardingSession';
import {
  AUTH_ROUTES,
  buildAuthRoute,
  navigateTo,
  parsePlanCodesFromSearch,
} from '../utils/navigation';
import { YukPlanningLogo } from './YukPlanningLogo';

interface CheckoutPageProps {
  catalogPlans?: PublicServicePlan[];
  basePrice?: number;
  originalPrice?: number;
  planCode?: ServicePlanCode;
  planCodes?: ServicePlanCode[];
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

const ORDER_KIND_META: Record<
  string,
  { label: string; badgeClass: string; badgeDarkClass: string }
> = {
  initial: {
    label: 'Pembelian Baru',
    badgeClass: 'bg-[#FAF1ED] text-[#6A2330] border-[#E5C9C0]',
    badgeDarkClass: 'bg-white/12 text-[#F5DEAF] border-[#C89B54]/40',
  },
  addon: {
    label: 'Tambah Layanan',
    badgeClass: 'bg-[#EFF7F1] text-[#1E5631] border-[#C6E4CD]',
    badgeDarkClass: 'bg-[#226B3B]/35 text-[#B4F0C7] border-[#78D896]/40',
  },
  upgrade: {
    label: 'Upgrade Paket',
    badgeClass: 'bg-[#FFF8E7] text-[#8A5A12] border-[#E4BE74]',
    badgeDarkClass: 'bg-[#E7C893]/20 text-[#F5DEAF] border-[#E7C893]/45',
  },
};

export const CheckoutPage: React.FC<CheckoutPageProps> = ({
  catalogPlans,
  planCode: initialPlanCode,
  planCodes: initialPlanCodes,
  planName,
  preferWaitingView = false,
  maintenanceMode = false,
  supportWhatsapp,
  onLogout,
  onSessionExpired,
}) => {
  const [fetchedPlans, setFetchedPlans] = useState<PublicServicePlan[]>(DEFAULT_PUBLIC_PLANS);
  const plans = useMemo(
    () => (catalogPlans && catalogPlans.length > 0 ? catalogPlans : fetchedPlans),
    [catalogPlans, fetchedPlans]
  );

  // Resolve requested plan_codes from props or URL query string
  const requestedPlanCodes = useMemo<ServicePlanCode[]>(() => {
    if (initialPlanCodes && initialPlanCodes.length > 0) {
      const resolved = resolveAvailablePlanCodes(initialPlanCodes, plans);
      if (resolved.length > 0) return resolved;
    }
    if (initialPlanCode) {
      return [resolveAvailablePlanCode(initialPlanCode, plans)];
    }
    if (typeof window !== 'undefined') {
      const fromUrl = parsePlanCodesFromSearch(window.location.search);
      if (fromUrl.length > 0) {
        const resolved = resolveAvailablePlanCodes(fromUrl, plans);
        if (resolved.length > 0) return resolved;
      }
    }
    return [DEFAULT_PLAN_CODE];
  }, [initialPlanCodes, initialPlanCode, plans]);

  const [step, setStep] = useState<CheckoutStep>('review_pay');
  const [session, setSession] = useState<StoredSession | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState(true);
  const [mobileSummaryExpanded, setMobileSummaryExpanded] = useState(false);

  // Server-verified quote & promo
  const [quote, setQuote] = useState<PaymentQuoteData | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [quoteError, setQuoteError] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromoData | null>(null);
  const [promoError, setPromoError] = useState('');
  const [isValidatingPromo, setIsValidatingPromo] = useState(false);

  // Track whether user already had partial access before initiating this checkout
  const hadPartialAccessRef = useRef(false);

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

  // Local fallback summary while quote is loading
  const localCartSummary = useMemo(
    () => summarizeSmartCart(requestedPlanCodes, plans, getUserEntitlements(session?.user)),
    [requestedPlanCodes, plans, session?.user]
  );

  // Effective plan codes to display & send to backend
  const effectivePlanCodes = useMemo<ServicePlanCode[]>(() => {
    if (quote && quote.resolved_plan_codes.length > 0) {
      const resolved = resolveAvailablePlanCodes(quote.resolved_plan_codes, plans);
      if (resolved.length > 0) return resolved;
    }
    return localCartSummary.effectivePlanCodes;
  }, [quote, plans, localCartSummary.effectivePlanCodes]);

  const effectiveOrderKind = quote?.order_kind || (hadPartialAccessRef.current ? 'upgrade' : 'initial');
  const orderKindMeta = ORDER_KIND_META[effectiveOrderKind] || ORDER_KIND_META.initial;

  const lineItems = useMemo(() => {
    if (quote && quote.items.length > 0) {
      return quote.items;
    }
    return localCartSummary.items.map((p) => ({
      code: p.code,
      name: p.name,
      short_name: p.short_name,
      pillar: p.pillar,
      price_idr: p.price_idr,
      original_price_idr: p.original_price_idr,
      entitlements: p.entitlements,
    }));
  }, [quote, localCartSummary.items]);

  const effectivePlanTitle = useMemo(() => {
    if (lineItems.length > 1) {
      return lineItems.map((i) => i.short_name || i.name).join(' + ');
    }
    if (lineItems.length === 1) {
      return lineItems[0].name;
    }
    return planName || 'Paket All-in-One';
  }, [lineItems, planName]);

  const mergedBenefits = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    for (const code of effectivePlanCodes) {
      const plan = plans.find((p) => p.code === code);
      plan?.benefits.forEach((b) => {
        if (!seen.has(b)) {
          seen.add(b);
          list.push(b);
        }
      });
    }
    return list.slice(0, 6);
  }, [effectivePlanCodes, plans]);

  const redirectToRegister = useCallback(() => {
    navigateTo(
      buildAuthRoute(AUTH_ROUTES.register, {
        nextPath: AUTH_ROUTES.checkout,
        planCodes: requestedPlanCodes,
      })
    );
  }, [requestedPlanCodes]);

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

  // Refresh `/auth/me` so new entitlements & active_plan_code are persisted on payment completion
  const refreshUserSession = useCallback(
    async (activeSession: StoredSession): Promise<StoredSession> => {
      try {
        const { res, activeSession: refreshedSession } = await authFetch(
          '/auth/me',
          { method: 'GET' },
          activeSession
        );
        if (res.ok && refreshedSession) {
          const json = await res.json().catch(() => null);
          const freshUser = json?.data as AuthUser | undefined;
          if (freshUser) {
            const updated: StoredSession = { ...refreshedSession, user: freshUser };
            setSession(updated);
            saveStoredSession(updated, true);
            return updated;
          }
        }
      } catch {
        // Ignore refresh error; fallback to current session
      }
      return activeSession;
    },
    [authFetch]
  );

  const loadServerQuote = useCallback(
    async (activeSession: StoredSession, codes: ServicePlanCode[]) => {
      setIsLoadingQuote(true);
      setQuoteError('');
      try {
        const { res } = await authFetch(
          '/payments/quote',
          {
            method: 'POST',
            body: JSON.stringify({ plan_codes: codes }),
          },
          activeSession
        );
        const json = await res.json().catch(() => null);
        if (!res.ok || !json?.data) {
          setQuote(null);
          setQuoteError(
            extractApiError(json, 'Gagal menghitung rincian tagihan untuk layanan yang dipilih.')
          );
          return null;
        }
        const quoteData = json.data as PaymentQuoteData;
        setQuote(quoteData);
        return quoteData;
      } catch {
        setQuote(null);
        setQuoteError('Gagal terhubung ke server untuk menghitung rincian tagihan.');
        return null;
      } finally {
        setIsLoadingQuote(false);
      }
    },
    [authFetch]
  );

  const syncOrderStatus = useCallback(
    async (
      overrideSession?: StoredSession | null,
      options?: { silent?: boolean; invoiceNumber?: string }
    ): Promise<MyOrderResponse | null> => {
      const active = overrideSession ?? session;
      if (!active) return null;

      if (!options?.silent) setIsCheckingStatus(true);
      try {
        const targetInvoice =
          options?.invoiceNumber || checkoutData?.invoice_number || pendingOrder?.invoice_number;

        // If we are tracking a specific invoice (critical for upgrade/addon orders where user already has_active_access),
        // poll `/payments/orders/{invoice}/status` directly!
        if (targetInvoice && (hadPartialAccessRef.current || step === 'waiting_payment')) {
          const { res, activeSession } = await authFetch(
            `/payments/orders/${encodeURIComponent(targetInvoice)}/status`,
            { method: 'GET' },
            active
          );
          if (res.ok && activeSession) {
            const json = await res.json().catch(() => null);
            const order = json?.data as OrderStatusData | undefined;
            if (order) {
              if (order.status === 'PAID') {
                setPaidOrder(order);
                setPendingOrder(null);
                await refreshUserSession(activeSession);
                setStep('paid');
                return {
                  is_lifetime_active: true,
                  has_active_access: true,
                  active_order: order,
                };
              }
              if (order.status === 'PENDING' && getRemainingCountdown(order.expires_at)) {
                setPendingOrder(order);
              } else {
                setPendingOrder(null);
                if (
                  step === 'waiting_payment' &&
                  (order.status === 'EXPIRED' || order.status === 'FAILED')
                ) {
                  setErrorMessage(
                    `Sesi pembayaran sebelumnya telah berakhir (${order.status}). Silakan buat sesi pembayaran baru di bawah.`
                  );
                  setStep('review_pay');
                }
              }
              return {
                is_lifetime_active: activeSession.user.is_lifetime_active,
                has_active_access: activeSession.user.has_active_access,
                active_order: order,
              };
            }
          }
        }

        // Standard my-order check
        const { res, activeSession } = await authFetch(
          '/payments/my-order',
          { method: 'GET' },
          active
        );
        if (!res.ok || !activeSession) return null;
        const json = await res.json();
        const data = json?.data as MyOrderResponse | undefined;
        if (!data) return null;

        // Only auto-complete on `has_active_access` if this was an initial purchase (not an upgrade for an already-active partial user)
        if (!hadPartialAccessRef.current && (data.has_active_access || data.is_lifetime_active)) {
          if (data.active_order && data.active_order.status === 'PAID') {
            setPaidOrder(data.active_order);
          }
          setPendingOrder(null);
          await refreshUserSession(activeSession);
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
    [session, authFetch, step, checkoutData?.invoice_number, pendingOrder?.invoice_number, refreshUserSession]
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

  // Strict Auth & OTP Guard + Catalog + Server Quote + Order Restore on mount
  useEffect(() => {
    let active = true;

    if (!catalogPlans || catalogPlans.length === 0) {
      fetchPublicCatalog()
        .then((list) => {
          if (active && list.length > 0) setFetchedPlans(list);
        })
        .catch(() => {});
    }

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

        // Only jump straight to 'paid' if user ALREADY owns full All-in-One entitlements
        if (hasFullAllInOne(freshUser)) {
          await syncOrderStatus(updated, { silent: true });
          if (active) setStep('paid');
          return;
        }

        // Record if user already has partial access (Upgrade / Add-on mode)
        hadPartialAccessRef.current = Boolean(
          freshUser.has_active_access ||
            freshUser.is_lifetime_active ||
            getUserEntitlements(freshUser).length > 0
        );

        const [orderState] = await Promise.all([
          syncOrderStatus(updated, { silent: true }),
          loadServerQuote(updated, requestedPlanCodes),
        ]);

        if (!active) return;
        if (
          !hadPartialAccessRef.current &&
          (orderState?.has_active_access || orderState?.is_lifetime_active)
        ) {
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
      void syncOrderStatus(session, { silent: true });
    }, 2500);
    return () => window.clearInterval(timer);
  }, [session, step, pendingOrder, syncOrderStatus]);

  const launchMidtransPayment = async (
    target: Pick<
      CheckoutData,
      'payment_url' | 'snap_token' | 'midtrans_client_key' | 'is_production' | 'is_simulator_mode'
    >
  ) => {
    await launchMidtransPaymentUrl(target, () => {
      void syncOrderStatus(session);
    });
  };

  const handleApplyPromo = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoError('');
    setIsValidatingPromo(true);
    try {
      const subtotalBeforePromo = quote?.subtotal_after_credit ?? localCartSummary.subtotalIdr;
      const res = await fetch(`${API_BASE_URL}/payments/validate-promo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          code,
          plan_codes: effectivePlanCodes,
          plan_code: effectivePlanCodes[0] || DEFAULT_PLAN_CODE,
          order_kind: effectiveOrderKind,
          amount_idr: subtotalBeforePromo,
        }),
      });
      const json = await res.json().catch(() => null);
      if (!res.ok || !json?.data) {
        setAppliedPromo(null);
        setPromoError(
          extractApiError(
            json,
            effectiveOrderKind === 'upgrade'
              ? 'Kode promo tidak berlaku untuk transaksi upgrade atau sudah berakhir.'
              : 'Kode promo tidak valid untuk paket yang dipilih atau sudah berakhir.'
          )
        );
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
    if (!session || maintenanceMode || Boolean(quoteError)) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);

    try {
      const { res, activeSession } = await authFetch('/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({
          client_platform: 'web',
          plan_codes: effectivePlanCodes,
          plan_code: effectivePlanCodes[0] || DEFAULT_PLAN_CODE,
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
        setPaidOrder({
          order_id: data.order_id,
          invoice_number: data.invoice_number,
          customer_name: data.customer_name,
          customer_email: data.customer_email,
          customer_phone: data.customer_phone,
          plan_code: data.plan_code || effectivePlanCodes[0],
          plan_codes: data.plan_codes || effectivePlanCodes,
          order_kind: data.order_kind || effectiveOrderKind,
          credit_applied_idr: data.credit_applied_idr,
          granted_entitlements: data.granted_entitlements,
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
        if (activeSession) {
          await refreshUserSession(activeSession);
        }
        setStep('paid');
        return;
      }

      setPendingOrder({
        order_id: data.order_id,
        invoice_number: data.invoice_number,
        customer_name: data.customer_name,
        customer_email: data.customer_email,
        customer_phone: data.customer_phone,
        plan_code: data.plan_code || effectivePlanCodes[0],
        plan_codes: data.plan_codes || effectivePlanCodes,
        order_kind: data.order_kind || effectiveOrderKind,
        credit_applied_idr: data.credit_applied_idr,
        granted_entitlements: data.granted_entitlements,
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
      saveStoredSession(activeSession || session, true);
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
        await syncOrderStatus(session, { silent: true });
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

  // Price calculations from server quote (or fallback local summary)
  const catalogOriginalTotal = lineItems.reduce(
    (sum, item) => sum + (item.original_price_idr > item.price_idr ? item.original_price_idr : item.price_idr),
    0
  );
  const catalogSubtotal = quote?.original_amount ?? localCartSummary.subtotalIdr;
  const creditAppliedIdr = quote?.credit_applied_idr ?? 0;
  const netBeforePromo = quote?.subtotal_after_credit ?? Math.max(0, catalogSubtotal - creditAppliedIdr);

  const displayAmount =
    step === 'waiting_payment' && (checkoutData?.amount ?? pendingOrder?.amount) !== undefined
      ? (checkoutData?.amount ?? pendingOrder?.amount ?? netBeforePromo)
      : appliedPromo
        ? appliedPromo.final_amount
        : netBeforePromo;

  const isUpgradeOrAddonSuccess =
    paidOrder?.order_kind === 'upgrade' ||
    paidOrder?.order_kind === 'addon' ||
    hadPartialAccessRef.current;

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
              navigateTo(
                buildAuthRoute(AUTH_ROUTES.selectService, { planCodes: effectivePlanCodes })
              );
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
                  {effectivePlanTitle}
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
                <span
                  className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10.5px] font-bold ${orderKindMeta.badgeClass}`}
                >
                  {orderKindMeta.label}
                </span>
                {mergedBenefits.map((b) => (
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
              Menyiapkan keranjang &amp; kalkulasi tagihanmu...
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

              {quoteError && (
                <div className="p-4 rounded-xl bg-[#FFFBEB] border border-[#F5D78E] text-xs text-[#78350F] space-y-2.5">
                  <div className="flex items-start gap-2 font-semibold">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#B45309]" />
                    <span>{quoteError}</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => navigateTo(AUTH_ROUTES.selectService)}
                      className="px-3.5 py-1.5 rounded-full bg-[#6A2330] text-white text-[11px] font-bold cursor-pointer"
                    >
                      Pilih Layanan Lain
                    </button>
                    {hadPartialAccessRef.current && (
                      <button
                        type="button"
                        onClick={() => void handleOpenDashboard()}
                        className="px-3.5 py-1.5 rounded-full bg-white border border-[#E5C9C0] text-[#5C1F2B] text-[11px] font-bold cursor-pointer"
                      >
                        Buka Dashboard
                      </button>
                    )}
                  </div>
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
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 mb-1.5">
                        <span
                          className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10.5px] font-bold ${orderKindMeta.badgeClass}`}
                        >
                          {orderKindMeta.label}
                        </span>
                        {isLoadingQuote && (
                          <span className="inline-flex items-center gap-1 text-[11px] text-[#8A6D74]">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            <span>Memverifikasi harga...</span>
                          </span>
                        )}
                      </div>
                      <h1 className="text-[22px] sm:text-[26px] font-serif font-bold text-[#341118] tracking-[-0.015em]">
                        Konfirmasi &amp; Pembayaran
                      </h1>
                      <p className="text-xs sm:text-[13px] text-[#6B5057] mt-1 leading-relaxed">
                        Periksa kembali item keranjang dan akun penerima sebelum melanjutkan ke
                        Midtrans.
                      </p>
                    </div>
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

                  {/* Auto-Bundle Celebration Banner (if server resolved to all_in_one) */}
                  {quote?.auto_bundled && (
                    <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF8E7] via-[#FDF2D6] to-[#FFF8E7] border border-[#E4BE74] text-xs text-[#6B4610] flex items-start gap-2">
                      <Sparkles className="w-4 h-4 text-[#B87D20] shrink-0 mt-0.5" />
                      <p className="font-bold leading-snug">
                        ✨{' '}
                        {quote.auto_bundle_savings_idr > 0
                          ? `Otomatis harga bundel All-in-One — Hemat ${formatRupiah(quote.auto_bundle_savings_idr)}!`
                          : quote.auto_bundle_note || 'Otomatis harga bundel All-in-One!'}
                      </p>
                    </div>
                  )}

                  {/* Modular Cart Line Items */}
                  <div className="p-4 rounded-2xl border border-[#E8D7CB] bg-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#8A6D74]">
                        Item di Keranjang ({lineItems.length})
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          navigateTo(
                            buildAuthRoute(AUTH_ROUTES.selectService, {
                              planCodes: effectivePlanCodes,
                            })
                          )
                        }
                        className="text-[11.5px] font-bold text-[#6A2330] hover:underline cursor-pointer"
                      >
                        Ganti Layanan
                      </button>
                    </div>

                    <div className="divide-y divide-[#F4EAE2]">
                      {lineItems.map((item) => (
                        <div
                          key={item.code}
                          className="flex items-start justify-between gap-3 py-2.5 first:pt-1 last:pb-0"
                        >
                          <div className="min-w-0">
                            <p className="text-[15px] font-serif font-bold text-[#341118]">
                              {item.name}
                            </p>
                            <p className="text-[11.5px] text-[#6B5057] mt-0.5">
                              Sekali bayar · 1 acara pernikahan
                            </p>
                          </div>
                          <div className="text-right shrink-0">
                            {item.original_price_idr > item.price_idr && (
                              <p className="text-[11px] text-[#9A7F86] line-through">
                                {formatRupiah(item.original_price_idr)}
                              </p>
                            )}
                            <p className="text-[16.5px] font-serif font-bold text-[#4A1721]">
                              {formatRupiah(item.price_idr)}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Server-verified Credit & Net Subtotal Breakdown */}
                    {creditAppliedIdr > 0 && (
                      <div className="pt-3 border-t border-[#F4EAE2] space-y-1.5 text-xs">
                        <div className="flex items-center justify-between text-[#226B3B] font-semibold">
                          <span>Potongan Kredit Paket Aktif</span>
                          <span>− {formatRupiah(creditAppliedIdr)}</span>
                        </div>
                        {quote?.is_partner_upgrade && (
                          <p className="text-[11px] text-[#5B7A65]">
                            Kredit dari paket aktif pasanganmu ikut diperhitungkan secara otomatis.
                          </p>
                        )}
                        <div className="flex items-center justify-between pt-1.5 border-t border-dashed border-[#EADCD2] font-bold text-[#341118]">
                          <span>Total Sebelum Promo</span>
                          <span>{formatRupiah(netBeforePromo)}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Existing Pending Invoice Shortcut */}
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
                    {effectiveOrderKind === 'upgrade' && !promoError && !appliedPromo && (
                      <p className="text-[11px] text-[#8A6D74]">
                        Catatan: voucher reguler umumnya hanya berlaku untuk pembelian baru, kecuali
                        voucher khusus upgrade.
                      </p>
                    )}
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
                    disabled={isSubmitting || maintenanceMode || isLoadingQuote || Boolean(quoteError)}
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
                    Layanan otomatis aktif instan setelah lunas.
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
                      <span className="text-[#7A5E64]">Jenis Transaksi</span>
                      <span className="font-semibold text-[#341118]">{orderKindMeta.label}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#7A5E64]">Layanan</span>
                      <span className="font-semibold text-[#341118] text-right">
                        {effectivePlanTitle}
                      </span>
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
                      onClick={() => void syncOrderStatus(session)}
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#FAF1ED] hover:bg-[#F3E2DA] text-xs font-bold text-[#5C1F2B] cursor-pointer disabled:opacity-55"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`}
                      />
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
                    pembayaran diterima, layananmu langsung aktif tanpa perlu refresh.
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
                      {isUpgradeOrAddonSuccess
                        ? 'Layanan Baru Berhasil Diaktifkan!'
                        : 'Selamat! Layananmu Sudah Aktif'}
                    </h1>
                    <p className="text-xs sm:text-sm text-[#6B5057] mt-1.5 max-w-md mx-auto leading-relaxed">
                      <strong>{effectivePlanTitle}</strong> untuk{' '}
                      <strong className="text-[#341118]">{session.user.email}</strong> telah aktif
                      dan siap digunakan untuk acaramu.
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
                        <span>Buka Dashboard</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>

            {/* RIGHT COLUMN (Desktop): Server-Verified Order & Benefit Summary */}
            <aside className="hidden lg:block lg:col-span-5 lg:sticky lg:top-24 space-y-4">
              <div className="bg-gradient-to-b from-[#4E1824] via-[#3B111B] to-[#290B12] text-white rounded-[24px] border border-[#C89B54]/40 shadow-[0_24px_56px_-22px_rgba(52,17,24,0.45)] p-6 space-y-5">
                <div className="pb-4 border-b border-white/12">
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <p className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#E7C893]">
                      Ringkasan Pesanan
                    </p>
                    <span
                      className={`inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10px] font-bold ${orderKindMeta.badgeDarkClass}`}
                    >
                      {orderKindMeta.label}
                    </span>
                  </div>
                  <h2 className="text-[19.5px] font-serif font-bold text-white mt-1">
                    {effectivePlanTitle}
                  </h2>
                  <p className="text-xs text-[#EAD6DA]/85 mt-0.5">
                    Sekali bayar untuk 1 acara pernikahan · Tanpa langganan bulanan
                  </p>
                </div>

                {mergedBenefits.length > 0 && (
                  <ul className="space-y-2.5 text-xs text-[#F3E5E8]/92">
                    {mergedBenefits.map((item) => (
                      <li key={item} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#E7C893] shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                )}

                <div className="pt-4 border-t border-white/12 space-y-2 text-xs">
                  {catalogOriginalTotal > catalogSubtotal && (
                    <div className="flex items-center justify-between text-[#EAD6DA]/75">
                      <span>Harga Normal</span>
                      <span className="line-through">{formatRupiah(catalogOriginalTotal)}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between text-[#EAD6DA]/90">
                    <span>Subtotal Layanan</span>
                    <span className="font-semibold">{formatRupiah(catalogSubtotal)}</span>
                  </div>
                  {quote?.auto_bundled && quote.auto_bundle_savings_idr > 0 && (
                    <div className="flex items-center justify-between text-[#F5DEAF]">
                      <span>Hemat Auto-Bundel All-in-One</span>
                      <span>− {formatRupiah(quote.auto_bundle_savings_idr)}</span>
                    </div>
                  )}
                  {creditAppliedIdr > 0 && (
                    <div className="flex items-center justify-between text-[#A7F3C0]">
                      <span>Potongan Kredit Paket Aktif</span>
                      <span>− {formatRupiah(creditAppliedIdr)}</span>
                    </div>
                  )}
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
