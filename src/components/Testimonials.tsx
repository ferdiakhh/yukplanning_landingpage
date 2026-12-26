import React, { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { Reveal, StaggerGroup, StaggerItem } from './MotionReveal';

interface CoupleStory {
  couple: string;
  meta: string;
  photo: string;
  photoAlt: string;
  quote: string;
}

const COUPLE_STORIES: CoupleStory[] = [
  {
    couple: 'Rania & Dimas',
    meta: 'Jakarta · Mei 2026',
    photo: '/images/hero_wedding_planning.webp',
    photoAlt: 'Rania dan Dimas merencanakan pernikahan bersama YukPlanning',
    quote:
      'Dulu tiap minggu selalu beda hitungan vendor di Excel. Sejak pindah ke YukPlanning, tabungan berdua dan jadwal DP langsung kelihatan rapi dari HP masing-masing.',
  },
  {
    couple: 'Nadia & Bagas',
    meta: 'Bandung · Agustus 2026',
    photo: '/images/hero_wedding_couple.webp',
    photoAlt: 'Nadia dan Bagas di hari resepsi pernikahan',
    quote:
      'Yang paling bikin lega pas hari-H: tamu tinggal scan QR dari undangan WA, meja pager ayu bebas antre, dan pembagian souvenir langsung tercatat rapi.',
  },
  {
    couple: 'Aulia & Reza',
    meta: 'Surabaya · Oktober 2026',
    photo: '/images/wedding_couple_sunset.webp',
    photoAlt: 'Aulia dan Reza pasangan YukPlanning',
    quote:
      'Cuma sekali bayar tapi kepakai dari berbulan-bulan sebelum akad sampai hari resepsi. Nggak ada drama pindah-pindah aplikasi atau pusing tagihan bulanan.',
  },
];

const StoryCard: React.FC<{ story: CoupleStory }> = ({ story }) => (
  <article className="group w-full bg-white rounded-[22px] border border-[#EAE0D5] overflow-hidden shadow-[0_14px_34px_-24px_rgba(52,17,24,0.22)] hover:-translate-y-0.5 hover:shadow-[0_22px_48px_-22px_rgba(52,17,24,0.28)] transition-all duration-300 flex flex-col">
    {/* Warm Editorial Couple Photograph */}
    <div className="aspect-[16/10] overflow-hidden bg-[#261217]">
      <img
        src={story.photo}
        alt={story.photoAlt}
        loading="lazy"
        decoding="async"
        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-700 ease-out"
      />
    </div>

    {/* Quiet Editorial Quote & Couple Nameplate */}
    <div className="p-6 flex-1 flex flex-col justify-between">
      <div>
        <span
          aria-hidden="true"
          className="block font-editorial text-4xl leading-none text-[#C89B54] select-none mb-2"
        >
          &ldquo;
        </span>
        <p className="text-[13.5px] sm:text-[14px] text-[#52393F] leading-relaxed">
          {story.quote}
        </p>
      </div>

      <div className="mt-6 pt-4 border-t border-[#F3EAE2] flex items-baseline justify-between gap-3">
        <h3 className="text-[17.5px] font-serif font-bold text-[#341118]">{story.couple}</h3>
        <span className="text-[11.5px] font-editorial italic font-semibold text-[#8A6B72] shrink-0">
          {story.meta}
        </span>
      </div>
    </div>
  </article>
);

export const Testimonials: React.FC = () => {
  const sliderRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const handleSliderScroll = () => {
    const container = sliderRef.current;
    if (!container) return;
    const cards = Array.from(container.children) as HTMLElement[];
    if (cards.length === 0) return;

    const viewportCenter = container.scrollLeft + container.clientWidth / 2;
    let closestIdx = 0;
    let closestDist = Infinity;

    cards.forEach((card, idx) => {
      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(cardCenter - viewportCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIdx = idx;
      }
    });

    if (closestIdx !== activeIndex) {
      setActiveIndex(closestIdx);
    }
  };

  const scrollToSlide = (idx: number) => {
    const container = sliderRef.current;
    if (!container) return;
    const bounded = Math.max(0, Math.min(COUPLE_STORIES.length - 1, idx));
    const targetCard = container.children[bounded] as HTMLElement | undefined;
    if (!targetCard) return;

    const targetLeft =
      targetCard.offsetLeft - (container.clientWidth - targetCard.offsetWidth) / 2;
    container.scrollTo({ left: Math.max(0, targetLeft), behavior: 'smooth' });
    setActiveIndex(bounded);
  };

  return (
    <section
      id="testimoni"
      className="py-16 sm:py-20 lg:py-24 bg-[#FAF6F1] border-t border-[#EFE3D8]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Minimal Editorial Header */}
        <Reveal y={20} className="text-center max-w-2xl mx-auto mb-8 sm:mb-12">
          <h2 className="text-[26px] sm:text-[38px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.18]">
            Cerita dari{' '}
            <span className="font-editorial italic font-bold text-[#7A2838]">
              Pasangan YukPlanning
            </span>
          </h2>
          <p className="mt-2 text-sm sm:text-[15.5px] text-[#6B5057] leading-relaxed">
            Bukan sekadar rapi di catatan, tapi lebih tenang hingga hari bahagia tiba.
          </p>
        </Reveal>

        {/* MOBILE (< md): Horizontal Swipeable Editorial Slider with Next-Card Peek */}
        <div className="md:hidden">
          <div
            ref={sliderRef}
            onScroll={handleSliderScroll}
            className="-mx-4 px-4 sm:-mx-6 sm:px-6 pb-3 flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {COUPLE_STORIES.map((story) => (
              <div
                key={story.couple}
                className="w-[84vw] max-w-[356px] shrink-0 snap-center flex"
              >
                <StoryCard story={story} />
              </div>
            ))}
          </div>

          {/* Quiet Editorial Pagination Dots + Prev/Next Controls */}
          <div className="mt-4 flex items-center justify-between px-1">
            <div className="flex items-center gap-1.5" role="tablist" aria-label="Pilih testimoni">
              {COUPLE_STORIES.map((story, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={story.couple}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`Testimoni ${story.couple}`}
                    onClick={() => scrollToSlide(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive ? 'w-6 bg-[#5C1F2B]' : 'w-1.5 bg-[#D8C2AE] hover:bg-[#B29173]'
                    }`}
                  />
                );
              })}
            </div>

            <div className="flex items-center gap-2">
              <span className="font-mono text-[11px] text-[#8A6B72] mr-1">
                0{activeIndex + 1}/0{COUPLE_STORIES.length}
              </span>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex - 1)}
                disabled={activeIndex === 0}
                aria-label="Testimoni sebelumnya"
                className="w-8 h-8 rounded-full border border-[#E5D2BE] bg-white text-[#5C1F2B] flex items-center justify-center disabled:opacity-35 active:scale-95 transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollToSlide(activeIndex + 1)}
                disabled={activeIndex === COUPLE_STORIES.length - 1}
                aria-label="Testimoni berikutnya"
                className="w-8 h-8 rounded-full border border-[#E5D2BE] bg-white text-[#5C1F2B] flex items-center justify-center disabled:opacity-35 active:scale-95 transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* TABLET & DESKTOP (md+): Locked 3-Column Editorial Grid */}
        <StaggerGroup stagger={0.11} className="hidden md:grid md:grid-cols-3 gap-6">
          {COUPLE_STORIES.map((story) => (
            <StaggerItem key={story.couple} y={28} className="flex">
              <StoryCard story={story} />
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
};
