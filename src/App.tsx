import React, { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { Wrench } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ServiceProblemStories } from './components/ServiceProblemStories';
import { ServiceDetailPage } from './components/ServiceDetailPage';
import { ComparisonTable } from './components/ComparisonTable';
import { Testimonials } from './components/Testimonials';
import { Pricing } from './components/Pricing';
import { FaqSection } from './components/FaqSection';
import { CtaBanner } from './components/CtaBanner';
import { Footer } from './components/Footer';
import { LoginPage } from './components/LoginPage';
import { RegisterPage } from './components/RegisterPage';
import { SelectServicePage } from './components/SelectServicePage';
import { CheckoutPage } from './components/CheckoutPage';
import { NotFoundPage } from './components/NotFoundPage';
import { PrerenderContext } from './components/MotionReveal';
import { StickyBottomCta } from './components/StickyBottomCta';
import { FloatingWhatsAppButton } from './components/FloatingWhatsAppButton';
import { MaintenanceExperience } from './components/MaintenanceExperience';
import { LogoutConfirmModal } from './components/LogoutConfirmModal';
import {
  PendingInvoiceFloatingCard,
  SessionRecoveryBanner,
} from './components/SessionRecoveryExperience';
import { API_BASE_URL, DASHBOARD_URL } from './config/env';
import {
  DEFAULT_PLAN_CODE,
  DEFAULT_PUBLIC_PLANS,
  getPublicPlan,
  normalizePlanCode,
  PublicServicePlan,
  resolveAvailablePlanCode,
  resolveAvailablePlanCodes,
  ServicePlanCode,
} from './config/catalog';
import { useDocumentSeo } from './seo/useDocumentSeo';
import { initAnalytics, trackPageView } from './seo/analytics';
import {
  AppRoute,
  AUTH_ROUTES,
  buildAuthRoute,
  NAVIGATE_EVENT,
  navigateTo,
  parseRoute,
} from './utils/navigation';
import {
  AuthUser,
  authFetchWithRefresh,
  fetchPublicCatalog,
  getRemainingCountdown,
  hasFullAllInOne,
  LandingSessionStatus,
  launchMidtransPaymentUrl,
  loadStoredSession,
  MyOrderResponse,
  openDashboardWithHandoff,
  OrderStatusData,
  saveStoredSession,
  SESSION_CHANGED_EVENT,
  StoredSession,
} from './utils/onboardingSession';

interface PublicSystemStatus {
  maintenance_mode: boolean;
  maintenance_message: string;
  support_whatsapp: string;
  lifetime_price_idr: number;
  original_price_idr: number;
}

const FLOATING_CARD_DISMISSED_KEY = 'yp_pending_card_dismissed_v1';
const ACTIVE_BANNER_DISMISSED_KEY = 'yp_active_banner_dismissed_v1';

export interface AppProps {
  initialRoute?: AppRoute;
  isPrerender?: boolean;
}

export default function App({ initialRoute, isPrerender = false }: AppProps = {}) {
  const [route, setRoute] = useState<AppRoute>(
    () =>
      initialRoute ??
      (typeof window !== 'undefined'
        ? parseRoute(window.location.pathname, window.location.search)
        : { page: 'home' })
  );

  const [systemStatus, setSystemStatus] = useState<PublicSystemStatus>({
    maintenance_mode: false,
    maintenance_message: '',
    support_whatsapp: '',
    lifetime_price_idr: 549999,
    original_price_idr: 919999,
  });
  const [catalogPlans, setCatalogPlans] = useState<PublicServicePlan[]>(DEFAULT_PUBLIC_PLANS);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [maintenanceMinimized, setMaintenanceMinimized] = useState(false);

  // Silent Smart Recovery Session State
  const [storedSession, setStoredSession] = useState<StoredSession | null>(null);
  const [sessionStatus, setSessionStatus] = useState<LandingSessionStatus>('guest');
  const [pendingOrder, setPendingOrder] = useState<OrderStatusData | null>(null);
  const [paidDashboardUrl, setPaidDashboardUrl] = useState<string | undefined>(undefined);
  const [isOpeningDashboard, setIsOpeningDashboard] = useState(false);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const [loggedOutNotice, setLoggedOutNotice] = useState<boolean>(() => {
    const initial =
      initialRoute ??
      (typeof window !== 'undefined'
        ? parseRoute(window.location.pathname, window.location.search)
        : { page: 'home' });
    return initial.page === 'login' && Boolean(initial.loggedOut);
  });
  const [floatingCardDismissed, setFloatingCardDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(FLOATING_CARD_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [activeBannerDismissed, setActiveBannerDismissed] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    try {
      return window.sessionStorage.getItem(ACTIVE_BANNER_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  const checkSystemStatus = useCallback(async () => {
    setIsCheckingStatus(true);
    try {
      const [configRes, plans] = await Promise.all([
        fetch(`${API_BASE_URL}/public/app-config`).catch(() => null),
        fetchPublicCatalog(),
      ]);

      setCatalogPlans(plans);
      const aioPlan = getPublicPlan('all_in_one', plans);

      if (configRes && configRes.ok) {
        const json = await configRes.json();
        if (json?.data) {
          const isMaint = Boolean(json.data.maintenance_mode);
          const price =
            aioPlan.price_idr > 0
              ? aioPlan.price_idr
              : typeof json.data.lifetime_price_idr === 'number' && json.data.lifetime_price_idr > 0
                ? json.data.lifetime_price_idr
                : 549999;
          const origPrice =
            aioPlan.original_price_idr > 0
              ? aioPlan.original_price_idr
              : typeof json.data.original_price_idr === 'number' && json.data.original_price_idr > 0
                ? json.data.original_price_idr
                : 919999;
          setSystemStatus({
            maintenance_mode: isMaint,
            maintenance_message: String(json.data.maintenance_message || ''),
            support_whatsapp: String(json.data.support_whatsapp || ''),
            lifetime_price_idr: price,
            original_price_idr: origPrice,
          });
          if (!isMaint) {
            setMaintenanceMinimized(false);
          }
          return;
        }
      }

      if (aioPlan.price_idr > 0) {
        setSystemStatus((prev) => ({
          ...prev,
          lifetime_price_idr: aioPlan.price_idr,
          original_price_idr:
            aioPlan.original_price_idr > 0 ? aioPlan.original_price_idr : prev.original_price_idr,
        }));
      }
    } catch {
      // Abaikan gangguan jaringan sementara agar landing page tetap tampil
    } finally {
      setIsCheckingStatus(false);
    }
  }, []);

  const refreshLandingSession = useCallback(async () => {
    const local = loadStoredSession();
    if (!local) {
      setStoredSession(null);
      setSessionStatus('guest');
      setPendingOrder(null);
      return;
    }

    try {
      const { res: meRes, activeSession } = await authFetchWithRefresh('/auth/me', local, {
        method: 'GET',
      });
      if (!meRes.ok || !activeSession) {
        setStoredSession(null);
        setSessionStatus('guest');
        setPendingOrder(null);
        return;
      }

      const meJson = await meRes.json();
      const freshUser = meJson?.data as AuthUser | undefined;
      if (!freshUser) {
        setStoredSession(null);
        setSessionStatus('guest');
        setPendingOrder(null);
        return;
      }

      const updatedSession: StoredSession = { ...activeSession, user: freshUser };
      saveStoredSession(updatedSession, false);
      setStoredSession(updatedSession);

      if (!freshUser.is_email_verified) {
        setPendingOrder(null);
        setSessionStatus('unverified');
        return;
      }

      if (freshUser.has_active_access || freshUser.is_lifetime_active) {
        setPendingOrder(null);
        setSessionStatus('active');
        return;
      }

      const { res: orderRes, activeSession: postOrderSession } = await authFetchWithRefresh(
        '/payments/my-order',
        updatedSession,
        { method: 'GET' }
      );
      if (!orderRes.ok || !postOrderSession) {
        setPendingOrder(null);
        setSessionStatus('unpaid');
        return;
      }

      const orderJson = await orderRes.json();
      const orderData = orderJson?.data as MyOrderResponse | undefined;
      if (!orderData) {
        setPendingOrder(null);
        setSessionStatus('unpaid');
        return;
      }

      if (orderData.has_active_access || orderData.is_lifetime_active) {
        const activatedSession: StoredSession = {
          ...postOrderSession,
          user: {
            ...postOrderSession.user,
            is_lifetime_active: orderData.is_lifetime_active,
            has_active_access: true,
          },
        };
        saveStoredSession(activatedSession, false);
        setStoredSession(activatedSession);
        setPendingOrder(null);
        setPaidDashboardUrl(orderData.active_order?.dashboard_url);
        setSessionStatus('active');
        return;
      }

      const latest = orderData.active_order ?? null;
      if (latest && latest.status === 'PENDING' && getRemainingCountdown(latest.expires_at)) {
        setPendingOrder(latest);
        setSessionStatus('pending_payment');
      } else {
        setPendingOrder(null);
        setSessionStatus('unpaid');
      }
    } catch {
      // Abaikan error jaringan sementara; pertahankan sesi lokal
    }
  }, []);

  useEffect(() => {
    const syncRoute = () => {
      const next = parseRoute(window.location.pathname, window.location.search);
      setRoute((prev) => (JSON.stringify(prev) === JSON.stringify(next) ? prev : next));
    };
    window.addEventListener('popstate', syncRoute);
    window.addEventListener(NAVIGATE_EVENT, syncRoute);
    // Catch any child-mount guard redirect (e.g. cold load /checkout -> /daftar) that fired before parent effect attached listeners
    syncRoute();
    return () => {
      window.removeEventListener('popstate', syncRoute);
      window.removeEventListener(NAVIGATE_EVENT, syncRoute);
    };
  }, []);

  useDocumentSeo(route, systemStatus.lifetime_price_idr);

  useEffect(() => {
    initAnalytics();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    trackPageView(window.location.pathname, document.title);
  }, [route]);

  useEffect(() => {
    void checkSystemStatus();
    // Jika datang dari redirect logout Flutter Web (?logged_out=1), bersihkan sesi lokal dulu
    // sebelum refreshLandingSession berjalan agar localStorage landing page 100% sinkron.
    const current = parseRoute(window.location.pathname, window.location.search);
    if (current.page === 'login' && current.loggedOut) {
      saveStoredSession(null, false);
      setStoredSession(null);
      setSessionStatus('guest');
      setPendingOrder(null);
      setPaidDashboardUrl(undefined);
      setFloatingCardDismissed(false);
      setActiveBannerDismissed(false);
      setLoggedOutNotice(true);
      try {
        window.sessionStorage.removeItem(FLOATING_CARD_DISMISSED_KEY);
        window.sessionStorage.removeItem(ACTIVE_BANNER_DISMISSED_KEY);
      } catch {
        // ignore
      }
      // Bersihkan `?logged_out=1` dari address bar agar refresh tidak terus menampilkan banner logout
      window.history.replaceState({}, '', AUTH_ROUTES.login);
      return;
    }
    void refreshLandingSession();
  }, [checkSystemStatus, refreshLandingSession]);

  useEffect(() => {
    const onSessionChanged = () => {
      void refreshLandingSession();
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void refreshLandingSession();
      }
    };
    window.addEventListener(SESSION_CHANGED_EVENT, onSessionChanged);
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      window.removeEventListener(SESSION_CHANGED_EVENT, onSessionChanged);
      document.removeEventListener('visibilitychange', onVisibilityChange);
    };
  }, [refreshLandingSession]);

  /**
   * Smart primary CTA router:
   * - Guest -> /daftar (Account + OTP first -> /pilih-layanan -> /checkout)
   * - Unverified -> /daftar (Step 2 OTP)
   * - Unpaid -> /pilih-layanan
   * - Active without full All-in-One -> /pilih-layanan (Upgrade / Tambah Layanan)
   * - Pending payment -> /checkout?waiting=1
   */
  const handleStartOnboarding = useCallback(() => {
    if (systemStatus.maintenance_mode) {
      setMaintenanceMinimized(false);
      return;
    }
    if (sessionStatus === 'pending_payment') {
      navigateTo(buildAuthRoute(AUTH_ROUTES.checkout, { waiting: true }));
      return;
    }
    if (
      sessionStatus === 'unpaid' ||
      (sessionStatus === 'active' && !hasFullAllInOne(storedSession?.user))
    ) {
      navigateTo(AUTH_ROUTES.selectService);
      return;
    }
    navigateTo(AUTH_ROUTES.register);
  }, [systemStatus.maintenance_mode, sessionStatus, storedSession]);

  /**
   * Direct plan-intent CTA (e.g., Pricing / Service Detail / Smart Cart):
   * - Guest / Unverified -> /daftar?next=/checkout&plan=... (or &plans=...)
   * - Unpaid or Active without full All-in-One -> /checkout?plan=... (or ?plans=...)
   * - Pending -> /checkout?waiting=1
   */
  const handleGoToCheckout = useCallback(
    (options?: {
      waiting?: boolean;
      planName?: string;
      planCode?: string;
      planCodes?: ServicePlanCode[];
    }) => {
      if (systemStatus.maintenance_mode) {
        setMaintenanceMinimized(false);
        return;
      }

      const resolvedCodes =
        options?.planCodes && options.planCodes.length > 0
          ? resolveAvailablePlanCodes(options.planCodes, catalogPlans)
          : [];
      const planCode =
        resolvedCodes.length > 0
          ? resolvedCodes[0]
          : resolveAvailablePlanCode(options?.planCode || DEFAULT_PLAN_CODE, catalogPlans);
      const effectivePlanCodes = resolvedCodes.length > 0 ? resolvedCodes : [planCode];

      if (options?.waiting || sessionStatus === 'pending_payment') {
        navigateTo(
          buildAuthRoute(AUTH_ROUTES.checkout, {
            waiting: true,
            planCode,
            planCodes: effectivePlanCodes,
          })
        );
        return;
      }

      if (sessionStatus === 'guest' || sessionStatus === 'unverified') {
        navigateTo(
          buildAuthRoute(AUTH_ROUTES.register, {
            nextPath: AUTH_ROUTES.checkout,
            planCode,
            planCodes: effectivePlanCodes,
          })
        );
        return;
      }

      if (sessionStatus === 'active' && hasFullAllInOne(storedSession?.user)) {
        void openDashboardWithHandoff(storedSession, paidDashboardUrl);
        return;
      }

      const baseTarget = buildAuthRoute(AUTH_ROUTES.checkout, {
        planCode,
        planCodes: effectivePlanCodes,
      });
      if (options?.planName) {
        const sep = baseTarget.includes('?') ? '&' : '?';
        navigateTo(`${baseTarget}${sep}paket=${encodeURIComponent(options.planName)}`);
      } else {
        navigateTo(baseTarget);
      }
    },
    [systemStatus.maintenance_mode, sessionStatus, catalogPlans, storedSession, paidDashboardUrl]
  );

  const handleSelectPlan = useCallback(
    (planCodeOrName: ServicePlanCode | string, explicitPlanCode?: ServicePlanCode) => {
      const normalizedFromFirst = normalizePlanCode(planCodeOrName);
      const planCode = explicitPlanCode ?? normalizedFromFirst ?? DEFAULT_PLAN_CODE;
      const planName = normalizedFromFirst ? undefined : planCodeOrName;
      handleGoToCheckout({ planName, planCode });
    },
    [handleGoToCheckout]
  );

  const handleSelectPlanCodes = useCallback(
    (planCodes: ServicePlanCode[]) => {
      handleGoToCheckout({ planCodes });
    },
    [handleGoToCheckout]
  );

  const handleOpenDashboard = useCallback(async () => {
    setIsOpeningDashboard(true);
    try {
      await openDashboardWithHandoff(storedSession, paidDashboardUrl);
    } finally {
      setIsOpeningDashboard(false);
    }
  }, [storedSession, paidDashboardUrl]);

  const handlePayNowDirect = useCallback(async () => {
    if (!pendingOrder) {
      handleGoToCheckout();
      return;
    }
    handleGoToCheckout({ waiting: true });
    await launchMidtransPaymentUrl(
      {
        payment_url: pendingOrder.payment_url,
        snap_token: pendingOrder.snap_token,
        is_simulator_mode: pendingOrder.is_simulator_mode,
      },
      () => {
        void refreshLandingSession();
      }
    );
  }, [pendingOrder, handleGoToCheckout, refreshLandingSession]);

  const handleDismissFloatingCard = () => {
    setFloatingCardDismissed(true);
    try {
      window.sessionStorage.setItem(FLOATING_CARD_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
  };

  const handleDismissActiveBanner = () => {
    setActiveBannerDismissed(true);
    try {
      window.sessionStorage.setItem(ACTIVE_BANNER_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
  };

  const executeLogoutLandingSession = useCallback(() => {
    setShowLogoutConfirm(false);
    const wasActive =
      sessionStatus === 'active' ||
      Boolean(storedSession?.user?.has_active_access || storedSession?.user?.is_lifetime_active);

    if (storedSession) {
      void fetch(`${API_BASE_URL}/auth/logout`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${storedSession.accessToken}`,
        },
        keepalive: true,
      }).catch(() => {});
    }

    saveStoredSession(null, true);
    setStoredSession(null);
    setSessionStatus('guest');
    setPendingOrder(null);
    setPaidDashboardUrl(undefined);
    setFloatingCardDismissed(false);
    setActiveBannerDismissed(false);
    try {
      window.sessionStorage.removeItem(FLOATING_CARD_DISMISSED_KEY);
      window.sessionStorage.removeItem(ACTIVE_BANNER_DISMISSED_KEY);
    } catch {
      // ignore
    }

    // Sinkronisasi Logout 2 Arah: jika akun sebelumnya aktif (pernah/bisa masuk Flutter Web),
    // bersihkan juga sesi app.yukplanning.tech secara instan (<10ms via front-channel hop)
    // tanpa mengganggu sesi native Android/iOS.
    if (wasActive) {
      const returnUrl = `${window.location.origin}${AUTH_ROUTES.login}?logged_out=1`;
      window.location.replace(
        `${DASHBOARD_URL}/?logout=1&return=${encodeURIComponent(returnUrl)}`
      );
      return;
    }

    // Jika sedang di /checkout (khusus user login), arahkan mulus ke /masuk setelah keluar
    if (window.location.pathname.replace(/\/+$/, '') === AUTH_ROUTES.checkout) {
      navigateTo(AUTH_ROUTES.login);
    }
  }, [sessionStatus, storedSession]);

  const handleRequestLogout = useCallback(() => {
    setShowLogoutConfirm(true);
  }, []);

  const isStandaloneAuthRoute =
    route.page === 'login' ||
    route.page === 'register' ||
    route.page === 'select_service' ||
    route.page === 'checkout';

  const isNotFoundRoute = route.page === 'not_found';

  const showRecoveryBanner =
    !isStandaloneAuthRoute &&
    !isNotFoundRoute &&
    !systemStatus.maintenance_mode &&
    (sessionStatus === 'pending_payment' ||
      sessionStatus === 'unverified' ||
      sessionStatus === 'unpaid' ||
      (sessionStatus === 'active' && !activeBannerDismissed));

  const showPendingFloatingCard =
    !isStandaloneAuthRoute &&
    !isNotFoundRoute &&
    !systemStatus.maintenance_mode &&
    !floatingCardDismissed &&
    sessionStatus === 'pending_payment' &&
    Boolean(pendingOrder);

  return (
    <PrerenderContext.Provider value={isPrerender}>
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-[#FAF6F1] text-[#2C1E21] flex flex-col font-sans selection:bg-[#E8C5C8] selection:text-[#4A1721]">
      {/* Mobile Top-of-Page Snap Anchor (y = 0, Idle Navbar + Framed Hero) */}
      {!isStandaloneAuthRoute && (
        <div aria-hidden="true" className="lg:hidden snap-start h-0 pointer-events-none" />
      )}

      {/* Full-Screen Creative Interactive Maintenance Overlay (except /masuk so active users can still log in) */}
      {systemStatus.maintenance_mode && !maintenanceMinimized && route.page !== 'login' && (
        <MaintenanceExperience
          message={systemStatus.maintenance_message}
          supportWhatsapp={systemStatus.support_whatsapp}
          isChecking={isCheckingStatus}
          onRecheck={checkSystemStatus}
          onMinimize={() => setMaintenanceMinimized(true)}
        />
      )}

      {/* Compact Sticky Banner during maintenance browse */}
      {systemStatus.maintenance_mode && maintenanceMinimized && !isStandaloneAuthRoute && (
        <div className="sticky top-0 z-[60] bg-gradient-to-r from-[#4A1721] via-[#6A2330] to-[#4A1721] text-white px-4 py-2.5 text-xs flex flex-wrap items-center justify-center gap-3 shadow-md">
          <span className="inline-flex items-center gap-1.5 font-semibold">
            <Wrench className="w-3.5 h-3.5 text-[#F8DFB4]" />
            <span>
              Sistem sedang dalam pemeliharaan terjadwal — pembelian akun ditutup sementara.
            </span>
          </span>
          <button
            type="button"
            onClick={() => setMaintenanceMinimized(false)}
            className="px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 font-bold text-[#F8DFB4] transition-colors cursor-pointer"
          >
            Lihat Status Pemeliharaan
          </button>
        </div>
      )}

      {/* Standalone Dedicated Full-Page Routes: /masuk, /daftar, /pilih-layanan & /checkout */}
      {route.page === 'login' ? (
        <LoginPage
          initialEmail={route.initialEmail}
          loggedOutNotice={loggedOutNotice}
          nextPath={route.nextPath}
          planCode={route.planCode}
          planCodes={route.planCodes}
          catalogPlans={catalogPlans}
          sessionStatus={sessionStatus}
          storedSession={storedSession}
          paidDashboardUrl={paidDashboardUrl}
          onLogout={handleRequestLogout}
        />
      ) : route.page === 'register' ? (
        <RegisterPage
          initialEmail={route.initialEmail}
          nextPath={route.nextPath}
          planCode={route.planCode}
          planCodes={route.planCodes}
          catalogPlans={catalogPlans}
          sessionStatus={sessionStatus}
          storedSession={storedSession}
          paidDashboardUrl={paidDashboardUrl}
          onLogout={handleRequestLogout}
          onSessionExpired={executeLogoutLandingSession}
        />
      ) : route.page === 'select_service' ? (
        <SelectServicePage
          initialPlanCode={route.planCode}
          initialPlanCodes={route.planCodes}
          catalogPlans={catalogPlans}
          basePrice={systemStatus.lifetime_price_idr}
          originalPrice={systemStatus.original_price_idr}
          sessionStatus={sessionStatus}
          storedSession={storedSession}
          pendingOrder={pendingOrder}
          paidDashboardUrl={paidDashboardUrl}
          supportWhatsapp={systemStatus.support_whatsapp}
          onLogout={handleRequestLogout}
        />
      ) : route.page === 'checkout' ? (
        <CheckoutPage
          catalogPlans={catalogPlans}
          basePrice={systemStatus.lifetime_price_idr}
          originalPrice={systemStatus.original_price_idr}
          planCode={route.planCode}
          planCodes={route.planCodes}
          planName={route.planName}
          preferWaitingView={route.preferWaiting}
          maintenanceMode={systemStatus.maintenance_mode}
          supportWhatsapp={systemStatus.support_whatsapp}
          onLogout={handleRequestLogout}
          onSessionExpired={executeLogoutLandingSession}
        />
      ) : (
        <>
          {/* 0. Editorial Sticky Navbar with Integrated Slim Status Ribbon, Services & Account Menu */}
          <Navbar
            onOpenModal={handleStartOnboarding}
            sessionStatus={sessionStatus}
            user={storedSession?.user ?? null}
            basePrice={systemStatus.lifetime_price_idr}
            hideAnnouncementRibbon={showRecoveryBanner}
            topSlot={
              showRecoveryBanner ? (
                <SessionRecoveryBanner
                  status={sessionStatus}
                  user={storedSession?.user ?? null}
                  pendingOrder={pendingOrder}
                  isOpeningDashboard={isOpeningDashboard}
                  onPayNowDirect={() => void handlePayNowDirect()}
                  onOpenModal={handleStartOnboarding}
                  onOpenDashboard={() => void handleOpenDashboard()}
                  onDismissBanner={
                    sessionStatus === 'active' ? handleDismissActiveBanner : undefined
                  }
                />
              ) : undefined
            }
            isOpeningDashboard={isOpeningDashboard}
            onOpenDashboard={() => void handleOpenDashboard()}
            onLogout={handleRequestLogout}
          />

          {/* Main Content: Streamlined Homepage, Dedicated Service Detail Page, or 404 */}
          <main className="flex-1">
            {route.page === 'not_found' ? (
              <NotFoundPage />
            ) : route.page === 'service' ? (
              <ServiceDetailPage
                slug={route.slug}
                catalogPlans={catalogPlans}
                basePrice={systemStatus.lifetime_price_idr}
                originalPrice={systemStatus.original_price_idr}
                sessionStatus={sessionStatus}
                supportWhatsapp={systemStatus.support_whatsapp}
                onOpenModal={() => handleGoToCheckout({ planCode: DEFAULT_PLAN_CODE })}
                onSelectPlanCode={(code: ServicePlanCode) => handleGoToCheckout({ planCode: code })}
                onOpenDashboard={() => void handleOpenDashboard()}
              />
            ) : (
              <>
                {/* 1. Clean Gallery-Grade Editorial Hero */}
                <Hero
                  onOpenModal={handleStartOnboarding}
                  basePrice={systemStatus.lifetime_price_idr}
                  sessionStatus={sessionStatus}
                  onOpenDashboard={() => void handleOpenDashboard()}
                />

                {/* 2. Band Pain Points + 3 Blok Pengenalan Sekilas Berwarna */}
                <ServiceProblemStories />

                {/* 3. Kenapa Memilih YukPlanning (4 Kartu Simpel & To the Point) */}
                <ComparisonTable />

                {/* 4. Flexible Pricing: All-in-One vs Layanan Satuan */}
                <Pricing
                  catalogPlans={catalogPlans}
                  onSelectPlan={handleSelectPlan}
                  onSelectPlanCodes={handleSelectPlanCodes}
                  maintenanceMode={systemStatus.maintenance_mode}
                  supportWhatsapp={systemStatus.support_whatsapp}
                />

                {/* 6. Kisah Pasangan & Testimoni */}
                <Testimonials />

                {/* 7. Kami Siap Membantumu (WA Support + Kalkulator) & FAQ */}
                <FaqSection supportWhatsapp={systemStatus.support_whatsapp} />

                {/* 8. Editorial Closing CTA */}
                <CtaBanner
                  onOpenModal={handleStartOnboarding}
                  basePrice={systemStatus.lifetime_price_idr}
                  sessionStatus={sessionStatus}
                  onOpenDashboard={() => void handleOpenDashboard()}
                />
              </>
            )}
          </main>

          {/* Editorial Footer */}
          <Footer supportWhatsapp={systemStatus.support_whatsapp} />

          {/* Anti-Overlap Floating Helpers (omitted on 404 for clean editorial focus) */}
          {!isNotFoundRoute && (
            <>
              <div
                className={
                  route.page === 'service' && route.slug === 'wedding-planner'
                    ? 'hidden lg:block'
                    : ''
                }
              >
                <StickyBottomCta
                  catalogPlans={catalogPlans}
                  onOpenModal={handleStartOnboarding}
                  hidden={showPendingFloatingCard}
                  sessionStatus={sessionStatus}
                  basePrice={systemStatus.lifetime_price_idr}
                  onOpenDashboard={() => void handleOpenDashboard()}
                />
              </div>

              <FloatingWhatsAppButton
                supportWhatsapp={systemStatus.support_whatsapp}
                hidden={showPendingFloatingCard || systemStatus.maintenance_mode}
              />

              <PendingInvoiceFloatingCard
                visible={showPendingFloatingCard}
                user={storedSession?.user ?? null}
                pendingOrder={pendingOrder}
                onPayNowDirect={() => void handlePayNowDirect()}
                onOpenDetailModal={() => handleGoToCheckout({ waiting: true })}
                onDismiss={handleDismissFloatingCard}
              />
            </>
          )}
        </>
      )}
      {/* Global Editorial Logout Confirmation Dialog (applies to every Logout trigger) */}
      <LogoutConfirmModal
        open={showLogoutConfirm}
        user={storedSession?.user ?? null}
        sessionStatus={sessionStatus}
        onCancel={() => setShowLogoutConfirm(false)}
        onConfirm={executeLogoutLandingSession}
      />
      </div>
    </MotionConfig>
    </PrerenderContext.Provider>
  );
}
