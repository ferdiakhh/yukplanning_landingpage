import React from 'react';
import { ArrowLeft, ArrowRight, Camera, HeartHandshake, QrCode } from 'lucide-react';
import { navigateTo, SERVICE_ROUTES } from '../utils/navigation';

const QUICK_SERVICE_LINKS = [
  {
    href: SERVICE_ROUTES['wedding-planner'],
    title: 'Wedding Planner',
    subtitle: 'Tabungan berdua, alokasi budget & checklist nikah',
    icon: HeartHandshake,
  },
  {
    href: SERVICE_ROUTES['undangan-digital'],
    title: 'Undangan Digital & Buku Tamu QR',
    subtitle: 'Studio undangan web, kirim WA + RSVP & scan QR hari-H',
    icon: QrCode,
  },
  {
    href: SERVICE_ROUTES['moment-camera'],
    title: 'YukMoment',
    subtitle: 'Digital disposable camera berbasis QR untuk tamu resepsi',
    icon: Camera,
  },
] as const;

export const NotFoundPage: React.FC = () => {
  const handleLinkClick = (href: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    navigateTo(href);
  };

  return (
    <section className="relative overflow-hidden bg-[#FAF6F1] py-16 sm:py-24 lg:py-28 border-b border-[#EFE3D8]">
      {/* Subtle radial atmospheric accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-[#F4EAE0]/70 to-transparent"
      />

      <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white border border-[#E4D1C2] text-[#5C1F2B] text-xs font-semibold tracking-[0.16em] uppercase shadow-xs">
          <span>Error 404</span>
          <span aria-hidden="true" className="text-[#C89B54]">
            •
          </span>
          <span>YukPlanning</span>
        </div>

        <p
          aria-hidden="true"
          className="mt-6 font-editorial italic font-semibold text-7xl sm:text-8xl leading-none text-[#5C1F2B]/15 select-none"
        >
          404
        </p>

        <h1 className="-mt-6 sm:-mt-8 text-[32px] sm:text-[50px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.14]">
          Halaman Tidak{' '}
          <span className="font-editorial italic font-bold text-[#5C1F2B]">Ditemukan</span>
        </h1>

        <p className="mt-4 max-w-xl mx-auto text-sm sm:text-base text-[#6B5057] leading-relaxed">
          Maaf, tautan yang kamu buka mungkin sudah berpindah atau tidak tersedia. Kamu bisa
          kembali ke beranda atau langsung menjelajahi layanan pernikahan digital YukPlanning di
          bawah ini.
        </p>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <a
            href="/"
            onClick={handleLinkClick('/')}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-full bg-[#5C1F2B] hover:bg-[#341118] text-white text-sm font-semibold shadow-sm transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </a>
        </div>

        <div className="mt-12 pt-10 border-t border-[#EAE0D5]">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#7A5E64]">
            Jelajahi 3 Pilar Layanan YukPlanning
          </p>

          <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
            {QUICK_SERVICE_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={handleLinkClick(item.href)}
                  className="group editorial-card rounded-2xl p-5 flex flex-col justify-between gap-4 hover:border-[#C89B54]/60 hover:-translate-y-0.5 transition-all"
                >
                  <div className="space-y-3">
                    <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#FAF6F1] border border-[#E4D1C2] text-[#5C1F2B] group-hover:bg-[#5C1F2B] group-hover:text-white group-hover:border-[#5C1F2B] transition-colors">
                      <Icon className="w-5 h-5" />
                    </span>
                    <div>
                      <h2 className="text-[17.5px] font-serif font-bold text-[#341118] group-hover:text-[#5C1F2B] transition-colors">
                        {item.title}
                      </h2>
                      <p className="mt-1 text-xs text-[#6B5057] leading-relaxed">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#5C1F2B]">
                    <span>Pelajari layanan</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </a>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

export default NotFoundPage;
