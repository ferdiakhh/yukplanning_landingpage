import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ArrowRight,
  Lock,
  BookOpen,
  Mail,
  QrCode,
  Camera,
  Clock,
  Sparkles,
  ShoppingBag,
} from 'lucide-react';
import { API_BASE_URL, SUPPORT_WHATSAPP } from '../config/env';
import {
  DEFAULT_PUBLIC_PLANS,
  getPublicPlan,
  PublicServicePlan,
  ServicePlanCode,
} from '../config/catalog';
import { AUTH_ROUTES, navigateTo, SERVICE_ROUTES } from '../utils/navigation';
import { fetchPublicCatalog, formatRupiah } from '../utils/onboardingSession';
import { Reveal, StaggerGroup, StaggerItem } from './MotionReveal';

interface PricingProps {
  catalogPlans?: PublicServicePlan[];
  onSelectPlan: (planName: string, planCode?: ServicePlanCode) => void;
  onSelectPlanCodes?: (planCodes: ServicePlanCode[]) => void;
  maintenanceMode?: boolean;
  supportWhatsapp?: string;
}

interface StandaloneCardConfig {
  code: 'wedding_planner' | 'undangan_digital' | 'undangan_digital_pro';
  eyebrow: string;
  ctaLabel: string;
  extraBadge?: string;
  icon: React.ComponentType<{ className?: string }>;
  detailRoute: string;
  theme: {
    cardClass: string;
    iconClass: string;
    eyebrowClass: string;
    badgeClass: string;
    priceClass: string;
    checkBgClass: string;
    ctaClass: string;
  };
}

const STANDALONE_CARDS: StandaloneCardConfig[] = [
  {
    code: 'wedding_planner',
    eyebrow: 'Satuan · 01',
    ctaLabel: 'Pilih Wedding Planner',
    icon: BookOpen,
    detailRoute: SERVICE_ROUTES['wedding-planner'],
    theme: {
      cardClass:
        'bg-gradient-to-b from-[#FCF7F5] to-[#F8EFEA] border-[#EAD7CE] hover:border-[#C89B54]/80',
      iconClass: 'bg-white text-[#6A2330] border-[#ECD5CF]',
      eyebrowClass: 'text-[#8C3442]',
      badgeClass: 'bg-[#F8EAEB] text-[#6A2330] border-[#E7C6CB]',
      priceClass: 'text-[#341118]',
      checkBgClass: 'bg-[#6A2330]/10 text-[#6A2330]',
      ctaClass:
        'bg-white hover:bg-[#4F1824] text-[#4F1824] hover:text-white border-[#DEC3BA] hover:border-[#4F1824]',
    },
  },
  {
    code: 'undangan_digital',
    eyebrow: 'Satuan · 02',
    ctaLabel: 'Pilih Undangan Digital',
    icon: Mail,
    detailRoute: SERVICE_ROUTES['undangan-digital'],
    theme: {
      cardClass:
        'bg-gradient-to-b from-[#FBF9F5] to-[#F5EFE6] border-[#E6DAC9] hover:border-[#C89B54]/80',
      iconClass: 'bg-white text-[#7A542B] border-[#E6D5BF]',
      eyebrowClass: 'text-[#8A6136]',
      badgeClass: 'bg-[#F6ECDE] text-[#7A542B] border-[#E5D0B5]',
      priceClass: 'text-[#341118]',
      checkBgClass: 'bg-[#C89B54]/15 text-[#7A542B]',
      ctaClass:
        'bg-white hover:bg-[#4F1824] text-[#4F1824] hover:text-white border-[#DFCCB6] hover:border-[#4F1824]',
    },
  },
  {
    code: 'undangan_digital_pro',
    eyebrow: 'Satuan · 03',
    ctaLabel: 'Pilih Undangan Pro',
    extraBadge: 'Termasuk QR Guestbook & Pager Ayu',
    icon: QrCode,
    detailRoute: SERVICE_ROUTES['undangan-digital'],
    theme: {
      cardClass:
        'bg-gradient-to-b from-[#F4F8F5] to-[#EAF2ED] border-[#CEE0D5] hover:border-[#5D8F72]',
      iconClass: 'bg-white text-[#245038] border-[#C8DDD0]',
      eyebrowClass: 'text-[#245038]',
      badgeClass: 'bg-[#E1F0E6] text-[#1E4731] border-[#BDD9C7]',
      priceClass: 'text-[#182E23]',
      checkBgClass: 'bg-[#245038]/12 text-[#245038]',
      ctaClass:
        'bg-[#244E3A] hover:bg-[#1B3C2C] text-white border-[#244E3A] shadow-[0_10px_24px_-12px_rgba(36,78,58,0.55)]',
    },
  },
];

export const Pricing: React.FC<PricingProps> = ({
  catalogPlans,
  onSelectPlan,
  onSelectPlanCodes,
  maintenanceMode = false,
  supportWhatsapp,
}) => {
  const [fetchedPlans, setFetchedPlans] = useState<PublicServicePlan[]>(DEFAULT_PUBLIC_PLANS);
  const [announcementBanner, setAnnouncementBanner] = useState<string>('');

  const hasPropPlans = Boolean(catalogPlans && catalogPlans.length > 0);
  const plans = useMemo(
    () => (hasPropPlans && catalogPlans ? catalogPlans : fetchedPlans),
    [hasPropPlans, catalogPlans, fetchedPlans]
  );

  useEffect(() => {
    let active = true;

    if (!hasPropPlans) {
      fetchPublicCatalog()
        .then((result) => {
          if (active && result.length > 0) {
            setFetchedPlans(result);
          }
        })
        .catch(() => {});
    }

    fetch(`${API_BASE_URL}/public/app-config`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        if (typeof json.data.announcement_banner === 'string') {
          setAnnouncementBanner(json.data.announcement_banner.trim());
        }
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [hasPropPlans]);

  const allInOnePlan = getPublicPlan('all_in_one', plans);
  const yukMomentPlan = getPublicPlan('yukmoment', plans);

  const cleanPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
  const yukMomentWaUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        'Halo Tim YukPlanning! Saya tertarik mendaftar Early Access layanan YukMoment (Digital Disposable Camera).'
      )}`
    : SERVICE_ROUTES['moment-camera'];

  const handlePlanSelect = (plan: PublicServicePlan) => {
    if (maintenanceMode || !plan.is_available || plan.is_coming_soon) return;
    if (onSelectPlanCodes) {
      onSelectPlanCodes([plan.code]);
      return;
    }
    onSelectPlan(plan.name, plan.code);
  };

  const allInOneDisabled = maintenanceMode || !allInOnePlan.is_available;
  const allInOneShowStrike = allInOnePlan.original_price_idr > allInOnePlan.price_idr;

  return (
    <section
      id="harga"
      className="py-16 sm:py-20 lg:py-24 bg-white border-t border-[#EFE3D8]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Editorial Header */}
        <Reveal y={20} className="text-center max-w-2xl mx-auto mb-9 sm:mb-12">
          <h2 className="text-[26px] sm:text-[38px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.18]">
            Pilihan Paket{' '}
            <span className="font-editorial italic font-bold text-[#7A2838]">
              YukPlanning
            </span>
          </h2>
          <p className="mt-2.5 text-sm sm:text-[15.5px] text-[#6B5057] leading-relaxed">
            Aktifkan Paket All-in-One untuk seluruh ekosistem pernikahanmu, atau pilih layanan
            satuan yang paling kamu butuhkan sekarang.
          </p>
          {announcementBanner && (
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF0F2] border border-[#F2CFD6] text-xs font-semibold text-[#5C1F2B]">
              <Sparkles className="w-3.5 h-3.5 text-[#C89B54]" />
              <span>{announcementBanner}</span>
            </div>
          )}
        </Reveal>

        {/* 1. FLAGSHIP HERO CARD (Top / Highlighted): Paket All-in-One */}
        <Reveal
          y={24}
          scale={0.99}
          duration={0.78}
          className="relative rounded-[28px] bg-gradient-to-br from-[#521A26] via-[#3E131D] to-[#2B0C13] text-white border border-[#C89B54]/45 shadow-[0_28px_64px_-22px_rgba(52,17,24,0.44)] overflow-hidden p-6 sm:p-8 lg:p-10"
        >
          {/* Ambient Champagne Glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(ellipse 60% 55% at 88% 8%, rgba(231, 200, 147, 0.16) 0%, transparent 65%)',
            }}
          />

          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
            {/* Left: Identity & Highlights */}
            <div className="lg:col-span-7 space-y-5">
              <div>
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7C893]/15 border border-[#E7C893]/40 text-[10.5px] font-bold uppercase tracking-[0.18em] text-[#F4DDB0]">
                  <Sparkles className="w-3 h-3 text-[#E7C893]" />
                  <span>Paling Hemat · Rekomendasi</span>
                </span>
                <h3 className="mt-3 text-[28px] sm:text-[34px] font-serif font-bold text-white leading-tight">
                  {allInOnePlan.name}
                </h3>
                <p className="text-xs sm:text-[14.5px] text-[#E6CDD2] mt-1.5 max-w-xl leading-relaxed">
                  {allInOnePlan.description}
                </p>
              </div>

              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3 pt-1">
                {allInOnePlan.benefits.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2.5 text-xs sm:text-[13.5px] text-[#F7EAEB] leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#E7C893]/20 border border-[#E7C893]/45 text-[#F9E3B8] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: Price Box & Primary CTA */}
            <div className="lg:col-span-5 bg-white/[0.06] backdrop-blur-xs rounded-[22px] border border-[#E7C893]/28 p-6 sm:p-7 flex flex-col justify-between gap-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E7C893]">
                  Wedding Planner + Undangan Digital Pro
                </p>
                <div className="mt-2.5 flex items-baseline gap-3 flex-wrap">
                  <span className="text-[34px] sm:text-[42px] font-serif font-bold text-[#F9E3B8] tracking-[-0.015em] leading-none">
                    {formatRupiah(allInOnePlan.price_idr)}
                  </span>
                  {allInOneShowStrike && (
                    <span className="text-sm text-[#D3ACB4] line-through">
                      {formatRupiah(allInOnePlan.original_price_idr)}
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#E5C8CE] mt-2">
                  Sekali bayar untuk 1 acara pernikahan · Tanpa tagihan bulanan
                </p>
              </div>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={() => handlePlanSelect(allInOnePlan)}
                  disabled={allInOneDisabled}
                  className={`w-full py-4 px-6 rounded-xl text-sm font-extrabold shadow-xl transition-all flex items-center justify-center gap-2 ${
                    allInOneDisabled
                      ? 'bg-white/20 text-white/75 cursor-not-allowed'
                      : 'animate-shimmer bg-gradient-to-r from-[#E7C893] via-[#F4DDB0] to-[#DFB97A] hover:brightness-105 text-[#341118] cursor-pointer active:scale-[0.99]'
                  }`}
                >
                  {maintenanceMode ? (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Pembelian Ditutup Sementara</span>
                    </>
                  ) : !allInOnePlan.is_available ? (
                    <>
                      <Lock className="w-4 h-4" />
                      <span>Sementara Tidak Tersedia</span>
                    </>
                  ) : (
                    <>
                      <span>Aktifkan All-in-One</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                <p className="text-center text-[11px] text-[#D7B6BD]">
                  Pembayaran resmi Midtrans (QRIS, Virtual Account, GoPay &amp; ShopeePay)
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* 2. 3 STANDALONE SERVICE CARDS (3-Column Grid below) */}
        <StaggerGroup
          stagger={0.09}
          delayChildren={0.08}
          className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 items-stretch"
        >
          {STANDALONE_CARDS.map((card) => {
            const plan = getPublicPlan(card.code, plans);
            const Icon = card.icon;
            const { theme } = card;
            const showStrike = plan.original_price_idr > plan.price_idr;
            const isDisabled = maintenanceMode || !plan.is_available || plan.is_coming_soon;

            return (
              <StaggerItem
                key={card.code}
                y={22}
                className={`rounded-[24px] border p-6 sm:p-7 shadow-[0_14px_34px_-24px_rgba(36,14,20,0.22)] transition-all duration-300 flex flex-col justify-between gap-6 ${theme.cardClass}`}
              >
                <div className="space-y-4">
                  {/* Top Row: Icon + Eyebrow */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${theme.iconClass}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span
                        className={`text-[10.5px] font-bold uppercase tracking-[0.18em] ${theme.eyebrowClass}`}
                      >
                        {card.eyebrow}
                      </span>
                    </div>

                    <a
                      href={card.detailRoute}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo(card.detailRoute);
                      }}
                      className="text-[11px] font-semibold text-[#7A5B62] hover:text-[#341118] underline decoration-[#C89B54]/60 underline-offset-4 transition-colors"
                    >
                      Detail
                    </a>
                  </div>

                  {/* Title & Optional Highlight Badge */}
                  <div>
                    <h3 className="text-[21px] sm:text-[22px] font-serif font-bold text-[#341118] leading-snug">
                      {plan.name}
                    </h3>
                    {card.extraBadge && (
                      <span
                        className={`mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10.5px] font-bold ${theme.badgeClass}`}
                      >
                        <Sparkles className="w-3 h-3" />
                        <span>{card.extraBadge}</span>
                      </span>
                    )}
                    <p className="text-xs sm:text-[13px] text-[#664A51] mt-2 leading-relaxed">
                      {plan.tagline}
                    </p>
                  </div>

                  {/* Live Price & Strikethrough */}
                  <div className="pt-2 pb-4 border-b border-black/8">
                    <div className="flex items-baseline gap-2.5 flex-wrap">
                      <span
                        className={`text-[28px] sm:text-[31px] font-serif font-bold tracking-[-0.015em] leading-none ${theme.priceClass}`}
                      >
                        {formatRupiah(plan.price_idr)}
                      </span>
                      {showStrike && (
                        <span className="text-xs text-[#9C7D84] line-through">
                          {formatRupiah(plan.original_price_idr)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-[#7D6067] mt-1.5">
                      Sekali bayar · 1 acara pernikahan
                    </p>
                  </div>

                  {/* Benefits */}
                  <ul className="space-y-2.5">
                    {plan.benefits.map((benefit) => (
                      <li
                        key={benefit}
                        className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#4C3238] leading-relaxed"
                      >
                        <span
                          className={`w-4 h-4 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${theme.checkBgClass}`}
                        >
                          <Check className="w-2.5 h-2.5 stroke-[2.6]" />
                        </span>
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Direct Action CTA */}
                <button
                  type="button"
                  onClick={() => handlePlanSelect(plan)}
                  disabled={isDisabled}
                  className={`w-full py-3.5 px-5 rounded-xl border text-xs sm:text-[13.5px] font-bold transition-all flex items-center justify-center gap-2 ${
                    isDisabled
                      ? 'bg-[#EAE2DE] text-[#8E797E] border-[#DDD2CC] cursor-not-allowed'
                      : `${theme.ctaClass} cursor-pointer active:scale-[0.99]`
                  }`}
                >
                  {isDisabled ? (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      <span>
                        {maintenanceMode ? 'Ditutup Sementara' : 'Sementara Tidak Tersedia'}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>{card.ctaLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </>
                  )}
                </button>
              </StaggerItem>
            );
          })}
        </StaggerGroup>

        {/* Sleek Smart Cart & Upgrade Difference Note */}
        <Reveal
          y={14}
          className="mt-6 rounded-2xl bg-[#FAF6F1] border border-[#EAE0D5] px-5 py-3.5 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left"
        >
          <div className="flex items-center gap-2.5 text-xs sm:text-[13.5px] text-[#5C3D44]">
            <span className="w-7 h-7 rounded-full bg-[#4F1824]/10 text-[#4F1824] flex items-center justify-center shrink-0">
              <ShoppingBag className="w-3.5 h-3.5" />
            </span>
            <span>
              Bisa gabung layanan di <strong className="text-[#341118]">Keranjang Pintar</strong>{' '}
              atau upgrade kapan saja cukup bayar selisih.
            </span>
          </div>

          <a
            href={AUTH_ROUTES.selectService}
            onClick={(e) => {
              e.preventDefault();
              navigateTo(AUTH_ROUTES.selectService);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4F1824] hover:text-[#341118] whitespace-nowrap shrink-0"
          >
            <span className="border-b border-[#C89B54] pb-0.5">Buka Keranjang Pintar</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </a>
        </Reveal>

        {/* 3. COMING SOON STRIP/CARD BELOW: YukMoment */}
        <Reveal
          y={18}
          className="mt-5 rounded-[22px] film-grain-bg border border-[#E5A95C]/35 p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-[0_18px_40px_-24px_rgba(32,12,18,0.45)]"
        >
          <div className="flex items-start sm:items-center gap-4">
            <span className="w-11 h-11 rounded-xl bg-[#2C1E21] text-[#E5A95C] border border-[#E5A95C]/40 flex items-center justify-center shrink-0">
              <Camera className="w-5 h-5" />
            </span>
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h3 className="text-[18px] sm:text-[20px] font-serif font-bold text-[#FAF3EB]">
                  {yukMomentPlan.name} — Digital Disposable Camera
                </h3>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#E5A95C]/20 border border-[#E5A95C]/45 text-[10.5px] font-bold uppercase tracking-wider text-[#F5CB86]">
                  <Clock className="w-3 h-3" />
                  <span>Coming Soon · Early Access</span>
                </span>
              </div>
              <p className="text-xs sm:text-[13.5px] text-[#D6C3BA] mt-1 leading-relaxed max-w-2xl">
                {yukMomentPlan.description}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <a
              href={SERVICE_ROUTES['moment-camera']}
              onClick={(e) => {
                e.preventDefault();
                navigateTo(SERVICE_ROUTES['moment-camera']);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#E5A95C]/18 hover:bg-[#E5A95C]/28 text-[#F5CB86] border border-[#E5A95C]/45 text-xs font-bold transition-colors whitespace-nowrap"
            >
              <span>Lihat YukMoment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
            {cleanPhone && (
              <a
                href={yukMomentWaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-white/8 hover:bg-white/15 text-[#FAF3EB] border border-white/20 text-xs font-semibold transition-colors whitespace-nowrap"
              >
                <span>Daftar Early Access</span>
              </a>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
};
