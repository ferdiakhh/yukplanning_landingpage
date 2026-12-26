import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Laptop,
  Minus,
  Plus,
  Smartphone,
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
  webSrc?: string;
  webAlt?: string;
  mobileSrc?: string;
  mobileAlt?: string;
  hasPalettePreview?: boolean;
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
    id: 'babak-beranda',
    number: '01',
    eyebrow: 'Pusat Kendali & Pengingat',
    headline: 'Pantau kesiapan hari-H,',
    headlineItalic: 'rapi dalam satu pandangan.',
    bandBg: 'bg-[#FAF6F1]',
    bandHex: '#FAF6F1',
    haloColor: 'rgba(236, 208, 214, 0.50)',
    reverse: false,
    items: [
      {
        id: 'beranda',
        indexLabel: '01',
        title: 'Beranda & Countdown Hari-H',
        mobileTabLabel: 'Beranda',
        mobileSummary:
          'Lihat hitung mundur akad, progres tabungan, fokus tugas minggu ini, hingga ringkasan tamu di satu layar.',
        description:
          'Buka ruang persiapan kalian dengan hitung mundur langsung menuju hari bahagia, ringkasan saldo tabungan, daftar fokus minggu ini, dan pintasan cepat ke setiap modul.',
        points: [
          'Hitung mundur live Hari · Jam · Menit · Detik menuju tanggal akad',
          'Ringkasan progres tabungan, checklist, vendor & tamu dalam satu layar',
        ],
        webSrc: '/images/mockups/web/mockup-web-beranda.webp',
        webAlt: 'Tampilan Web Beranda & Countdown YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-beranda.webp',
        mobileAlt: 'Tampilan Mobile Beranda & Countdown YukPlanning',
      },
      {
        id: 'notifikasi',
        indexLabel: '02',
        title: 'Notifikasi Pengingat Cerdas',
        mobileTabLabel: 'Pengingat Cerdas',
        mobileSummary:
          'Pengingat otomatis untuk jadwal nabung rutin dan tenggat milestone penting agar tak ada yang terlewat.',
        description:
          'Atur pengingat otomatis secara terpisah untuk tenggat tugas milestone maupun rutinitas menabung berdua, lengkap dengan panduan tur interaktif di setiap halaman.',
        points: [
          'Sakelar pengingat terpisah untuk jadwal milestone & tabungan bersama',
          'Aktivitas pasangan tercatat rapi di pusat notifikasi real-time',
        ],
        webSrc: '/images/mockups/web/mockup-web-notifikasi.webp',
        webAlt: 'Tampilan Web Pusat Notifikasi Pengingat YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-notifikasi.webp',
        mobileAlt: 'Tampilan Mobile Pusat Notifikasi Pengingat YukPlanning',
      },
    ],
  },
  {
    id: 'babak-finansial',
    number: '02',
    eyebrow: 'Finansial Berdua',
    headline: 'Atur dana nikah berdua,',
    headlineItalic: 'tenang tanpa selisih paham.',
    bandBg: 'bg-white',
    bandHex: '#FFFFFF',
    haloColor: 'rgba(238, 209, 204, 0.52)',
    reverse: true,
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
        webSrc: '/images/mockups/web/mockup-web-tabungan.webp',
        webAlt: 'Tampilan Web Tabungan Bersama YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-tabungan.webp',
        mobileAlt: 'Tampilan Mobile Tabungan Bersama YukPlanning',
      },
      {
        id: 'anggaran',
        indexLabel: '02',
        title: 'Alokasi Anggaran',
        mobileTabLabel: 'Alokasi Anggaran',
        mobileSummary:
          'Pantau 8 pos biaya utama, riwayat DP vendor, dan sisa tagihan secara otomatis tanpa rumus Excel.',
        description:
          'Pantau 8 pos biaya utama—dari Katering hingga Dekorasi—beserta status DP, riwayat cicilan vendor, dan sisa tagihan tanpa rumus Excel.',
        points: [
          'Lacak termin DP (10%, 30%, 50%) hingga lunas per vendor',
          'Sinkron otomatis 2-arah dengan daftar Vendor Hub',
        ],
        webSrc: '/images/mockups/web/mockup-web-anggaran.webp',
        webAlt: 'Tampilan Web Alokasi Anggaran YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-anggaran.webp',
        mobileAlt: 'Tampilan Mobile Alokasi Anggaran YukPlanning',
      },
    ],
  },
  {
    id: 'babak-rencana',
    number: '03',
    eyebrow: 'Rencana & Seserahan',
    headline: 'Checklist & seserahan,',
    headlineItalic: 'terjadwal mengikuti waktumu.',
    bandBg: 'bg-[#FAF6F1]',
    bandHex: '#FAF6F1',
    haloColor: 'rgba(235, 214, 198, 0.54)',
    reverse: false,
    items: [
      {
        id: 'checklist',
        indexLabel: '01',
        title: 'Todo List',
        mobileTabLabel: 'Todo List',
        mobileSummary:
          'Jatuh tempo 112 tugas dari urus KUA hingga gladi resik otomatis menyesuaikan tanggal acaramu.',
        description:
          'Persiapan masih setahun lagi atau tinggal 4 bulan? Jatuh tempo seluruh tugas dari urus KUA, fitting busana, hingga gladi resik otomatis menyesuaikan tanggal acaramu.',
        points: [
          'Fokus Minggu Ini menyorot prioritas terdekat yang perlu dibereskan',
          'Lengkap dengan panduan praktis persiapan pernikahan Indonesia',
        ],
        webSrc: '/images/mockups/web/mockup-web-todo.webp',
        webAlt: 'Tampilan Web Todo List YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-todo.webp',
        mobileAlt: 'Tampilan Mobile Todo List YukPlanning',
      },
      {
        id: 'seserahan',
        indexLabel: '02',
        title: 'Katalog & Perencana Seserahan',
        mobileTabLabel: 'Seserahan',
        mobileSummary:
          'Jelajahi kurasi perlengkapan seserahan per kategori lengkap dengan estimasi harga & checklist belanja.',
        description:
          'Tidak perlu bingung menyusun daftar hantaran dari nol. Temukan kurasi barang seserahan—dari perlengkapan ibadah, skincare, hingga perhiasan—lengkap dengan estimasi harga dan checklist belanja.',
        points: [
          'Filter kategori seserahan lengkap beserta pencarian barang cepat',
          'Tautkan pilihan produk langsung ke checklist & rencana belanja kalian',
        ],
        webSrc: '/images/mockups/web/mockup-web-task-seserahan.webp',
        webAlt: 'Tampilan Web Perencana & Checklist Seserahan YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-task-seserahan.webp',
        mobileAlt: 'Tampilan Mobile Perencana & Checklist Seserahan YukPlanning',
      },
    ],
  },
  {
    id: 'babak-vendor',
    number: '04',
    eyebrow: 'Vendor & Tim Acara',
    headline: 'Vendor, pasangan & panitia,',
    headlineItalic: 'selaras di satu ruang.',
    bandBg: 'bg-white',
    bandHex: '#FFFFFF',
    haloColor: 'rgba(238, 212, 206, 0.50)',
    reverse: true,
    items: [
      {
        id: 'vendor',
        indexLabel: '01',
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
        webSrc: '/images/mockups/web/mockup-web-vendor-hub.webp',
        webAlt: 'Tampilan Web Vendor Hub YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-vendor-hub.webp',
        mobileAlt: 'Tampilan Mobile Vendor Hub YukPlanning',
      },
      {
        id: 'tim',
        indexLabel: '02',
        title: 'Tim Pasangan & Privasi Akun Panitia',
        mobileTabLabel: 'Tim & Panitia',
        mobileSummary:
          'Undang pasangan kolaborasi real-time & buat akun khusus panitia hari-H tanpa membuka data tabungan pribadi.',
        description:
          'Kelola persiapan berdua bersama pasangan dalam ruang yang sama, lalu buat akun login khusus untuk panitia atau pager ayu di hari resepsi dengan hak akses terbatas.',
        points: [
          'Hak akses terpisah: panitia bisa bantu acara & scan QR tanpa melihat tabungan',
          'Pantau seluruh anggota tim dan cabut akses kapan saja dalam 1 klik',
        ],
        webSrc: '/images/mockups/web/mockup-web-tim.webp',
        webAlt: 'Tampilan Web Tim Pasangan & Akun Panitia YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-tim.webp',
        mobileAlt: 'Tampilan Mobile Tim Pasangan & Akun Panitia YukPlanning',
      },
    ],
  },
  {
    id: 'babak-tamu',
    number: '05',
    eyebrow: 'Tamu & Undangan WA',
    headline: 'Kelola tamu & sebar',
    headlineItalic: 'undangan lebih rapi.',
    bandBg: 'bg-[#FAF6F1]',
    bandHex: '#FAF6F1',
    haloColor: 'rgba(236, 208, 214, 0.48)',
    reverse: false,
    items: [
      {
        id: 'tamu',
        indexLabel: '01',
        title: 'Daftar Tamu & Porsi Katering',
        mobileTabLabel: 'Daftar Tamu',
        mobileSummary:
          'Pisahkan kuota tamu 2 keluarga, hitung porsi katering otomatis, lalu sambungkan ke Undangan & QR.',
        description:
          'Pisahkan kuota tamu Pihak Pria, Wanita, dan Bersama dengan jelas, hitung estimasi porsi katering otomatis, lalu sambungkan langsung ke Undangan Digital + QR.',
        points: [
          'Kalkulasi porsi katering otomatis dari total tamu terkonfirmasi',
          'Satu daftar tamu siap dipakai sampai meja registrasi hari-H',
        ],
        webSrc: '/images/mockups/web/mockup-web-daftar-tamu.webp',
        webAlt: 'Tampilan Web Buku Tamu & Kuota YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-daftar-tamu.webp',
        mobileAlt: 'Tampilan Mobile Buku Tamu & Kuota YukPlanning',
      },
      {
        id: 'template-wa',
        indexLabel: '02',
        title: 'Template Pesan Undangan WhatsApp',
        mobileTabLabel: 'Template WA',
        mobileSummary:
          'Siapkan 3 gaya teks undangan WA (Formal, Sahabat, Pengingat H-1) dengan nama tamu terisi otomatis.',
        description:
          'Tak perlu ketik ulang pesan satu per satu. Tersedia 3 gaya bahasa—Formal & Keluarga, Sahabat & Teman, hingga Pengingat H-1/H-3—yang otomatis mengisi nama tamu, tanggal, dan lokasi acara.',
        points: [
          '3 gaya pesan siap pakai dan bebas disesuaikan dengan gaya bahasamu',
          'Langsung kirim personal ke masing-masing tamu dari daftar tamu',
        ],
        webSrc: '/images/mockups/web/mockup-web-template-wa.webp',
        webAlt: 'Tampilan Web Template Pesan Undangan WhatsApp YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-template-wa.webp',
        mobileAlt: 'Tampilan Mobile Template Pesan Undangan WhatsApp YukPlanning',
      },
    ],
  },
  {
    id: 'babak-dokumen',
    number: '06',
    eyebrow: 'Personalisasi & Dokumen',
    headline: 'Suasana aplikasi personal,',
    headlineItalic: 'hingga cetak Master Plan.',
    bandBg: 'bg-white',
    bandHex: '#FFFFFF',
    haloColor: 'rgba(232, 204, 210, 0.50)',
    reverse: true,
    items: [
      {
        id: 'tema',
        indexLabel: '01',
        title: '6 Palet Tema & Mode Gelap',
        mobileTabLabel: '6 Palet Tema',
        mobileSummary:
          'Sesuaikan suasana aplikasi dengan 6 palet warna editorial pilihan serta mode terang & gelap yang nyaman.',
        description:
          'Jadikan ruang persiapan terasa benar-benar milik kalian berdua dengan 6 palet warna editorial eksklusif beserta mode terang dan mode gelap yang nyaman di mata.',
        points: [
          '6 pilihan palet warna editorial yang lembut dan mewah',
          'Mendukung mode terang & mode gelap di seluruh halaman aplikasi',
        ],
        mobileSrc: '/images/mockups/mobile/mockup-mobile-tema.webp',
        mobileAlt: 'Tampilan 6 Palet Tema Warna YukPlanning',
        hasPalettePreview: true,
        // Mockup web segera diisi: mockup-web-tema.webp
      },
      {
        id: 'master-plan',
        indexLabel: '02',
        title: 'Ekspor Buku Master Plan PDF',
        mobileTabLabel: 'Master Plan PDF',
        mobileSummary:
          'Cetak buku rencana pernikahan PDF siap bawa untuk rapat bersama orang tua, keluarga, atau WO.',
        description:
          'Gabungkan ringkasan keuangan, daftar vendor, progres checklist, dan rekap tamu ke dalam dokumen PDF profesional yang rapi — lengkap dengan catatan khusus hari-H.',
        points: [
          'Bebas pilih bagian mana saja yang ingin disertakan di dokumen PDF',
          'Siap cetak atau kirim lewat WhatsApp untuk koordinasi keluarga & WO',
        ],
        webSrc: '/images/mockups/web/mockup-web-master-plan.webp',
        webAlt: 'Tampilan Web Ekspor Buku Master Plan PDF YukPlanning',
        mobileSrc: '/images/mockups/mobile/mockup-mobile-master-plan.webp',
        mobileAlt: 'Tampilan Mobile Ekspor Buku Master Plan PDF YukPlanning',
      },
    ],
  },
];

interface FeatureIndexItem {
  number: string;
  title: string;
  chapterId: string;
  itemIdx: number;
}

const FEATURE_OVERVIEW_LIST: FeatureIndexItem[] = [
  { number: '01', title: 'Beranda & Pengingat Cerdas', chapterId: 'babak-beranda', itemIdx: 0 },
  { number: '02', title: 'Tabungan & Alokasi Anggaran', chapterId: 'babak-finansial', itemIdx: 0 },
  { number: '03', title: 'Todo List & Katalog Seserahan', chapterId: 'babak-rencana', itemIdx: 0 },
  { number: '04', title: 'Vendor Hub & Tim Panitia', chapterId: 'babak-vendor', itemIdx: 0 },
  { number: '05', title: 'Daftar Tamu & Template WA', chapterId: 'babak-tamu', itemIdx: 0 },
  { number: '06', title: 'Tema Aplikasi & Master Plan PDF', chapterId: 'babak-dokumen', itemIdx: 0 },
];

const ADVANTAGE_CARDS = [
  {
    number: '01',
    image: '/images/advantages/adv-integrated.webp',
    alt: 'Integrasi Wedding Planner dengan Undangan Digital dan Buku Tamu QR',
    statement: 'Terintegrasi otomatis dengan Undangan Digital & Buku Tamu QR.',
  },
  {
    number: '02',
    image: '/images/advantages/adv-responsive.webp',
    alt: 'Tampilan responsif di HP, tablet, dan desktop',
    statement: 'Responsif & sinkron real-time di HP, tablet, hingga desktop.',
  },
  {
    number: '03',
    image: '/images/advantages/adv-clean-ux.webp',
    alt: 'Desain antarmuka bersih dan mudah dipahami',
    statement: 'Tampilan bersih, tenang, dan langsung paham tanpa rumus rumit.',
  },
  {
    number: '04',
    image: '/images/advantages/adv-collaboration.webp',
    alt: 'Kolaborasi pasangan dan panitia dengan akses selamanya',
    statement: 'Kolaborasi pasangan & panitia — cukup sekali bayar selamanya.',
  },
];

interface ChapterSectionProps {
  chapter: EditorialChapter;
  activeIdx: number;
  onSelectItem: (idx: number) => void;
  onZoom: (payload: LightboxPayload) => void;
}

const EditorialChapterSection: React.FC<ChapterSectionProps> = ({
  chapter,
  activeIdx,
  onSelectItem,
  onZoom,
}) => {
  const [mobileShowWeb, setMobileShowWeb] = useState(false);
  const [paletteIdx, setPaletteIdx] = useState(0);

  const activeItem = chapter.items[activeIdx] ?? chapter.items[0];
  const isThemeActive = Boolean(activeItem.hasPalettePreview);
  const haloBg = isThemeActive ? APP_THEME_PALETTES[paletteIdx].halo : chapter.haloColor;

  return (
    <section
      id={chapter.id}
      className={`mobile-hero-stage snap-start lg:scroll-mt-20 flex flex-col pt-7 pb-0 lg:block lg:h-auto lg:py-24 border-t border-[#EFE3D8] relative overflow-hidden ${chapter.bandBg}`}
    >
      {/* =================================================================== */}
      {/* MOBILE (< lg): Full 1-Screen Editorial Chapter + HP/Laptop Toggle   */}
      {/* =================================================================== */}
      <div className="lg:hidden flex-1 flex flex-col w-full max-w-md mx-auto px-5 min-h-0">
        {/* Top Copy Zone: Centered Editorial Rhythm */}
        <div className="text-center shrink-0">
          {/* Quiet Chapter Index */}
          <div className="flex items-center justify-center gap-2.5 mb-2.5">
            <span className="font-serif italic font-bold text-[13px] text-[#8C3442]">
              {chapter.number}
            </span>
            <span className="w-5 h-px bg-[#D6B6A8]" />
            <span className="text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#9A6E4A]">
              {chapter.eyebrow}
            </span>
          </div>

          {/* 2-Line Chapter Headline */}
          <h2 className="text-[26px] min-[390px]:text-[29px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.14]">
            <span className="block">{chapter.headline}</span>
            <span className="font-editorial italic font-bold text-[#7A2838] block mt-0.5">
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
                    onSelectItem(idx);
                    if (!item.webSrc) setMobileShowWeb(false);
                  }}
                  className={`relative pb-2.5 pt-1 text-[13px] font-semibold transition-colors cursor-pointer flex items-baseline justify-center gap-1.5 ${
                    isSelected ? 'text-[#341118]' : 'text-[#8B6F76]'
                  }`}
                >
                  <span
                    className={`font-serif italic font-bold text-[12px] ${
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
            const hasWeb = Boolean(item.webSrc);
            const hasMobile = Boolean(item.mobileSrc);
            const showLaptop = isActive && hasWeb && mobileShowWeb;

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
                {hasMobile || hasWeb ? (
                  <>
                    {/* HP Mode: Macro Near-Full-Width Half-Peek iPhone */}
                    {hasMobile && (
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
                              src: item.mobileSrc!,
                              alt: item.mobileAlt ?? item.title,
                              caption: `${chapter.eyebrow} — ${item.title} (Mobile)`,
                              device: 'mobile',
                            })
                          }
                          className="absolute left-1/2 -translate-x-1/2 top-1.5 w-[98%] max-w-[398px] cursor-zoom-in focus:outline-none"
                        >
                          <img
                            src={item.mobileSrc}
                            alt={item.mobileAlt ?? item.title}
                            loading="lazy"
                            decoding="async"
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
                    )}

                    {/* Laptop Mode: Bold Macro MacBook Pro Bleed Centered in Stage */}
                    {hasWeb && (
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
                              alt: item.webAlt ?? item.title,
                              caption: `${chapter.eyebrow} — ${item.title} (Desktop)`,
                              device: 'web',
                            })
                          }
                          className="w-[144%] max-w-[600px] shrink-0 cursor-zoom-in focus:outline-none"
                        >
                          <img
                            src={item.webSrc}
                            alt={item.webAlt ?? item.title}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-auto drop-shadow-[0_26px_42px_rgba(38,11,18,0.24)]"
                          />
                        </button>
                        <p className="mt-5 text-[11.5px] font-medium text-[#8B6F76]">
                          Ketuk layar untuk perbesar HD
                        </p>
                      </motion.div>
                    )}
                  </>
                ) : (
                  /* Clean Temporary Empty Mockup Placeholder (Ready for Upcoming Assets) */
                  <div className="absolute inset-0 flex items-center justify-center pb-10">
                    <div className="w-[82%] max-w-[310px] aspect-[9/14] rounded-[34px] border border-dashed border-[#D8C2AE] bg-white/55 backdrop-blur-xs flex flex-col items-center justify-center px-6 text-center">
                      <div className="w-11 h-11 rounded-2xl bg-[#FAF0EC] border border-[#EBD5CC] text-[#8C3442] flex items-center justify-center mb-3">
                        <Smartphone className="w-5 h-5" />
                      </div>
                      <p className="text-[15.5px] font-serif font-bold text-[#341118]">{item.title}</p>
                      <p className="mt-1 text-[11.5px] text-[#8B6F76]">
                        Pratinjau visual segera ditambahkan
                      </p>
                    </div>
                  </div>
                )}
              </motion.div>
            );
          })}

          {/* Floating Bottom Control Dock: Mobile | Desktop Switcher OR 6-Dot Theme Swatch */}
          {(activeItem.webSrc && activeItem.mobileSrc) || activeItem.hasPalettePreview ? (
            <div className="pointer-events-none absolute inset-x-0 bottom-0 pb-[calc(1.15rem+env(safe-area-inset-bottom,0px))] flex justify-center z-30">
              {activeItem.webSrc && activeItem.mobileSrc ? (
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
          ) : null}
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
                      {item.webSrc && item.mobileSrc ? (
                        <div className="relative w-full pb-4">
                          <button
                            type="button"
                            tabIndex={isActive ? 0 : -1}
                            onClick={() =>
                              onZoom({
                                src: item.webSrc!,
                                alt: item.webAlt ?? item.title,
                                caption: `${chapter.eyebrow} — ${item.title} (Desktop)`,
                                device: 'web',
                              })
                            }
                            className={`group block relative cursor-zoom-in focus:outline-none ${
                              chapter.reverse ? 'w-[88%] ml-auto' : 'w-[88%] mr-auto'
                            }`}
                          >
                            <img
                              src={item.webSrc}
                              alt={item.webAlt ?? item.title}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-auto transition-transform duration-500 ease-out group-hover:scale-[1.015]"
                            />
                          </button>

                          <button
                            type="button"
                            tabIndex={isActive ? 0 : -1}
                            onClick={() =>
                              onZoom({
                                src: item.mobileSrc!,
                                alt: item.mobileAlt ?? item.title,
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
                              alt={item.mobileAlt ?? item.title}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-auto drop-shadow-[0_22px_32px_rgba(38,12,18,0.25)]"
                            />
                          </button>
                        </div>
                      ) : item.mobileSrc ? (
                        <div className="w-full flex items-center justify-center py-2">
                          <button
                            type="button"
                            tabIndex={isActive ? 0 : -1}
                            onClick={() =>
                              onZoom({
                                src: item.mobileSrc!,
                                alt: item.mobileAlt ?? item.title,
                                caption: `${chapter.eyebrow} — ${item.title} (Mobile)`,
                                device: 'mobile',
                              })
                            }
                            className="w-[46%] max-w-[244px] hover:-translate-y-1.5 transition-all duration-500 cursor-zoom-in focus:outline-none"
                          >
                            <img
                              src={item.mobileSrc}
                              alt={item.mobileAlt ?? item.title}
                              loading="lazy"
                              decoding="async"
                              className="w-full h-auto drop-shadow-[0_24px_36px_rgba(38,12,18,0.26)]"
                            />
                          </button>
                        </div>
                      ) : (
                        /* Clean Editorial Placeholder While Mockup Assets Are Being Prepared */
                        <div className="w-full aspect-[16/10] rounded-[28px] border border-dashed border-[#D8C2AE] bg-white/55 backdrop-blur-xs flex flex-col items-center justify-center px-8 text-center">
                          <div className="flex items-center gap-2.5 mb-4">
                            <span className="w-10 h-10 rounded-2xl bg-[#FAF0EC] border border-[#EBD5CC] text-[#8C3442] flex items-center justify-center">
                              <Laptop className="w-5 h-5" />
                            </span>
                            <span className="w-10 h-10 rounded-2xl bg-[#FAF0EC] border border-[#EBD5CC] text-[#8C3442] flex items-center justify-center">
                              <Smartphone className="w-5 h-5" />
                            </span>
                          </div>
                          <p className="text-[19px] font-serif font-bold text-[#341118]">
                            {item.title}
                          </p>
                          <p className="mt-1.5 text-xs text-[#8B6F76] max-w-xs">
                            Pratinjau mockup Desktop &amp; Mobile segera ditambahkan.
                          </p>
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
                <span className="font-serif italic font-bold text-[13px] text-[#8C3442]">
                  {chapter.number}
                </span>
                <span className="w-6 h-px bg-[#D6B6A8]" />
                <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#9A6E4A]">
                  {chapter.eyebrow}
                </span>
              </div>

              <p
                role="presentation"
                aria-hidden="true"
                className="text-[26px] sm:text-[32px] lg:text-[36px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.16]"
              >
                <span className="block">{chapter.headline}</span>
                <span className="font-editorial italic font-bold text-[#7A2838] block mt-0.5">
                  {chapter.headlineItalic}
                </span>
              </p>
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
                        onSelectItem(idx);
                        setMobileShowWeb(false);
                      }}
                      className={`w-full text-left py-4.5 flex items-center justify-between gap-4 transition-all cursor-pointer ${
                        isOpen ? 'pl-4' : 'pl-0 hover:pl-1.5'
                      }`}
                    >
                      <div className="flex items-baseline gap-3 min-w-0">
                        <span
                          className={`font-serif italic font-bold text-[13px] shrink-0 transition-colors ${
                            isOpen ? 'text-[#8C3442]' : 'text-[#BCA08A]'
                          }`}
                        >
                          {item.indexLabel}
                        </span>
                        <span
                          className={`font-serif font-bold text-[16.5px] sm:text-[18px] leading-snug transition-colors ${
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
                            {item.hasPalettePreview && (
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
  const [chapterTabs, setChapterTabs] = useState<Record<string, number>>({
    'babak-beranda': 0,
    'babak-finansial': 0,
    'babak-rencana': 0,
    'babak-vendor': 0,
    'babak-tamu': 0,
    'babak-dokumen': 0,
  });

  const handleSelectFeatureTab = (
    e: React.MouseEvent<HTMLAnchorElement>,
    chapterId: string,
    itemIdx: number
  ) => {
    e.preventDefault();
    setChapterTabs((prev) => ({ ...prev, [chapterId]: itemIdx }));
    window.history.replaceState(null, '', `${window.location.pathname}#${chapterId}`);
    window.setTimeout(() => {
      const target = document.getElementById(chapterId);
      if (!target) return;
      const isDesktop = window.matchMedia('(min-width: 1024px)').matches;
      const headerOffset = isDesktop
        ? parseInt(
            getComputedStyle(document.documentElement).getPropertyValue('--yp-header-h') || '76',
            10
          ) || 76
        : 0;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
    }, 80);
  };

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
      {/* =================================================================== */}
      {/* 1. UNIFIED SECTION: RINGKASAN 10 FITUR + 4 KEUNGGULAN VISUAL 3D     */}
      {/* =================================================================== */}
      <section className="py-14 sm:py-18 lg:py-22 bg-white border-t border-[#EFE3D8] snap-start">
        <div className="w-full max-w-7xl mx-auto px-5 sm:px-6 lg:px-8">
          {/* Editorial Header */}
          <Reveal y={18} className="text-center max-w-2xl mx-auto mb-7 sm:mb-9">
            <h2 className="text-[27px] min-[390px]:text-[30px] sm:text-[38px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.14]">
              Semua Fitur Persiapan,{' '}
              <span className="font-editorial italic font-bold text-[#7A2838] block sm:inline">
                dalam Satu Ruang
              </span>
            </h2>
          </Reveal>

          {/* Part A: Clean Title-Only 12-Feature Directory (6 Balanced Domain Pairs, Native Smooth Anchor Links) */}
          <Reveal y={16}>
            <div className="bg-[#FAF6F1]/80 rounded-[24px] border border-[#EAE0D5] px-5 sm:px-8 lg:px-10 py-2 sm:py-3">
              <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-12 divide-y divide-[#EAE0D5] md:divide-y-0">
                {FEATURE_OVERVIEW_LIST.map((feat, idx) => (
                  <a
                    key={feat.number}
                    href={`#${feat.chapterId}`}
                    onClick={(e) => handleSelectFeatureTab(e, feat.chapterId, feat.itemIdx)}
                    className={`w-full py-3.5 sm:py-4 flex items-center justify-between gap-3 text-left transition-colors group cursor-pointer ${
                      idx < FEATURE_OVERVIEW_LIST.length - 2
                        ? 'md:border-b md:border-[#EAE0D5]'
                        : ''
                    }`}
                  >
                    <span className="flex items-baseline gap-3.5 min-w-0">
                      <span className="font-serif italic font-bold text-[13px] text-[#8C3442] shrink-0 w-5">
                        {feat.number}
                      </span>
                      <span className="text-[15px] sm:text-[16.5px] font-serif font-bold text-[#341118] group-hover:text-[#7A2838] transition-colors leading-snug">
                        {feat.title}
                      </span>
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#C2A48B] group-hover:text-[#5C1F2B] group-hover:translate-x-1 shrink-0 transition-all" />
                  </a>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Part B: Unified 4 Luxury Visual Advantage Cards (1 Crisp Sentence Each, Zero Sub-Description) */}
          <div className="mt-12 sm:mt-14 lg:mt-16">
            <Reveal y={14} className="text-center mb-6 sm:mb-8">
              <h3 className="text-[23px] sm:text-[26px] lg:text-[30px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.18]">
                Lebih dari Sekadar Planner,{' '}
                <span className="font-editorial italic font-bold text-[#7A2838] block sm:inline">
                  Dirancang untuk Ketenanganmu
                </span>
              </h3>
            </Reveal>

            <StaggerGroup
              stagger={0.07}
              className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5"
            >
              {ADVANTAGE_CARDS.map((card) => (
                <StaggerItem
                  key={card.number}
                  y={18}
                  className="group bg-[#3B111B] rounded-[20px] sm:rounded-[26px] border border-[#C89B54]/30 overflow-hidden shadow-[0_20px_42px_-24px_rgba(44,12,20,0.48)] flex flex-col"
                >
                  <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#3B111B]">
                    <img
                      src={card.image}
                      alt={card.alt}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#3B111B] via-[#3B111B]/45 to-transparent"
                    />
                  </div>
                  <div className="px-3.5 sm:px-5 pt-1 pb-4 sm:pb-6 flex-1 flex items-center justify-center text-center">
                    <p className="text-[13px] sm:text-[15px] lg:text-[16px] font-serif font-bold text-[#FAF3EB] leading-snug">
                      {card.statement}
                    </p>
                  </div>
                </StaggerItem>
              ))}
            </StaggerGroup>
          </div>
        </div>
      </section>

      {/* =================================================================== */}
      {/* 2. 3 CLEAN EDITORIAL FEATURE CHAPTERS (Mockup Deep-Dive)            */}
      {/* =================================================================== */}
      {EDITORIAL_CHAPTERS.map((chapter) => (
        <EditorialChapterSection
          key={chapter.id}
          chapter={chapter}
          activeIdx={chapterTabs[chapter.id] ?? 0}
          onSelectItem={(idx) =>
            setChapterTabs((prev) => ({
              ...prev,
              [chapter.id]: idx,
            }))
          }
          onZoom={setLightbox}
        />
      ))}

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
                    decoding="async"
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
