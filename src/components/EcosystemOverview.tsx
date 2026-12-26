import React from 'react';
import { ArrowRight } from 'lucide-react';
import { navigateTo, SERVICE_ROUTES, ServiceSlug } from '../utils/navigation';

interface ServiceCardItem {
  slug: ServiceSlug;
  number: string;
  phase: string;
  title: string;
  summary: string;
  status: string;
  statusBadgeClass: string;
  image: string;
  imageAlt: string;
}

const SERVICES: ServiceCardItem[] = [
  {
    slug: 'wedding-planner',
    number: '01',
    phase: 'Pra-Nikah',
    title: 'Wedding Planner',
    summary:
      'Kelola tabungan berdua, anggaran vendor, 10 milestone, hingga seserahan secara kolaboratif tanpa drama spreadsheet.',
    status: 'Siap Digunakan',
    statusBadgeClass: 'bg-white/92 text-[#5C1F2B] border-[#E7CFC8]',
    image: '/images/hero_wedding_planning.webp',
    imageAlt: 'Layanan Wedding Planner YukPlanning',
  },
  {
    slug: 'undangan-digital',
    number: '02',
    phase: 'Menjelang & Hari-H',
    title: 'Undangan Digital & Buku Tamu QR',
    summary:
      'Satu alur utuh dari Studio Undangan, RSVP WhatsApp ber-QR Pass, hingga scan tamu instan di meja Pager Ayu.',
    status: '1 Alur Utuh',
    statusBadgeClass: 'bg-white/92 text-[#235237] border-[#C5DEC9]',
    image: '/images/hero_qr_checkin.webp',
    imageAlt: 'Layanan Undangan Digital dan Buku Tamu QR YukPlanning',
  },
  {
    slug: 'moment-camera',
    number: '03',
    phase: 'Saat & Pasca Resepsi',
    title: 'YukMoment',
    summary:
      'Digital disposable camera lewat scan QR tanpa download aplikasi—lihat serunya acaramu dari mata para tamu dalam satu galeri.',
    status: 'Coming Soon',
    statusBadgeClass: 'bg-[#261812]/88 text-[#F5CB86] border-[#E5A95C]/45',
    image: '/images/hero_moment_camera.webp',
    imageAlt: 'Layanan YukMoment Digital Disposable Camera YukPlanning',
  },
];

export const EcosystemOverview: React.FC = () => {
  const handleSelectService = (e: React.MouseEvent, slug: ServiceSlug) => {
    e.preventDefault();
    navigateTo(SERVICE_ROUTES[slug]);
  };

  return (
    <section
      id="ekosistem"
      className="py-14 sm:py-16 lg:py-20 bg-[#FAF6F1] border-t border-[#EFE3D8]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Editorial Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8 sm:mb-10">
          <div className="max-w-xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A6E4A] mb-2">
              Katalog Layanan YukPlanning
            </p>
            <h2 className="text-[26px] sm:text-[36px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.16]">
              Pilih{' '}
              <span className="font-editorial italic font-bold text-[#7A2838]">
                Layanan yang Kamu Butuhkan
              </span>
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-[#6B5057] max-w-md leading-relaxed">
            Bisa dinikmati sekaligus dalam paket All-in-One yang hemat, atau dipesan satuan sesuai
            kebutuhan acaramu.
          </p>
        </div>

        {/* 3 Clean Editorial Photo-Top Cards — Fits Comfortably in 1 Laptop Viewport */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6">
          {SERVICES.map((service) => (
            <a
              key={service.slug}
              href={SERVICE_ROUTES[service.slug]}
              onClick={(e) => handleSelectService(e, service.slug)}
              className="group bg-white rounded-[22px] border border-[#EAE0D5] hover:border-[#C89B54]/70 overflow-hidden shadow-[0_14px_34px_-22px_rgba(52,17,24,0.22)] hover:shadow-[0_22px_48px_-20px_rgba(52,17,24,0.28)] hover:-translate-y-1 transition-all duration-300 flex flex-col"
            >
              {/* Clean Editorial Photo Top */}
              <div className="relative aspect-[16/9] overflow-hidden bg-[#261217]">
                <img
                  src={service.image}
                  alt={service.imageAlt}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-700 ease-out"
                />
                <span
                  className={`absolute top-3 right-3 text-[10px] font-bold px-2.5 py-1 rounded-full backdrop-blur-md border shadow-2xs ${service.statusBadgeClass}`}
                >
                  {service.status}
                </span>
              </div>

              {/* Clean Minimal Content Body (Zero Chip Clutter) */}
              <div className="p-5 flex-1 flex flex-col">
                <div className="flex items-center gap-2 text-[10.5px] font-bold uppercase tracking-[0.16em] text-[#9A6E4A] mb-1.5">
                  <span className="font-serif italic font-bold text-[13px] text-[#7A2838]">{service.number}</span>
                  <span>·</span>
                  <span>{service.phase}</span>
                </div>

                <h3 className="text-[19px] font-serif font-bold text-[#341118] group-hover:text-[#7A2838] transition-colors mb-2 leading-snug">
                  {service.title}
                </h3>

                <p className="text-xs sm:text-[13px] text-[#664D53] leading-relaxed line-clamp-2 flex-1">
                  {service.summary}
                </p>

                <div className="mt-4 pt-3.5 border-t border-[#F3EAE2] flex items-center justify-between text-xs font-bold text-[#4A1721]">
                  <span>Pelajari Selengkapnya</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[#9A6E4A] group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};
