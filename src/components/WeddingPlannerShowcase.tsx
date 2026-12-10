import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  FileText,
  Laptop,
  Minus,
  Plus,
  QrCode,
  Smartphone,
  Users,
  X,
} from 'lucide-react';
import { EDITORIAL_EASE, Reveal, StaggerGroup, StaggerItem } from './MotionReveal';
import { LandingSessionStatus } from '../utils/onboardingSession';

export interface WeddingPlannerShowcaseProps {
  basePrice: number;
  originalPrice?: number;
  sessionStatus: LandingSessionStatus;
  waHref: string;
  cleanPhone: string;
  onOpenModal: () => void;
  onOpenDashboard: () => void;
}

interface LightboxPayload {
  src: string;
  alt: string;
  caption: string;
  device: 'web' | 'mobile';
}

interface ChapterItem {
  id: string;
  indexLabel: string;
  title: string;
  mobileTabLabel: string;
  mobileSummary: string;
  description: string;
  points: string[];
  mode: 'dual-device' | 'dual-phone';
  webSrc?: string;
  webAlt?: string;
  mobileSrc: string;
  mobileAlt: string;
  secondPhoneSrc?: string;
  secondPhoneAlt?: string;
}

interface EditorialChapter {
  id: string;
  number: string;
  eyebrow: string;
  headline: string;
  headlineItalic: string;
  bandBg: string;
  bandHex: string;
  haloColor: string;
  reverse?: boolean;
  items: ChapterItem[];
}

const APP_THEME_PALETTES = [
  { name: 'Deep Burgundy', dot: '#5C1F2B', halo: 'rgba(232, 198, 203, 0.56)' },
  { name: 'Romantic Rose', dot: '#C26476', halo: 'rgba(244, 206, 214, 0.62)' },
  { name: 'Botanical Sage', dot: '#2A5B43', halo: 'rgba(198, 224, 210, 0.58)' },
  { name: 'Dusty Royal Blue', dot: '#2D4E7A', halo: 'rgba(198, 215, 238, 0.58)' },
  { name: 'Champagne Ivory', dot: '#A67C3D', halo: 'rgba(236, 218, 188, 0.58)' },
  { name: 'Terracotta Sunset', dot: '#B35332', halo: 'rgba(240, 208, 190, 0.58)' },
];

const EDITORIAL_CHAPTERS: EditorialChapter[] = [
  {
    id: 'babak-finansial',
    number: '01',
    eyebrow: 'Finansial Berdua',
    headline: 'Atur dana nikah berdua,',
    headlineItalic: 'tenang tanpa selisih paham.',
    bandBg: 'bg-white',
    bandHex: '#FFFFFF',
    haloColor: 'rgba(238, 209, 204, 0.52)',
    reverse: false,
    items: [
      {
        id: 'tabungan',
        indexLabel: '01',
        title: 'Tabungan Komitmen Bersama',
        mobileTabLabel: 'Tabungan Bersama',
        mobileSummary:
          'Catat setoran suami & istri secara real-time lengkap dengan saran nabung otomatis sesuai sisa hari akad.',
        description:
          'Catat setiap setoran calon suami maupun istri secara real-time, lengkap dengan saran setoran otomatis sesuai sisa hari menuju akad dan streak kedisiplinan berdua.',
        points: [
          'Porsi kontribusi Pria & Wanita selalu terbuka di satu layar',
          'Rekomendasi setoran bulanan menyesuaikan sisa waktu menuju hari-H',
        ],
        mode: 'dual-device',
        webSrc: '/images/mockups/web/mockup-web-tabungan.png',
        webAlt: 'Tampilan Web Tabungan Bersama YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-tabungan.png',
        mobileAlt: 'Tampilan Mobile Tabungan Bersama YukPlanning',
      },
      {
        id: 'anggaran',
        indexLabel: '02',
        title: 'Alokasi Anggaran & Cicilan DP',
        mobileTabLabel: 'Anggaran & DP',
        mobileSummary:
          'Pantau 8 pos biaya utama, riwayat DP vendor, dan sisa tagihan secara otomatis tanpa rumus Excel.',
        description:
          'Pantau 8 pos biaya utama—dari Katering hingga Dekorasi—beserta status DP, riwayat cicilan vendor, dan sisa tagihan tanpa rumus Excel.',
        points: [
          'Lacak termin DP (10%, 30%, 50%) hingga lunas per vendor',
          'Sinkron otomatis 2-arah dengan daftar Vendor Hub',
        ],
        mode: 'dual-device',
        webSrc: '/images/mockups/web/mockup-web-anggaran.png',
        webAlt: 'Tampilan Web Alokasi Anggaran YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-anggaran.png',
        mobileAlt: 'Tampilan Mobile Alokasi Anggaran YukPlanning',
      },
    ],
  },
  {
    id: 'babak-rencana',
    number: '02',
    eyebrow: 'Rencana & Vendor',
    headline: 'Persiapan & daftar vendor,',
    headlineItalic: 'terjadwal mengikuti waktumu.',
    bandBg: 'bg-[#FAF6F1]',
    bandHex: '#FAF6F1',
    haloColor: 'rgba(235, 214, 198, 0.54)',
    reverse: true,
    items: [
      {
        id: 'checklist',
        indexLabel: '01',
        title: '10 Fase Milestone & 112 Checklist Adaptif',
        mobileTabLabel: '10 Milestone',
        mobileSummary:
          'Jatuh tempo 112 tugas dari urus KUA hingga gladi resik otomatis menyesuaikan tanggal acaramu.',
        description:
          'Persiapan masih setahun lagi atau tinggal 4 bulan? Jatuh tempo seluruh tugas dari urus KUA, seserahan, hingga gladi resik otomatis menyesuaikan tanggal acaramu.',
        points: [
          'Fokus Minggu Ini menyorot prioritas terdekat yang perlu dibereskan',
          'Lengkap dengan panduan praktis persiapan pernikahan Indonesia',
        ],
        mode: 'dual-device',
        webSrc: '/images/mockups/web/mockup-web-todo.png',
        webAlt: 'Tampilan Web 10 Milestone & Todo List YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-milestone.png',
        mobileAlt: 'Tampilan Mobile Rincian Milestone YukPlanning',
      },
      {
        id: 'vendor',
        indexLabel: '02',
        title: 'Direktori & Negosiasi Vendor Hub',
        mobileTabLabel: 'Vendor Hub',
        mobileSummary:
          'Bandingkan 9 kategori vendor, ubah status ke Deal, dan hubungkan harga kontrak otomatis ke anggaran.',
        description:
          'Kumpulkan semua penawaran dari 9 kategori vendor dalam satu ruang. Ubah status dari Riset, Negosiasi, ke Deal—dan hubungi PIC lewat WhatsApp dalam 1 klik.',
        points: [
          'Harga kontrak vendor Deal otomatis masuk ke pos anggaran',
          'Praktis dibuka di HP saat survei lokasi, lega ditinjau di laptop',
        ],
        mode: 'dual-device',
        webSrc: '/images/mockups/web/mockup-web-vendor-hub.png',
        webAlt: 'Tampilan Web Vendor Hub YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-vendor-hub.png',
        mobileAlt: 'Tampilan Mobile Vendor Hub YukPlanning',
      },
    ],
  },
  {
    id: 'babak-tamu',
    number: '03',
    eyebrow: 'Tamu & Personalisasi',
    headline: 'Dari daftar tamu hingga',
    headlineItalic: 'suasana aplikasi milikmu.',
    bandBg: 'bg-white',
    bandHex: '#FFFFFF',
    haloColor: 'rgba(236, 208, 214, 0.48)',
    reverse: false,
    items: [
      {
        id: 'tamu',
        indexLabel: '01',
        title: 'Kuota Tamu 2 Keluarga & Porsi Katering',
        mobileTabLabel: 'Daftar Tamu',
        mobileSummary:
          'Pisahkan kuota tamu 2 keluarga, hitung porsi katering otomatis, lalu sambungkan ke Undangan & QR.',
        description:
          'Pisahkan kuota tamu Pihak Pria, Wanita, dan Bersama dengan jelas, hitung estimasi porsi katering otomatis, lalu sambungkan langsung ke Undangan Digital + QR.',
        points: [
          'Kalkulasi porsi katering otomatis dari total tamu terkonfirmasi',
          'Satu daftar tamu siap dipakai sampai meja registrasi hari-H',
        ],
        mode: 'dual-device',
        webSrc: '/images/mockups/web/mockup-web-daftar-tamu.png',
        webAlt: 'Tampilan Web Buku Tamu & Kuota YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-daftar-tamu.png',
        mobileAlt: 'Tampilan Mobile Buku Tamu & Kuota YukPlanning',
      },
      {
        id: 'tema',
        indexLabel: '02',
        title: '6 Palet Tema Eksklusif & Master Plan PDF',
        mobileTabLabel: 'Tema & PDF',
        mobileSummary:
          'Pilih 6 palet warna editorial (terang & gelap) dan ekspor buku Master Plan PDF siap cetak untuk keluarga.',
        description:
          'Jadikan ruang persiapan terasa benar-benar milik kalian berdua dengan 6 palet warna terang & gelap, buku Master Plan PDF siap cetak, dan template teks WA.',
        points: [
          'Ekspor buku Master Plan PDF rapi untuk diskusi bersama orang tua & WO',
          '6 pilihan palet warna editorial + mode gelap yang nyaman di mata',
        ],
        mode: 'dual-phone',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-profil.png',
        mobileAlt: 'Tampilan Profil, Ekspor PDF, dan Template WA YukPlanning',
        secondPhoneSrc: '/images/mockups/mobile/mockup-mobile-tema.png',
        secondPhoneAlt: 'Tampilan 6 Palet Tema Warna YukPlanning',
      },
    ],
  },
];

const CORE_HIGHLIGHTS = [
  {
    number: '01',
    icon: Laptop,
    title: 'Sinkron Web & Android',
    desc: 'Lega merapikan anggaran di laptop, cepat mencatat setoran atau cek vendor dari HP saat survei.',
  },
  {
    number: '02',
    icon: Users,
    title: 'Pasangan & Panitia',
    desc: 'Undang pasangan ke ruang yang sama, plus buat akun khusus panitia saat hari resepsi tiba.',
  },
  {
    number: '03',
    icon: FileText,
    title: 'Ekspor Master Plan PDF',
    desc: 'Cetak seluruh ringkasan bujet, vendor, dan checklist menjadi dokumen rapi untuk keluarga atau WO.',
  },
  {
    number: '04',
    icon: QrCode,
    title: 'Nyambung ke Undangan & QR',
    desc: 'Daftar tamu yang sudah kamu susun otomatis terhubung ke Undangan Digital dan Kios Buku Tamu QR.',
  },
];

interface ChapterSectionProps {
  chapter: EditorialChapter;
  onZoom: (payload: LightboxPayload) => void;
}

const EditorialChapterSection: React.FC<ChapterSectionProps> = ({ chapter, onZoom }) => {
  const [activeIdx, setActiveIdx] = useState(0);
  const [mobileShowWeb, setMobileShowWeb] = useState(false);
  const [paletteIdx, setPaletteIdx] = useState(0);

  const activeItem = chapter.items[activeIdx] ?? chapter.items[0];
  const isThemeActive = activeItem.mode === 'dual-phone';
  const haloBg = isThemeActive ? APP_THEME_PALETTES[paletteIdx].halo : chapter.haloColor;

  return (
    <section
      id={chapter.id}
      className={`mobile-hero-stage snap-start flex flex-col pt-7 pb-0 lg:block lg:h-auto lg:py-24 border-t border-[#EFE3D8] relative overflow-hidden ${chapter.bandBg}`}
    >
      {/* =================================================================== */}
      {/* MOBILE (< lg): Full 1-Screen Editorial Chapter + HP/Laptop Toggle   */}
      {/* =================================================================== */}
      <div className="lg:hidden flex-1 flex flex-col w-full max-w-md mx-auto px-5 min-h-0">
        {/* Top Copy Zone: Centered Editorial Rhythm */}
        <div className="text-center shrink-0">
          {/* Quiet Chapter Index */}
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <span className="font-serif italic font-bold text-xs text-[#8C3442]">
              {chapter.number}
            </span>
            <span className="w-5 h-px bg-[#D6B6A8]" />
            <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#9A6E4A]">
              {chapter.eyebrow}
            </span>
          </div>

          {/* 2-Line Chapter Headline */}
          <h2 className="text-[25px] min-[390px]:text-[27px] font-serif font-bold text-[#341118] tracking-tight leading-[1.14]">
            <span className="block">{chapter.headline}</span>
            <span className="font-editorial italic font-semibold text-[#7A2838] block mt-0.5">
              {chapter.headlineItalic}
            </span>
          </h2>

          {/* Editorial Hairline Underline Feature Tabs (2 Items, Zero Pill Clutter) */}
          <div
            className="mt-4 border-b border-[#E8DAD0] grid grid-cols-2"
            role="tablist"
            aria-label={`Fitur ${chapter.eyebrow}`}
          >
            {chapter.items.map((item, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <button
                  key={`m-tab-${item.id}`}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveIdx(idx);
                    if (item.mode === 'dual-phone') setMobileShowWeb(false);
                  }}
                  className={`relative pb-2.5 pt-1 text-[13px] font-semibold transition-colors cursor-pointer flex items-baseline justify-center gap-1.5 ${
                    isSelected ? 'text-[#341118]' : 'text-[#8B6F76]'
                  }`}
                >
                  <span
                    className={`font-serif italic text-[11px] ${
                      isSelected ? 'text-[#8C3442]' : 'text-[#C2A894]'
                    }`}
                  >
                    {item.indexLabel}
                  </span>
                  <span className="truncate">{item.mobileTabLabel}</span>
                  {isSelected && (
                    <motion.span
                      layoutId={`m-tab-underline-${chapter.id}`}
                      transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                      className="absolute inset-x-3 -bottom-px h-[2px] rounded-full bg-gradient-to-r from-[#C89B54] via-[#6A2330] to-[#C89B54]"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Zero-Jump Crossfade Concise Description */}
          <div className="mt-3 mb-2 grid grid-cols-1 grid-rows-1 items-center min-h-[40px]">
            {chapter.items.map((item, idx) => {
              const isSelected = idx === activeIdx;
              return (
                <motion.p
                  key={`m-desc-${item.id}`}
                  initial={false}
                  animate={{ opacity: isSelected ? 1 : 0 }}
                  transition={{ duration: 0.32, ease: EDITORIAL_EASE }}
                  aria-hidden={!isSelected}
                  className={`col-start-1 row-start-1 text-[12.5px] min-[390px]:text-[13px] text-[#63484F] leading-relaxed max-w-[330px] mx-auto ${
                    isSelected ? 'pointer-events-auto' : 'pointer-events-none'
                  }`}
                >
                  {item.mobileSummary}
                </motion.p>
              );
            })}
          </div>
        </div>

        {/* Bottom Zoomed Visual Stage (Rises Higher Now That Switcher Floats at Bottom) */}
        <div className="relative flex-1 w-full min-h-[300px] mt-1">
          {/* Full-Bleed Soft Ambient Radial Halo */}
          <div
            aria-hidden="true"
            className="absolute -inset-x-10 top-0 bottom-0 pointer-events-none transition-all duration-700"
            style={{
              background: `radial-gradient(ellipse 72% 70% at 50% 45%, ${haloBg} 0%, transparent 78%)`,
            }}
          />

          {/* Stacked Items for Zero-Blink Crossfade */}
          {chapter.items.map((item, idx) => {
            const isActive = idx === activeIdx;
            const showLaptop = isActive && item.mode === 'dual-device' && item.webSrc && mobileShowWeb;

            return (
              <motion.div
                key={`m-stage-${item.id}`}
                initial={false}
                animate={{
                  opacity: isActive ? 1 : 0,
                  scale: isActive ? 1 : 0.985,
                }}
                transition={{ duration: 0.4, ease: EDITORIAL_EASE }}
                aria-hidden={!isActive}
                className={`absolute inset-0 ${
                  isActive ? 'z-10 pointer-events-auto' : 'z-0 pointer-events-none'
                }`}
              >
                {item.mode === 'dual-device' && item.webSrc ? (
                  <>
                    {/* HP Mode: Macro Near-Full-Width Half-Peek iPhone (Life-Size App Preview) */}
                    <motion.div
                      initial={false}
                      animate={{
                        opacity: showLaptop ? 0 : 1,
                        y: showLaptop ? 16 : 0,
                        scale: showLaptop ? 0.96 : 1,
                      }}
                      transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                      className={`absolute inset-0 ${
                        showLaptop ? 'pointer-events-none' : 'pointer-events-auto'
                      }`}
                    >
                      <button
                        type="button"
                        tabIndex={isActive && !showLaptop ? 0 : -1}
                        onClick={() =>
                          onZoom({
                            src: item.mobileSrc,
                            alt: item.mobileAlt,
                            caption: `${chapter.eyebrow} — ${item.title} (Mobile)`,
                            device: 'mobile',
                          })
                        }
                        className="absolute left-1/2 -translate-x-1/2 top-1.5 w-[98%] max-w-[398px] cursor-zoom-in focus:outline-none"
                      >
                        <img
                          src={item.mobileSrc}
                          alt={item.mobileAlt}
                          className="w-full h-auto drop-shadow-[0_26px_42px_rgba(38,11,18,0.28)]"
                        />
                      </button>

                      {/* Silky Bottom Mist Matching Exact Section Background */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-x-8 bottom-0 h-28 z-20"
                        style={{
                          background: `linear-gradient(to top, ${chapter.bandHex} 0%, ${chapter.bandHex} 22%, transparent 100%)`,
                        }}
                      />
                    </motion.div>

                    {/* Laptop Mode: Bold Macro MacBook Pro Bleed Centered in Stage */}
                    <motion.div
                      initial={false}
                      animate={{
                        opacity: showLaptop ? 1 : 0,
                        y: showLaptop ? 0 : 14,
                        scale: showLaptop ? 1 : 0.96,
                      }}
                      transition={{ duration: 0.42, ease: EDITORIAL_EASE }}
                      className={`absolute inset-0 flex flex-col items-center justify-center pb-18 ${
                        showLaptop ? 'pointer-events-auto' : 'pointer-events-none'
                      }`}
                    >
                      <button
                        type="button"
                        tabIndex={isActive && showLaptop ? 0 : -1}
                        onClick={() =>
                          onZoom({
                            src: item.webSrc!,
                            alt: item.webAlt!,
                            caption: `${chapter.eyebrow} — ${item.title} (Desktop)`,
                            device: 'web',
                          })
                        }
                        className="w-[144%] max-w-[600px] shrink-0 cursor-zoom-in focus:outline-none"
                      >
                        <img
                          src={item.webSrc}
                          alt={item.webAlt}
                          className="w-full h-auto drop-shadow-[0_26px_42px_rgba(38,11,18,0.24)]"
                        />
                      </button>
                      <p className="mt-5 text-[11.5px] font-medium text-[#8B6F76]">
                        Ketuk layar untuk perbesar HD
                      </p>
                    </motion.div>
                  </>
                ) : (
                  /* Dual-Phone Mode (Chapter 03 Tema & PDF): Macro Full-Width Half-Peek */
                  <div className="absolute inset-0">
                    <div className="absolute -inset-x-2 top-3 flex items-start justify-center">
                      <button
                        type="button"
                        tabIndex={isActive ? 0 : -1}
                        onClick={() =>
                          onZoom({
                            src: item.mobileSrc,
                            alt: item.mobileAlt,
                            caption: 'Profil Acara, Master Plan PDF & Template WA',
                            device: 'mobile',
                          })
                        }
                        className="w-[58%] max-w-[238px] -mr-3 -rotate-2 cursor-zoom-in focus:outline-none relative z-10"
                      >
                        <img
                          src={item.mobileSrc}
                          alt={item.mobileAlt}
                          className="w-full h-auto drop-shadow-[0_22px_34px_rgba(38,11,18,0.28)]"
                        />
                      </button>
                      {item.secondPhoneSrc && (
                        <button
                          type="button"
                          tabIndex={isActive ? 0 : -1}
                          onClick={() =>
                            onZoom({
                              src: item.secondPhoneSrc!,
                              alt: item.secondPhoneAlt!,
                              caption: 'Pengaturan 6 Palet Tema Eksklusif',
                              device: 'mobile',
                            })
                          }
                          className="w-[58%] max-w-[238px] -ml-3 translate-y-5 rotate-2 cursor-zoom-in focus:outline-none relative z-0"
                        >
                          <img
                            src={item.secondPhoneSrc}
                            alt={item.secondPhoneAlt}
                            className="w-full h-auto drop-shadow-[0_20px_32px_rgba(38,11,18,0.24)]"
                          />
                        </button>
                      )}
                    </div>

                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -inset-x-8 bottom-0 h-28 z-20"
                      style={{
                        background: `linear-gradient(to top, ${chapter.bandHex} 0%, ${chapter.bandHex} 22%, transparent 100%)`,
                      }}
                    />
                  </div>
                )}
              </motion.div>
            );
          })}

          {/* Floating Bottom Control Dock: Mobile | Desktop Switcher OR 6-Dot Theme Swatch */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 pb-[calc(1.15rem+env(safe-area-inset-bottom,0px))] flex justify-center z-30">
            {activeItem.mode === 'dual-device' && activeItem.webSrc ? (
              <div
                className="pointer-events-auto inline-flex items-center p-1 rounded-full bg-white/92 backdrop-blur-md border border-[#E5D5C8] shadow-[0_12px_30px_-8px_rgba(52,17,24,0.22)]"
                role="group"
                aria-label="Pilih pratinjau perangkat"
              >
                <button
                  type="button"
                  onClick={() => setMobileShowWeb(false)}
                  aria-pressed={!mobileShowWeb}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    !mobileShowWeb ? 'text-white' : 'text-[#6A4C53]'
                  }`}
                >
                  {!mobileShowWeb && (
                    <motion.span
                      layoutId={`m-device-pill-${chapter.id}`}
                      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 rounded-full bg-[#5C1F2B] shadow-2xs"
                    />
                  )}
                  <Smartphone className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">Mobile</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMobileShowWeb(true)}
                  aria-pressed={mobileShowWeb}
                  className={`relative px-4 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    mobileShowWeb ? 'text-white' : 'text-[#6A4C53]'
                  }`}
                >
                  {mobileShowWeb && (
                    <motion.span
                      layoutId={`m-device-pill-${chapter.id}`}
                      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 rounded-full bg-[#5C1F2B] shadow-2xs"
                    />
                  )}
                  <Laptop className="w-3.5 h-3.5 relative z-10" />
                  <span className="relative z-10">Desktop</span>
                </button>
              </div>
            ) : (
              <div className="pointer-events-auto inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/92 backdrop-blur-md border border-[#E5D5C8] shadow-[0_12px_30px_-8px_rgba(52,17,24,0.22)]">
                <div
                  className="flex items-center gap-2"
                  role="radiogroup"
                  aria-label="Pilih palet warna"
                >
                  {APP_THEME_PALETTES.map((pal, pIdx) => {
                    const palActive = pIdx === paletteIdx;
                    return (
                      <button
                        key={`m-pal-${pal.name}`}
                        type="button"
                        role="radio"
                        aria-checked={palActive}
                        aria-label={pal.name}
                        onClick={() => setPaletteIdx(pIdx)}
                        className={`w-4.5 h-4.5 rounded-full transition-all cursor-pointer ${
                          palActive
                            ? 'ring-2 ring-offset-2 ring-[#5C1F2B] scale-110'
                            : 'opacity-75'
                        }`}
                        style={{ backgroundColor: pal.dot }}
                      />
                    );
                  })}
                </div>
                <span className="text-[11.5px] font-editorial italic font-semibold text-[#6A4C53]">
                  {APP_THEME_PALETTES[paletteIdx].name}
                </span>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* =================================================================== */}
      {/* DESKTOP (lg+): Unchanged 2-Column Editorial Accordion + Crossfade   */}
      {/* =================================================================== */}
      <div className="hidden lg:block max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          {/* SEAMLESS ZERO-BLINK CROSSFADE MOCKUP STAGE (7 cols) */}
          <Reveal
            y={22}
            className={`lg:col-span-7 ${chapter.reverse ? 'lg:order-2' : 'lg:order-1'}`}
          >
            <div className="relative py-3 sm:py-5">
              {/* Soft Ambient Radial Halo behind Floating Transparent Devices */}
              <div
                aria-hidden="true"
                className="absolute inset-x-4 top-6 bottom-6 rounded-[40px] pointer-events-none transition-all duration-700"
                style={{
                  background: `radial-gradient(ellipse 72% 68% at 50% 50%, ${haloBg} 0%, transparent 72%)`,
                }}
              />

              {/* Stacked CSS Grid Overlap: All items stay mounted in exact alignment -> pure crossfade, ZERO blank white flash */}
              <div className="relative z-10 grid grid-cols-1 grid-rows-1 items-center">
                {chapter.items.map((item, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <motion.div
                      key={item.id}
                      initial={false}
                      animate={{
                        opacity: isActive ? 1 : 0,
                        scale: isActive ? 1 : 0.985,
                      }}
                      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
                      aria-hidden={!isActive}
                      className={`col-start-1 row-start-1 w-full will-change-[opacity,transform] ${
                        isActive ? 'z-10 pointer-events-auto' : 'z-0 pointer-events-none'
                      }`}
                    >
                      {item.mode === 'dual-device' && item.webSrc ? (
                        <div className="relative w-full pb-4">
                          <button
                            type="button"
                            tabIndex={isActive ? 0 : -1}
                            onClick={() =>
                              onZoom({
                                src: item.webSrc!,
                                alt: item.webAlt!,
                                caption: `${chapter.eyebrow} — ${item.title} (Web)`,
                                device: 'web',
                              })
                            }
                            className={`group block relative cursor-zoom-in focus:outline-none ${
                              chapter.reverse ? 'w-[88%] ml-auto' : 'w-[88%] mr-auto'
                            }`}
                          >
                            <img
                              src={item.webSrc}
                              alt={item.webAlt}
                              className="w-full h-auto transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                            />
                          </button>

                          <button
                            type="button"
                            tabIndex={isActive ? 0 : -1}
                            onClick={() =>
                              onZoom({
                                src: item.mobileSrc,
                                alt: item.mobileAlt,
                                caption: `${chapter.eyebrow} — ${item.title} (Mobile)`,
                                device: 'mobile',
                              })
                            }
                            className={`group absolute bottom-0 w-[29%] max-w-[188px] cursor-zoom-in focus:outline-none transition-transform duration-500 ease-out hover:-translate-y-1.5 ${
                              chapter.reverse ? 'left-0' : 'right-0'
                            }`}
                          >
                            <img
                              src={item.mobileSrc}
                              alt={item.mobileAlt}
                              className="w-full h-auto drop-shadow-[0_22px_32px_rgba(38,12,18,0.25)]"
                            />
                          </button>
                        </div>
                      ) : (
                        <div className="w-full flex items-center justify-center gap-4 sm:gap-8 py-2">
                          <button
                            type="button"
                            tabIndex={isActive ? 0 : -1}
                            onClick={() =>
                              onZoom({
                                src: item.mobileSrc,
                                alt: item.mobileAlt,
                                caption: 'Profil Acara, Master Plan PDF & Template WA',
                                device: 'mobile',
                              })
                            }
                            className="w-[46%] max-w-[232px] -rotate-2 hover:rotate-0 hover:-translate-y-1.5 transition-all duration-500 cursor-zoom-in focus:outline-none"
                          >
                            <img
                              src={item.mobileSrc}
                              alt={item.mobileAlt}
                              className="w-full h-auto drop-shadow-[0_22px_34px_rgba(38,12,18,0.24)]"
                            />
                          </button>

                          {item.secondPhoneSrc && (
                            <button
                              type="button"
                              tabIndex={isActive ? 0 : -1}
                              onClick={() =>
                                onZoom({
                                  src: item.secondPhoneSrc!,
                                  alt: item.secondPhoneAlt!,
                                  caption: 'Pengaturan 6 Palet Tema Eksklusif',
                                  device: 'mobile',
                                })
                              }
                              className="w-[46%] max-w-[232px] translate-y-4 rotate-2 hover:rotate-0 hover:translate-y-2 transition-all duration-500 cursor-zoom-in focus:outline-none"
                            >
                              <img
                                src={item.secondPhoneSrc}
                                alt={item.secondPhoneAlt}
                                className="w-full h-auto drop-shadow-[0_22px_34px_rgba(38,12,18,0.24)]"
                              />
                            </button>
                          )}
                        </div>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* EDITORIAL HAIRLINE ACCORDION COPY COLUMN (5 cols — Zero Pill Switcher!) */}
          <div
            className={`lg:col-span-5 max-w-lg ${
              chapter.reverse ? 'lg:order-1' : 'lg:order-2'
            }`}
          >
            {/* Static Chapter Header (Always steady, never flickers) */}
            <div className="mb-7">
              <div className="flex items-center gap-2.5 mb-3.5">
                <span className="font-serif italic font-bold text-xs text-[#8C3442]">
                  {chapter.number}
                </span>
                <span className="w-6 h-px bg-[#D6B6A8]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A6E4A]">
                  {chapter.eyebrow}
                </span>
              </div>

              <h2 className="text-2xl sm:text-3xl lg:text-[34px] font-serif font-bold text-[#341118] tracking-tight leading-[1.18]">
                <span className="block">{chapter.headline}</span>
                <span className="font-editorial italic font-semibold text-[#7A2838] block mt-0.5">
                  {chapter.headlineItalic}
                </span>
              </h2>
            </div>

            {/* Editorial Hairline Accordion (Matches Homepage FAQ Design Language) */}
            <div className="border-t border-[#E8DAD0] divide-y divide-[#E8DAD0]">
              {chapter.items.map((item, idx) => {
                const isOpen = idx === activeIdx;
                return (
                  <div key={item.id} className="relative">
                    {/* Gliding Champagne-Burgundy Left Accent Bar */}
                    {isOpen && (
                      <motion.span
                        layoutId={`chapter-indicator-${chapter.id}`}
                        transition={{ duration: 0.38, ease: EDITORIAL_EASE }}
                        aria-hidden="true"
                        className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full bg-gradient-to-b from-[#C89B54] to-[#6A2330]"
                      />
                    )}

                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => {
                        setActiveIdx(idx);
                        setMobileShowWeb(false);
                      }}
                      className={`w-full text-left py-4.5 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                        isOpen ? 'pl-4' : 'pl-0 hover:pl-1.5'
                      }`}
                    >
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span
                          className={`font-serif italic font-bold text-xs shrink-0 transition-colors ${
                            isOpen ? 'text-[#8C3442]' : 'text-[#BCA08A]'
                          }`}
                        >
                          {item.indexLabel}
                        </span>
                        <span
                          className={`font-serif font-bold text-base sm:text-[17px] leading-snug transition-colors ${
                            isOpen
                              ? 'text-[#341118]'
                              : 'text-[#7C6067] hover:text-[#341118]'
                          }`}
                        >
                          {item.title}
                        </span>
                      </div>

                      <span
                        className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                          isOpen
                            ? 'text-[#5C1F2B]'
                            : 'text-[#A6888F]'
                        }`}
                      >
                        {isOpen ? (
                          <Minus className="w-4 h-4" />
                        ) : (
                          <Plus className="w-4 h-4" />
                        )}
                      </span>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.36, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <div className="pl-4 pb-5 space-y-3.5">
                            <p className="text-[13.5px] sm:text-[14.5px] text-[#63484F] leading-relaxed">
                              {item.description}
                            </p>

                            <ul className="space-y-1.5">
                              {item.points.map((point) => (
                                <li
                                  key={point}
                                  className="flex items-start gap-2.5 text-xs sm:text-[13px] text-[#4E333A] leading-relaxed"
                                >
                                  <span className="w-1.5 h-1.5 rounded-full bg-[#C89B54] shrink-0 mt-1.5" />
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>

                            {/* Minimal 6-Dot Color Swatch Previewer (only on Theme item) */}
                            {item.mode === 'dual-phone' && (
                              <div className="pt-1.5 flex items-center gap-3">
                                <div
                                  className="flex items-center gap-2"
                                  role="radiogroup"
                                  aria-label="Pilih palet warna"
                                >
                                  {APP_THEME_PALETTES.map((pal, pIdx) => {
                                    const palActive = pIdx === paletteIdx;
                                    return (
                                      <button
                                        key={pal.name}
                                        type="button"
                                        role="radio"
                                        aria-checked={palActive}
                                        aria-label={pal.name}
                                        title={pal.name}
                                        onClick={() => setPaletteIdx(pIdx)}
                                        className={`w-5 h-5 rounded-full transition-all cursor-pointer ${
                                          palActive
                                            ? 'ring-2 ring-offset-2 ring-[#5C1F2B] scale-110'
                                            : 'opacity-75 hover:opacity-100'
                                        }`}
                                        style={{ backgroundColor: pal.dot }}
                                      />
                                    );
                                  })}
                                </div>
                                <span className="text-xs font-editorial italic font-semibold text-[#7A545D]">
                                  {APP_THEME_PALETTES[paletteIdx].name}
                                </span>
                              </div>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export const WeddingPlannerShowcase: React.FC<WeddingPlannerShowcaseProps> = () => {
  const [lightbox, setLightbox] = useState<LightboxPayload | null>(null);

  useEffect(() => {
    if (!lightbox) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightbox(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [lightbox]);

  return (
    <div id="pilar-planner">
      {/* 1. 3 CLEAN EDITORIAL FEATURE CHAPTERS (Hairline Accordion + Seamless Crossfade) */}
      {EDITORIAL_CHAPTERS.map((chapter) => (
        <EditorialChapterSection key={chapter.id} chapter={chapter} onZoom={setLightbox} />
      ))}

      {/* 2. QUIET 4-CARD CORE STRENGTHS STRIP */}
      <section className="py-16 sm:py-20 bg-[#FAF6F1] border-t border-[#EFE3D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Reveal y={18} className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
            <h2 className="text-2xl sm:text-4xl font-serif font-bold text-[#341118] tracking-tight leading-snug">
              Nyaman Dipakai Berdua{' '}
              <span className="font-editorial italic font-semibold text-[#7A2838]">
                Hingga Hari-H
              </span>
            </h2>
          </Reveal>

          <StaggerGroup
            stagger={0.08}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
          >
            {CORE_HIGHLIGHTS.map((card) => {
              const Icon = card.icon;
              return (
                <StaggerItem
                  key={card.number}
                  y={20}
                  className="bg-white rounded-[22px] border border-[#EAE0D5] p-6 shadow-[0_14px_34px_-24px_rgba(52,17,24,0.20)] flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-5">
                      <span className="w-10 h-10 rounded-xl bg-[#FAF0EC] border border-[#EBD5CC] text-[#6A2330] flex items-center justify-center">
                        <Icon className="w-[18px] h-[18px]" />
                      </span>
                      <span className="font-serif italic font-bold text-sm text-[#8C3442]">
                        {card.number}
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-serif font-bold text-[#341118] leading-snug mb-2">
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

      {/* FULL-SCREEN HD LIGHTBOX (Portaled to document.body to escape any ancestor transform/stacking context) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {lightbox && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setLightbox(null)}
                className="fixed inset-0 z-[120] bg-[#16080C]/88 backdrop-blur-md p-4 sm:p-8 flex flex-col items-center justify-center"
                role="dialog"
                aria-modal="true"
                aria-label={lightbox.caption}
              >
                <button
                  type="button"
                  onClick={() => setLightbox(null)}
                  aria-label="Tutup pratinjau"
                  className="fixed top-4 right-4 sm:top-6 sm:right-6 z-10 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 border border-white/25 text-white flex items-center justify-center transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>

                <motion.div
                  initial={{ opacity: 0, scale: 0.95, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                  onClick={(e) => e.stopPropagation()}
                  className="flex flex-col items-center max-w-6xl w-full"
                >
                  <img
                    src={lightbox.src}
                    alt={lightbox.alt}
                    className={
                      lightbox.device === 'mobile'
                        ? 'max-h-[82vh] w-auto object-contain drop-shadow-[0_28px_60px_rgba(0,0,0,0.55)]'
                        : 'max-h-[80vh] max-w-full w-auto object-contain drop-shadow-[0_28px_60px_rgba(0,0,0,0.55)]'
                    }
                  />
                  <p className="mt-4 px-4 py-1.5 rounded-full bg-white/10 border border-white/15 text-xs sm:text-sm font-medium text-[#F8E9E4] text-center">
                    {lightbox.caption}
                  </p>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
