import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  QrCode,
  Sparkles,
} from 'lucide-react';
import { WeddingPlannerShowcase } from './WeddingPlannerShowcase';
import { WeddingPlannerHeroMockup } from './WeddingPlannerHeroMockup';
import { PillarInvitationQr } from './PillarInvitationQr';
import { PillarDisposableCamera } from './PillarDisposableCamera';
import { CtaBanner } from './CtaBanner';
import { Reveal } from './MotionReveal';
import { SUPPORT_WHATSAPP } from '../config/env';
import {
  DEFAULT_PUBLIC_PLANS,
  getPublicPlan,
  PublicServicePlan,
  ServicePlanCode,
} from '../config/catalog';
import { formatRupiah, LandingSessionStatus } from '../utils/onboardingSession';
import {
  AUTH_ROUTES,
  buildAuthRoute,
  navigateTo,
  SERVICE_ROUTES,
  ServiceSlug,
} from '../utils/navigation';

interface ServiceDetailPageProps {
  slug: ServiceSlug;
  basePrice: number;
  originalPrice?: number;
  catalogPlans?: PublicServicePlan[];
  sessionStatus: LandingSessionStatus;
  supportWhatsapp?: string;
  onOpenModal: () => void;
  onSelectPlanCode?: (planCode: ServicePlanCode) => void;
  onOpenDashboard: () => void;
}

interface ServiceMeta {
  slug: ServiceSlug;
  number: string;
  shortName: string;
  eyebrow: string;
  status: string;
  statusClass: string;
  title: string;
  titleItalic: string;
  description: string;
  highlights: string[];
  mockupImage: string;
  mockupAlt: string;
  photoPreview: string;
  shortSummary: string;
  waMessage: string;
  isDarkTheme?: boolean;
}

const SERVICE_META: Record<ServiceSlug, ServiceMeta> = {
  'wedding-planner': {
    slug: 'wedding-planner',
    number: '01',
    shortName: 'Wedding Planner',
    eyebrow: 'Layanan 01 · Persiapan Pra-Nikah',
    status: 'Siap Digunakan',
    statusClass: 'bg-[#F8EAEB] text-[#5C1F2B] border-[#E7C6CB]',
    title: 'Wedding Planner',
    titleItalic: 'Kolaboratif Berdua',
    description:
      'Semua rencana finansial dan persiapan pernikahan dalam satu ruang elegan: tabungan komitmen berdua, pagu anggaran & jadwal DP vendor, 112 checklist persiapan, hingga daftar seserahan.',
    highlights: [
      'Sinkron real-time di akun calon pengantin pria & wanita',
      'Tersedia di Web Dashboard & Aplikasi Android',
      'Bisa dibeli satuan atau bundel All-in-One, upgrade kapan saja bayar selisih',
    ],
    mockupImage: '/images/mockup_wedding_planner.webp',
    mockupAlt: 'Mockup Wedding Planner YukPlanning di laptop dan smartphone',
    photoPreview: '/images/hero_wedding_planning.webp',
    shortSummary: 'Tabungan komitmen berdua, anggaran & DP vendor, 112 checklist, dan seserahan.',
    waMessage:
      'Halo Tim YukPlanning! Saya ingin bertanya tentang layanan Wedding Planner.',
  },
  'undangan-digital': {
    slug: 'undangan-digital',
    number: '02',
    shortName: 'Undangan Digital & Buku Tamu QR',
    eyebrow: 'Layanan 02 · Menjelang & Hari-H',
    status: 'Basic & Pro Tersedia',
    statusClass: 'bg-[#E9F3EC] text-[#235237] border-[#C1DFCA]',
    title: 'Undangan Digital &',
    titleItalic: 'Buku Tamu QR',
    description:
      'Pilih Undangan Digital Basic untuk publikasi undangan web & RSVP, atau Undangan Digital Pro yang terhubung langsung ke E-Ticket QR & Kios Scan Pager Ayu di meja registrasi hari-H.',
    highlights: [
      'Canvas Studio dengan 40 kuota media pribadi & aktif hingga H+6 bulan pasca-acara',
      'Auto-link kirim WhatsApp personal, RSVP online & Kotak Doa Restu',
      'Paket Pro: E-Ticket QR personal, Akun Pager Ayu, deteksi VIP & kontrol suvenir anti-dobel',
    ],
    mockupImage: '/images/mockup_invitation_qr.webp',
    mockupAlt: 'Mockup Undangan Digital dan Kios Buku Tamu QR YukPlanning',
    photoPreview: '/images/hero_qr_checkin.webp',
    shortSummary: 'Studio Undangan, RSVP WhatsApp, hingga E-Ticket QR & Kios Scan Meja Pager Ayu.',
    waMessage:
      'Halo Tim YukPlanning! Saya ingin bertanya tentang layanan Undangan Digital & Undangan Digital Pro.',
  },
  'moment-camera': {
    slug: 'moment-camera',
    number: '03',
    shortName: 'YukMoment',
    eyebrow: 'Layanan 03 · Saat & Pasca Resepsi',
    status: 'Coming Soon · Early Access',
    statusClass: 'bg-[#E5A95C]/20 text-[#F5CB86] border-[#E5A95C]/45',
    title: 'YukMoment',
    titleItalic: 'Digital Disposable Camera',
    description:
      'Hadirkan kembali kehangatan kamera film sekali pakai di resepsimu—versi modern berbasis browser. Tamu cukup scan QR di meja resepsi tanpa install aplikasi, langsung jepret momen candid menuju galeri pengantin.',
    highlights: [
      'Zero friction: tamu scan QR langsung foto di browser tanpa login/install',
      'Filter film hangat 35mm + batas jepretan estetik per tamu',
      'Opsi Delayed Reveal agar foto terbuka serentak keesokan pagi',
    ],
    mockupImage: '/images/mockup_moment_camera.webp',
    mockupAlt: 'Mockup YukMoment web app kamera disposable pernikahan YukPlanning',
    photoPreview: '/images/hero_moment_camera.webp',
    shortSummary: 'Tamu scan QR meja resepsi, jepret langsung dari browser ala kamera film analog.',
    waMessage:
      'Halo Tim YukPlanning! Saya tertarik mendaftar Early Access layanan YukMoment (Digital Disposable Camera).',
    isDarkTheme: true,
  },
};

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({
  slug,
  basePrice,
  originalPrice,
  catalogPlans,
  sessionStatus,
  supportWhatsapp,
  onOpenModal,
  onSelectPlanCode,
  onOpenDashboard,
}) => {
  const meta = SERVICE_META[slug];
  const activePlans =
    catalogPlans && catalogPlans.length > 0 ? catalogPlans : DEFAULT_PUBLIC_PLANS;

  const plannerPlan = getPublicPlan('wedding_planner', activePlans);
  const invitationBasicPlan = getPublicPlan('undangan_digital', activePlans);
  const invitationProPlan = getPublicPlan('undangan_digital_pro', activePlans);
  const allInOnePlan = getPublicPlan('all_in_one', activePlans);

  const otherServices = (Object.keys(SERVICE_META) as ServiceSlug[])
    .filter((k) => k !== slug)
    .map((k) => SERVICE_META[k]);

  const cleanPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
  const waHref = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(meta.waMessage)}`
    : '/#harga';

  const triggerPlanSelection = (planCode: ServicePlanCode) => {
    if (onSelectPlanCode) {
      onSelectPlanCode(planCode);
      return;
    }
    navigateTo(buildAuthRoute(AUTH_ROUTES.selectService, { planCode }));
  };

  const handlePrimaryCta = () => {
    if (slug === 'moment-camera') {
      if (cleanPhone) {
        window.open(waHref, '_blank', 'noopener,noreferrer');
      } else {
        navigateTo('/#harga');
      }
      return;
    }
    if (sessionStatus === 'active') {
      onOpenDashboard();
      return;
    }
    if (slug === 'wedding-planner') {
      triggerPlanSelection('wedding_planner');
      return;
    }
    if (slug === 'undangan-digital') {
      navigateTo(buildAuthRoute(AUTH_ROUTES.selectService, { planCode: 'undangan_digital' }));
      return;
    }
    onOpenModal();
  };

  const resolvedAllInOnePrice = allInOnePlan.price_idr || basePrice;
  const resolvedAllInOneOriginal =
    allInOnePlan.original_price_idr || originalPrice || 919999;

  return (
    <div className="animate-fade-in">
      {/* Dedicated Service Hero */}
      <section
        className={`relative border-b ${
          slug === 'wedding-planner'
            ? 'mobile-hero-stage pt-7 sm:pt-9 pb-0 overflow-hidden flex flex-col snap-start lg:h-auto lg:min-h-[calc(100svh-var(--yp-header-h,80px))] lg:py-6 lg:overflow-visible lg:flex-row lg:items-center'
            : 'pt-6 sm:pt-9 lg:pt-11 pb-12 sm:pb-16 lg:pb-18'
        } ${
          meta.isDarkTheme
            ? 'film-grain-bg text-[#FAF3EB] border-[#E5A95C]/20'
            : 'bg-[#FAF6F1] text-[#341118] border-[#EFE3D8]'
        }`}
      >
        <div
          className={`w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 ${
            slug === 'wedding-planner' ? 'flex-1 flex flex-col lg:block' : ''
          }`}
        >
          <div
            className={`${
              slug === 'wedding-planner'
                ? 'flex-1 flex flex-col justify-between gap-6 sm:gap-7 lg:grid lg:grid-cols-12 lg:items-center lg:gap-8 xl:gap-10'
                : 'grid grid-cols-1 lg:grid-cols-12 items-center gap-9 lg:gap-12'
            }`}
          >
            {/* Left Copy — Ultra-Clean 3-Element Mobile Hero, Editorial Left-Aligned Desktop */}
            <div
              className={`${
                slug === 'wedding-planner'
                  ? 'lg:col-span-5 text-center lg:text-left flex flex-col items-center lg:items-start space-y-3.5 sm:space-y-4 lg:space-y-6 pt-1 lg:pt-0 shrink-0'
                  : 'lg:col-span-6 space-y-5'
              }`}
            >
              {/* Single Quiet Unified Breadcrumb + Service Index */}
              <div
                className={`items-center gap-2.5 text-xs ${
                  slug === 'wedding-planner' ? 'hidden lg:flex' : 'flex'
                }`}
              >
                <a
                  href="/"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('/');
                  }}
                  className={`inline-flex items-center gap-1.5 font-semibold transition-colors ${
                    meta.isDarkTheme
                      ? 'text-[#DECBC0] hover:text-white'
                      : 'text-[#7A5B62] hover:text-[#341118]'
                  }`}
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Beranda</span>
                </a>
                <span className={meta.isDarkTheme ? 'text-[#7C6369]' : 'text-[#D8C3B5]'}>/</span>
                <span
                  className={`font-serif italic font-bold text-[13px] ${
                    meta.isDarkTheme ? 'text-[#E5A95C]' : 'text-[#8C3442]'
                  }`}
                >
                  {meta.number}
                </span>
                <span
                  className={`text-[11px] font-bold uppercase tracking-[0.18em] ${
                    meta.isDarkTheme ? 'text-[#E5A95C]' : 'text-[#9A6E4A]'
                  }`}
                >
                  {slug === 'wedding-planner' ? 'Wedding Planner' : meta.shortName}
                </span>
              </div>

              <h1
                className={`${
                  slug === 'wedding-planner'
                    ? 'text-[34px] min-[390px]:text-[38px] sm:text-[45px] lg:text-[46px] xl:text-[52px] leading-[1.09] lg:leading-[1.12]'
                    : 'text-[32px] sm:text-[45px] lg:text-[49px] leading-[1.12]'
                } font-serif font-bold tracking-[-0.015em] ${
                  meta.isDarkTheme ? 'text-white' : 'text-[#341118]'
                }`}
              >
                {meta.title}{' '}
                <span
                  className={`font-editorial italic font-bold block ${
                    meta.isDarkTheme ? 'text-[#F2C379]' : 'text-[#7A2838]'
                  }`}
                >
                  {meta.titleItalic}
                </span>
              </h1>

              {slug === 'wedding-planner' ? (
                <>
                  <p className="lg:hidden text-[13.5px] sm:text-[15px] leading-relaxed max-w-[310px] sm:max-w-md text-[#664C53]">
                    Atur tabungan, anggaran vendor, hingga 112 checklist pernikahan dalam satu
                    ruang.
                  </p>
                  <p className="hidden lg:block text-base leading-relaxed max-w-lg text-[#664C53]">
                    {meta.description}
                  </p>
                </>
              ) : (
                <p
                  className={`text-sm sm:text-base leading-relaxed max-w-lg ${
                    meta.isDarkTheme ? 'text-[#DCCBC2]' : 'text-[#664C53]'
                  }`}
                >
                  {meta.description}
                </p>
              )}

              {/* Highlights on non-wedding-planner services */}
              {slug !== 'wedding-planner' && (
                <ul className="space-y-2 pt-1">
                  {meta.highlights.map((item) => (
                    <li
                      key={item}
                      className={`flex items-start gap-2.5 text-xs sm:text-sm ${
                        meta.isDarkTheme ? 'text-[#EFE1D8]' : 'text-[#4C3238]'
                      }`}
                    >
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          meta.isDarkTheme ? 'text-[#E5A95C]' : 'text-[#3D6E4A]'
                        }`}
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}

              {/* Tier Comparison Pills for /layanan/undangan-digital */}
              {slug === 'undangan-digital' && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      navigateTo(
                        buildAuthRoute(AUTH_ROUTES.selectService, {
                          planCode: 'undangan_digital',
                        })
                      )
                    }
                    className="text-left rounded-2xl bg-white hover:bg-[#FCF8F3] border border-[#E5D4C2] hover:border-[#C89B54] p-4 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A6136]">
                        Undangan Digital
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#B7947A] group-hover:text-[#4F1824] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-xl font-serif font-bold text-[#341118]">
                        {formatRupiah(invitationBasicPlan.price_idr)}
                      </span>
                      {invitationBasicPlan.original_price_idr > invitationBasicPlan.price_idr && (
                        <span className="text-[11px] text-[#9C7D84] line-through">
                          {formatRupiah(invitationBasicPlan.original_price_idr)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-[#6B5057] mt-1">
                      Studio Undangan, URL Web, WA Auto-Link &amp; RSVP
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      navigateTo(
                        buildAuthRoute(AUTH_ROUTES.selectService, {
                          planCode: 'undangan_digital_pro',
                        })
                      )
                    }
                    className="text-left rounded-2xl bg-[#EEF5F0] hover:bg-[#E5F0E8] border border-[#BBD6C4] hover:border-[#3D7554] p-4 transition-all cursor-pointer group"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-[#1F4C34]">
                        <QrCode className="w-3 h-3" />
                        <span>Undangan Digital Pro</span>
                      </span>
                      <ArrowRight className="w-3.5 h-3.5 text-[#4E7E63] group-hover:text-[#1F4C34] group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div className="mt-1.5 flex items-baseline gap-2">
                      <span className="text-xl font-serif font-bold text-[#182E23]">
                        {formatRupiah(invitationProPlan.price_idr)}
                      </span>
                      {invitationProPlan.original_price_idr > invitationProPlan.price_idr && (
                        <span className="text-[11px] text-[#6B8576] line-through">
                          {formatRupiah(invitationProPlan.original_price_idr)}
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] text-[#355343] mt-1">
                      + E-Ticket QR, Akun Pager Ayu &amp; Kios Scan Hari-H
                    </p>
                  </button>
                </div>
              )}

              {/* Service Hero CTAs */}
              <div
                className={`flex flex-wrap items-center gap-x-6 gap-y-3 pt-1.5 ${
                  slug === 'wedding-planner' ? 'w-full justify-center lg:justify-start' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={handlePrimaryCta}
                  className={`${
                    slug === 'wedding-planner' ? 'w-full max-w-[310px] lg:w-auto lg:max-w-none ' : ''
                  }px-7 py-3.5 text-sm font-bold rounded-full shadow-[0_14px_30px_-10px_rgba(92,31,43,0.4)] transition-all inline-flex items-center justify-center gap-2 cursor-pointer active:scale-98 ${
                    meta.isDarkTheme
                      ? 'bg-gradient-to-r from-[#E5A95C] to-[#F3CA83] hover:from-[#F3CA83] hover:to-[#FCE1AE] text-[#24130C]'
                      : sessionStatus === 'active'
                        ? 'bg-[#2A7545] hover:bg-[#215E37] text-white'
                        : 'animate-shimmer bg-[#5C1F2B] hover:bg-[#46151F] text-white border border-[#C89B54]/40'
                  }`}
                >
                  {slug === 'moment-camera' ? (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Daftar Early Access via WhatsApp</span>
                    </>
                  ) : sessionStatus === 'active' ? (
                    <span>Masuk ke Dashboard</span>
                  ) : slug === 'wedding-planner' ? (
                    <span>Pilih Wedding Planner — {formatRupiah(plannerPlan.price_idr)}</span>
                  ) : (
                    <span>
                      Pilih Paket Undangan — Mulai {formatRupiah(invitationBasicPlan.price_idr)}
                    </span>
                  )}
                </button>

                {slug === 'wedding-planner' ? (
                  <button
                    type="button"
                    onClick={() => triggerPlanSelection('all_in_one')}
                    className="hidden lg:inline-flex items-center text-sm font-semibold text-[#5C1F2B] hover:text-[#341118] transition-colors py-2 cursor-pointer"
                  >
                    <span className="border-b border-[#C89B54]/70 hover:border-[#5C1F2B] pb-0.5 transition-colors">
                      Atau Bundel All-in-One ({formatRupiah(resolvedAllInOnePrice)})
                    </span>
                  </button>
                ) : slug === 'undangan-digital' ? (
                  <button
                    type="button"
                    onClick={() =>
                      navigateTo(
                        buildAuthRoute(AUTH_ROUTES.selectService, {
                          planCode: 'undangan_digital_pro',
                        })
                      )
                    }
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#245038] hover:text-[#182E23] transition-colors py-2 cursor-pointer"
                  >
                    <span className="border-b border-[#6EA082] pb-0.5">
                      Langsung Pilih Undangan Pro ({formatRupiah(invitationProPlan.price_idr)})
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <a
                    href="/#harga"
                    onClick={(e) => {
                      e.preventDefault();
                      navigateTo('/#harga');
                    }}
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#F5E7DD] hover:text-white transition-colors"
                  >
                    <span className="border-b border-[#E5A95C]/60 pb-0.5">
                      Lihat Paket All-in-One
                    </span>
                  </a>
                )}
              </div>

              {/* Quiet Single-Line Micro-Assurance */}
              {slug === 'wedding-planner' && (
                <p className="hidden lg:block text-xs text-[#7B5F66] pt-1">
                  Tersedia di <strong className="text-[#341118]">Web &amp; Android</strong> · Sekali
                  bayar untuk 1 acara, bisa upgrade ke All-in-One cukup bayar selisih
                </p>
              )}
            </div>

            {/* Right Visual */}
            <div
              className={
                slug === 'wedding-planner'
                  ? 'flex-1 min-h-0 flex flex-col justify-end lg:block lg:col-span-7'
                  : 'lg:col-span-6'
              }
            >
              {slug === 'wedding-planner' ? (
                <Reveal
                  immediate
                  y={18}
                  duration={0.75}
                  className="flex-1 flex flex-col justify-end lg:block"
                >
                  <WeddingPlannerHeroMockup />
                </Reveal>
              ) : (
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className={`hidden sm:block absolute -inset-2 rounded-[30px] border pointer-events-none ${
                      meta.isDarkTheme ? 'border-[#E5A95C]/30' : 'border-[#E5D2BE]/80'
                    }`}
                  />
                  <div className="relative rounded-[24px] overflow-hidden shadow-[0_28px_64px_-24px_rgba(30,10,16,0.42)] aspect-[4/3] bg-[#221015]">
                    <img
                      src={meta.mockupImage}
                      alt={meta.mockupAlt}
                      width={1200}
                      height={896}
                      fetchPriority="high"
                      loading="eager"
                      decoding="sync"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Deep-Dive Showcase per Service */}
      {slug === 'wedding-planner' && (
        <WeddingPlannerShowcase
          basePrice={plannerPlan.price_idr}
          originalPrice={plannerPlan.original_price_idr}
          sessionStatus={sessionStatus}
          waHref={waHref}
          cleanPhone={cleanPhone}
          onOpenModal={() => triggerPlanSelection('wedding_planner')}
          onOpenDashboard={onOpenDashboard}
        />
      )}

      {slug === 'undangan-digital' && (
        <PillarInvitationQr
          onOpenModal={() =>
            navigateTo(buildAuthRoute(AUTH_ROUTES.selectService, { planCode: 'undangan_digital' }))
          }
        />
      )}

      {slug === 'moment-camera' && <PillarDisposableCamera supportWhatsapp={supportWhatsapp} />}

      {/* 1. PEAK-INTENT CLOSING PRICING & CTA */}
      {slug === 'wedding-planner' ? (
        <section className="py-16 sm:py-20 lg:py-24 bg-[#FAF6F1] border-t border-[#EFE3D8] snap-start">
          <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
            <Reveal
              y={22}
              className="relative rounded-[28px] bg-gradient-to-br from-[#4D1823] via-[#3A111A] to-[#270A11] text-white border border-[#C89B54]/35 shadow-[0_28px_68px_-24px_rgba(45,14,22,0.48)] overflow-hidden"
            >
              {/* Soft Ambient Champagne Radial Glow */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'radial-gradient(ellipse 65% 60% at 85% 0%, rgba(229, 193, 133, 0.16) 0%, transparent 68%)',
                }}
              />

              <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center p-7 sm:p-10 lg:p-14">
                {/* Left: Editorial Closing Pitch */}
                <div className="lg:col-span-7 space-y-5">
                  <h2 className="text-[28px] sm:text-[38px] lg:text-[44px] font-serif font-bold tracking-[-0.015em] leading-[1.14]">
                    Mulai Rencanakan Hari Bahagiamu,{' '}
                    <span className="font-editorial italic font-bold text-[#F4D399] block">
                      Lebih Tenang dari Sekarang.
                    </span>
                  </h2>

                  <ul className="space-y-2.5 text-[13.5px] sm:text-[15px] text-[#EAD3D8]">
                    {[
                      'Akses seluruh fitur Wedding Planner kolaboratif berdua (Web & Android)',
                      'Sekali bayar untuk 1 acara pernikahan — bebas biaya langganan bulanan',
                      'Butuh Undangan Digital & QR Guestbook nanti? Tinggal upgrade bayar selisih',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E5C185] shrink-0 mt-2" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right: Standalone Wedding Planner + All-in-One Bundle Option */}
                <div className="lg:col-span-5 bg-white/[0.06] backdrop-blur-xs rounded-[22px] border border-[#E5C185]/25 p-6 sm:p-7 space-y-5">
                  <div>
                    <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E7C893]">
                      Satuan · {plannerPlan.name}
                    </p>

                    <div className="mt-2 flex items-baseline gap-2.5 flex-wrap">
                      <span className="text-[32px] sm:text-[38px] font-serif font-bold text-[#F9E3B8]">
                        {formatRupiah(plannerPlan.price_idr)}
                      </span>
                      {plannerPlan.original_price_idr > plannerPlan.price_idr && (
                        <span className="text-sm text-[#CFAEB6] line-through">
                          {formatRupiah(plannerPlan.original_price_idr)}
                        </span>
                      )}
                      <span className="text-xs text-[#DFC5CB]">/ sekali bayar</span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        sessionStatus === 'active'
                          ? onOpenDashboard()
                          : triggerPlanSelection('wedding_planner')
                      }
                      className="mt-4 w-full animate-shimmer px-7 py-3.5 rounded-full bg-gradient-to-r from-[#E7C893] via-[#F4DDB0] to-[#DFB97A] hover:brightness-105 text-[#341118] text-sm font-extrabold shadow-xl transition-all inline-flex items-center justify-center gap-2 cursor-pointer active:scale-98"
                    >
                      <span>
                        {sessionStatus === 'active'
                          ? 'Masuk ke Dashboard'
                          : `Pilih Wedding Planner — ${formatRupiah(plannerPlan.price_idr)}`}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* All-in-One Bundle Option */}
                  <div className="pt-4 border-t border-white/15">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#F4D399]">
                        Atau Bundel Paket All-in-One
                      </span>
                      <span className="font-serif font-bold text-white">
                        {formatRupiah(resolvedAllInOnePrice)}
                        {resolvedAllInOneOriginal > resolvedAllInOnePrice && (
                          <span className="ml-1.5 text-[11px] font-sans font-normal text-[#CFAEB6] line-through">
                            {formatRupiah(resolvedAllInOneOriginal)}
                          </span>
                        )}
                      </span>
                    </div>
                    <p className="text-[11.5px] text-[#DFC5CB] mt-1">
                      Sudah termasuk Wedding Planner + Undangan Digital Pro &amp; Buku Tamu QR.
                    </p>
                    <button
                      type="button"
                      onClick={() => triggerPlanSelection('all_in_one')}
                      className="mt-3 w-full px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/18 border border-[#E5C185]/35 text-[#FAF3EB] text-xs font-bold transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Aktifkan All-in-One</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center justify-center gap-3 sm:gap-4 text-[11.5px] sm:text-xs text-[#E4C7CD] whitespace-nowrap">
                    <a
                      href="/#harga"
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo('/#harga');
                      }}
                      className="border-b border-[#E5C185]/50 hover:border-white hover:text-white pb-0.5 transition-colors"
                    >
                      Lihat Semua Paket
                    </a>
                    <span className="text-[#9E7881]">·</span>
                    <a
                      href={AUTH_ROUTES.selectService}
                      onClick={(e) => {
                        e.preventDefault();
                        navigateTo(AUTH_ROUTES.selectService);
                      }}
                      className="border-b border-[#E5C185]/50 hover:border-white hover:text-white pb-0.5 transition-colors"
                    >
                      Buka Keranjang Pintar
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ) : (
        <CtaBanner
          onOpenModal={
            slug === 'undangan-digital'
              ? () =>
                  navigateTo(
                    buildAuthRoute(AUTH_ROUTES.selectService, { planCode: 'undangan_digital' })
                  )
              : onOpenModal
          }
          basePrice={resolvedAllInOnePrice}
          sessionStatus={sessionStatus}
          onOpenDashboard={onOpenDashboard}
        />
      )}

      {/* 2. ULTRA-MINIMAL EDITORIAL CROSS-LINK STRIP */}
      <section className="py-12 sm:py-14 bg-white border-t border-[#EFE3D8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <h2 className="text-[19px] sm:text-[22px] font-serif font-bold text-[#341118]">
              Layanan YukPlanning Lainnya
            </h2>
            <a
              href="/#harga"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/#harga');
              }}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C1F2B] hover:text-[#341118] transition-colors shrink-0"
            >
              <span className="border-b border-[#C89B54]/70 pb-0.5">Semua Paket</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {otherServices.map((other) => {
              const isComingSoon = other.slug === 'moment-camera';
              return (
                <a
                  key={other.slug}
                  href={SERVICE_ROUTES[other.slug]}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(SERVICE_ROUTES[other.slug]);
                  }}
                  className="group bg-[#FAF6F1]/85 hover:bg-[#FAF6F1] rounded-[18px] border border-[#EAE0D5] hover:border-[#C89B54] px-5 py-4 flex items-center justify-between gap-4 transition-all"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <span className="font-serif italic font-bold text-[13px] text-[#8C3442] pt-0.5 shrink-0">
                      {other.number}
                    </span>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-[16px] font-serif font-bold text-[#341118] group-hover:text-[#7A2838] transition-colors">
                          {isComingSoon ? other.title : `${other.title} ${other.titleItalic}`}
                        </h3>
                        {isComingSoon && (
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white text-[#8A6D55] border border-[#E5D7C8]">
                            Coming Soon
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#6B5057] mt-0.5 leading-relaxed">
                        {other.shortSummary}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#B7947A] group-hover:text-[#5C1F2B] group-hover:translate-x-1 transition-all shrink-0" />
                </a>
              );
            })}
          </div>
        </div>
      </section>
    </div>
  );
};
