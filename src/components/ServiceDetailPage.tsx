import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { WeddingPlannerShowcase } from './WeddingPlannerShowcase';
import { WeddingPlannerHeroMockup } from './WeddingPlannerHeroMockup';
import { PillarInvitationQr } from './PillarInvitationQr';
import { PillarDisposableCamera } from './PillarDisposableCamera';
import { CtaBanner } from './CtaBanner';
import { Reveal } from './MotionReveal';
import { SUPPORT_WHATSAPP } from '../config/env';
import { formatRupiah, LandingSessionStatus } from '../utils/onboardingSession';
import { navigateTo, SERVICE_ROUTES, ServiceSlug } from '../utils/navigation';

interface ServiceDetailPageProps {
  slug: ServiceSlug;
  basePrice: number;
  originalPrice?: number;
  sessionStatus: LandingSessionStatus;
  supportWhatsapp?: string;
  onOpenModal: () => void;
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
      'Semua rencana finansial dan persiapan pernikahan dalam satu ruang elegan: tabungan komitmen berdua, pagu anggaran & jadwal DP vendor, 10 fase milestone, hingga daftar seserahan.',
    highlights: [
      'Sinkron real-time di akun calon pengantin pria & wanita',
      'Tersedia di Web Dashboard & Aplikasi Android',
      'Bisa dibeli dalam paket All-in-One Lifetime atau satuan',
    ],
    mockupImage: '/images/mockup_wedding_planner.jpg',
    mockupAlt: 'Mockup Wedding Planner YukPlanning di laptop dan smartphone',
    photoPreview: '/images/hero_wedding_planning.jpg',
    shortSummary: 'Tabungan komitmen berdua, anggaran & DP vendor, 10 milestone, dan seserahan.',
    waMessage:
      'Halo Tim YukPlanning! Saya ingin bertanya tentang layanan Wedding Planner (paket All-in-One atau satuan).',
  },
  'undangan-digital': {
    slug: 'undangan-digital',
    number: '02',
    shortName: 'Undangan Digital & Buku Tamu QR',
    eyebrow: 'Layanan 02 · Menjelang & Hari-H',
    status: '1 Alur Utuh',
    statusClass: 'bg-[#E9F3EC] text-[#235237] border-[#C1DFCA]',
    title: 'Undangan Digital &',
    titleItalic: 'Buku Tamu QR',
    description:
      'Tidak perlu beli undangan di satu tempat dan buku tamu QR di tempat lain. Dari Studio Undangan, sebar WA personal, RSVP + QR Pass otomatis, hingga Kios Scan Pager Ayu hari-H—semuanya mengalir dalam 1 sistem.',
    highlights: [
      'Data daftar tamu otomatis terhubung dari undangan ke meja registrasi',
      'QR Guest Pass personal untuk check-in < 1 detik tanpa antre',
      'Rekap live kehadiran, tamu VIP & catatan angpao real-time',
    ],
    mockupImage: '/images/mockup_invitation_qr.jpg',
    mockupAlt: 'Mockup Undangan Digital dan Kios Buku Tamu QR YukPlanning',
    photoPreview: '/images/hero_qr_checkin.jpg',
    shortSummary: 'Studio Undangan, RSVP WhatsApp ber-QR Pass, dan Kios Scan Meja Pager Ayu.',
    waMessage:
      'Halo Tim YukPlanning! Saya ingin bertanya tentang layanan Undangan Digital + Buku Tamu QR (paket All-in-One atau satuan).',
  },
  'moment-camera': {
    slug: 'moment-camera',
    number: '03',
    shortName: 'YukMoment',
    eyebrow: 'Layanan 03 · Saat & Pasca Resepsi',
    status: 'Segera Hadir · Early Access',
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
    mockupImage: '/images/mockup_moment_camera.jpg',
    mockupAlt: 'Mockup YukMoment web app kamera disposable pernikahan YukPlanning',
    photoPreview: '/images/hero_moment_camera.jpg',
    shortSummary: 'Tamu scan QR meja resepsi, jepret langsung dari browser ala kamera film analog.',
    waMessage:
      'Halo Tim YukPlanning! Saya tertarik mendaftar Early Access & tanya estimasi layanan YukMoment (Digital Disposable Camera).',
    isDarkTheme: true,
  },
};

export const ServiceDetailPage: React.FC<ServiceDetailPageProps> = ({
  slug,
  basePrice,
  originalPrice = 149000,
  sessionStatus,
  supportWhatsapp,
  onOpenModal,
  onOpenDashboard,
}) => {
  const meta = SERVICE_META[slug];
  const otherServices = (Object.keys(SERVICE_META) as ServiceSlug[])
    .filter((k) => k !== slug)
    .map((k) => SERVICE_META[k]);

  const formattedPrice = formatRupiah(basePrice);
  const cleanPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
  const waHref = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(meta.waMessage)}`
    : '/#harga';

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
    onOpenModal();
  };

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
              {/* Single Quiet Unified Breadcrumb + Service Index (Desktop only on Wedding Planner to keep Mobile ultra-clean) */}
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
                  className={`font-serif italic font-bold ${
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
                    ? 'text-[34px] min-[390px]:text-[37px] sm:text-[44px] lg:text-[46px] xl:text-[52px] leading-[1.08] lg:leading-[1.12]'
                    : 'text-3xl sm:text-[44px] lg:text-[48px] leading-[1.12]'
                } font-serif font-bold tracking-tight ${
                  meta.isDarkTheme ? 'text-white' : 'text-[#341118]'
                }`}
              >
                {meta.title}{' '}
                <span
                  className={`font-editorial italic font-semibold block ${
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

              {/* Show highlights only on non-wedding-planner services until they get their own clean redesign */}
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

              {/* Service Hero CTAs — Matching Homepage Pill + Underlined Text Link */}
              <div
                className={`flex flex-wrap items-center gap-x-7 gap-y-3 pt-1.5 ${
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
                  ) : (
                    <span>
                      {sessionStatus === 'active'
                        ? 'Masuk ke Dashboard'
                        : `Mulai Sekarang — ${formattedPrice}`}
                    </span>
                  )}
                </button>

                {slug === 'wedding-planner' ? (
                  <a
                    href="#pilar-planner"
                    className="hidden lg:inline-flex items-center text-sm font-semibold text-[#5C1F2B] hover:text-[#341118] transition-colors py-2"
                  >
                    <span className="border-b border-[#C89B54]/70 hover:border-[#5C1F2B] pb-0.5 transition-colors">
                      Lihat Fitur Lengkap
                    </span>
                  </a>
                ) : slug !== 'moment-camera' ? (
                  <a
                    href={waHref}
                    target={cleanPhone ? '_blank' : undefined}
                    rel={cleanPhone ? 'noopener noreferrer' : undefined}
                    onClick={
                      !cleanPhone
                        ? (e) => {
                            e.preventDefault();
                            navigateTo('/#harga');
                          }
                        : undefined
                    }
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-full text-sm font-semibold text-[#4A1721] bg-white hover:bg-[#F6EBE4] border border-[#DFC4A6] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#208A47]" />
                    <span>Tanya Harga Satuan</span>
                  </a>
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

              {/* Quiet Single-Line Micro-Assurance (Desktop only — Mobile stays ultra-clean 3-element stack) */}
              {slug === 'wedding-planner' && (
                <p className="hidden lg:block text-xs text-[#7B5F66] pt-1">
                  Tersedia di <strong className="text-[#341118]">Web &amp; Android</strong> · Sekali
                  bayar selamanya, tanpa biaya bulanan
                </p>
              )}
            </div>

            {/* Right Visual: Mobile Half-Peek Zoomed 3D iPhone Deck / Desktop MacBook + 3D Deck */}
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
          basePrice={basePrice}
          originalPrice={originalPrice}
          sessionStatus={sessionStatus}
          waHref={waHref}
          cleanPhone={cleanPhone}
          onOpenModal={onOpenModal}
          onOpenDashboard={onOpenDashboard}
        />
      )}

      {slug === 'undangan-digital' && <PillarInvitationQr onOpenModal={onOpenModal} />}

      {slug === 'moment-camera' && <PillarDisposableCamera supportWhatsapp={supportWhatsapp} />}

      {/* 1. PEAK-INTENT CLOSING PRICING & CTA (Right after final feature chapter) */}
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
                  <h2 className="text-[26px] sm:text-4xl lg:text-[42px] font-serif font-bold tracking-tight leading-[1.14]">
                    Mulai Rencanakan Hari Bahagiamu,{' '}
                    <span className="font-editorial italic font-semibold text-[#F4D399] block">
                      Lebih Tenang dari Sekarang.
                    </span>
                  </h2>

                  <ul className="space-y-2.5 text-[13.5px] sm:text-[15px] text-[#EAD3D8]">
                    {[
                      'Akses seluruh 12 fitur Wedding Planner kolaboratif (Web & Android)',
                      'Sudah termasuk Undangan Digital & Buku Tamu QR tanpa biaya tambahan',
                      'Sekali bayar selamanya — bebas biaya langganan bulanan',
                    ].map((point) => (
                      <li key={point} className="flex items-start gap-2.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E5C185] shrink-0 mt-2" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Right: Clean Transparent Lifetime Pricing Panel */}
                <div className="lg:col-span-5 bg-white/[0.06] backdrop-blur-xs rounded-[22px] border border-[#E5C185]/25 p-6 sm:p-7">
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[#E7C893]">
                    Paket All-in-One Lifetime
                  </p>

                  <div className="mt-2.5 flex items-baseline gap-2.5 flex-wrap">
                    <span className="text-3xl sm:text-4xl font-serif font-bold text-[#F9E3B8]">
                      {formattedPrice}
                    </span>
                    {originalPrice > basePrice && (
                      <span className="text-sm text-[#CFAEB6] line-through">
                        {formatRupiah(originalPrice)}
                      </span>
                    )}
                    <span className="text-xs text-[#DFC5CB]">/ sekali bayar</span>
                  </div>

                  <button
                    type="button"
                    onClick={handlePrimaryCta}
                    className="mt-5 w-full animate-shimmer px-7 py-3.5 rounded-full bg-gradient-to-r from-[#E7C893] via-[#F4DDB0] to-[#DFB97A] hover:brightness-105 text-[#341118] text-sm font-extrabold shadow-xl transition-all inline-flex items-center justify-center cursor-pointer active:scale-98"
                  >
                    <span>
                      {sessionStatus === 'active'
                        ? 'Masuk ke Dashboard'
                        : sessionStatus === 'pending_payment'
                          ? 'Lanjutkan Pembayaran'
                          : `Mulai Sekarang — ${formattedPrice}`}
                    </span>
                  </button>

                  <div className="mt-4 flex items-center justify-center gap-3 sm:gap-4 text-[11.5px] sm:text-xs text-[#E4C7CD] whitespace-nowrap">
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
                      href={waHref}
                      target={cleanPhone ? '_blank' : undefined}
                      rel={cleanPhone ? 'noopener noreferrer' : undefined}
                      onClick={
                        !cleanPhone
                          ? (e) => {
                              e.preventDefault();
                              navigateTo('/#harga');
                            }
                          : undefined
                      }
                      className="border-b border-[#E5C185]/50 hover:border-white hover:text-white pb-0.5 transition-colors"
                    >
                      Tanya Layanan Satuan
                    </a>
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      ) : (
        <CtaBanner
          onOpenModal={onOpenModal}
          basePrice={basePrice}
          sessionStatus={sessionStatus}
          onOpenDashboard={onOpenDashboard}
        />
      )}

      {/* 2. ULTRA-MINIMAL EDITORIAL CROSS-LINK STRIP (Calm Exit Ramp Before Footer) */}
      <section className="py-12 sm:py-14 bg-white border-t border-[#EFE3D8]">
        <div className="max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          <div className="flex items-baseline justify-between gap-4 mb-5">
            <h2 className="text-lg sm:text-xl font-serif font-bold text-[#341118]">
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
              if (isComingSoon) {
                return (
                  <div
                    key={other.slug}
                    className="bg-[#FAF6F1]/55 rounded-[18px] border border-[#EDE3DA] px-5 py-4 flex items-center justify-between gap-4 opacity-80 select-none"
                  >
                    <div className="flex items-start gap-3.5 min-w-0">
                      <span className="font-serif italic font-bold text-xs text-[#A68060] pt-1 shrink-0">
                        {other.number}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-[15px] font-serif font-bold text-[#341118]">
                            {other.title}
                          </h3>
                          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-white text-[#8A6D55] border border-[#E5D7C8]">
                            Coming Soon
                          </span>
                        </div>
                        <p className="text-xs text-[#7A5E65] mt-0.5 leading-relaxed">
                          {other.shortSummary}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              }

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
                    <span className="font-serif italic font-bold text-xs text-[#8C3442] pt-1 shrink-0">
                      {other.number}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[15px] font-serif font-bold text-[#341118] group-hover:text-[#7A2838] transition-colors">
                        {other.title} {other.titleItalic}
                      </h3>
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
