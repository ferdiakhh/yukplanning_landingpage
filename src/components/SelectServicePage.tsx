import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Camera,
  Check,
  CheckCircle2,
  Clock,
  Loader2,
  LogOut,
  MessageCircle,
  QrCode,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
} from 'lucide-react';
import { API_BASE_URL, SUPPORT_WHATSAPP } from '../config/env';
import {
  DEFAULT_PLAN_CODE,
  SERVICE_CATALOG,
  ServiceCatalogItem,
  ServicePlanCode,
  getCatalogItem,
  resolveAvailablePlanCode,
} from '../config/catalog';
import {
  LandingSessionStatus,
  OrderStatusData,
  StoredSession,
  formatRupiah,
  openDashboardWithHandoff,
} from '../utils/onboardingSession';
import { AUTH_ROUTES, buildAuthRoute, navigateTo } from '../utils/navigation';
import { YukPlanningLogo } from './YukPlanningLogo';

interface SelectServicePageProps {
  initialPlanCode?: ServicePlanCode;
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
  undangan_qr: QrCode,
  yukmoment: Camera,
};

export const SelectServicePage: React.FC<SelectServicePageProps> = ({
  initialPlanCode,
  basePrice: initialBasePrice = 40000,
  originalPrice: initialOriginalPrice = 149000,
  sessionStatus,
  storedSession,
  pendingOrder,
  paidDashboardUrl,
  supportWhatsapp,
  onLogout,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<ServicePlanCode>(() =>
    resolveAvailablePlanCode(initialPlanCode)
  );
  const [basePrice, setBasePrice] = useState<number>(initialBasePrice);
  const [originalPrice, setOriginalPrice] = useState<number>(initialOriginalPrice);
  const [isOpeningDashboard, setIsOpeningDashboard] = useState(false);

  // Guard: unverified user must finish Email OTP first on /daftar
  useEffect(() => {
    if (sessionStatus === 'unverified') {
      navigateTo(
        buildAuthRoute(AUTH_ROUTES.register, {
          nextPath: AUTH_ROUTES.selectService,
          planCode: selectedPlan,
        })
      );
    }
  }, [sessionStatus, selectedPlan]);

  // Keep dynamic pricing synced from backend config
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
    return () => {
      active = false;
    };
  }, []);

  const allInOne = getCatalogItem(DEFAULT_PLAN_CODE);
  const standaloneItems = SERVICE_CATALOG.filter((item) => item.code !== DEFAULT_PLAN_CODE);
  const activeItem: ServiceCatalogItem = getCatalogItem(selectedPlan);
  const savings = Math.max(0, originalPrice - basePrice);

  const cleanPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
  const buildWaUrl = (msg: string) =>
    cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}` : '/#faq';

  const handleProceedToCheckout = () => {
    if (sessionStatus === 'active' && storedSession) {
      setIsOpeningDashboard(true);
      void openDashboardWithHandoff(storedSession, paidDashboardUrl).finally(() =>
        setIsOpeningDashboard(false)
      );
      return;
    }

    if (sessionStatus === 'pending_payment' && pendingOrder) {
      navigateTo(buildAuthRoute(AUTH_ROUTES.checkout, { waiting: true, planCode: selectedPlan }));
      return;
    }

    if (sessionStatus === 'guest' || sessionStatus === 'unverified') {
      navigateTo(
        buildAuthRoute(AUTH_ROUTES.register, {
          nextPath: AUTH_ROUTES.checkout,
          planCode: selectedPlan,
        })
      );
      return;
    }

    navigateTo(buildAuthRoute(AUTH_ROUTES.checkout, { planCode: selectedPlan }));
  };

  const userInitial = (storedSession?.user.display_name || storedSession?.user.email || 'Y')
    .trim()
    .charAt(0)
    .toUpperCase();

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
              href={buildAuthRoute(AUTH_ROUTES.login, { nextPath: AUTH_ROUTES.selectService })}
              onClick={(e) => {
                e.preventDefault();
                navigateTo(
                  buildAuthRoute(AUTH_ROUTES.login, { nextPath: AUTH_ROUTES.selectService })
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
        {/* Status Banners for Pending / Already Active Users */}
        {sessionStatus === 'pending_payment' && pendingOrder && (
          <div className="mb-6 p-4 rounded-2xl bg-[#FFFBEB] border border-[#F5D78E] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <Clock className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#78350F]">
                  Kamu punya tagihan yang menunggu pembayaran
                </p>
                <p className="text-xs text-[#92400E] mt-0.5">
                  Invoice <span className="font-mono font-semibold">{pendingOrder.invoice_number}</span>{' '}
                  · {formatRupiah(pendingOrder.amount)} masih aktif.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                navigateTo(buildAuthRoute(AUTH_ROUTES.checkout, { waiting: true, planCode: selectedPlan }))
              }
              className="px-4 py-2.5 rounded-full bg-[#B45309] hover:bg-[#92400E] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>Lanjutkan Pembayaran</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {sessionStatus === 'active' && storedSession && (
          <div className="mb-6 p-4 rounded-2xl bg-[#EFF7F1] border border-[#C6E4CD] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-[#226B3B] shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-bold text-[#173B23]">
                  Paket All-in-One Lifetime sudah aktif di akunmu!
                </p>
                <p className="text-xs text-[#2C5B3C] mt-0.5">
                  Kamu tidak perlu membeli ulang — langsung masuk ke ruang persiapan pernikahanmu.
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

        {/* Editorial Page Title */}
        <div className="max-w-2xl mb-7 sm:mb-8">
          <h1 className="text-[26px] sm:text-[32px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-snug">
            Pilih Layanan{' '}
            <span className="font-editorial italic font-bold text-[#7A2838]">YukPlanning</span>
          </h1>
          <p className="text-xs sm:text-sm text-[#6B5057] mt-1.5 leading-relaxed">
            Saat ini paket <strong>All-in-One Lifetime</strong> sudah langsung tersedia untuk
            aktivasi mandiri. Pembelian layanan satuan akan segera menyusul.
          </p>
        </div>

        {/* 2-Column Modular Catalog + Cart Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          {/* LEFT: Catalog Options */}
          <div className="lg:col-span-8 space-y-6">
            {/* Available Flagship Card: All-in-One Lifetime */}
            <div
              role="radio"
              aria-checked={selectedPlan === allInOne.code}
              tabIndex={0}
              onClick={() => setSelectedPlan(allInOne.code)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  setSelectedPlan(allInOne.code);
                }
              }}
              className={`relative rounded-[24px] p-5 sm:p-7 transition-all cursor-pointer border-2 ${
                selectedPlan === allInOne.code
                  ? 'bg-gradient-to-br from-[#4F1824] via-[#3C111B] to-[#290B12] text-white border-[#C89B54] shadow-[0_24px_56px_-20px_rgba(52,17,24,0.45)]'
                  : 'bg-white text-[#341118] border-[#E7D6CA] hover:border-[#C89B54]'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-white/12">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#E7C893] text-[#341118] flex items-center justify-center shrink-0">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </span>
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#E7C893]">
                      {allInOne.badge}
                    </span>
                  </div>
                  <h2 className="text-[22px] sm:text-[26px] font-serif font-bold text-white leading-tight">
                    {allInOne.name}
                  </h2>
                  <p className="text-xs sm:text-[13px] text-[#EAD6DA]/90 leading-relaxed max-w-lg">
                    {allInOne.description}
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  {originalPrice > basePrice && (
                    <p className="text-xs text-[#E5C7CD]/70 line-through">
                      {formatRupiah(originalPrice)}
                    </p>
                  )}
                  <p className="text-[26px] sm:text-[32px] font-serif font-bold text-[#F5DEAF] tracking-[-0.015em]">
                    {formatRupiah(basePrice)}
                  </p>
                  <p className="text-[11px] text-[#EAD6DA]/80 mt-0.5">Sekali bayar selamanya</p>
                </div>
              </div>

              <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
                {allInOne.benefits.map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2.5 text-xs text-[#F3E5E8]/92">
                    <CheckCircle2 className="w-4 h-4 text-[#E7C893] shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Modular Standalone Catalog Preview (Coming Soon / Segera Hadir) */}
            <div>
              <div className="flex items-center justify-between mb-3.5">
                <h2 className="text-[16px] font-serif font-bold text-[#341118]">
                  Layanan Satuan
                </h2>
                <span className="text-[11px] font-medium text-[#8A6D74]">
                  Checkout satuan segera tersedia
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {standaloneItems.map((item) => {
                  const Icon = STANDALONE_ICONS[item.code];
                  const isDarkMoment = item.code === 'yukmoment';
                  return (
                    <div
                      key={item.code}
                      aria-disabled="true"
                      className={`rounded-2xl p-4 border flex flex-col justify-between select-none ${
                        isDarkMoment
                          ? 'film-grain-bg border-[#E5A95C]/30 text-[#FAF3EB]'
                          : 'bg-white/75 border-[#E8D8CC] text-[#341118]'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <span
                            className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                              isDarkMoment
                                ? 'bg-[#2C1E21] text-[#E5A95C] border-[#E5A95C]/35'
                                : 'bg-[#FAF3EE] text-[#6A2330] border-[#EAD5CF]'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <span
                            className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                              isDarkMoment
                                ? 'bg-[#E5A95C]/15 text-[#F2C98A] border-[#E5A95C]/35'
                                : 'bg-[#F5EFEA] text-[#7F646B] border-[#E5D7C8]'
                            }`}
                          >
                            {item.badge}
                          </span>
                        </div>

                        <h3
                          className={`text-[15.5px] font-serif font-bold leading-snug ${
                            isDarkMoment ? 'text-[#FAF3EB]' : 'text-[#341118]'
                          }`}
                        >
                          {item.name}
                        </h3>
                        <p
                          className={`text-[11.5px] leading-relaxed mt-1.5 ${
                            isDarkMoment ? 'text-[#D6C3BA]' : 'text-[#745960]'
                          }`}
                        >
                          {item.description}
                        </p>
                      </div>

                      <div className="mt-4 pt-3 border-t border-current/10">
                        {item.isComingSoon ? (
                          <span className="text-[11px] font-semibold text-[#E5A95C]/85">
                            Coming Soon
                          </span>
                        ) : item.waInquiryMessage ? (
                          <a
                            href={buildWaUrl(item.waInquiryMessage)}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#6A2330] hover:underline"
                          >
                            <MessageCircle className="w-3.5 h-3.5" />
                            <span>Tanya via WhatsApp</span>
                          </a>
                        ) : null}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* RIGHT (Desktop Sticky): Modular Cart Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24">
            <div className="bg-white rounded-[22px] border border-[#E8D7CB] shadow-[0_20px_50px_-24px_rgba(52,17,24,0.18)] p-5 sm:p-6 space-y-5">
              <div className="flex items-center justify-between pb-3.5 border-b border-[#F1E6DD]">
                <div className="flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-[#6A2330]" />
                  <h2 className="text-[16px] font-serif font-bold text-[#341118]">
                    Keranjang Layanan
                  </h2>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#FAF1ED] text-[#6A2330]">
                  1 Item
                </span>
              </div>

              {/* Modular Line Item */}
              <div className="p-3.5 rounded-2xl bg-[#FAF6F1] border border-[#ECE0D6] flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#341118]">{activeItem.name}</p>
                  <p className="text-[11px] text-[#7A5E64] mt-0.5">{activeItem.tagline}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-extrabold text-[#4A1721]">
                    {formatRupiah(basePrice)}
                  </p>
                  {originalPrice > basePrice && (
                    <p className="text-[10px] text-[#9B8086] line-through">
                      {formatRupiah(originalPrice)}
                    </p>
                  )}
                </div>
              </div>

              {/* Subtotal Breakdown */}
              <div className="space-y-2 text-xs">
                <div className="flex items-center justify-between text-[#6B5057]">
                  <span>Subtotal (1 layanan)</span>
                  <span className="font-semibold text-[#341118]">{formatRupiah(basePrice)}</span>
                </div>
                {savings > 0 && (
                  <div className="flex items-center justify-between text-[#226B3B]">
                    <span>Hemat promo peluncuran</span>
                    <span className="font-bold">− {formatRupiah(savings)}</span>
                  </div>
                )}
                <div className="pt-2.5 border-t border-[#F1E6DD] flex items-center justify-between">
                  <span className="text-xs font-bold text-[#341118]">Estimasi Total</span>
                  <span className="text-[19.5px] font-serif font-bold text-[#4A1721]">
                    {formatRupiah(basePrice)}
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
                    <span>
                      {sessionStatus === 'active'
                        ? 'Masuk ke Dashboard'
                        : sessionStatus === 'guest'
                          ? 'Daftar & Lanjut Bayar'
                          : 'Lanjut ke Pembayaran'}
                    </span>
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
              {activeItem.shortName}
            </p>
            <p className="text-[17.5px] font-serif font-bold text-[#341118] leading-tight">
              {formatRupiah(basePrice)}
            </p>
          </div>
          <button
            type="button"
            disabled={isOpeningDashboard}
            onClick={handleProceedToCheckout}
            className="px-5 py-3 rounded-full bg-gradient-to-b from-[#6A2330] to-[#4A1721] text-white text-xs font-bold shadow-md inline-flex items-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
          >
            <span>
              {sessionStatus === 'active'
                ? 'Buka Dashboard'
                : sessionStatus === 'guest'
                  ? 'Daftar & Bayar'
                  : 'Lanjut Bayar'}
            </span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
