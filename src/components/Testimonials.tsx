import React from 'react';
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
    photo: '/images/hero_wedding_planning.jpg',
    photoAlt: 'Rania dan Dimas merencanakan pernikahan bersama YukPlanning',
    quote:
      'Dulu tiap minggu selalu beda hitungan vendor di Excel. Sejak pindah ke YukPlanning, tabungan berdua dan jadwal DP langsung kelihatan rapi dari HP masing-masing.',
  },
  {
    couple: 'Nadia & Bagas',
    meta: 'Bandung · Agustus 2026',
    photo: '/images/hero_wedding_couple.jpg',
    photoAlt: 'Nadia dan Bagas di hari resepsi pernikahan',
    quote:
      'Yang paling bikin lega pas hari-H: tamu tinggal scan QR dari undangan WA, meja pager ayu bebas antre, dan pembagian souvenir langsung tercatat rapi.',
  },
  {
    couple: 'Aulia & Reza',
    meta: 'Surabaya · Oktober 2026',
    photo: '/images/wedding_couple_sunset.jpg',
    photoAlt: 'Aulia dan Reza pasangan YukPlanning',
    quote:
      'Cuma sekali bayar tapi kepakai dari berbulan-bulan sebelum akad sampai hari resepsi. Nggak ada drama pindah-pindah aplikasi atau pusing tagihan bulanan.',
  },
];

export const Testimonials: React.FC = () => {
  return (
    <section
      id="testimoni"
      className="py-16 sm:py-20 lg:py-24 bg-[#FAF6F1] border-t border-[#EFE3D8]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Minimal Editorial Header */}
        <Reveal y={20} className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#341118] tracking-tight leading-snug">
            Cerita dari{' '}
            <span className="font-editorial italic font-semibold text-[#7A2838]">
              Pasangan YukPlanning
            </span>
          </h2>
          <p className="mt-2 text-sm sm:text-[15.5px] text-[#6B5057] leading-relaxed">
            Bukan sekadar rapi di catatan, tapi lebih tenang hingga hari bahagia tiba.
          </p>
        </Reveal>

        {/* 3 Clean Editorial Couple Story Cards (Zero Star/Pill Clutter) */}
        <StaggerGroup stagger={0.11} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {COUPLE_STORIES.map((story) => (
            <StaggerItem key={story.couple} y={28} className="flex">
              <article className="group w-full bg-white rounded-[22px] border border-[#EAE0D5] overflow-hidden shadow-[0_14px_34px_-24px_rgba(52,17,24,0.22)] hover:-translate-y-0.5 hover:shadow-[0_22px_48px_-22px_rgba(52,17,24,0.28)] transition-all duration-300 flex flex-col">
                {/* Warm Editorial Couple Photograph */}
                <div className="aspect-[16/10] overflow-hidden bg-[#261217]">
                  <img
                    src={story.photo}
                    alt={story.photoAlt}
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
                    <p className="text-xs sm:text-[14px] text-[#52393F] leading-relaxed">
                      {story.quote}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#F3EAE2] flex items-baseline justify-between gap-3">
                    <h3 className="text-base font-serif font-bold text-[#341118]">
                      {story.couple}
                    </h3>
                    <span className="text-[11.5px] font-editorial italic font-semibold text-[#8A6B72] shrink-0">
                      {story.meta}
                    </span>
                  </div>
                </div>
              </article>
            </StaggerItem>
          ))}
        </StaggerGroup>
      </div>
    </section>
  );
};
