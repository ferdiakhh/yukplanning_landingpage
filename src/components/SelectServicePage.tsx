import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Info,
  Loader2,
  LogOut,
  MailOpen,
  MessageCircle,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { SUPPORT_WHATSAPP } from '../config/env';
import {
  CORE_ENTITLEMENTS,
  DEFAULT_PLAN_CODE,
  DEFAULT_PUBLIC_PLANS,
  PublicServicePlan,
  ServicePlanCode,
  getPublicPlan,
  resolveAvailablePlanCode,
  resolveAvailablePlanCodes,
  summarizeSmartCart,
  toggleSmartCartPlan,
} from '../config/catalog';
import {
  LandingSessionStatus,
  OrderStatusData,
  PaymentQuoteData,
  StoredSession,
  UpgradeOptionItem,
  UpgradeOptionsData,
  fetchPaymentQuote,
  fetchPublicCatalog,
  fetchUpgradeOptions,
  formatRupiah,
  getUserEntitlements,
  hasFullAllInOne,
  openDashboardWithHandoff,
} from '../utils/onboardingSession';
import { AUTH_ROUTES, buildAuthRoute, navigateTo } from '../utils/navigation';
import { YukPlanningLogo } from './YukPlanningLogo';

interface SelectServicePageProps {
  catalogPlans?: PublicServicePlan[];
  initialPlanCode?: ServicePlanCode;
  initialPlanCodes?: ServicePlanCode[];
  basePrice?: number;
  originalPrice?: number;
  sessionStatus: LandingSessionStatus;
  storedSession: StoredSession | null;
  pendingOrder: OrderStatusData | null;
  paidDashboardUrl?: string;
  supportWhatsapp?: string;
  onLogout: () => void;
}

const STANDALONE_ICONS: Record<ServicePlanCode, React.ComponentType<{ className?: string }>> = {
  all_in_one: Sparkles,
  wedding_planner: BookOpen,
  undangan_digital: MailOpen,
  undangan_digital_pro: QrCode,
  yukmoment: Camera,
};

const ENTITLEMENT_LABELS: Record<string, string> = {
  planner: 'Wedding Planner',
  invitation: 'Undangan Digital',
  guestbook_qr: 'Digital Guestbook QR',
  yukmoment: 'YukMoment',
};

export const SelectServicePage: React.FC<SelectServicePageProps> = ({
  catalogPlans,
  initialPlanCode,
  initialPlanCodes,
  sessionStatus,
  storedSession,
  pendingOrder,
  paidDashboardUrl,
  supportWhatsapp,
  onLogout,
}) => {
  const [fetchedPlans, setFetchedPlans] = useState<PublicServicePlan[]>(DEFAULT_PUBLIC_PLANS);
  const plans = useMemo(
    () => (catalogPlans && catalogPlans.length > 0 ? catalogPlans : fetchedPlans),
    [catalogPlans, fetchedPlans]
  );

  const [selectedCodes, setSelectedCodes] = useState<ServicePlanCode[]>(() => {
    if (initialPlanCodes && initialPlanCodes.length > 0) {
      const resolved = resolveAvailablePlanCodes(initialPlanCodes, plans);
      if (resolved.length > 0) return resolved;
    }
    if (initialPlanCode) {
      return [resolveAvailablePlanCode(initialPlanCode, plans)];
    }
    return [DEFAULT_PLAN_CODE];
  });

  const [autoBundleBanner, setAutoBundleBanner] = useState<{
    savingsIdr: number;
    message: string;
  } | null>(null);
  const [swapNote, setSwapNote] = useState<string | null>(null);

  const [upgradeOptions, setUpgradeOptions] = useState<UpgradeOptionsData | null>(null);
  const [liveQuote, setLiveQuote] = useState<PaymentQuoteData | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [isOpeningDashboard, setIsOpeningDashboard] = useState(false);

  // Fetch live catalog if parent did not supply it
  useEffect(() => {
    if (catalogPlans && catalogPlans.length > 0) return;
    let active = true;
    fetchPublicCatalog()
      .then((list) => {
        if (active && list.length > 0) setFetchedPlans(list);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [catalogPlans]);

  // Derived entitlements & upgrade state
  const userEntitlements = useMemo(() => {
    if (upgradeOptions && Array.isArray(upgradeOptions.current_entitlements)) {
      return upgradeOptions.current_entitlements;
    }
    return getUserEntitlements(storedSession?.user);
  }, [upgradeOptions, storedSession?.user]);

  const ownsAllInOne = useMemo(() => {
    if (hasFullAllInOne(storedSession?.user)) return true;
    return (
      userEntitlements.length > 0 &&
      CORE_ENTITLEMENTS.every((req) => userEntitlements.includes(req))
    );
  }, [storedSession?.user, userEntitlements]);

  const isVerifiedAuthenticated = Boolean(
    storedSession?.accessToken && storedSession.user.is_email_verified
  );

  const isUpgradeMode = isVerifiedAuthenticated && userEntitlements.length > 0 && !ownsAllInOne;

  // Map upgrade option metadata by plan_code
  const upgradeOptionMap = useMemo(() => {
    const map = new Map<string, UpgradeOptionItem>();
    upgradeOptions?.options.forEach((opt) => map.set(opt.plan_code, opt));
    return map;
  }, [upgradeOptions]);

  const isPlanOwned = (plan: PublicServicePlan): boolean => {
    const opt = upgradeOptionMap.get(plan.code);
    if (opt) return opt.already_owned;
    if (userEntitlements.length === 0 || plan.entitlements.length === 0) return false;
    return plan.entitlements.every((e) => userEntitlements.includes(e));
  };

  // Fetch upgrade options when logged-in & verified & not full all_in_one
  useEffect(() => {
    if (!isVerifiedAuthenticated || !storedSession?.accessToken || ownsAllInOne) {
      setUpgradeOptions(null);
      return;
    }
    let active = true;
    fetchUpgradeOptions(storedSession.accessToken)
      .then((data) => {
        if (!active) return;
        setUpgradeOptions(data);
        // Ensure currently selected plans are not already owned
        const ownedSet = new Set(data.current_entitlements);
        setSelectedCodes((prev) => {
          const unowned = prev.filter((code) => {
            const opt = data.options.find((o) => o.plan_code === code);
            if (opt) return !opt.already_owned;
            const p = getPublicPlan(code, plans);
            return !p.entitlements.every((e) => ownedSet.has(e));
          });
          if (unowned.length > 0) return unowned;
          const recommended = data.options.find((o) => !o.already_owned && o.is_recommended);
          const firstUnowned = data.options.find((o) => !o.already_owned);
          const fallbackCode = (recommended?.plan_code ||
            firstUnowned?.plan_code ||
            DEFAULT_PLAN_CODE) as ServicePlanCode;
          return [resolveAvailablePlanCode(fallbackCode, plans)];
        });
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isVerifiedAuthenticated, storedSession?.accessToken, ownsAllInOne, plans]);

  // Smart Cart local summary
  const cartSummary = useMemo(
    () => summarizeSmartCart(selectedCodes, plans, userEntitlements),
    [selectedCodes, plans, userEntitlements]
  );

  // Guard: unverified user must finish Email OTP first on /daftar
  useEffect(() => {
    if (sessionStatus === 'unverified') {
      navigateTo(
        buildAuthRoute(AUTH_ROUTES.register, {
          nextPath: AUTH_ROUTES.selectService,
          planCodes: cartSummary.effectivePlanCodes,
        })
      );
    }
  }, [sessionStatus, cartSummary.effectivePlanCodes]);

  // Fetch live server quote when in Upgrade Mode (or verified partial user)
  useEffect(() => {
    if (!isUpgradeMode || !storedSession?.accessToken || cartSummary.effectivePlanCodes.length === 0) {
      setLiveQuote(null);
      setIsLoadingQuote(false);
      return;
    }
    let active = true;
    setIsLoadingQuote(true);
    fetchPaymentQuote(storedSession.accessToken, cartSummary.effectivePlanCodes)
      .then((quote) => {
        if (!active) return;
        setLiveQuote(quote);
      })
      .catch(() => {
        if (active) setLiveQuote(null);
      })
      .finally(() => {
        if (active) setIsLoadingQuote(false);
      });
    return () => {
      active = false;
    };
  }, [isUpgradeMode, storedSession?.accessToken, cartSummary.effectivePlanCodes]);

  const handleTogglePlan = (clicked: ServicePlanCode) => {
    const plan = getPublicPlan(clicked, plans);
    if (!plan.is_available || plan.is_coming_soon || isPlanOwned(plan) || ownsAllInOne) {
      return;
    }

    const result = toggleSmartCartPlan(selectedCodes, clicked, plans, userEntitlements);
    setSelectedCodes(result.selectedCodes);

    if (result.autoBundled) {
      setAutoBundleBanner({
        savingsIdr: result.autoBundleSavingsIdr,
        message:
          result.autoBundleSavingsIdr > 0
            ? `Otomatis harga bundel All-in-One — Hemat ${formatRupiah(result.autoBundleSavingsIdr)}!`
            : result.autoBundleMessage || 'Otomatis harga bundel All-in-One untuk akses lengkap!',
      });
    } else {
      setAutoBundleBanner(null);
    }

    setSwapNote(result.mutualExclusionNote);
  };

  const handleRemoveCartItem = (code: ServicePlanCode) => {
    if (cartSummary.effectivePlanCodes.length <= 1) return;
    setSelectedCodes((prev) => {
      const next = prev.filter((c) => c !== code);
      return next.length > 0 ? next : [DEFAULT_PLAN_CODE];
    });
    setAutoBundleBanner(null);
    setSwapNote(null);
  };

  const allInOnePlan = useMemo(() => getPublicPlan('all_in_one', plans), [plans]);
  const activeStandalonePlans = useMemo(
    () =>
      plans
        .filter((p) => p.code !== 'all_in_one' && p.is_available && !p.is_coming_soon)
        .sort((a, b) => a.sort_order - b.sort_order),
    [plans]
  );
  const comingSoonPlans = useMemo(
    () => plans.filter((p) => p.is_coming_soon || !p.is_available),
    [plans]
  );

  // Determine cart display numbers (server quote takes precedence in upgrade mode)
  const effectivePlanCodes = cartSummary.effectivePlanCodes;
  const isAllInOneSelected = effectivePlanCodes.includes('all_in_one');
  const effectiveAutoBundle =
    autoBundleBanner ||
    (cartSummary.autoBundled
      ? {
          savingsIdr: cartSummary.autoBundleSavingsIdr,
          message:
            cartSummary.autoBundleSavingsIdr > 0
              ? `Otomatis harga bundel All-in-One — Hemat ${formatRupiah(cartSummary.autoBundleSavingsIdr)}!`
              : cartSummary.autoBundleMessage || 'Otomatis harga bundel All-in-One!',
        }
      : liveQuote?.auto_bundled
        ? {
            savingsIdr: liveQuote.auto_bundle_savings_idr,
            message:
              liveQuote.auto_bundle_savings_idr > 0
                ? `Otomatis harga bundel All-in-One — Hemat ${formatRupiah(liveQuote.auto_bundle_savings_idr)}!`
                : liveQuote.auto_bundle_note || 'Otomatis harga bundel All-in-One!',
          }
        : null);

  const singleSelectedUpgradeOpt =
    effectivePlanCodes.length === 1 ? upgradeOptionMap.get(effectivePlanCodes[0]) : undefined;

  const creditAppliedIdr =
    liveQuote?.credit_applied_idr ?? singleSelectedUpgradeOpt?.credit_applied_idr ?? 0;

  const payableTotalIdr =
    liveQuote?.final_amount ??
    (singleSelectedUpgradeOpt && isUpgradeMode
      ? singleSelectedUpgradeOpt.payable_amount_idr
      : cartSummary.subtotalIdr);

  const orderKind =
    liveQuote?.order_kind ??
    (singleSelectedUpgradeOpt && isUpgradeMode ? singleSelectedUpgradeOpt.order_kind : 'initial');

  const cleanPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
  const buildWaUrl = (msg: string) =>
    cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}` : '/#faq';

  const handleProceedToCheckout = () => {
    if (ownsAllInOne && storedSession) {
      setIsOpeningDashboard(true);
      void openDashboardWithHandoff(storedSession, paidDashboardUrl).finally(() =>
        setIsOpeningDashboard(false)
      );
      return;
    }

    if (sessionStatus === 'pending_payment' && pendingOrder) {
      navigateTo(
        buildAuthRoute(AUTH_ROUTES.checkout, {
          waiting: true,
          planCodes: effectivePlanCodes,
        })
      );
      return;
    }

    if (sessionStatus === 'guest' || sessionStatus === 'unverified') {
      navigateTo(
        buildAuthRoute(AUTH_ROUTES.register, {
          nextPath: AUTH_ROUTES.checkout,
          planCodes: effectivePlanCodes,
        })
      );
      return;
    }

    navigateTo(
      buildAuthRoute(AUTH_ROUTES.checkout, {
        planCodes: effectivePlanCodes,
      })
    );
  };

  const ctaLabelDesktop = ownsAllInOne
    ? 'Buka Dashboard'
    : sessionStatus === 'guest'
      ? 'Daftar & Lanjut Bayar'
      : isUpgradeMode
        ? orderKind === 'addon'
          ? 'Lanjut Tambah Layanan'
          : 'Lanjut Upgrade'
        : 'Lanjut ke Pembayaran';

  const ctaLabelMobile = ownsAllInOne
    ? 'Buka Dashboard'
    : sessionStatus === 'guest'
      ? 'Daftar & Bayar'
      : isUpgradeMode
        ? 'Lanjut Upgrade'
        : 'Lanjut Bayar';

  const userInitial = (storedSession?.user.display_name || storedSession?.user.email || 'Y')
    .trim()
    .charAt(0)
    .toUpperCase();

  const allInOneOwned = isPlanOwned(allInOnePlan) || ownsAllInOne;
  const allInOneUpgradeOpt = upgradeOptionMap.get('all_in_one');

  return (
    <div className="min-h-screen bg-[#FAF6F1] text-[#2C1E21] pb-28 lg:pb-16">
      {/* Clean Editorial Header */}
      <header className="sticky top-0 z-30 bg-[#FAF6F1]/92 backdrop-blur-md border-b border-[#EAD9CC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#5E4248] hover:text-[#341118] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#4A1721]" />
            <span className="hidden sm:inline">Beranda</span>
          </a>

          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/');
            }}
            aria-label="YukPlanning"
            className="shrink-0"
          >
            <YukPlanningLogo variant="burgundy" className="h-8 sm:h-9 w-auto" />
          </a>

          {storedSession ? (
            <div className="flex items-center gap-2">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#E7D5C9]">
                <span className="w-6 h-6 rounded-full bg-[#5C1F2B] text-[#F4DDB0] text-[11px] font-bold flex items-center justify-center">
                  {userInitial}
                </span>
                <span className="text-xs font-semibold text-[#341118] max-w-[120px] truncate">
                  {storedSession.user.display_name}
                </span>
              </div>
              <button
                type="button"
                onClick={onLogout}
                title="Keluar"
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold text-[#7A545D] hover:text-[#341118] hover:bg-[#F3E6DE] transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Keluar</span>
              </button>
            </div>
          ) : (
            <a
              href={buildAuthRoute(AUTH_ROUTES.login, {
                nextPath: AUTH_ROUTES.selectService,
                planCodes: effectivePlanCodes,
              })}
              onClick={(e) => {
                e.preventDefault();
                navigateTo(
                  buildAuthRoute(AUTH_ROUTES.login, {
                    nextPath: AUTH_ROUTES.selectService,
                    planCodes: effectivePlanCodes,
                  })
                );
              }}
              className="text-xs font-bold text-[#5C1F2B] hover:text-[#341118] px-3 py-1.5 rounded-full bg-white border border-[#E7D5C9]"
            >
              Masuk
            </a>
          )}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6 sm:pt-9">
        {/* Status Banners for Pending / Full All-in-One / Partial Upgrade Mode */}
        {sessionStatus === 'pending_payment' && pendingOrder && (
          <div className="mb-6 p-4 rounded-2xl bg-[#FFFBEB] border border-[#F5D78E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#78350F]">
                  Kamu punya tagihan yang menunggu pembayaran
                </p>
                <p className="text-xs text-[#92400E] mt-0.5">
                  Invoice{' '}
                  <span className="font-mono font-semibold">{pendingOrder.invoice_number}</span> ·{' '}
                  {formatRupiah(pendingOrder.amount)} masih aktif.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                navigateTo(
                  buildAuthRoute(AUTH_ROUTES.checkout, {
                    waiting: true,
                    planCodes: effectivePlanCodes,
                  })
                )
              }
              className="px-4 py-2.5 rounded-full bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>Lanjutkan Pembayaran</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {ownsAllInOne && storedSession && (
          <div className="mb-6 p-4 sm:p-5 rounded-2xl bg-[#EFF7F1] border border-[#C6E4CD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#226B3B] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#173B23]">
                  Paket All-in-One sudah aktif!
                </p>
                <p className="text-xs text-[#2C5B3C] mt-0.5">
                  Seluruh fitur Wedding Planner, Undangan Digital, dan Digital Guestbook QR sudah
                  terbuka di akunmu.
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isOpeningDashboard}
              onClick={handleProceedToCheckout}
              className="px-4 py-2.5 rounded-full bg-[#246A3C] hover:bg-[#1B532F] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
            >
              {isOpeningDashboard ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <>
                  <span>Buka Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
          </div>
        )}

        {isUpgradeMode && storedSession && (
          <div className="mb-6 p-4 rounded-2xl bg-white border border-[#DEC7A6] shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <span className="w-8 h-8 rounded-full bg-[#FAF1E4] border border-[#E7C893] text-[#8F6327] flex items-center justify-center shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </span>
              <div>
                <p className="text-sm font-bold text-[#341118]">
                  Mode Upgrade &amp; Tambah Layanan
                </p>
                <p className="text-xs text-[#6B5057] mt-0.5 leading-relaxed">
                  Layanan aktif:{' '}
                  <strong className="text-[#341118]">
                    {userEntitlements.map((e) => ENTITLEMENT_LABELS[e] || e).join(', ')}
                  </strong>
                  {upgradeOptions && upgradeOptions.catalog_credit_idr > 0 ? (
                    <>
                      {' '}
                      · Kredit paket{' '}
                      <strong className="text-[#226B3B]">
                        {formatRupiah(upgradeOptions.catalog_credit_idr)}
                      </strong>{' '}
                      otomatis memotong selisih upgrade.
                    </>
                  ) : null}
                </p>
              </div>
            </div>
            <button
              type="button"
              disabled={isOpeningDashboard}
              onClick={() => {
                setIsOpeningDashboard(true);
                void openDashboardWithHandoff(storedSession, paidDashboardUrl).finally(() =>
                  setIsOpeningDashboard(false)
                );
              }}
              className="px-4 py-2 rounded-full bg-[#FAF1ED] hover:bg-[#F3E2DA] border border-[#E2C9BF] text-xs font-bold text-[#5C1F2B] inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>Buka Dashboard</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Editorial Page Title */}
        <div className="max-w-2xl mb-7 sm:mb-8">
          <h1 className="text-[26px] sm:text-[32px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-snug">
            {isUpgradeMode ? 'Upgrade Layanan ' : 'Pilih Layanan '}
            <span className="font-editorial italic font-bold text-[#7A2838]">YukPlanning</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#6B5057] mt-1.5 leading-relaxed">
            {isUpgradeMode
              ? 'Pilih layanan tambahan atau naik ke All-in-One — kamu cukup bayar selisih harga katalog tanpa rugi.'
              : 'Pilih paket All-in-One paling hemat atau gabungkan layanan satuan lintas pilar dalam 1 kali checkout. Sekali bayar untuk 1 acara pernikahan.'}
          </p>
        </div>

        {/* 2-Column Smart Modular Catalog + Cart Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: Catalog Options */}
          <div className="lg:col-span-8 space-y-6">
            {/* Flagship Bundle Card: Paket All-in-One */}
            <div
              role="checkbox"
              aria-checked={isAllInOneSelected}
              aria-disabled={allInOneOwned}
              tabIndex={allInOneOwned ? -1 : 0}
              onClick={() => handleTogglePlan('all_in_one')}
              onKeyDown={(e) => {
                if ((e.key === 'Enter' || e.key === ' ') && !allInOneOwned) {
                  e.preventDefault();
                  handleTogglePlan('all_in_one');
                }
              }}
              className={`relative rounded-[24px] p-5 sm:p-7 transition-all border-2 ${
                allInOneOwned
                  ? 'bg-[#EFF7F1]/80 text-[#173B23] border-[#B6DFC0] cursor-default'
                  : isAllInOneSelected
                    ? 'bg-gradient-to-br from-[#4F1824] via-[#3C111B] to-[#290B12] text-white border-[#C89B54] shadow-[0_24px_56px_-20px_rgba(52,17,24,0.45)] cursor-pointer'
                    : 'bg-white text-[#341118] border-[#E7D6CA] hover:border-[#C89B54] shadow-2xs cursor-pointer'
              }`}
            >
              <div
                className={`flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b ${
                  isAllInOneSelected && !allInOneOwned ? 'border-white/12' : 'border-[#EDE0D6]'
                }`}
              >
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 flex-wrap">
                    {allInOneOwned ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#226B3B] text-white text-[10.5px] font-bold">
                        <Check className="w-3 h-3 stroke-[3]" />
                        <span>Sudah Aktif</span>
                      </span>
                    ) : (
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 border ${
                          isAllInOneSelected
                            ? 'bg-[#E7C893] text-[#341118] border-[#E7C893]'
                            : 'bg-[#FAF6F1] text-transparent border-[#CBB5A9]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                    <span
                      className={`text-[10.5px] font-bold uppercase tracking-[0.18em] ${
                        isAllInOneSelected && !allInOneOwned
                          ? 'text-[#E7C893]'
                          : 'text-[#8F6327]'
                      }`}
                    >
                      {allInOnePlan.badge || 'Paling Hemat · Recommended'}
                    </span>
                  </div>
                  <h2
                    className={`text-[22px] sm:text-[26px] font-serif font-bold leading-tight ${
                      isAllInOneSelected && !allInOneOwned ? 'text-white' : 'text-[#341118]'
                    }`}
                  >
                    {allInOnePlan.name}
                  </h2>
                  <p
                    className={`text-xs sm:text-[13px] leading-relaxed max-w-lg ${
                      isAllInOneSelected && !allInOneOwned
                        ? 'text-[#EAD6DA]/90'
                        : 'text-[#6B5057]'
                    }`}
                  >
                    {allInOnePlan.description}
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  {allInOnePlan.original_price_idr > allInOnePlan.price_idr && (
                    <p
                      className={`text-xs line-through ${
                        isAllInOneSelected && !allInOneOwned
                          ? 'text-[#E5C7CD]/70'
                          : 'text-[#9A7F86]'
                      }`}
                    >
                      {formatRupiah(allInOnePlan.original_price_idr)}
                    </p>
                  )}
                  <p
                    className={`text-[26px] sm:text-[32px] font-serif font-bold tracking-[-0.015em] ${
                      isAllInOneSelected && !allInOneOwned
                        ? 'text-[#F5DEAF]'
                        : 'text-[#4A1721]'
                    }`}
                  >
                    {formatRupiah(allInOnePlan.price_idr)}
                  </p>
                  {isUpgradeMode &&
                  !allInOneOwned &&
                  allInOneUpgradeOpt &&
                  allInOneUpgradeOpt.credit_applied_idr > 0 ? (
                    <p
                      className={`text-[11px] font-bold mt-1 px-2.5 py-0.5 rounded-full inline-block ${
                        isAllInOneSelected
                          ? 'bg-[#E7C893]/20 text-[#F5DEAF]'
                          : 'bg-[#EFF7F1] text-[#226B3B]'
                      }`}
                    >
                      Bayar selisih: {formatRupiah(allInOneUpgradeOpt.payable_amount_idr)}
                    </p>
                  ) : (
                    <p
                      className={`text-[11px] mt-0.5 ${
                        isAllInOneSelected && !allInOneOwned
                          ? 'text-[#EAD6DA]/80'
                          : 'text-[#7F646B]'
                      }`}
                    >
                      Sekali bayar · 1 acara pernikahan
                    </p>
                  )}
                </div>
              </div>

              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                {allInOnePlan.benefits.map((benefit) => (
                  <li
                    key={benefit}
                    className={`flex items-start gap-2.5 text-xs ${
                      isAllInOneSelected && !allInOneOwned
                        ? 'text-[#F3E5E8]/92'
                        : 'text-[#52393F]'
                    }`}
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isAllInOneSelected && !allInOneOwned
                          ? 'text-[#E7C893]'
                          : 'text-[#B48543]'
                      }`}
                    />
                    <span className="leading-relaxed">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* 3 Active Standalone Modular Cards */}
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3.5">
                <h2 className="text-[16px] font-serif font-bold text-[#341118]">
                  Atau Pilih Layanan Satuan
                </h2>
                <span className="text-[11px] font-medium text-[#7A5E64]">
                  Bisa pilih lebih dari 1 pilar dalam 1 checkout
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {activeStandalonePlans.map((plan) => {
                  const Icon = STANDALONE_ICONS[plan.code] || Sparkles;
                  const owned = isPlanOwned(plan);
                  const isSelected = !owned && effectivePlanCodes.includes(plan.code);
                  const includedInSelectedBundle = !owned && isAllInOneSelected;
                  const upgradeOpt = upgradeOptionMap.get(plan.code);

                  return (
                    <div
                      key={plan.code}
                      role="checkbox"
                      aria-checked={isSelected}
                      aria-disabled={owned || ownsAllInOne}
                      tabIndex={owned || ownsAllInOne ? -1 : 0}
                      onClick={() => handleTogglePlan(plan.code)}
                      onKeyDown={(e) => {
                        if ((e.key === 'Enter' || e.key === ' ') && !owned && !ownsAllInOne) {
                          e.preventDefault();
                          handleTogglePlan(plan.code);
                        }
                      }}
                      className={`rounded-2xl p-4 border-2 flex flex-col justify-between transition-all ${
                        owned
                          ? 'bg-[#EFF7F1]/75 border-[#B6DFC0] text-[#173B23] cursor-default'
                          : isSelected
                            ? 'bg-white border-[#6A2330] shadow-[0_14px_34px_-16px_rgba(92,31,43,0.3)] ring-1 ring-[#C89B54]/40 cursor-pointer'
                            : 'bg-white/90 border-[#E8D8CC] hover:border-[#C89B54] text-[#341118] cursor-pointer'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                              owned
                                ? 'bg-[#DFF2E4] text-[#226B3B] border-[#B6DFC0]'
                                : isSelected
                                  ? 'bg-[#5C1F2B] text-[#F4DDB0] border-[#5C1F2B]'
                                  : 'bg-[#FAF3EE] text-[#6A2330] border-[#EAD5CF]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>

                          {owned ? (
                            <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#226B3B] text-white">
                              <Check className="w-2.5 h-2.5 stroke-[3]" />
                              <span>Sudah Aktif</span>
                            </span>
                          ) : (
                            <span
                              className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors ${
                                isSelected
                                  ? 'bg-[#6A2330] border-[#6A2330] text-white'
                                  : 'bg-[#FAF6F1] border-[#D3BEB2] text-transparent'
                              }`}
                            >
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}
                        </div>

                        <h3 className="text-[15.5px] font-serif font-bold leading-snug text-[#341118]">
                          {plan.name}
                        </h3>
                        <p className="text-[11.5px] leading-relaxed mt-1.5 text-[#745960]">
                          {plan.tagline}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-[#F0E4DC] space-y-1.5">
                        {plan.original_price_idr > plan.price_idr && (
                          <p className="text-[10.5px] text-[#9A7F86] line-through leading-none">
                            {formatRupiah(plan.original_price_idr)}
                          </p>
                        )}
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="text-[18px] font-serif font-bold text-[#4A1721]">
                            {formatRupiah(plan.price_idr)}
                          </p>
                          {!owned && (
                            <span
                              className={`text-[10.5px] font-bold ${
                                isSelected ? 'text-[#6A2330]' : 'text-[#8A6D74]'
                              }`}
                            >
                              {isSelected
                                ? 'Dipilih'
                                : includedInSelectedBundle
                                  ? 'Termasuk Bundel'
                                  : '+ Pilih'}
                            </span>
                          )}
                        </div>

                        {isUpgradeMode &&
                          !owned &&
                          upgradeOpt &&
                          upgradeOpt.credit_applied_idr > 0 && (
                            <p className="text-[10.5px] font-bold text-[#226B3B] bg-[#EFF7F1] px-2 py-0.5 rounded-lg inline-block">
                              Selisih upgrade: {formatRupiah(upgradeOpt.payable_amount_idr)}
                            </p>
                          )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Coming Soon Card: YukMoment */}
            {comingSoonPlans.length > 0 && (
              <div className="space-y-3">
                {comingSoonPlans.map((plan) => {
                  const Icon = STANDALONE_ICONS[plan.code] || Camera;
                  return (
                    <div
                      key={plan.code}
                      aria-disabled="true"
                      className="rounded-2xl p-4 sm:p-5 border film-grain-bg border-[#E5A95C]/30 text-[#FAF3EB] flex flex-col sm:flex-row sm:items-center justify-between gap-4 select-none opacity-95"
                    >
                      <div className="flex items-start gap-3.5 min-w-0">
                        <span className="w-10 h-10 rounded-xl flex items-center justify-center border bg-[#2C1E21] text-[#E5A95C] border-[#E5A95C]/35 shrink-0">
                          <Icon className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <h3 className="text-[15.5px] font-serif font-bold text-[#FAF3EB]">
                              {plan.name}
                            </h3>
                            <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-[#E5A95C]/15 text-[#F2C98A] border border-[#E5A95C]/35">
                              Coming Soon
                            </span>
                          </div>
                          <p className="text-xs text-[#D6C3BA] mt-1 leading-relaxed">
                            {plan.description}
                          </p>
                        </div>
                      </div>

                      <a
                        href={buildWaUrl(
                          `Halo Tim YukPlanning, saya tertarik mencoba Early Access layanan ${plan.name}.`
                        )}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/15 border border-[#E5A95C]/35 text-[11px] font-semibold text-[#F2C98A] shrink-0 transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>Early Access</span>
                      </a>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* RIGHT (Desktop Sticky): Smart Modular Cart Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white rounded-[22px] border border-[#E8D7CB] shadow-[0_20px_50px_-24px_rgba(52,17,24,0.18)] p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between pb-3.5 border-b border-[#F1E6DD]">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#6A2330]" />
                  <h2 className="text-[16px] font-serif font-bold text-[#341118]">
                    Keranjang Layanan
                  </h2>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF1ED] text-[#6A2330]">
                  {cartSummary.items.length} Item
                </span>
              </div>

              {/* Celebratory Gold Banner when Auto-Bundled to All-in-One */}
              {effectiveAutoBundle && (
                <div className="p-3 rounded-2xl bg-gradient-to-r from-[#FFF8E7] via-[#FDF2D6] to-[#FFF8E7] border border-[#E4BE74] text-xs text-[#6B4610] flex items-start gap-2 shadow-2xs">
                  <Sparkles className="w-4 h-4 text-[#B87D20] shrink-0 mt-0.5" />
                  <p className="font-bold leading-snug">✨ {effectiveAutoBundle.message}</p>
                </div>
              )}

              {/* Helpful Swap Note (Mutual Exclusion between Basic & Pro) */}
              {swapNote && (
                <div className="p-3 rounded-xl bg-[#FAF4F0] border border-[#E6D1C6] text-[11.5px] text-[#5C3A41] flex items-start justify-between gap-2">
                  <div className="flex items-start gap-2">
                    <Info className="w-3.5 h-3.5 text-[#7A2838] shrink-0 mt-0.5" />
                    <span className="leading-snug">{swapNote}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSwapNote(null)}
                    aria-label="Tutup catatan"
                    className="text-[#8A6D74] hover:text-[#341118] cursor-pointer shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}

              {/* Modular Line Items */}
              <div className="space-y-2.5">
                {cartSummary.items.map((item) => (
                  <div
                    key={item.code}
                    className="p-3.5 rounded-2xl bg-[#FAF6F1] border border-[#ECE0D6] flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#341118]">{item.name}</p>
                      <p className="text-[11px] text-[#7A5E64] mt-0.5 leading-snug">
                        {item.tagline}
                      </p>
                    </div>
                    <div className="text-right shrink-0 flex items-start gap-2">
                      <div>
                        <p className="text-xs font-extrabold text-[#4A1721]">
                          {formatRupiah(item.price_idr)}
                        </p>
                        {item.original_price_idr > item.price_idr && (
                          <p className="text-[10px] text-[#9B8086] line-through">
                            {formatRupiah(item.original_price_idr)}
                          </p>
                        )}
                      </div>
                      {cartSummary.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleRemoveCartItem(item.code)}
                          title={`Hapus ${item.name}`}
                          className="text-[#9A7F86] hover:text-[#B91C1C] p-0.5 cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Subtotal & Upgrade Credit Breakdown */}
              <div className="space-y-2 text-xs pt-1">
                <div className="flex items-center justify-between text-[#6B5057]">
                  <span>Subtotal ({cartSummary.items.length} layanan)</span>
                  <span className="font-semibold text-[#341118]">
                    {formatRupiah(cartSummary.subtotalIdr)}
                  </span>
                </div>

                {cartSummary.savingsIdr > 0 && (
                  <div className="flex items-center justify-between text-[#226B3B]">
                    <span>Hemat dari harga normal</span>
                    <span className="font-bold">− {formatRupiah(cartSummary.savingsIdr)}</span>
                  </div>
                )}

                {isUpgradeMode && creditAppliedIdr > 0 && (
                  <div className="flex items-center justify-between text-[#226B3B] bg-[#EFF7F1] px-2.5 py-1.5 rounded-xl border border-[#C6E4CD]">
                    <span className="font-semibold">Kredit Paket Aktif</span>
                    <span className="font-bold">− {formatRupiah(creditAppliedIdr)}</span>
                  </div>
                )}

                <div className="pt-2.5 border-t border-[#F1E6DD] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#341118]">
                    {isUpgradeMode && creditAppliedIdr > 0
                      ? 'Selisih Bayar Upgrade'
                      : 'Estimasi Total'}
                  </span>
                  <span className="text-[19.5px] font-serif font-bold text-[#4A1721] inline-flex items-center gap-1.5">
                    {isLoadingQuote && <Loader2 className="w-3.5 h-3.5 animate-spin text-[#8A6D74]" />}
                    <span>{formatRupiah(payableTotalIdr)}</span>
                  </span>
                </div>
              </div>

              <button
                type="button"
                disabled={isOpeningDashboard}
                onClick={handleProceedToCheckout}
                className="w-full py-3.5 px-5 rounded-full bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 active:scale-[0.99] text-white text-sm font-bold shadow-[0_14px_30px_-10px_rgba(92,31,43,0.45)] border border-[#C89B54]/35 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {isOpeningDashboard ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <span>{ctaLabelDesktop}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-[11px] text-[#7F646B] text-center flex items-center justify-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-[#C89B54] shrink-0" />
                <span>Kode promo bisa dimasukkan di halaman pembayaran</span>
              </p>
            </div>
          </aside>
        </div>
      </main>

      {/* Mobile Fixed Bottom Cart Bar (< lg) */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/96 backdrop-blur-md border-t border-[#E6D5C8] px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] shadow-[0_-10px_30px_-12px_rgba(52,17,24,0.18)]">
        <div className="max-w-md mx-auto flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10.5px] font-semibold text-[#7A5E64] truncate">
              {cartSummary.items.length > 1
                ? `${cartSummary.items.length} Layanan Dipilih`
                : cartSummary.items[0]?.short_name || 'All-in-One'}
              {isUpgradeMode && creditAppliedIdr > 0 ? ' · Selisih Upgrade' : ''}
            </p>
            <p className="text-[17.5px] font-serif font-bold text-[#341118] leading-tight">
              {formatRupiah(payableTotalIdr)}
            </p>
          </div>
          <button
            type="button"
            disabled={isOpeningDashboard}
            onClick={handleProceedToCheckout}
            className="px-5 py-3 rounded-full bg-gradient-to-b from-[#6A2330] to-[#4A1721] text-white text-xs font-bold shadow-md inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
          >
            <span>{ctaLabelMobile}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
