import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowRight, ChevronDown, Clock } from 'lucide-react';
import { navigateTo, SERVICE_ROUTES, ServiceSlug } from '../utils/navigation';
import { EDITORIAL_EASE, ParallaxFrame, Reveal, StaggerGroup, StaggerItem } from './MotionReveal';
import { YukPlanningMark } from './YukPlanningLogo';
import { EnvelopeDivider, WaxSealVariant } from './EnvelopeDivider';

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
    divider: {
      topFill: string;
      foilColor: string;
      waxVariant: WaxSealVariant;
      shadowOpacity?: number;
    };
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
      bandClass: 'bg-gradient-to-b from-[#F9F0EE] to-[#F4E6E2]',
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
      divider: {
        topFill: '#FFFFFF',
        foilColor: 'rgba(186, 138, 72, 0.58)',
        waxVariant: 'burgundy',
        shadowOpacity: 0.12,
      },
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
      bandClass: 'bg-gradient-to-b from-[#EFF5F1] to-[#E6EFE9]',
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
      divider: {
        topFill: '#F4E6E2',
        foilColor: 'rgba(92, 138, 110, 0.58)',
        waxVariant: 'sage',
        shadowOpacity: 0.12,
      },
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
      bandClass: 'film-grain-bg',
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
      divider: {
        topFill: '#E6EFE9',
        foilColor: 'rgba(229, 169, 92, 0.68)',
        waxVariant: 'gold',
        shadowOpacity: 0.34,
      },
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

  const handleOpenService = (e: React.MouseEvent, slug: ServiceSlug) => {
    e.preventDefault();
    navigateTo(SERVICE_ROUTES[slug]);
  };

  /**
   * Bespoke Studio Trio Composition for Band 01 (Wedding Planner):
   * Center Silver MacBook Pro (Beranda) flanked by 2 delicately angled iPhones
   * (Left: 112 Checklist / Todo, Right: Tabungan Bersama) representing couple sync.
   */
  const renderWeddingPlannerStudioStage = () => (
    <div
      className="relative w-full h-full overflow-hidden flex items-center justify-center"
      style={{
        background:
          'radial-gradient(ellipse 75% 65% at 22% 18%, rgba(255, 250, 244, 0.92) 0%, rgba(255, 250, 244, 0) 62%), radial-gradient(ellipse 70% 60% at 85% 88%, rgba(226, 188, 182, 0.45) 0%, transparent 65%), linear-gradient(145deg, #FDF8F5 0%, #F6E9E4 54%, #EEDBD5 100%)',
      }}
    >
      {/* Subtle Champagne Editorial Arch Accent in Backdrop */}
      <div
        aria-hidden="true"
        className="absolute inset-x-[14%] top-[8%] bottom-[-18%] rounded-t-full border border-[#D4B39A]/45 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[10%] inset-x-[12%] h-7 rounded-full blur-2xl bg-[#3D141E]/18 pointer-events-none"
      />

      {/* Center Midground: Silver MacBook Pro (Beranda Dashboard) */}
      <img
        src="/images/mockups/web/mockup-web-beranda.png"
        alt="Tampilan Web Beranda Wedding Planner YukPlanning"
        className="relative z-10 w-[85%] sm:w-[86%] h-auto -translate-y-[5%] drop-shadow-[0_18px_28px_rgba(46,16,23,0.22)] transition-transform duration-700 ease-out group-hover:scale-[1.025]"
      />

      {/* Left Foreground: Partner's iPhone (10 Milestone & 112 Checklist) */}
      <img
        src="/images/mockups/mobile/mockup-mobile-todo.png"
        alt="Tampilan Mobile 10 Milestone dan 112 Checklist YukPlanning"
        className="absolute z-20 left-[3.5%] sm:left-[4%] bottom-[4%] w-[24.5%] sm:w-[25%] h-auto -rotate-[4deg] drop-shadow-[0_18px_26px_rgba(42,13,20,0.28)] transition-transform duration-700 ease-out group-hover:-rotate-[2deg] group-hover:-translate-y-1.5"
      />

      {/* Right Foreground: Couple's iPhone (Tabungan Komitmen Bersama) */}
      <img
        src="/images/mockups/mobile/mockup-mobile-tabungan.png"
        alt="Tampilan Mobile Tabungan Bersama YukPlanning"
        className="absolute z-30 right-[3.5%] sm:right-[4%] bottom-[2.5%] w-[27%] sm:w-[27.5%] h-auto rotate-[3.5deg] drop-shadow-[0_22px_32px_rgba(42,13,20,0.32)] transition-transform duration-700 ease-out group-hover:rotate-[1.5deg] group-hover:-translate-y-2"
      />
    </div>
  );

  return (
    <div id="pengenalan-layanan">
      {/* Dedicated Standalone Editorial Chapter Opener with Vertical Rotating Pain Points */}
      <section className="relative overflow-hidden snap-start snap-always mobile-full-section flex items-stretch lg:items-center justify-center bg-white border-t border-[#EFE3D8]">
        {/* Mobile-Only Luxury Bridal Arch Hairline & Whisper Diamond-Ring Brand Mark */}
        <div
          aria-hidden="true"
          className="lg:hidden absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 85% 55% at 50% 45%, rgba(244, 230, 226, 0.52) 0%, rgba(255, 255, 255, 0) 70%)',
          }}
        />
        <div
          aria-hidden="true"
          className="lg:hidden absolute inset-x-7 top-14 bottom-20 rounded-t-[200px] rounded-b-[28px] border border-[#EFE2D5]/90 pointer-events-none flex items-center justify-center overflow-hidden"
        >
          <YukPlanningMark
            variant="burgundy"
            className="w-56 h-56 opacity-[0.045] -translate-y-8 select-none"
          />
        </div>

        {/* MOBILE FULL-SCREEN DRAMATIC EDITORIAL LAYOUT (< lg) */}
        <div className="lg:hidden relative z-10 w-full max-w-md mx-auto px-6 pt-10 pb-24 flex flex-col justify-between text-center">
          {/* Top Anchor: Quiet Editorial Label + Live Counter */}
          <div className="flex items-center justify-between text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#9A6E4A] pb-4 border-b border-[#EFE3D8]">
            <span>Pernah Merasakan Ini?</span>
            <span className="font-mono text-[#7A2838]">
              0{activePainIdx + 1} / 0{ROTATING_PAIN_POINTS.length}
            </span>
          </div>

          {/* Center Stage: Large Dramatic Rotating Statement + Static Solution Anchor */}
          <div className="my-auto py-6">
            <div
              className="min-h-[126px] flex items-center justify-center overflow-hidden"
              aria-live="polite"
            >
              <AnimatePresence mode="wait">
                <motion.h2
                  key={activePain.text}
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -24 }}
                  transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                  className="font-serif font-bold text-[30px] sm:text-[36px] text-[#341118] tracking-tight leading-[1.18] text-balance"
                >
                  {activePain.text}
                </motion.h2>
              </AnimatePresence>
            </div>

            {/* Champagne Gold Hairline Accent */}
            <div
              aria-hidden="true"
              className="w-12 h-[1.5px] bg-gradient-to-r from-transparent via-[#C89B54] to-transparent mx-auto my-5"
            />

            <p className="font-editorial italic font-semibold text-[27px] sm:text-[32px] text-[#7A2838] leading-[1.18]">
              Semua Terjawab dalam Satu Tempat.
            </p>
          </div>

          {/* Bottom Anchor: Structured 3-Service Selector + Scroll Cue */}
          <div className="space-y-5">
            <div className="space-y-2">
              {SERVICE_STORIES.map((story) => {
                const isHighlighted = activePain.slug === story.slug;
                return (
                  <a
                    key={story.slug}
                    href={`#cerita-${story.slug}`}
                    className={`w-full px-4 py-2.5 rounded-2xl border flex items-center justify-between text-xs transition-all duration-300 ${
                      isHighlighted
                        ? 'bg-[#FAF0EC] border-[#DFC4A6] text-[#341118] font-bold shadow-xs'
                        : 'bg-white/75 border-[#F1E6DD] text-[#8C7076] font-medium'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <span
                        className={`font-serif italic font-bold text-sm ${
                          isHighlighted ? 'text-[#7A2838]' : 'text-[#BCA086]'
                        }`}
                      >
                        {story.number}
                      </span>
                      <span>{story.eyebrow}</span>
                    </span>
                    <span
                      className={`w-1.5 h-1.5 rounded-full transition-colors ${
                        isHighlighted ? 'bg-[#7A2838]' : 'bg-[#E5D5C8]'
                      }`}
                    />
                  </a>
                );
              })}
            </div>

            <a
              href="#cerita-wedding-planner"
              className="inline-flex items-center justify-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A6E4A] hover:text-[#5C1F2B] transition-colors"
            >
              <span>Lihat 3 Layanan</span>
              <ChevronDown className="w-3.5 h-3.5 animate-bounce" />
            </a>
          </div>
        </div>

        {/* DESKTOP COMPACT EDITORIAL LAYOUT (lg+: 100% Preserved + Clean AnimatePresence) */}
        <Reveal y={22} className="hidden lg:block w-full max-w-5xl mx-auto px-6 py-18 text-center">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#9A6E4A] mb-3.5">
            Pernah Merasakan Hal Ini Saat Persiapan Nikah?
          </p>

          <h2 className="font-serif font-bold text-[#341118] tracking-tight">
            <span
              className="relative flex items-center justify-center h-[58px] overflow-hidden text-[40px] leading-[1.18]"
              aria-live="polite"
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={activePain.text}
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -22 }}
                  transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                  className="block px-2"
                >
                  {activePain.text}
                </motion.span>
              </AnimatePresence>
            </span>

            <span className="font-editorial italic font-semibold text-[#7A2838] block mt-1.5 text-[40px] leading-[1.2]">
              Semua Terjawab dalam Satu Tempat.
            </span>
          </h2>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs">
            {SERVICE_STORIES.map((story, idx) => {
              const isHighlighted = activePain.slug === story.slug;
              return (
                <React.Fragment key={story.slug}>
                  <a
                    href={`#cerita-${story.slug}`}
                    className={`inline-flex items-center justify-center gap-2 px-3 py-1 rounded-full transition-all duration-400 ${
                      isHighlighted
                        ? 'bg-[#FAF0EC] text-[#4A1721] font-bold ring-1 ring-[#DFC4A6] shadow-2xs'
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
                    <span className="text-[#DEC9B7]">·</span>
                  )}
                </React.Fragment>
              );
            })}
          </div>
        </Reveal>
      </section>

      {/* 3 Distinct Color-Banded Editorial Story Chapters (1 Full Screen Each on Mobile with Scroll Snap) */}
      {SERVICE_STORIES.map((story) => {
        const { theme } = story;
        return (
          <section
            id={`cerita-${story.slug}`}
            key={story.slug}
            className={`relative snap-start snap-always mobile-full-section flex items-center pt-[104px] pb-24 sm:pt-28 sm:pb-24 lg:pt-32 lg:pb-24 overflow-hidden ${theme.bandClass}`}
          >
            {/* Luxury Wedding Envelope V-Fold Transition */}
            <EnvelopeDivider {...theme.divider} />

            <div className="w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8 relative z-10">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-16 items-center">
                {/* Studio Mockup Visual Column with Subtle Editorial Scroll Parallax */}
                <ParallaxFrame
                  offset={14}
                  className={`lg:col-span-6 ${story.reverse ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  {story.isComingSoon ? (
                    <div
                      className={`relative rounded-[22px] lg:rounded-[24px] overflow-hidden border shadow-[0_24px_56px_-24px_rgba(24,10,14,0.28)] aspect-[16/11] sm:aspect-[4/3] ${theme.frameBorderClass} ${theme.frameBgClass}`}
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
                      className={`group block relative rounded-[22px] lg:rounded-[24px] overflow-hidden border shadow-[0_24px_56px_-24px_rgba(24,10,14,0.28)] aspect-[16/11] sm:aspect-[4/3] ${theme.frameBorderClass} ${theme.frameBgClass}`}
                    >
                      {story.slug === 'wedding-planner' ? (
                        renderWeddingPlannerStudioStage()
                      ) : (
                        <img
                          src={story.image}
                          alt={story.imageAlt}
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                        />
                      )}
                    </a>
                  )}
                </ParallaxFrame>

                {/* Clean, Uncluttered 4-Element Editorial Copy Column with Staggered Reveal */}
                <StaggerGroup
                  stagger={0.08}
                  delayChildren={0.06}
                  className={`lg:col-span-6 space-y-3.5 sm:space-y-4 lg:space-y-5 max-w-xl ${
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
                      className={`text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.2em] ${theme.eyebrowClass}`}
                    >
                      {story.eyebrow}
                    </span>
                  </StaggerItem>

                  {/* 2. Unified Problem → Solution Headline */}
                  <StaggerItem y={20}>
                    <h3
                      className={`text-[24px] sm:text-3xl lg:text-4xl font-serif font-bold tracking-tight leading-[1.18] ${theme.headlineClass}`}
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
                      className={`text-[13.5px] sm:text-[15px] lg:text-base leading-relaxed max-w-md ${theme.bodyClass}`}
                    >
                      {story.description}
                    </p>
                  </StaggerItem>

                  {/* 4. Distinct, Unmistakable Solid CTA Button (Full-Width Thumb-Friendly on Mobile) */}
                  <StaggerItem y={16} className="pt-1.5 lg:pt-2">
                    {story.isComingSoon ? (
                      <button
                        type="button"
                        disabled
                        aria-disabled="true"
                        className={`w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-bold tracking-wide select-none ${theme.buttonClass}`}
                      >
                        <Clock className="w-4 h-4 text-[#E5A95C]" />
                        <span>{story.ctaLabel}</span>
                      </button>
                    ) : (
                      <a
                        href={SERVICE_ROUTES[story.slug]}
                        onClick={(e) => handleOpenService(e, story.slug)}
                        className={`group w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-full text-sm font-bold transition-all active:scale-98 ${theme.buttonClass}`}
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
