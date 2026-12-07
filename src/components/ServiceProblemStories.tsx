import React, { useEffect, useState } from 'react';
import { ArrowRight, Clock } from 'lucide-react';
import { navigateTo, SERVICE_ROUTES, ServiceSlug } from '../utils/navigation';
import { ParallaxFrame, Reveal, StaggerGroup, StaggerItem } from './MotionReveal';

interface RotatingPainPoint {
  text: string;
  slug: ServiceSlug;
}

const ROTATING_PAIN_POINTS: RotatingPainPoint[] = [
  {
    text: 'Rencana anggaran & DP vendor masih di Excel?',
    slug: 'wedding-planner',
  },
  {
    text: 'Catatan persiapan nikah masih tercecer di chat?',
    slug: 'wedding-planner',
  },
  {
    text: '2026 masih ribet sebar undangan fisik satu-satu?',
    slug: 'undangan-digital',
  },
  {
    text: 'Undangan digital & buku tamu masih pisah sistem?',
    slug: 'undangan-digital',
  },
  {
    text: 'Antre buku tamu & pembagian souvenir rawan dobel?',
    slug: 'undangan-digital',
  },
  {
    text: 'Ingin lihat serunya acaramu dari mata para tamu?',
    slug: 'moment-camera',
  },
];

const PAIN_POINT_INTERVAL_MS = 2200;

interface StoryBlock {
  slug: ServiceSlug;
  number: string;
  eyebrow: string;
  isComingSoon?: boolean;
  headlineProblem: string;
  headlineSolution: string;
  description: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  reverse?: boolean;
  theme: {
    bandClass: string;
    numberClass: string;
    ruleClass: string;
    eyebrowClass: string;
    statusClass?: string;
    headlineClass: string;
    italicClass: string;
    bodyClass: string;
    buttonClass: string;
    frameBorderClass: string;
    frameBgClass: string;
  };
}

const SERVICE_STORIES: StoryBlock[] = [
  {
    slug: 'wedding-planner',
    number: '01',
    eyebrow: 'Wedding Planner',
    headlineProblem: 'Catatan nikah tercecer di chat?',
    headlineSolution: 'Rapikan semuanya berdua.',
    description:
      'Satukan tabungan komitmen, jadwal DP vendor, 10 fase milestone, hingga daftar seserahan dalam satu ruang yang selalu sinkron di HP kamu dan pasangan.',
    ctaLabel: 'Pelajari Wedding Planner',
    image: '/images/mockup_wedding_planner.jpg',
    imageAlt: 'Mockup aplikasi Wedding Planner YukPlanning di laptop dan smartphone',
    reverse: false,
    theme: {
      bandClass: 'bg-gradient-to-b from-[#F9F0EE] to-[#F4E6E2] border-t border-[#ECD8D2]',
      numberClass: 'text-[#8C3442]',
      ruleClass: 'bg-[#D6B4AC]',
      eyebrowClass: 'text-[#7C4752]',
      headlineClass: 'text-[#341118]',
      italicClass: 'text-[#7A2838]',
      bodyClass: 'text-[#5E4249]',
      buttonClass:
        'bg-[#5C1F2B] hover:bg-[#46151F] text-white shadow-[0_12px_26px_-10px_rgba(92,31,43,0.48)] border border-[#C89B54]/30',
      frameBorderClass: 'border-[#E6CDC6]',
      frameBgClass: 'bg-[#FAF6F1]',
    },
  },
  {
    slug: 'undangan-digital',
    number: '02',
    eyebrow: 'Undangan Digital & Buku Tamu QR',
    headlineProblem: 'Undangan & buku tamu masih pisah sistem?',
    headlineSolution: 'Satukan sebar WA, RSVP, hingga scan QR.',
    description:
      'Pilih desain undangan digital yang elegan dan menarik di Studio, kirim personal lewat WhatsApp, lalu biarkan tiap tamu menerima QR Pass otomatis yang langsung terhubung ke meja registrasi hari-H—tanpa input ulang data di dua tempat berbeda.',
    ctaLabel: 'Pelajari Undangan & QR',
    image: '/images/mockup_invitation_qr.jpg',
    imageAlt: 'Mockup Undangan Digital dengan QR Pass dan Dashboard Check-in Buku Tamu YukPlanning',
    reverse: true,
    theme: {
      bandClass: 'bg-gradient-to-b from-[#EFF5F1] to-[#E6EFE9] border-t border-[#D5E4DA]',
      numberClass: 'text-[#2C5840]',
      ruleClass: 'bg-[#B1CCBA]',
      eyebrowClass: 'text-[#3D634F]',
      headlineClass: 'text-[#182E23]',
      italicClass: 'text-[#2C5E44]',
      bodyClass: 'text-[#40574B]',
      buttonClass:
        'bg-[#244E3A] hover:bg-[#1A3B2B] text-white shadow-[0_12px_26px_-10px_rgba(36,78,58,0.45)] border border-[#7BAE8E]/30',
      frameBorderClass: 'border-[#CFE0D4]',
      frameBgClass: 'bg-[#F5FAF7]',
    },
  },
  {
    slug: 'moment-camera',
    number: '03',
    eyebrow: 'YukMoment',
    isComingSoon: true,
    headlineProblem: 'Ingin lihat serunya acaramu',
    headlineSolution: 'dari mata para tamu?',
    description:
      'Digital disposable camera untuk hari bahagiamu. Tamu cukup scan QR di meja resepsi tanpa download aplikasi, memotret langsung dari HP dengan jatah jepretan terbatas, dan seluruh momen otomatis masuk ke satu galeri khusus acaramu.',
    ctaLabel: 'Coming Soon',
    image: '/images/mockup_moment_camera.jpg',
    imageAlt: 'Mockup YukMoment web app kamera disposable digital pernikahan YukPlanning',
    reverse: false,
    theme: {
      bandClass: 'film-grain-bg border-t border-[#E5A95C]/20',
      numberClass: 'text-[#E5A95C]',
      ruleClass: 'bg-[#E5A95C]/45',
      eyebrowClass: 'text-[#D7BFA9]',
      headlineClass: 'text-[#FAF3EB]',
      italicClass: 'text-[#F2C379]',
      bodyClass: 'text-[#D8C5BC]',
      buttonClass:
        'bg-[#E5A95C]/15 text-[#F2C98A] border border-[#E5A95C]/40 cursor-not-allowed',
      frameBorderClass: 'border-[#E5A95C]/30',
      frameBgClass: 'bg-[#160E10]',
    },
  },
];

export const ServiceProblemStories: React.FC = () => {
  const [activePainIdx, setActivePainIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActivePainIdx((prev) => (prev + 1) % ROTATING_PAIN_POINTS.length);
    }, PAIN_POINT_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  const activePain = ROTATING_PAIN_POINTS[activePainIdx];
  const prevPainIdx =
    (activePainIdx - 1 + ROTATING_PAIN_POINTS.length) % ROTATING_PAIN_POINTS.length;

  const handleOpenService = (e: React.MouseEvent, slug: ServiceSlug) => {
    e.preventDefault();
    navigateTo(SERVICE_ROUTES[slug]);
  };

  return (
    <div id="pengenalan-layanan">
      {/* Dedicated Standalone Editorial Chapter Opener with Vertical Rotating Pain Points */}
      <section className="py-14 sm:py-16 lg:py-18 bg-white border-t border-b border-[#EFE3D8]">
        <Reveal y={22} className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <p className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#9A6E4A] mb-3.5">
            Pernah Merasakan Hal Ini Saat Persiapan Nikah?
          </p>

          <h2 className="text-2xl sm:text-[34px] lg:text-[40px] font-serif font-bold text-[#341118] tracking-tight leading-[1.18]">
            {/* Masked Vertical Slide-Up Ticker */}
            <span
              className="relative block h-[68px] sm:h-[52px] lg:h-[58px] overflow-hidden"
              aria-live="polite"
            >
              {ROTATING_PAIN_POINTS.map((item, idx) => {
                const isActive = idx === activePainIdx;
                const isPrev = idx === prevPainIdx;
                return (
                  <span
                    key={item.text}
                    aria-hidden={!isActive}
                    className={`absolute inset-0 px-2 flex items-center justify-center ${
                      isActive
                        ? 'translate-y-0 opacity-100 transition-all duration-500 ease-out'
                        : isPrev
                          ? '-translate-y-full opacity-0 transition-all duration-500 ease-in pointer-events-none'
                          : 'translate-y-full opacity-0 transition-none pointer-events-none'
                    }`}
                  >
                    {item.text}
                  </span>
                );
              })}
            </span>

            {/* Static Editorial Solution Anchor */}
            <span className="font-editorial italic font-semibold text-[#7A2838] block mt-1">
              Semua Terjawab dalam Satu Ekosistem.
            </span>
          </h2>

          {/* Synced 3-Chapter Index Anchor (Highlights Active Pillar Smoothly) */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-3 sm:gap-x-4 gap-y-2 text-xs">
            {SERVICE_STORIES.map((story, idx) => {
              const isHighlighted = activePain.slug === story.slug;
              return (
                <React.Fragment key={story.slug}>
                  <a
                    href={`#cerita-${story.slug}`}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full transition-all duration-400 ${
                      isHighlighted
                        ? 'bg-[#FAF0EC] text-[#4A1721] font-bold ring-1 ring-[#DFC4A6]'
                        : 'text-[#8C7076] hover:text-[#4A1721] font-medium'
                    }`}
                  >
                    <span
                      className={`font-serif italic font-bold transition-colors ${
                        isHighlighted ? 'text-[#7A2838]' : 'text-[#B59475]'
                      }`}
                    >
                      {story.number}
                    </span>
                    <span>{story.eyebrow}</span>
                  </a>
                  {idx < SERVICE_STORIES.length - 1 && (
                    <span className="hidden sm:inline text-[#DEC9B7]">·</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* 3 Distinct Color-Banded Editorial Story Chapters */}
      {SERVICE_STORIES.map((story) => {
        const { theme } = story;
        return (
          <section
            id={`cerita-${story.slug}`}
            key={story.slug}
            className={`relative py-16 sm:py-20 lg:py-24 overflow-hidden ${theme.bandClass}`}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-16 items-center">
                {/* Studio Mockup Visual Column with Subtle Editorial Scroll Parallax */}
                <ParallaxFrame
                  offset={14}
                  className={`lg:col-span-6 ${story.reverse ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  {story.isComingSoon ? (
                    <div
                      className={`relative rounded-[24px] overflow-hidden border shadow-[0_26px_60px_-24px_rgba(24,10,14,0.28)] aspect-[4/3] ${theme.frameBorderClass} ${theme.frameBgClass}`}
                    >
                      <img
                        src={story.image}
                        alt={story.imageAlt}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  ) : (
                    <a
                      href={SERVICE_ROUTES[story.slug]}
                      onClick={(e) => handleOpenService(e, story.slug)}
                      className={`group block relative rounded-[24px] overflow-hidden border shadow-[0_26px_60px_-24px_rgba(24,10,14,0.28)] aspect-[4/3] ${theme.frameBorderClass} ${theme.frameBgClass}`}
                    >
                      <img
                        src={story.image}
                        alt={story.imageAlt}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                      />
                    </a>
                  )}
                </ParallaxFrame>

                {/* Clean, Uncluttered 4-Element Editorial Copy Column with Staggered Reveal */}
                <StaggerGroup
                  stagger={0.08}
                  delayChildren={0.06}
                  className={`lg:col-span-6 space-y-5 max-w-xl ${
                    story.reverse ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  {/* 1. Quiet Chapter Eyebrow */}
                  <StaggerItem y={16} className="flex items-center gap-2.5">
                    <span className={`text-xs font-serif italic font-bold ${theme.numberClass}`}>
                      {story.number}
                    </span>
                    <span className={`w-6 h-px ${theme.ruleClass}`} />
                    <span
                      className={`text-[11px] font-bold uppercase tracking-[0.2em] ${theme.eyebrowClass}`}
                    >
                      {story.eyebrow}
                    </span>
                  </StaggerItem>

                  {/* 2. Unified Problem → Solution Headline */}
                  <StaggerItem y={20}>
                    <h3
                      className={`text-[26px] sm:text-4xl font-serif font-bold tracking-tight leading-[1.18] ${theme.headlineClass}`}
                    >
                      <span className="block">{story.headlineProblem}</span>
                      <span
                        className={`font-editorial italic font-semibold block mt-0.5 ${theme.italicClass}`}
                      >
                        {story.headlineSolution}
                      </span>
                    </h3>
                  </StaggerItem>

                  {/* 3. Single Breathable Short Narrative */}
                  <StaggerItem y={18}>
                    <p
                      className={`text-sm sm:text-base leading-relaxed max-w-md ${theme.bodyClass}`}
                    >
                      {story.description}
                    </p>
                  </StaggerItem>

                  {/* 4. Distinct, Unmistakable Solid CTA Button (or Disabled Coming Soon Button) */}
                  <StaggerItem y={16} className="pt-2">
                    {story.isComingSoon ? (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className={`inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-bold tracking-wide select-none ${theme.buttonClass}`}
                      >
                        <Clock className="w-4 h-4 text-[#E5A95C]" />
                        <span>{story.ctaLabel}</span>
                      </button>
                    ) : (
                      <a
                        href={SERVICE_ROUTES[story.slug]}
                        onClick={(e) => handleOpenService(e, story.slug)}
                        className={`group inline-flex items-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-bold transition-all active:scale-98 ${theme.buttonClass}`}
                      >
                        <span>{story.ctaLabel}</span>
                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                      </a>
                    )}
                  </StaggerItem>
                </StaggerGroup>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};
