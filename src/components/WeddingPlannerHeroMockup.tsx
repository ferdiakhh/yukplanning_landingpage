import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { EDITORIAL_EASE } from './MotionReveal';

interface DeckCard {
  id: string;
  number: string;
  label: string;
  src: string;
  alt: string;
}

const MOBILE_DECK_CARDS: DeckCard[] = [
  {
    id: 'beranda',
    number: '01',
    label: 'Beranda & Countdown Hari-H',
    src: '/images/mockups/mobile/mockup-mobile-beranda.webp',
    alt: 'Layar Mobile Beranda dan Countdown Hari-H YukPlanning',
  },
  {
    id: 'tabungan',
    number: '02',
    label: 'Tabungan Komitmen Bersama',
    src: '/images/mockups/mobile/mockup-mobile-tabungan.webp',
    alt: 'Layar Mobile Tabungan Komitmen Bersama YukPlanning',
  },
  {
    id: 'anggaran',
    number: '03',
    label: 'Alokasi Anggaran',
    src: '/images/mockups/mobile/mockup-mobile-anggaran.webp',
    alt: 'Layar Mobile Alokasi Anggaran YukPlanning',
  },
  {
    id: 'todo',
    number: '04',
    label: 'Todo List',
    src: '/images/mockups/mobile/mockup-mobile-todo.webp',
    alt: 'Layar Mobile Todo List YukPlanning',
  },
  {
    id: 'vendor',
    number: '05',
    label: 'Direktori Vendor Hub',
    src: '/images/mockups/mobile/mockup-mobile-vendor-hub.webp',
    alt: 'Layar Mobile Vendor Hub YukPlanning',
  },
  {
    id: 'tamu',
    number: '06',
    label: 'Daftar Tamu & Porsi Katering',
    src: '/images/mockups/mobile/mockup-mobile-daftar-tamu.webp',
    alt: 'Layar Mobile Daftar Tamu dan Kuota Katering YukPlanning',
  },
];

const AUTOPLAY_MS = 3800;

/**
 * Editorial Hero Device Showcase for Wedding Planner:
 * Steady Silver MacBook Pro (Beranda) anchored left-back, paired with an interactive
 * 3D Fanned iPhone Card Deck (5 real mobile screens) featuring a tactile Tuck-to-Back
 * shuffle animation where every phone remains 100% unclipped and visible.
 */
export const WeddingPlannerHeroMockup: React.FC = () => {
  const prefersReducedMotion = useReducedMotion();
  const [activeIdx, setActiveIdx] = useState(0);
  const [tuckingIdx, setTuckingIdx] = useState<number | null>(null);
  const [isPaused, setIsPaused] = useState(false);
  const tuckTimerRef = useRef<number | null>(null);
  const touchStartXRef = useRef<number | null>(null);

  const count = MOBILE_DECK_CARDS.length;
  const currentCard = MOBILE_DECK_CARDS[activeIdx];

  const advanceTo = (nextIdx: number) => {
    const normalized = ((nextIdx % count) + count) % count;
    if (normalized === activeIdx) return;

    const prevFront = activeIdx;
    setTuckingIdx(prevFront);
    setActiveIdx(normalized);

    if (tuckTimerRef.current) window.clearTimeout(tuckTimerRef.current);
    tuckTimerRef.current = window.setTimeout(() => {
      setTuckingIdx((curr) => (curr === prevFront ? null : curr));
    }, 680);
  };

  const handleNext = () => {
    advanceTo((activeIdx + 1) % count);
  };

  const handlePrev = () => {
    advanceTo((activeIdx - 1 + count) % count);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    const startX = touchStartXRef.current;
    touchStartXRef.current = null;
    if (startX === null) return;
    const endX = e.changedTouches[0]?.clientX ?? startX;
    const delta = endX - startX;
    if (Math.abs(delta) < 32) return;
    if (delta < 0) {
      handleNext();
    } else {
      handlePrev();
    }
  };

  useEffect(() => {
    if (isPaused || prefersReducedMotion) return;
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => {
        const next = (prev + 1) % count;
        setTuckingIdx(prev);
        if (tuckTimerRef.current) window.clearTimeout(tuckTimerRef.current);
        tuckTimerRef.current = window.setTimeout(() => {
          setTuckingIdx((curr) => (curr === prev ? null : curr));
        }, 680);
        return next;
      });
    }, AUTOPLAY_MS);

    return () => window.clearInterval(timer);
  }, [isPaused, prefersReducedMotion, count]);

  useEffect(() => {
    return () => {
      if (tuckTimerRef.current) window.clearTimeout(tuckTimerRef.current);
    };
  }, []);

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="relative w-full h-full lg:h-auto flex flex-col justify-end lg:block select-none"
    >
      {/* ===================================================================== */}
      {/* MOBILE (< lg): Editorial Half-Peek Symmetrical 3D Fanned iPhone Deck  */}
      {/* Pure, uncluttered hero phone rising softly from the bottom edge       */}
      {/* ===================================================================== */}
      <div className="lg:hidden flex-1 flex flex-col justify-end min-h-[280px]">
        {/* Zoomed Half-Peek Stage */}
        <div
          role="button"
          tabIndex={0}
          onClick={handleNext}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleNext();
            }
          }}
          aria-label={`Ketuk atau geser untuk melihat layar mobile berikutnya (sedang tampil: ${currentCard.label})`}
          className="relative flex-1 w-full min-h-[260px] cursor-pointer focus:outline-none"
        >
          {/* Soft Blush Radial Halo (Full-bleed so zero vertical seam at container edge) */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-10 top-0 bottom-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse 68% 72% at 50% 42%, rgba(236, 206, 209, 0.46) 0%, rgba(247, 232, 224, 0.18) 54%, rgba(250, 246, 241, 0) 82%)',
            }}
          />
          {/* Whisper Champagne Arch Framing the Rising Deck */}
          <div
            aria-hidden="true"
            className="absolute inset-x-3 top-2 -bottom-6 rounded-t-[176px] border border-[#E5D2BE]/80 pointer-events-none"
          />

          {/* Centered Large Symmetrical 3D Fanned iPhone Deck (True Deliberate Half-Peek) */}
          <div className="absolute left-1/2 -translate-x-1/2 top-2 w-[75%] min-[390px]:w-[77%] max-w-[336px] aspect-[9/19.1]">
            {MOBILE_DECK_CARDS.map((card, idx) => {
              const depth = (idx - activeIdx + count) % count;

              let targetX = 0;
              let targetY = 38;
              let targetRotate = 0;
              let targetScale = 0.82;
              let targetOpacity = 0;
              let targetZ = 5;

              if (depth === 0) {
                targetX = 0;
                targetY = 0;
                targetRotate = 0;
                targetScale = 1;
                targetOpacity = 1;
                targetZ = 30;
              } else if (depth === 1) {
                targetX = 62;
                targetY = 24;
                targetRotate = 7.5;
                targetScale = 0.9;
                targetOpacity = 0.86;
                targetZ = 20;
              } else if (depth === count - 1) {
                targetX = -62;
                targetY = 26;
                targetRotate = -7.5;
                targetScale = 0.89;
                targetOpacity = 0.78;
                targetZ = 18;
              }

              return (
                <motion.div
                  key={`m-card-${card.id}`}
                  initial={false}
                  animate={{
                    x: targetX,
                    y: targetY,
                    rotate: targetRotate,
                    scale: targetScale,
                    opacity: targetOpacity,
                  }}
                  transition={{
                    duration: prefersReducedMotion ? 0.15 : 0.56,
                    ease: EDITORIAL_EASE,
                  }}
                  style={{
                    zIndex: targetZ,
                    transformOrigin: '50% 65%',
                  }}
                  className="absolute inset-0 will-change-transform pointer-events-none"
                >
                  <img
                    src={card.src}
                    alt={card.alt}
                    fetchPriority={idx === 0 ? 'high' : undefined}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding={idx === 0 ? 'sync' : 'async'}
                    className={`w-full h-full object-contain object-top ${
                      depth === 0
                        ? 'drop-shadow-[0_24px_38px_rgba(38,11,18,0.34)]'
                        : 'drop-shadow-[0_14px_24px_rgba(38,11,18,0.18)]'
                    }`}
                  />
                </motion.div>
              );
            })}
          </div>

          {/* Silky Warm Ivory Mist Veil with Solid Ivory Shelf so Indicator Dots Never Collide with Phone UI */}
          <div
            className="pointer-events-none absolute -inset-x-8 bottom-0 h-28 z-40 flex items-end justify-center pb-[calc(1.1rem+env(safe-area-inset-bottom,0px))]"
            style={{
              background:
                'linear-gradient(to top, #FAF6F1 0%, #FAF6F1 36%, rgba(250,246,241,0.88) 62%, rgba(250,246,241,0) 100%)',
            }}
          >
            <div
              className="pointer-events-auto flex items-center gap-1"
              role="tablist"
              aria-label="Pilih tampilan layar mobile"
              onClick={(e) => e.stopPropagation()}
            >
              {MOBILE_DECK_CARDS.map((card, idx) => {
                const isActive = idx === activeIdx;
                return (
                  <button
                    key={`m-dot-${card.id}`}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={card.label}
                    onClick={() => advanceTo(idx)}
                    className="p-1.5 cursor-pointer focus:outline-none"
                  >
                    <span
                      className={`block h-1.5 rounded-full transition-all duration-300 ${
                        isActive ? 'w-5 bg-[#5C1F2B]' : 'w-1.5 bg-[#D4BCAA] hover:bg-[#9A6E4A]'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ===================================================================== */}
      {/* DESKTOP (lg+): Steady Silver MacBook Pro + 3D Fanned iPhone Deck      */}
      {/* ===================================================================== */}
      <div className="hidden lg:block">
      {/* Editorial Stage with Whisper Champagne Arch & Soft Blush Glow */}
      <div className="relative pt-1 pb-4 sm:pb-5">
        <div
          aria-hidden="true"
          className="absolute inset-x-4 top-2 bottom-4 rounded-[36px] pointer-events-none"
          style={{
            background:
              'radial-gradient(ellipse 72% 68% at 50% 50%, rgba(236, 206, 209, 0.50) 0%, rgba(247, 232, 224, 0.25) 58%, rgba(250, 246, 241, 0) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute left-[10%] right-[12%] top-6 bottom-5 rounded-t-[180px] rounded-b-[28px] border border-[#E5D2BE]/75 pointer-events-none"
        />

        {/* Devices Canvas — top padding reserves exact height for the upright iPhone so vertical centering never touches navbar */}
        <div className="relative z-10 w-full flex items-end">
          {/* Left-Back Anchor: Steady Silver MacBook Pro (Beranda) */}
          <div className="w-[82%] sm:w-[83%] lg:w-[84%] mr-auto pt-[14%] sm:pt-[13.5%] lg:pt-[13%] pb-1">
            <img
              src="/images/mockups/web/mockup-web-beranda.webp"
              alt="Tampilan Web Beranda Wedding Planner YukPlanning"
              fetchPriority="high"
              loading="eager"
              decoding="sync"
              className="w-full h-auto drop-shadow-[0_22px_36px_rgba(44,14,20,0.16)]"
            />
          </div>

          {/* Right-Front Centerpiece: 3D Fanned iPhone Deck (100% Unclipped Full Phone Body) */}
          <div
            role="button"
            tabIndex={0}
            onClick={handleNext}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                handleNext();
              }
            }}
            aria-label={`Lihat layar aplikasi mobile berikutnya (sedang tampil: ${currentCard.label})`}
            className="absolute right-[8%] sm:right-[7.5%] lg:right-[6.5%] bottom-1 w-[30%] sm:w-[30.5%] lg:w-[30%] max-w-[206px] aspect-[9/19.1] cursor-pointer focus:outline-none group"
          >
            {MOBILE_DECK_CARDS.map((card, idx) => {
              const depth = (idx - activeIdx + count) % count;
              const isTucking = tuckingIdx === idx && !prefersReducedMotion;

              // Target fanned deck geometry for each layer
              let targetX = 34;
              let targetY = 17;
              let targetRotate = 12;
              let targetScale = 0.84;
              let targetOpacity = 0;
              let targetZ = 5;

              if (depth === 0) {
                targetX = 0;
                targetY = 0;
                targetRotate = 0;
                targetScale = 1;
                targetOpacity = 1;
                targetZ = 30;
              } else if (depth === 1) {
                targetX = 16;
                targetY = 8;
                targetRotate = 5.5;
                targetScale = 0.94;
                targetOpacity = 0.88;
                targetZ = 20;
              } else if (depth === 2) {
                targetX = 30;
                targetY = 15;
                targetRotate = 10.5;
                targetScale = 0.88;
                targetOpacity = 0.56;
                targetZ = 10;
              }

              // Tactile Tuck-to-Back keyframe trajectory when leaving front slot
              const animateProps = isTucking
                ? {
                    x: [0, -28, targetX],
                    y: [0, -12, targetY],
                    rotate: [0, -6.5, targetRotate],
                    scale: [1, 1.025, targetScale],
                    opacity: [1, 0.92, targetOpacity],
                  }
                : {
                    x: targetX,
                    y: targetY,
                    rotate: targetRotate,
                    scale: targetScale,
                    opacity: targetOpacity,
                  };

              const transitionProps = isTucking
                ? {
                    duration: 0.64,
                    times: [0, 0.36, 1],
                    ease: EDITORIAL_EASE,
                  }
                : {
                    duration: 0.52,
                    ease: EDITORIAL_EASE,
                  };

              return (
                <motion.div
                  key={card.id}
                  initial={false}
                  animate={animateProps}
                  transition={transitionProps}
                  style={{
                    zIndex: isTucking ? 15 : targetZ,
                    transformOrigin: '50% 78%',
                  }}
                  className="absolute inset-0 will-change-transform pointer-events-none"
                >
                  <img
                    src={card.src}
                    alt={card.alt}
                    fetchPriority={idx === 0 ? 'high' : undefined}
                    loading={idx === 0 ? 'eager' : 'lazy'}
                    decoding={idx === 0 ? 'sync' : 'async'}
                    className={`w-full h-full object-contain transition-transform duration-300 ${
                      depth === 0
                        ? 'drop-shadow-[0_22px_34px_rgba(38,11,18,0.34)] group-hover:-translate-y-1'
                        : 'drop-shadow-[0_14px_22px_rgba(38,11,18,0.20)]'
                    }`}
                  />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Quiet Editorial Magazine Caption + Minimal Interactive Dots */}
      <div className="mt-1 px-1 flex items-center justify-between gap-4">
        <p className="text-[12.5px] sm:text-[13px] font-editorial italic font-semibold text-[#6A4C53] tracking-wide truncate">
          {currentCard.number} — {currentCard.label}
        </p>

        <div
          className="flex items-center gap-1.5 shrink-0"
          role="tablist"
          aria-label="Pilih tampilan layar mobile"
        >
          {MOBILE_DECK_CARDS.map((card, idx) => {
            const isActive = idx === activeIdx;
            return (
              <button
                key={card.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={card.label}
                onClick={() => advanceTo(idx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  isActive ? 'w-5 bg-[#5C1F2B]' : 'w-1.5 bg-[#D8C2AE] hover:bg-[#A68060]'
                }`}
              />
            );
          })}
        </div>
      </div>
      </div>
    </div>
  );
};
