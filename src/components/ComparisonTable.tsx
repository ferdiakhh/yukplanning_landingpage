import React from 'react';
import { HeartHandshake, Link2, ShieldCheck, Smartphone } from 'lucide-react';
import { Reveal, StaggerGroup, StaggerItem } from './MotionReveal';
import { EnvelopeDivider } from './EnvelopeDivider';

const WHY_CARDS = [
  {
    number: '01',
    icon: HeartHandshake,
    title: 'Dibuat untuk Pernikahan Indonesia',
    desc: 'Lengkap dari tabungan berdua, seserahan, undangan WA, hingga alur meja penerima tamu.',
    cardClass: 'bg-[#FFFDFB] border-[#ECDAD2]',
    iconClass: 'bg-[#F8EAEB] text-[#6A2330] border-[#EED3D7]',
    numClass: 'text-[#8C3442]',
  },
  {
    number: '02',
    icon: Link2,
    title: 'Semua Saling Terhubung',
    desc: 'Sekali masukkan daftar tamu, langsung nyambung ke undangan digital, RSVP, QR check-in, dan souvenir.',
    cardClass: 'bg-[#FBFDFB] border-[#D8E6DD]',
    iconClass: 'bg-[#EAF3ED] text-[#2C5840] border-[#CEE2D5]',
    numClass: 'text-[#2C5840]',
  },
  {
    number: '03',
    icon: ShieldCheck,
    title: 'Sekali Bayar, Lebih Tenang',
    desc: 'Tak ada tagihan bulanan selama persiapan. Bebas pilih paket All-in-One atau layanan satuan.',
    cardClass: 'bg-[#FFFDF9] border-[#EDE0CA]',
    iconClass: 'bg-[#FBF2E1] text-[#9A6319] border-[#EED9B4]',
    numClass: 'text-[#9A6319]',
  },
  {
    number: '04',
    icon: Smartphone,
    title: 'Nyaman di HP & Laptop',
    desc: 'Dikelola bareng pasangan sejak hari pertama, hingga dipakai panitia meja registrasi di hari-H.',
    cardClass: 'bg-[#FFFDFC] border-[#EADCD8]',
    iconClass: 'bg-[#F6ECE9] text-[#5C1F2B] border-[#E6CFC8]',
    numClass: 'text-[#7A2838]',
  },
];

export const ComparisonTable: React.FC = () => {
  return (
    <section
      id="keunggulan"
      className="relative snap-start pt-[104px] pb-16 sm:pt-28 sm:pb-22 lg:pt-32 lg:pb-24 bg-[#FAF6F1]"
    >
      {/* Luxury Euro-Flap & 3D Burgundy Wax Seal Transition Out of Dark-Room Band 03 */}
      <EnvelopeDivider
        topFill="#1A1315"
        foilColor="rgba(214, 168, 96, 0.62)"
        waxVariant="burgundy"
        shadowOpacity={0.28}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Clean Centered Editorial Question */}
        <Reveal y={20} className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2 className="text-[26px] sm:text-[38px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.18]">
            Kenapa Memilih{' '}
            <span className="font-editorial italic font-bold text-[#7A2838]">
              YukPlanning?
            </span>
          </h2>
        </Reveal>

        {/* 4 Simple, Confident, To-the-Point Editorial Cards */}
        <StaggerGroup
          stagger={0.09}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6"
        >
          {WHY_CARDS.map((card) => {
            const Icon = card.icon;
            return (
              <StaggerItem
                key={card.number}
                y={26}
                className={`rounded-[22px] border p-6 sm:p-7 shadow-[0_14px_34px_-24px_rgba(52,17,24,0.22)] hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-22px_rgba(52,17,24,0.28)] transition-all duration-300 flex flex-col justify-between ${card.cardClass}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-6">
                    <span
                      className={`w-10 h-10 rounded-xl border flex items-center justify-center ${card.iconClass}`}
                    >
                      <Icon className="w-[18px] h-[18px]" />
                    </span>
                    <span className={`font-serif italic font-bold text-sm ${card.numClass}`}>
                      {card.number}
                    </span>
                  </div>

                  <h3 className="text-[19px] font-serif font-bold text-[#341118] leading-snug mb-2.5">
                    {card.title}
                  </h3>

                  <p className="text-xs sm:text-[13.5px] text-[#664D53] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
              </StaggerItem>
            );
          })}
        </StaggerGroup>
      </div>
    </section>
  );
};
