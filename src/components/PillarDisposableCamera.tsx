import React, { useState } from 'react';
import {
  Camera,
  QrCode,
  Sparkles,
  Image as ImageIcon,
  Clock,
  MessageCircle,
  Smartphone,
  Lock,
} from 'lucide-react';
import { SUPPORT_WHATSAPP } from '../config/env';
import { navigateTo } from '../utils/navigation';

interface PillarDisposableCameraProps {
  supportWhatsapp?: string;
}

type FilmPreset = 'warm35' | 'classicBw' | 'golden';

const PRESETS: Record<FilmPreset, { label: string; filterClass: string; tag: string }> = {
  warm35: {
    label: 'Kodak Warm 35mm',
    filterClass: 'sepia-[0.22] contrast-[1.06] saturate-[1.15]',
    tag: 'ISO 400 • WARM',
  },
  classicBw: {
    label: 'Classic B&W',
    filterClass: 'grayscale contrast-[1.18] brightness-[0.98]',
    tag: 'ILFORD • MONO',
  },
  golden: {
    label: 'Golden Reception',
    filterClass: 'sepia-[0.14] brightness-[1.06] saturate-[1.25]',
    tag: 'PORTRA • GOLD',
  },
};

export const PillarDisposableCamera: React.FC<PillarDisposableCameraProps> = ({
  supportWhatsapp,
}) => {
  const [preset, setPreset] = useState<FilmPreset>('warm35');
  const [shotCount, setShotCount] = useState<number>(14);
  const [shutterFlash, setShutterFlash] = useState(false);

  const cleanPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
  const earlyAccessWaUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        'Halo Tim YukPlanning! Saya tertarik untuk Early Access / info layanan YukMoment (Digital Disposable Camera) untuk acara pernikahan saya.'
      )}`
    : '#harga';

  const triggerDemoShot = () => {
    setShutterFlash(true);
    setShotCount((prev) => (prev >= 20 ? 1 : prev + 1));
    setTimeout(() => setShutterFlash(false), 180);
  };

  return (
    <section
      id="pilar-kamera"
      className="py-20 sm:py-26 film-grain-bg text-[#FAF3EC] relative overflow-hidden border-y border-[#E5A95C]/25"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* LEFT: Editorial Dark-Room Copy & 3-Step Flow */}
          <div className="lg:col-span-6 space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-[#E5A95C]/15 border border-[#E5A95C]/40 text-[11px] font-bold uppercase tracking-[0.14em] text-[#F7D092]">
                <Camera className="w-3.5 h-3.5" />
                <span>Pilar 03 • Abadikan Momen</span>
              </span>
              <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-[10.5px] font-bold uppercase tracking-wider text-[#F2CAD2]">
                <Sparkles className="w-3 h-3 text-[#E5A95C]" />
                <span>Segera Hadir • Early Access</span>
              </span>
            </div>

            <h2 className="text-[32px] sm:text-[38px] lg:text-[46px] font-serif font-bold text-white tracking-[-0.015em] leading-[1.14]">
              Lihat Hari Bahagiamu dari{' '}
              <span className="font-editorial italic font-bold text-[#E5A95C]">
                Sudut Pandang Para Tamu
              </span>
            </h2>

            <p className="text-sm sm:text-base text-[#D9C6BE] leading-relaxed">
              Fotografer utama tidak mungkin berada di setiap meja sekaligus. Dengan{' '}
              <strong className="text-white">YukMoment (Digital Disposable Camera)</strong>,
              setiap tamu cukup scan QR di meja resepsi untuk ikut memotret momen candid yang
              langsung terkumpul ke galeri eksklusif pengantin.
            </p>

            {/* 3-Step Experience */}
            <div className="space-y-3 pt-2">
              {[
                {
                  icon: QrCode,
                  title: '1. Letakkan Kartu QR di Meja Resepsi',
                  desc: 'Tamu scan lewat kamera HP — langsung terbuka di browser tanpa download aplikasi & tanpa login.',
                },
                {
                  icon: Smartphone,
                  title: '2. Sensasi Kamera Film Sekali Pakai',
                  desc: 'Atur batas jepretan (mis. 15–20 foto per tamu) dengan filter analog hangat agar setiap jepretan penuh makna.',
                },
                {
                  icon: Clock,
                  title: '3. Galeri Pengantin + Opsi Delayed Reveal',
                  desc: 'Foto resolusi asli terkumpul rapi di satu album. Aktifkan mode Delayed Reveal agar galeri baru terbuka besok pagi sebagai kejutan!',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 p-3.5 rounded-2xl bg-white/[0.04] border border-white/10"
                  >
                    <span className="w-9 h-9 rounded-xl bg-[#E5A95C]/15 border border-[#E5A95C]/35 text-[#F4C77E] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="w-4 h-4" />
                    </span>
                    <div>
                      <div className="text-xs sm:text-sm font-bold text-white">{item.title}</div>
                      <p className="text-xs text-[#C8B4AC] leading-relaxed mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* CTAs */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <a
                href={earlyAccessWaUrl}
                target={earlyAccessWaUrl.startsWith('http') ? '_blank' : undefined}
                rel={earlyAccessWaUrl.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="px-6 py-3.5 rounded-xl bg-[#E5A95C] hover:bg-[#F0BC76] text-[#1E1416] text-xs sm:text-sm font-extrabold transition-all flex items-center justify-center gap-2 shadow-lg"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Daftar Early Access via WhatsApp</span>
              </a>
              <a
                href="/#harga"
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo('/#harga');
                }}
                className="px-5 py-3.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-xs sm:text-sm font-semibold text-[#FAF3EC] text-center transition-colors"
              >
                Tersedia Paket Satuan &amp; All-in-One
              </a>
            </div>
          </div>

          {/* RIGHT: Interactive Film Camera Viewfinder + Polaroid Gallery */}
          <div className="lg:col-span-6 space-y-5">
            {/* Interactive Disposable Camera Phone Mockup */}
            <div className="rounded-[28px] bg-[#241A1D] border border-[#E5A95C]/30 p-4 sm:p-5 shadow-2xl">
              {/* Film Counter Header */}
              <div className="flex items-center justify-between text-[11px] font-mono text-[#E5A95C] mb-3">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#E5A95C] animate-pulse" />
                  <span>{PRESETS[preset].tag}</span>
                </span>
                <span className="bg-black/40 px-2.5 py-0.5 rounded-full border border-[#E5A95C]/30">
                  EXP {String(shotCount).padStart(2, '0')} / 20
                </span>
              </div>

              {/* Viewfinder Frame */}
              <div className="relative rounded-2xl overflow-hidden aspect-[16/10] border border-white/15 bg-black">
                <img
                  src="/images/wedding_reception_venue.webp"
                  alt="Simulasi Kamera Disposable Tamu"
                  loading="lazy"
                  decoding="async"
                  className={`w-full h-full object-cover transition-all duration-300 ${PRESETS[preset].filterClass}`}
                />
                {/* Shutter flash effect */}
                {shutterFlash && (
                  <div className="absolute inset-0 bg-white/85 pointer-events-none transition-opacity" />
                )}
                {/* Viewfinder corner reticles */}
                <div className="absolute inset-3 pointer-events-none">
                  <div className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-[#E5A95C]/80" />
                  <div className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-[#E5A95C]/80" />
                  <div className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-[#E5A95C]/80" />
                  <div className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-[#E5A95C]/80" />
                </div>
                <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[10px] font-mono text-white/90 bg-black/55 backdrop-blur-xs px-2.5 py-1 rounded-lg">
                  <span>ANDI &amp; CITRA • RESEPSI</span>
                  <span className="text-[#E5A95C]">BROWSER WEB APP</span>
                </div>
              </div>

              {/* Filter Selector + Interactive Shutter Button */}
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-1.5 flex-wrap">
                  {(Object.keys(PRESETS) as FilmPreset[]).map((key) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setPreset(key)}
                      className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-colors cursor-pointer ${
                        preset === key
                          ? 'bg-[#E5A95C] text-[#1E1416]'
                          : 'bg-white/8 text-[#D7C5BD] hover:bg-white/15'
                      }`}
                    >
                      {PRESETS[key].label}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={triggerDemoShot}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white text-[#1E1416] hover:bg-[#FAF0E4] text-xs font-extrabold cursor-pointer transition-transform active:scale-95"
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Coba Jepret</span>
                </button>
              </div>
            </div>

            {/* Candid Polaroid Strip */}
            <div className="grid grid-cols-3 gap-3">
              {[
                {
                  img: '/images/hero_wedding_couple.webp',
                  caption: 'Momen Akad ✨',
                  by: 'oleh Raka (Meja 4)',
                  rot: '-rotate-1',
                },
                {
                  img: '/images/wedding_couple_sunset.webp',
                  caption: 'Candid Pelaminan',
                  by: 'oleh Sinta (VIP)',
                  rot: 'rotate-1',
                },
                {
                  img: '/images/wedding_rings_flatlay.webp',
                  caption: 'Detail Cincin',
                  by: 'oleh Dimas',
                  rot: '-rotate-1',
                },
              ].map((photo) => (
                <div
                  key={photo.caption}
                  className={`bg-[#FAF6F1] p-2 pb-3 rounded-xl shadow-xl text-[#2E181D] ${photo.rot} hover:rotate-0 transition-transform`}
                >
                  <img
                    src={photo.img}
                    alt={photo.caption}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-20 sm:h-24 object-cover rounded-md ${PRESETS[preset].filterClass}`}
                  />
                  <div className="mt-2 text-center">
                    <div className="font-editorial italic font-bold text-xs leading-tight">
                      {photo.caption}
                    </div>
                    <div className="text-[9.5px] text-[#7D6167] mt-0.5 truncate">{photo.by}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-center gap-4 text-[11px] text-[#C8B4AC]">
              <span className="inline-flex items-center gap-1.5">
                <ImageIcon className="w-3.5 h-3.5 text-[#E5A95C]" />
                <span>Resolusi Asli Tanpa Kompresi WA</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-[#E5A95C]" />
                <span>Galeri Privat Khusus Pengantin</span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
