import React, { useCallback, useEffect, useState } from 'react';
import { Wrench } from 'lucide-react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BentoFeatures } from './components/BentoFeatures';
import { BudgetCalculator } from './components/BudgetCalculator';
import { ComparisonTable } from './components/ComparisonTable';
import { Testimonials } from './components/Testimonials';
import { Pricing } from './components/Pricing';
import { FaqSection } from './components/FaqSection';
import { CtaBanner } from './components/CtaBanner';
import { Footer } from './components/Footer';
import { OnboardingModal } from './components/OnboardingModal';
import { StickyBottomCta } from './components/StickyBottomCta';
import { MaintenanceExperience } from './components/MaintenanceExperience';
import {
  PendingInvoiceFloatingCard,
  SessionRecoveryBanner,
} from './components/SessionRecoveryExperience';
import { API_BASE_URL } from './config/env';
import {
  AuthUser,
  authFetchWithRefresh,
  getRemainingCountdown,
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
}

const FLOATING_CARD_DISMISSED_KEY = 'yp_pending_card_dismissed_v1';
const ACTIVE_BANNER_DISMISSED_KEY = 'yp_active_banner_dismissed_v1';

export default function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [preferWaitingView, setPreferWaitingView] = useState(false);
  const [modalInitialTarget, setModalInitialTarget] = useState<number>(120000000);
  const [modalInitialPlan, setModalInitialPlan] = useState<string>('Paket Hari Bahagia');

  const [systemStatus, setSystemStatus] = useState<PublicSystemStatus>({
    maintenance_mode: false,
    maintenance_message: '',
    support_whatsapp: '',
    lifetime_price_idr: 40000,
  });
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [maintenanceMinimized, setMaintenanceMinimized] = useState(false);

  // Silent Smart Recovery Session State
  const [storedSession, setStoredSession] = useState<StoredSession | null>(null);
  const [sessionStatus, setSessionStatus] = useState<LandingSessionStatus>('guest');
  const [pendingOrder, setPendingOrder] = useState<OrderStatusData | null>(null);
  const [paidDashboardUrl, setPaidDashboardUrl] = useState<string | undefined>(undefined);
  const [isOpeningDashboard, setIsOpeningDashboard] = useState(false);
  const [floatingCardDismissed, setFloatingCardDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(FLOATING_CARD_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [activeBannerDismissed, setActiveBannerDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(ACTIVE_BANNER_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });

  const checkSystemStatus = useCallback(async () => {
    setIsCheckingStatus(true);
    try {
      const res = await fetch(`${API_BASE_URL}/public/app-config`);
      if (!res.ok) return;
      const json = await res.json();
      if (json?.data) {
        const isMaint = Boolean(json.data.maintenance_mode);
        const price =
          typeof json.data.lifetime_price_idr === 'number' && json.data.lifetime_price_idr > 0
            ? json.data.lifetime_price_idr
            : 40000;
        setSystemStatus({
          maintenance_mode: isMaint,
          maintenance_message: String(json.data.maintenance_message || ''),
          support_whatsapp: String(json.data.support_whatsapp || ''),
          lifetime_price_idr: price,
        });
        if (!isMaint) {
          setMaintenanceMinimized(false);
        }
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

      // Cek apakah ada invoice PENDING aktif (atau baru saja terbayar via Midtrans)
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
      // Abaikan error jaringan sementara; jangan langsung menghapus sesi lokal yang valid
    }
  }, []);

  useEffect(() => {
    void checkSystemStatus();
    void refreshLandingSession();
  }, [checkSystemStatus, refreshLandingSession]);

  // Sinkronisasi otomatis saat OnboardingModal mengubah sesi atau user kembali ke tab browser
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

  const handleOpenModal = (waitingMode = false) => {
    if (systemStatus.maintenance_mode) {
      setMaintenanceMinimized(false);
      return;
    }
    setPreferWaitingView(waitingMode);
    setIsModalOpen(true);
  };

  const handleOpenModalWithTarget = (target: number) => {
    if (systemStatus.maintenance_mode) {
      setMaintenanceMinimized(false);
      return;
    }
    setModalInitialTarget(target);
    setPreferWaitingView(false);
    setIsModalOpen(true);
  };

  const handleSelectPlan = (planName: string) => {
    if (systemStatus.maintenance_mode) {
      setMaintenanceMinimized(false);
      return;
    }
    setModalInitialPlan(planName);
    setPreferWaitingView(false);
    setIsModalOpen(true);
  };

  const handleOpenDashboard = useCallback(async () => {
    setIsOpeningDashboard(true);
    try {
      await openDashboardWithHandoff(storedSession, paidDashboardUrl);
    } finally {
      setIsOpeningDashboard(false);
    }
  }, [storedSession, paidDashboardUrl]);

  /**
   * 1-Klik langsung buka invoice Midtrans + buka OnboardingModal di mode waiting_payment
   * agar begitu pembayaran selesai langsung tampil layar sukses & tombol masuk Dashboard.
   */
  const handlePayNowDirect = useCallback(async () => {
    if (!pendingOrder) {
      handleOpenModal(false);
      return;
    }
    handleOpenModal(true);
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
  }, [pendingOrder, refreshLandingSession]);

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

  const handleLogoutLandingSession = useCallback(() => {
    if (storedSession) {
      void authFetchWithRefresh('/auth/logout', storedSession, { method: 'POST' }).catch(() => {});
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
  }, [storedSession]);

  const showRecoveryBanner =
    !systemStatus.maintenance_mode &&
    (sessionStatus === 'pending_payment' ||
      sessionStatus === 'unverified' ||
      (sessionStatus === 'active' && !activeBannerDismissed));

  const showPendingFloatingCard =
    !systemStatus.maintenance_mode &&
    !isModalOpen &&
    !floatingCardDismissed &&
    sessionStatus === 'pending_payment' &&
    Boolean(pendingOrder);

  return (
    <div className="min-h-screen bg-[#FAF7F4] text-[#2C2023] flex flex-col font-sans selection:bg-[#E8C5C8] selection:text-[#4A1D24]">
      {/* Full-Screen Creative Interactive Maintenance Overlay */}
      {systemStatus.maintenance_mode && !maintenanceMinimized && (
        <MaintenanceExperience
          message={systemStatus.maintenance_message}
          supportWhatsapp={systemStatus.support_whatsapp}
          isChecking={isCheckingStatus}
          onRecheck={checkSystemStatus}
          onMinimize={() => setMaintenanceMinimized(true)}
        />
      )}

      {/* Compact Sticky Banner when user chooses to browse features during maintenance */}
      {systemStatus.maintenance_mode && maintenanceMinimized && (
        <div className="sticky top-0 z-[60] bg-gradient-to-r from-[#5C222D] via-[#7A2B3A] to-[#5C222D] text-white px-4 py-2.5 text-xs flex flex-wrap items-center justify-center gap-3 shadow-md">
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

      {/* Smart Recovery Sticky Top Bar (Pending Payment / Unverified OTP / Active Lifetime) */}
      {showRecoveryBanner && (
        <SessionRecoveryBanner
          status={sessionStatus}
          user={storedSession?.user ?? null}
          pendingOrder={pendingOrder}
          isOpeningDashboard={isOpeningDashboard}
          onPayNowDirect={() => void handlePayNowDirect()}
          onOpenModal={() => handleOpenModal(false)}
          onOpenDashboard={() => void handleOpenDashboard()}
          onLogout={handleLogoutLandingSession}
          onDismissBanner={sessionStatus === 'active' ? handleDismissActiveBanner : undefined}
        />
      )}

      {/* Top Bar Navigation conforming to the 3-Zone Contract */}
      <Navbar
        onOpenModal={() => handleOpenModal(false)}
        sessionStatus={sessionStatus}
        basePrice={systemStatus.lifetime_price_idr}
        hideAnnouncementRibbon={showRecoveryBanner}
        isOpeningDashboard={isOpeningDashboard}
        onOpenDashboard={() => void handleOpenDashboard()}
        onLogout={handleLogoutLandingSession}
      />

      {/* Main Page Flow */}
      <main className="flex-1">
        {/* Hero Section with Live Interactive App Frame */}
        <Hero onOpenModal={() => handleOpenModal(false)} />

        {/* 5 Core Feature Pillars (Bento Grid) */}
        <BentoFeatures />

        {/* Interactive Wedding Savings & Budget Allocation Calculator */}
        <BudgetCalculator onOpenModalWithTarget={handleOpenModalWithTarget} />

        {/* Why YukPlanning over Spreadsheets & Manual Notes */}
        <ComparisonTable />

        {/* Real Couple Testimonials with Concrete Numbers */}
        <Testimonials />

        {/* Transparent Wedding Pricing Tiers */}
        <Pricing
          onSelectPlan={handleSelectPlan}
          maintenanceMode={systemStatus.maintenance_mode}
        />

        {/* Interactive FAQ Accordion */}
        <FaqSection />

        {/* High-Intent Closing CTA */}
        <CtaBanner onOpenModal={() => handleOpenModal(false)} />
      </main>

      {/* Quiet, Compliant Footer */}
      <Footer />

      {/* Persistent Floating Quick Conversion Bar (disembunyikan saat PendingInvoiceFloatingCard tampil) */}
      <StickyBottomCta
        onOpenModal={() => handleOpenModal(false)}
        hidden={showPendingFloatingCard || isModalOpen}
        sessionStatus={sessionStatus}
        basePrice={systemStatus.lifetime_price_idr}
        onOpenDashboard={() => void handleOpenDashboard()}
      />

      {/* Smart 1x Floating Recovery Card untuk Invoice PENDING Aktif */}
      <PendingInvoiceFloatingCard
        visible={showPendingFloatingCard}
        user={storedSession?.user ?? null}
        pendingOrder={pendingOrder}
        onPayNowDirect={() => void handlePayNowDirect()}
        onOpenDetailModal={() => handleOpenModal(false)}
        onDismiss={handleDismissFloatingCard}
      />

      {/* Account-First + Email OTP + Midtrans Activation Modal */}
      <OnboardingModal
        isOpen={isModalOpen && !systemStatus.maintenance_mode}
        onClose={() => {
          setIsModalOpen(false);
          setPreferWaitingView(false);
          void refreshLandingSession();
        }}
        initialTarget={modalInitialTarget}
        initialPlan={modalInitialPlan}
        supportWhatsapp={systemStatus.support_whatsapp}
        preferWaitingView={preferWaitingView}
      />
    </div>
  );
}
