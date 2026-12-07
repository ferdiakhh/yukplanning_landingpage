import React from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MessageCircle,
  Sparkles,
} from 'lucide-react';
import { PillarWeddingPlanner } from './PillarWeddingPlanner';
import { BudgetCalculator } from './BudgetCalculator';
import { PillarInvitationQr } from './PillarInvitationQr';
import { PillarDisposableCamera } from './PillarDisposableCamera';
import { CtaBanner } from './CtaBanner';
import { SUPPORT_WHATSAPP } from '../config/env';
import { formatRupiah, LandingSessionStatus } from '../utils/onboardingSession';
import { navigateTo, SERVICE_ROUTES, ServiceSlug } from '../utils/navigation';

interface ServiceDetailPageProps {
  slug: ServiceSlug;
  basePrice: number;
  sessionStatus: LandingSessionStatus;
  supportWhatsapp?: string;
  onOpenModal: () => void;
  onOpenModalWithTarget: (target: number) => void;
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
  sessionStatus,
  supportWhatsapp,
  onOpenModal,
  onOpenModalWithTarget,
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
        className={`pt-6 sm:pt-10 pb-14 sm:pb-20 border-b ${
          meta.isDarkTheme
            ? 'film-grain-bg text-[#FAF3EB] border-[#E5A95C]/20'
            : 'bg-[#FAF6F1] text-[#341118] border-[#EFE3D8]'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb & Back Link */}
          <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/');
              }}
              className={`inline-flex items-center gap-2 text-xs font-semibold transition-colors ${
                meta.isDarkTheme
                  ? 'text-[#DECBC0] hover:text-white'
                  : 'text-[#6A4E55] hover:text-[#341118]'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali ke Beranda</span>
            </a>

            <div
              className={`text-[11px] font-medium flex items-center gap-2 ${
                meta.isDarkTheme ? 'text-[#BCA497]' : 'text-[#8C6D73]'
              }`}
            >
              <span>Beranda</span>
              <span>/</span>
              <span>Layanan</span>
              <span>/</span>
              <span className={meta.isDarkTheme ? 'text-[#F5CB86] font-semibold' : 'text-[#4A1721] font-semibold'}>
                {meta.shortName}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Left Copy */}
            <div className="lg:col-span-6 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span
                  className={`text-[11px] font-bold uppercase tracking-[0.18em] ${
                    meta.isDarkTheme ? 'text-[#E5A95C]' : 'text-[#9A6E4A]'
                  }`}
                >
                  {meta.eyebrow}
                </span>
                <span
                  className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full border ${meta.statusClass}`}
                >
                  {meta.status}
                </span>
              </div>

              <h1
                className={`text-3xl sm:text-5xl font-serif font-bold tracking-tight leading-[1.12] ${
                  meta.isDarkTheme ? 'text-white' : 'text-[#341118]'
                }`}
              >
                {meta.title}{' '}
                <span
                  className={`font-editorial italic font-semibold block sm:inline ${
                    meta.isDarkTheme ? 'text-[#F2C379]' : 'text-[#7A2838]'
                  }`}
                >
                  {meta.titleItalic}
                </span>
              </h1>

              <p
                className={`text-sm sm:text-base leading-relaxed max-w-xl ${
                  meta.isDarkTheme ? 'text-[#DCCBC2]' : 'text-[#63484F]'
                }`}
              >
                {meta.description}
              </p>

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

              {/* Service Hero CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handlePrimaryCta}
                  className={`px-6 py-3.5 text-sm font-bold rounded-xl shadow-lg transition-all flex items-center gap-2 cursor-pointer ${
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
                    <>
                      <span>
                        {sessionStatus === 'active'
                          ? 'Masuk ke Dashboard Anda'
                          : `Mulai All-in-One — ${formattedPrice}`}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>

                {slug !== 'moment-camera' ? (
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
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl text-sm font-semibold text-[#4A1721] bg-white hover:bg-[#F6EBE4] border border-[#DFC4A6] transition-colors"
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
                    className="inline-flex items-center gap-1.5 px-5 py-3.5 rounded-xl text-sm font-semibold text-[#F5E7DD] bg-white/10 hover:bg-white/15 border border-white/15 transition-colors"
                  >
                    <span>Lihat Paket All-in-One</span>
                    <ArrowRight className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            {/* Right Clean Studio Mockup Visual */}
            <div className="lg:col-span-6">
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
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Deep-Dive Showcase per Service */}
      {slug === 'wedding-planner' && (
        <>
          <PillarWeddingPlanner onOpenModal={onOpenModal} />
          <BudgetCalculator onOpenModalWithTarget={onOpenModalWithTarget} />
        </>
      )}

      {slug === 'undangan-digital' && <PillarInvitationQr onOpenModal={onOpenModal} />}

      {slug === 'moment-camera' && <PillarDisposableCamera supportWhatsapp={supportWhatsapp} />}

      {/* Cross-Link to Other Services in YukPlanning Ecosystem */}
      <section className="py-16 sm:py-20 bg-[#FAF6F1] border-t border-[#EFE3D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A6E4A] mb-1.5">
                Lengkapi Ekosistem Pernikahanmu
              </p>
              <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#341118]">
                Jelajahi Layanan YukPlanning Lainnya
              </h2>
            </div>
            <a
              href="/#harga"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/#harga');
              }}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#5C1F2B] hover:underline"
            >
              <span>Bandingkan Paket All-in-One &amp; Satuan</span>
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {otherServices.map((other) => (
              <a
                key={other.slug}
                href={SERVICE_ROUTES[other.slug]}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(SERVICE_ROUTES[other.slug]);
                }}
                className="group bg-white rounded-2xl border border-[#EAE0D5] hover:border-[#C89B54] overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col sm:flex-row"
              >
                <div className="sm:w-48 aspect-[16/10] sm:aspect-auto shrink-0 overflow-hidden bg-[#261217]">
                  <img
                    src={other.photoPreview}
                    alt={other.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1.5">
                      <span className="text-xs font-serif italic font-bold text-[#7A2838]">
                        {other.number}
                      </span>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A6E4A]">
                        {other.status}
                      </span>
                    </div>
                    <h3 className="text-lg font-serif font-bold text-[#341118] group-hover:text-[#7A2838] transition-colors">
                      {other.title} {other.titleItalic}
                    </h3>
                    <p className="text-xs text-[#6B5057] mt-1 leading-relaxed">
                      {other.shortSummary}
                    </p>
                  </div>
                  <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-[#4A1721]">
                    <span>Buka Halaman Layanan</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#9A6E4A] group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Editorial Closing CTA */}
      <CtaBanner
        onOpenModal={onOpenModal}
        basePrice={basePrice}
        sessionStatus={sessionStatus}
        onOpenDashboard={onOpenDashboard}
      />
    </div>
  );
};
