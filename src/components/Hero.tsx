import React, { useEffect, useState } from 'react';
import { LandingSessionStatus } from '../utils/onboardingSession';
import { Reveal } from './MotionReveal';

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
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'planner',
    image: '/images/hero_wedding_planning.jpg',
    alt: 'Pasangan calon pengantin merencanakan pernikahan bersama dengan YukPlanning',
    caption: '01 — Rencana Pernikahan Berdua',
  },
  {
    id: 'qr-checkin',
    image: '/images/hero_qr_checkin.jpg',
    alt: 'Tamu undangan melakukan registrasi check-in QR Code di meja penerima tamu resepsi pernikahan',
    caption: '02 — Registrasi QR di Meja Tamu',
  },
  {
    id: 'moment-camera',
    image: '/images/hero_moment_camera.jpg',
    alt: 'Tamu resepsi memotret momen pernikahan dengan web app YukMoment',
    caption: '03 — Serunya Acara dari Mata Tamu (YukMoment)',
  },
  {
    id: 'reception',
    image: '/images/hero_wedding_couple.jpg',
    alt: 'Pasangan pengantin Indonesia merayakan hari bahagia dengan tenang bersama YukPlanning',
    caption: '04 — Hari Bahagia Tanpa Drama',
  },
];

const AUTOPLAY_INTERVAL_MS = 5500;

export const Hero: React.FC<HeroProps> = ({
  onOpenModal,
  basePrice = 40000,
  sessionStatus = 'guest',
  onOpenDashboard,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
    }, AUTOPLAY_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [isPaused]);

  const current = HERO_SLIDES[activeSlide];

  const handlePrimaryAction = () => {
    if (sessionStatus === 'active' && onOpenDashboard) {
      onOpenDashboard();
      return;
    }
    onOpenModal();
  };

  return (
    <section className="relative pt-6 sm:pt-8 lg:pt-10 pb-14 sm:pb-18 lg:pb-20 overflow-hidden">
      {/* Warm Ivory & Champagne Editorial Ambient Glow */}
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none -z-10"
        style={{
          background:
            'radial-gradient(ellipse 80% 55% at 72% 15%, rgba(231, 200, 147, 0.20) 0%, transparent 60%), radial-gradient(ellipse 65% 50% at 15% 25%, rgba(232, 197, 200, 0.22) 0%, transparent 60%)',
        }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 xl:gap-14 items-center">
          {/* LEFT: Clean, Human, To-the-Point Editorial Hero Copy */}
          <div className="lg:col-span-6 space-y-5 text-left">
            {/* Clean 3-Line Mixed Serif & Italic Display Headline */}
            <Reveal immediate y={20} duration={0.75} delay={0.03}>
              <h1 className="text-[32px] sm:text-[42px] lg:text-[46px] xl:text-[50px] font-serif font-bold text-[#341118] tracking-tight leading-[1.13]">
                Rencanakan, Undang,
                <br className="hidden sm:inline" /> &amp; Abadikan{' '}
                <span className="font-editorial italic font-semibold text-[#7A2838] whitespace-nowrap">
                  Hari Bahagiamu
                </span>
                <br className="hidden sm:inline" /> dalam Satu Tempat.
              </h1>
            </Reveal>

            {/* Direct, Human 1-Sentence Subtitle */}
            <Reveal immediate y={18} duration={0.72} delay={0.12}>
              <p className="text-sm sm:text-base text-[#6B5057] leading-relaxed max-w-lg">
                Mulai dari Wedding Planner, Undangan Digital &amp; Buku Tamu QR, hingga
                YukMoment—semua hadir agar persiapan hingga hari resepsimu lebih tenang, praktis,
                dan berkesan.
              </p>
            </Reveal>

            {/* Clean Rounded-Full Primary CTA + Quiet Editorial Text Link */}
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
                  <span>
                    {sessionStatus === 'active'
                      ? 'Masuk ke Dashboard'
                      : sessionStatus === 'pending_payment'
                        ? 'Lanjutkan Pembayaran'
                        : 'Mulai Sekarang'}
                  </span>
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

            {/* Quiet Social Proof Line (No Marketplace Stars) */}
            <Reveal immediate y={14} duration={0.7} delay={0.28}>
              <div className="pt-2 flex items-center gap-3">
                <div className="flex items-center -space-x-2 shrink-0">
                  <img
                    src="/images/hero_wedding_couple.jpg"
                    alt="Pasangan pengantin YukPlanning"
                    className="w-7 h-7 rounded-full object-cover border-2 border-[#FAF6F1]"
                  />
                  <img
                    src="/images/wedding_couple_sunset.jpg"
                    alt="Pasangan pengantin YukPlanning"
                    className="w-7 h-7 rounded-full object-cover border-2 border-[#FAF6F1]"
                  />
                  <img
                    src="/images/wedding_rings_flatlay.jpg"
                    alt="Cincin pernikahan"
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
            className="lg:col-span-6"
          >
            <div
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              {/* Photo Wrapper with Dedicated Offset Champagne Hairline Border */}
              <div className="relative">
                <div
                  aria-hidden="true"
                  className="hidden sm:block absolute -inset-2 rounded-[30px] border border-[#E5D2BE]/80 pointer-events-none"
                />

                {/* Uncluttered Pure Photography Canvas */}
                <div
                  onClick={() => setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
                    }
                  }}
                  aria-label="Ganti foto momen pernikahan berikutnya"
                  className="relative rounded-[24px] overflow-hidden bg-[#261217] shadow-[0_26px_60px_-22px_rgba(52,17,24,0.30)] aspect-[4/3] lg:aspect-auto lg:h-[416px] xl:h-[440px] cursor-pointer select-none"
                >
                  {HERO_SLIDES.map((slide, idx) => {
                    const isActive = idx === activeSlide;
                    return (
                      <img
                        key={slide.id}
                        src={slide.image}
                        alt={slide.alt}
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
                <p className="text-xs sm:text-[13px] font-editorial italic font-semibold text-[#6A4C53] tracking-wide truncate">
                  {current.caption}
                </p>

                <div className="flex items-center gap-1.5 shrink-0" role="tablist" aria-label="Pilih foto momen">
                  {HERO_SLIDES.map((slide, idx) => {
                    const isActive = idx === activeSlide;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={slide.caption}
                        onClick={() => setActiveSlide(idx)}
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
    </section>
  );
};
