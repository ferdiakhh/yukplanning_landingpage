import React, { useEffect, useRef, useState } from 'react';
import { LandingSessionStatus } from '../utils/onboardingSession';
import { Reveal } from './MotionReveal';
import { YukPlanningLogo } from './YukPlanningLogo';

interface HeroProps {
  onOpenModal: () => void;
  basePrice?: number;
  sessionStatus?: LandingSessionStatus;
  onOpenDashboard?: () => void;
}

interface HeroSlide {
  id: string;
  image: string;
  alt: string;
  caption: string;
  mobileFocusClass: string;
  width: number;
  height: number;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'planner',
    image: '/images/hero_wedding_planning.webp',
    alt: 'Pasangan calon pengantin merencanakan persiapan pernikahan bersama dengan Wedding Planner YukPlanning',
    caption: '01 — Rencana Pernikahan Berdua',
    mobileFocusClass: 'object-[52%_20%]',
    width: 1200,
    height: 896,
  },
  {
    id: 'qr-checkin',
    image: '/images/hero_qr_checkin.webp',
    alt: 'Tamu undangan melakukan registrasi check-in Buku Tamu QR Code di meja penerima tamu resepsi pernikahan',
    caption: '02 — Registrasi QR di Meja Tamu',
    mobileFocusClass: 'object-[48%_22%]',
    width: 1200,
    height: 896,
  },
  {
    id: 'moment-camera',
    image: '/images/hero_moment_camera.webp',
    alt: 'Tamu resepsi memotret momen pernikahan dengan web app YukMoment',
    caption: '03 — Serunya Acara dari Mata Tamu (YukMoment)',
    mobileFocusClass: 'object-[50%_38%]',
    width: 1200,
    height: 896,
  },
  {
    id: 'reception',
    image: '/images/hero_wedding_couple.webp',
    alt: 'Pasangan pengantin Indonesia merayakan hari bahagia dengan tenang bersama YukPlanning',
    caption: '04 — Hari Bahagia Tanpa Drama',
    mobileFocusClass: 'object-[50%_20%]',
    width: 1000,
    height: 1500,
  },
];

const AUTOPLAY_INTERVAL_MS = 5500;

export const Hero: React.FC<HeroProps> = ({
  onOpenModal,
  sessionStatus = 'guest',
  onOpenDashboard,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [mountedSlides, setMountedSlides] = useState<number[]>([0]);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartX = useRef<number | null>(null);
  const mobileStageRef = useRef<HTMLDivElement>(null);
  const mobilePosterRef = useRef<HTMLDivElement>(null);
  const mobilePhotoLayerRef = useRef<HTMLDivElement>(null);
  const mobileMastheadRef = useRef<HTMLDivElement>(null);

  const selectSlide = (nextIdx: number) => {
    const normalized = ((nextIdx % HERO_SLIDES.length) + HERO_SLIDES.length) % HERO_SLIDES.length;
    setMountedSlides((prev) => (prev.includes(normalized) ? prev : [...prev, normalized]));
    setActiveSlide(normalized);
  };

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => {
        const next = (prev + 1) % HERO_SLIDES.length;
        setMountedSlides((loaded) => (loaded.includes(next) ? loaded : [...loaded, next]));
        return next;
      });
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  // Mobile-only (< 1024px) 2-Beat Scroll Choreography:
  // Beat 1 (0 -> headerH): Navbar glides off screen 1:1 while Hero card rises seamlessly.
  // Beat 2 (headerH -> headerH + 190px): Framed Hero expands edge-to-edge into true 100svh fullscreen,
  // resting cleanly on a snap stop before the next scroll advances to Section 2.
  useEffect(() => {
    const mq = window.matchMedia('(max-width: 1023px)');
    const EXPAND_RUNWAY = 190;
    let rafId = 0;

    const updateMobileHeroFrame = () => {
      rafId = 0;
      const stage = mobileStageRef.current;
      const poster = mobilePosterRef.current;
      const photoLayer = mobilePhotoLayerRef.current;
      const masthead = mobileMastheadRef.current;
      if (!stage || !poster || !mq.matches) return;

      const rootStyle = getComputedStyle(document.documentElement);
      const headerH = parseFloat(rootStyle.getPropertyValue('--yp-header-h')) || 64;
      const scrollY = Math.max(0, window.scrollY);
      const isTabletPortrait = window.innerWidth >= 640;

      const basePadX = isTabletPortrait ? 24 : 12;
      const basePadTop = isTabletPortrait ? 12 : 10;
      const basePadBottom = isTabletPortrait ? 16 : 12;

      // Phase 1: Keep bottom edge rock-steady while top bar glides away 1:1
      const remainingHeader = Math.max(0, headerH - scrollY);

      // Phase 2: Once top bar has vanished, expand frame smoothly to 100% fullscreen
      const rawProgress = (scrollY - headerH) / EXPAND_RUNWAY;
      const p = Math.min(1, Math.max(0, rawProgress));
      const eased = 1 - Math.pow(1 - p, 2);

      const padTop = basePadTop * (1 - eased);
      const padX = basePadX * (1 - eased);
      const padBottom = remainingHeader + basePadBottom * (1 - eased);
      const radius = 28 * (1 - eased);
      const borderAlpha = 0.65 * (1 - eased);

      stage.style.paddingTop = `${padTop.toFixed(2)}px`;
      stage.style.paddingLeft = `${padX.toFixed(2)}px`;
      stage.style.paddingRight = `${padX.toFixed(2)}px`;
      stage.style.paddingBottom = `${padBottom.toFixed(2)}px`;

      poster.style.borderRadius = `${radius.toFixed(2)}px`;
      poster.style.borderColor = `rgba(223, 196, 166, ${borderAlpha.toFixed(3)})`;
      poster.style.borderWidth = eased > 0.96 ? '0px' : '1px';

      if (photoLayer) {
        photoLayer.style.transform = `scale(${(1 + 0.04 * eased).toFixed(4)})`;
      }

      if (masthead) {
        const mastheadRaw = Math.min(1, Math.max(0, (p - 0.15) / 0.85));
        const mastheadEased = 1 - Math.pow(1 - mastheadRaw, 2);
        masthead.style.opacity = `${(0.96 * mastheadEased).toFixed(3)}`;
        masthead.style.transform = `translate3d(0, ${(-10 * (1 - mastheadEased)).toFixed(2)}px, 0) scale(${(0.94 + 0.06 * mastheadEased).toFixed(4)})`;
      }
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateMobileHeroFrame);
      }
    };

    updateMobileHeroFrame();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate);
    window.addEventListener('yp:header-resize', scheduleUpdate);
    mq.addEventListener('change', scheduleUpdate);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      window.removeEventListener('yp:header-resize', scheduleUpdate);
      mq.removeEventListener('change', scheduleUpdate);
    };
  }, []);

  const current = HERO_SLIDES[activeSlide];

  const primaryLabel =
    sessionStatus === 'active'
      ? 'Masuk ke Dashboard'
      : sessionStatus === 'pending_payment'
        ? 'Lanjutkan Pembayaran'
        : 'Mulai Sekarang';

  const handlePrimaryAction = () => {
    if (sessionStatus === 'active' && onOpenDashboard) {
      onOpenDashboard();
      return;
    }
    onOpenModal();
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;

    if (Math.abs(delta) > 40) {
      if (delta < 0) {
        selectSlide(activeSlide + 1);
      } else {
        selectSlide(activeSlide - 1);
      }
    }
  };

  return (
    <section className="relative overflow-x-clip lg:overflow-hidden">
      {/* Warm Ivory & Champagne Editorial Ambient Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none -z-10"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 72% 15%, rgba(231, 200, 147, 0.20) 0%, transparent 60%), radial-gradient(ellipse 65% 50% at 15% 25%, rgba(232, 197, 200, 0.22) 0%, transparent 60%)',
        }}
      />

      {/* =====================================================================
          MOBILE & PORTRAIT TABLET (< lg):
          2-BEAT SCROLL-TO-FULLSCREEN EDITORIAL COVER POSTER
          Beat 0 (Idle): Framed rounded poster cleanly below Top Bar
          Beat 1 (1st Scroll): Top Bar glides out -> Poster expands to 100svh Fullscreen (snaps here)
          Beat 2 (2nd Scroll): Smoothly transitions to Section 2 (#pengenalan-layanan)
         ===================================================================== */}
      <div className="block lg:hidden relative mobile-hero-track">
        {/* Fullscreen Hero Snap Rest Anchor (at scrollY = headerH + 190px) */}
        <div
          aria-hidden="true"
          className="absolute bottom-0 inset-x-0 mobile-hero-snap snap-start snap-always pointer-events-none"
        />

        {/* Sticky Dynamic-Viewport Stage hosting the morphing Poster Frame */}
        <div
          ref={mobileStageRef}
          className="sticky top-0 mobile-hero-stage w-full flex flex-col"
          style={{
            paddingTop: '10px',
            paddingLeft: '12px',
            paddingRight: '12px',
            paddingBottom: 'calc(var(--yp-header-h, 64px) + 12px)',
          }}
        >
          <div
            ref={mobilePosterRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            style={{
              borderRadius: '28px',
              borderWidth: '1px',
              borderStyle: 'solid',
              borderColor: 'rgba(223, 196, 166, 0.65)',
            }}
            className="relative flex-1 w-full overflow-hidden bg-[#240A11] shadow-[0_26px_64px_-22px_rgba(45,14,22,0.44)] flex flex-col justify-between will-change-[border-radius]"
          >
            {/* Crossfading Editorial Wedding Photography with subtle fullscreen depth zoom */}
            <div
              ref={mobilePhotoLayerRef}
              className="absolute inset-0 will-change-transform"
            >
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeSlide;
                if (idx !== 0 && !mountedSlides.includes(idx)) return null;
                return (
                  <img
                    key={slide.id}
                    src={slide.image}
                    alt={slide.alt}
                    width={slide.width}
                    height={slide.height}
                    fetchPriority={idx === 0 ? 'high' : undefined}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding={idx === 0 ? 'sync' : 'async'}
                    className={`absolute inset-0 w-full h-full object-cover ${slide.mobileFocusClass} transition-opacity duration-1000 ease-in-out ${
                      isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                    }`}
                  />
                );
              })}
            </div>

            {/* Subtle Top Scrim for Story Bars + Fullscreen Masthead & Rich Velvet Burgundy Bottom Fade */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none bg-gradient-to-b from-[#1A070C]/65 via-[#1A070C]/18 via-[20%] to-transparent to-[36%]"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, #20080F 0%, rgba(32, 8, 15, 0.94) 30%, rgba(32, 8, 15, 0.62) 50%, rgba(32, 8, 15, 0.12) 68%, transparent 100%)',
              }}
            />

            {/* TOP OF POSTER: Minimal Story Progress Bars + Whisper Caption + Fullscreen Center Masthead */}
            <div className="relative z-10 px-4 pt-4 space-y-2">
              <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="Pilih foto momen">
                {HERO_SLIDES.map((slide, idx) => {
                  const isActive = idx === activeSlide;
                  return (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      aria-label={slide.caption}
                      onClick={() => selectSlide(idx)}
                      className="h-1 rounded-full bg-white/30 overflow-hidden cursor-pointer"
                    >
                      <span
                        className={`block h-full rounded-full transition-all duration-500 ${
                          isActive
                            ? 'w-full bg-[#E7C893]'
                            : idx < activeSlide
                              ? 'w-full bg-white/75'
                              : 'w-0'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[11px] text-white/90">
                <span className="font-editorial italic font-semibold tracking-wide drop-shadow-xs truncate">
                  {current.caption}
                </span>
                <span className="font-mono text-[10px] text-[#F4DDB0]/90 shrink-0 ml-2">
                  0{activeSlide + 1}/0{HERO_SLIDES.length}
                </span>
              </div>

              {/* Fullscreen-Only Editorial Center Masthead Logo (fades in smoothly as Top Bar vanishes) */}
              <div
                ref={mobileMastheadRef}
                style={{ opacity: 0, transform: 'translate3d(0, -10px, 0) scale(0.94)' }}
                className="pt-2.5 flex justify-center pointer-events-none will-change-[opacity,transform]"
              >
                <YukPlanningLogo
                  variant="light"
                  className="h-8 sm:h-9 w-auto drop-shadow-[0_4px_14px_rgba(18,5,9,0.55)]"
                />
              </div>
            </div>

            {/* BOTTOM OF POSTER: Symmetrical Magazine Typography + Thumb-Zone Action + Editorial Scroll Cue */}
            <div className="relative z-10 px-5 sm:px-8 pb-[calc(1.15rem+env(safe-area-inset-bottom,0px))] sm:pb-7 pt-5 text-center space-y-3">
              <h1 className="text-[29px] sm:text-[38px] font-serif font-bold text-white tracking-[-0.015em] leading-[1.14] drop-shadow-xs">
                Rencanakan, Undang,
                <br />
                &amp; Abadikan{' '}
                <span className="font-editorial italic font-bold text-[#E7C893] whitespace-nowrap">
                  Hari Bahagiamu
                </span>
                <br />
                dalam Satu Tempat.
              </h1>

              <p className="text-[13px] sm:text-sm text-[#F0E1E4]/92 leading-relaxed max-w-[320px] sm:max-w-md mx-auto">
                Wedding Planner, Undangan Digital &amp; Buku Tamu QR, hingga YukMoment untuk
                persiapan pernikahan hingga hari resepsi yang lebih tenang dan berkesan.
              </p>

              {/* Primary CTA + Immediate Quiet Social Proof */}
              <div className="pt-1 flex flex-col items-center gap-2.5">
                <button
                  type="button"
                  onClick={handlePrimaryAction}
                  className={`w-full max-w-[320px] py-3.5 px-6 rounded-full text-sm font-extrabold shadow-[0_14px_32px_-8px_rgba(0,0,0,0.5)] transition-all active:scale-98 cursor-pointer ${
                    sessionStatus === 'active'
                      ? 'bg-[#2A7545] hover:bg-[#215E37] text-white'
                      : 'animate-shimmer bg-gradient-to-r from-[#E7C893] via-[#F4DDB0] to-[#DFB97A] text-[#341118]'
                  }`}
                >
                  {primaryLabel}
                </button>

                <div className="flex items-center justify-center gap-2">
                  <div className="flex items-center -space-x-2 shrink-0">
                    <img
                      src="/images/hero_wedding_couple.webp"
                      alt="Pasangan pengantin YukPlanning"
                      width={20}
                      height={20}
                      loading="lazy"
                      decoding="async"
                      className="w-5 h-5 rounded-full object-cover border border-[#E7C893]/60"
                    />
                    <img
                      src="/images/wedding_couple_sunset.webp"
                      alt="Pasangan pengantin YukPlanning"
                      width={20}
                      height={20}
                      loading="lazy"
                      decoding="async"
                      className="w-5 h-5 rounded-full object-cover border border-[#E7C893]/60"
                    />
                    <img
                      src="/images/wedding_rings_flatlay.webp"
                      alt="Cincin pernikahan"
                      width={20}
                      height={20}
                      loading="lazy"
                      decoding="async"
                      className="w-5 h-5 rounded-full object-cover border border-[#E7C893]/60"
                    />
                  </div>
                  <p className="text-[11px] text-[#EAD6DA]/90 whitespace-nowrap">
                    Dipercaya <strong className="text-[#F8E2B8]">1.450+ pasangan</strong> pengantin
                  </p>
                </div>
              </div>

              {/* Editorial Scroll-Down Cue anchored cleanly at bottom edge */}
              <div className="pt-2.5 border-t border-white/12 flex justify-center">
                <a
                  href="#pengenalan-layanan"
                  aria-label="Gulir ke bawah untuk menjelajahi layanan YukPlanning"
                  className="group inline-flex items-center justify-center gap-2 px-4 py-1 text-[#F6E5D4]/90 hover:text-white transition-colors"
                >
                  <span className="text-[11.5px] font-medium tracking-[0.06em] text-[#F6E5D4]/90 group-hover:text-white transition-colors">
                    Jelajahi Layanan
                  </span>
                  <svg
                    viewBox="0 0 24 22"
                    fill="none"
                    aria-hidden="true"
                    className="w-[15px] h-[15px] text-[#E7C893] overflow-visible shrink-0"
                  >
                    <path
                      d="M5.5 5.5L12 11.5L18.5 5.5"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-scroll-chevron-1"
                    />
                    <path
                      d="M5.5 11.5L12 17.5L18.5 11.5"
                      stroke="currentColor"
                      strokeWidth="1.9"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="animate-scroll-chevron-2"
                    />
                  </svg>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* =====================================================================
          DESKTOP & IPAD LANDSCAPE (lg+): LOCKED 2-COLUMN EDITORIAL LAYOUT
         ===================================================================== */}
      <div className="hidden lg:block pt-10 pb-20">
        <div className="max-w-7xl mx-auto px-8">
          <div className="grid grid-cols-12 gap-12 xl:gap-14 items-center">
            {/* LEFT: Clean, Human, To-the-Point Editorial Hero Copy */}
            <div className="col-span-6 space-y-5 text-left">
              <Reveal immediate y={20} duration={0.75} delay={0.03}>
                <p
                  role="presentation"
                  aria-hidden="true"
                  className="text-[44px] xl:text-[48px] font-serif font-bold text-[#341118] tracking-[-0.02em] leading-[1.13]"
                >
                  Rencanakan, Undang,
                  <br /> &amp; Abadikan{' '}
                  <span className="font-editorial italic font-bold text-[#7A2838] whitespace-nowrap">
                    Hari Bahagiamu
                  </span>
                  <br /> dalam Satu Tempat.
                </p>
              </Reveal>

              <Reveal immediate y={18} duration={0.72} delay={0.12}>
                <p className="text-base text-[#6B5057] leading-relaxed max-w-lg">
                  Mulai dari Wedding Planner, Undangan Digital &amp; Buku Tamu QR, hingga
                  YukMoment—semua hadir agar persiapan pernikahan hingga hari resepsimu lebih
                  tenang, praktis, dan berkesan.
                </p>
              </Reveal>

              <Reveal immediate y={16} duration={0.7} delay={0.2}>
                <div className="flex flex-wrap items-center gap-x-7 gap-y-3 pt-1">
                  <button
                    type="button"
                    onClick={handlePrimaryAction}
                    className={`px-8 py-3.5 text-sm font-bold text-white active:scale-98 rounded-full shadow-[0_14px_30px_-10px_rgba(92,31,43,0.42)] transition-all inline-flex items-center justify-center cursor-pointer ${
                      sessionStatus === 'active'
                        ? 'bg-[#2A7545] hover:bg-[#215E37]'
                        : 'animate-shimmer bg-[#5C1F2B] hover:bg-[#46151F] border border-[#C89B54]/40'
                    }`}
                  >
                    <span>{primaryLabel}</span>
                  </button>

                  <a
                    href="#pengenalan-layanan"
                    className="inline-flex items-center text-sm font-semibold text-[#5C1F2B] hover:text-[#341118] transition-colors py-2"
                  >
                    <span className="border-b border-[#C89B54]/70 hover:border-[#5C1F2B] pb-0.5 transition-colors">
                      Jelajahi Layanan
                    </span>
                  </a>
                </div>
              </Reveal>

              <Reveal immediate y={14} duration={0.7} delay={0.28}>
                <div className="pt-2 flex items-center gap-3">
                  <div className="flex items-center -space-x-2 shrink-0">
                    <img
                      src="/images/hero_wedding_couple.webp"
                      alt="Pasangan pengantin YukPlanning"
                      width={28}
                      height={28}
                      loading="lazy"
                      decoding="async"
                      className="w-7 h-7 rounded-full object-cover border-2 border-[#FAF6F1]"
                    />
                    <img
                      src="/images/wedding_couple_sunset.webp"
                      alt="Pasangan pengantin YukPlanning"
                      width={28}
                      height={28}
                      loading="lazy"
                      decoding="async"
                      className="w-7 h-7 rounded-full object-cover border-2 border-[#FAF6F1]"
                    />
                    <img
                      src="/images/wedding_rings_flatlay.webp"
                      alt="Cincin pernikahan"
                      width={28}
                      height={28}
                      loading="lazy"
                      decoding="async"
                      className="w-7 h-7 rounded-full object-cover border-2 border-[#FAF6F1]"
                    />
                  </div>
                  <p className="text-xs text-[#70535A]">
                    Dipercaya <strong className="text-[#341118]">1.450+ pasangan</strong> calon
                    pengantin di Indonesia
                  </p>
                </div>
              </Reveal>
            </div>

            {/* RIGHT: Clean Gallery-Grade Editorial Wedding Photograph */}
            <Reveal
              immediate
              y={22}
              scale={0.975}
              duration={0.85}
              delay={0.14}
              className="col-span-6"
            >
              <div
                onMouseEnter={() => setIsPaused(true)}
                onMouseLeave={() => setIsPaused(false)}
              >
                {/* Photo Wrapper with Dedicated Offset Champagne Hairline Border */}
                <div className="relative">
                  <div
                    aria-hidden="true"
                    className="absolute -inset-2 rounded-[30px] border border-[#E5D2BE]/80 pointer-events-none"
                  />

                  {/* Uncluttered Pure Photography Canvas */}
                  <div
                    onClick={() => selectSlide(activeSlide + 1)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        selectSlide(activeSlide + 1);
                      }
                    }}
                    aria-label="Ganti foto momen pernikahan berikutnya"
                    className="relative rounded-[24px] overflow-hidden bg-[#261217] shadow-[0_26px_60px_-22px_rgba(52,17,24,0.30)] h-[416px] xl:h-[440px] cursor-pointer select-none"
                  >
                    {HERO_SLIDES.map((slide, idx) => {
                      const isActive = idx === activeSlide;
                      if (idx !== 0 && !mountedSlides.includes(idx)) return null;
                      return (
                        <img
                          key={slide.id}
                          src={slide.image}
                          alt={slide.alt}
                          width={slide.width}
                          height={slide.height}
                          fetchPriority={idx === 0 ? 'high' : undefined}
                          loading={idx === 0 ? 'eager' : 'lazy'}
                          decoding={idx === 0 ? 'sync' : 'async'}
                          className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-1000 ease-in-out ${
                            isActive ? 'opacity-100' : 'opacity-0 pointer-events-none'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Quiet Magazine Caption + Ultra-Minimal Dots Cleanly Outside Frame */}
                <div className="mt-4 px-1 flex items-center justify-between gap-4">
                  <p className="text-[13px] font-editorial italic font-semibold text-[#6A4C53] tracking-wide truncate">
                    {current.caption}
                  </p>

                  <div
                    className="flex items-center gap-1.5 shrink-0"
                    role="tablist"
                    aria-label="Pilih foto momen"
                  >
                    {HERO_SLIDES.map((slide, idx) => {
                      const isActive = idx === activeSlide;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={slide.caption}
                          onClick={() => selectSlide(idx)}
                          className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                            isActive
                              ? 'w-6 bg-[#5C1F2B]'
                              : 'w-1.5 bg-[#D8C2AE] hover:bg-[#A68060]'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
};
