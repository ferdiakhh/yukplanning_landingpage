import React, { useEffect, useState } from 'react';
import {
  Check,
  ArrowRight,
  Lock,
  BookOpen,
  QrCode,
  Camera,
  Clock,
  Sparkles,
} from 'lucide-react';
import { API_BASE_URL, SUPPORT_WHATSAPP } from '../config/env';
import { navigateTo, SERVICE_ROUTES } from '../utils/navigation';
import { formatRupiah } from '../utils/onboardingSession';
import { Reveal, StaggerGroup, StaggerItem } from './MotionReveal';

interface PricingProps {
  onSelectPlan: (planName: string) => void;
  maintenanceMode?: boolean;
  supportWhatsapp?: string;
}

interface ModularBentoCard {
  id: string;
  tag: string;
  title: string;
  subtitle: string;
  icon: React.ComponentType<{ className?: string }>;
  isComingSoon?: boolean;
  waMessage?: string;
  theme: {
    cardClass: string;
    iconClass: string;
    tagClass: string;
    titleClass: string;
    subtitleClass: string;
    actionClass: string;
  };
}

const MODULAR_BENTO_CARDS: ModularBentoCard[] = [
  {
    id: 'wedding-planner',
    tag: 'Satuan · 01',
    title: 'Wedding Planner',
    subtitle: 'Tabungan berdua, anggaran vendor, 10 milestone & daftar seserahan.',
    icon: BookOpen,
    waMessage:
      'Halo Tim YukPlanning, saya tertarik info harga satuan untuk layanan Wedding Planner saja.',
    theme: {
      cardClass:
        'bg-gradient-to-br from-[#FBF2F0] to-[#F6E8E4] border-[#EAD5CF] hover:border-[#C89B54]/70',
      iconClass: 'bg-white text-[#6A2330] border-[#ECD5CF]',
      tagClass: 'text-[#8C3442]',
      titleClass: 'text-[#341118]',
      subtitleClass: 'text-[#664A51]',
      actionClass:
        'bg-white hover:bg-[#5C1F2B] text-[#5C1F2B] hover:text-white border-[#E4CBC4] hover:border-[#5C1F2B]',
    },
  },
  {
    id: 'undangan-qr',
    tag: 'Satuan · 02',
    title: 'Undangan Digital & Buku Tamu QR',
    subtitle: 'Studio undangan elegan, kirim WA + RSVP, hingga kios scan QR hari-H.',
    icon: QrCode,
    waMessage:
      'Halo Tim YukPlanning, saya tertarik info harga satuan untuk layanan Undangan Digital + Buku Tamu QR.',
    theme: {
      cardClass:
        'bg-gradient-to-br from-[#F2F7F4] to-[#E8F1EC] border-[#D3E3D9] hover:border-[#6EA082]',
      iconClass: 'bg-white text-[#2C5840] border-[#CFE1D6]',
      tagClass: 'text-[#2C5840]',
      titleClass: 'text-[#182E23]',
      subtitleClass: 'text-[#425A4D]',
      actionClass:
        'bg-white hover:bg-[#244E3A] text-[#244E3A] hover:text-white border-[#C8DDD0] hover:border-[#244E3A]',
    },
  },
  {
    id: 'yukmoment',
    tag: 'Satuan · 03',
    title: 'YukMoment',
    subtitle: 'Digital disposable camera lewat scan QR di meja resepsi tanpa install app.',
    icon: Camera,
    isComingSoon: true,
    theme: {
      cardClass: 'film-grain-bg border-[#E5A95C]/30',
      iconClass: 'bg-[#2C1E21] text-[#E5A95C] border-[#E5A95C]/35',
      tagClass: 'text-[#E5A95C]',
      titleClass: 'text-[#FAF3EB]',
      subtitleClass: 'text-[#D6C3BA]',
      actionClass:
        'bg-[#E5A95C]/15 hover:bg-[#E5A95C]/25 text-[#F2C98A] border-[#E5A95C]/45',
    },
  },
];

const ALL_IN_ONE_HIGHLIGHTS = [
  'Wedding Planner lengkap: tabungan berdua, anggaran & DP vendor, 10 milestone, dan seserahan',
  'Undangan Digital Studio + kirim WA & RSVP + Kios Buku Tamu QR dalam 1 alur utuh',
  'Akses bersama pasangan & panitia meja registrasi di Web maupun Android',
  'Prioritas akses saat layanan YukMoment resmi diluncurkan',
];

export const Pricing: React.FC<PricingProps> = ({
  onSelectPlan,
  maintenanceMode = false,
  supportWhatsapp,
}) => {
  const [lifetimePrice, setLifetimePrice] = useState<number>(40000);
  const [originalPrice, setOriginalPrice] = useState<number>(149000);
  const [announcementBanner, setAnnouncementBanner] = useState<string>('');

  useEffect(() => {
    let active = true;
    fetch(`${API_BASE_URL}/public/app-config`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        const p = Number(json.data.lifetime_price_idr);
        const orig = Number(json.data.original_price_idr);
        if (Number.isFinite(p) && p > 0) setLifetimePrice(p);
        if (Number.isFinite(orig) && orig > 0) setOriginalPrice(orig);
        if (typeof json.data.announcement_banner === 'string') {
          setAnnouncementBanner(json.data.announcement_banner.trim());
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const formattedPrice = formatRupiah(lifetimePrice);
  const showOriginalStrike = originalPrice > lifetimePrice;
  const cleanPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');

  const buildWaUrl = (msg: string) =>
    cleanPhone ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}` : '#faq';

  return (
    <section
      id="harga"
      className="py-16 sm:py-20 lg:py-24 bg-white border-t border-[#EFE3D8]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Compact Editorial Header */}
        <Reveal y={20} className="text-center max-w-2xl mx-auto mb-9 sm:mb-12">
          <h2 className="text-[26px] sm:text-[38px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.18]">
            Pilihan Paket{' '}
            <span className="font-editorial italic font-bold text-[#7A2838]">
              YukPlanning
            </span>
          </h2>
          <p className="mt-2.5 text-sm sm:text-[15.5px] text-[#6B5057] leading-relaxed">
            Aktifkan seluruh ekosistem sekali bayar tanpa langganan, atau pilih layanan satuan
            sesuai kebutuhan acaramu.
          </p>
          {announcementBanner && (
            <div className="mt-4 inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#FFF0F2] border border-[#F2CFD6] text-xs font-semibold text-[#5C1F2B]">
              <Sparkles className="w-3.5 h-3.5 text-[#C89B54]" />
              <span>{announcementBanner}</span>
            </div>
          )}
        </Reveal>

        {/* True Editorial Luxury Bento Grid: 1 Tall Flagship Card (Left) + 3 Standalone Bento Cards (Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
          {/* LEFT BENTO (7 cols): Flagship All-in-One Lifetime */}
          <Reveal
            y={26}
            scale={0.985}
            duration={0.8}
            className="lg:col-span-7 bg-gradient-to-br from-[#521A26] via-[#3E131D] to-[#2B0C13] text-white rounded-[26px] border border-[#C89B54]/45 shadow-[0_26px_60px_-22px_rgba(52,17,24,0.44)] p-6 sm:p-8 lg:p-9 flex flex-col justify-between"
          >
            <div>
              {/* Top Row: Title & Price */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-5 pb-6 border-b border-white/12">
                <div>
                  <span className="inline-block text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#E7C893] mb-2">
                    Paling Hemat · Lifetime Access
                  </span>
                  <h3 className="text-[26px] sm:text-[32px] font-serif font-bold text-white leading-tight">
                    Paket All-in-One
                  </h3>
                  <p className="text-xs sm:text-[13.5px] text-[#E6CDD2] mt-1.5 max-w-sm leading-relaxed">
                    Satu akun untuk seluruh ekosistem persiapan hingga hari resepsi—aktif
                    selamanya.
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  {showOriginalStrike && (
                    <div className="text-xs text-[#D3ACB4] line-through">
                      {formatRupiah(originalPrice)}
                    </div>
                  )}
                  <div className="text-[32px] sm:text-[40px] font-serif font-bold text-[#F9E3B8] tracking-[-0.015em] leading-none mt-1">
                    {formattedPrice}
                  </div>
                  <div className="text-[11px] text-[#E5C8CE] mt-1.5">
                    Sekali bayar · Tanpa tagihan bulanan
                  </div>
                </div>
              </div>

              {/* 4 Crisp Core Highlights */}
              <ul className="space-y-3.5 py-6">
                {ALL_IN_ONE_HIGHLIGHTS.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-3 text-xs sm:text-[14px] text-[#F7EAEB] leading-relaxed"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#E7C893]/20 border border-[#E7C893]/45 text-[#F9E3B8] flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-3 h-3 stroke-[2.5]" />
                    </span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Bottom Action & Quiet Payment Note */}
            <div className="pt-2 space-y-3">
              <button
                type="button"
                onClick={() => onSelectPlan('Paket All-in-One Lifetime')}
                disabled={maintenanceMode}
                className={`w-full py-4 px-6 rounded-xl text-sm font-extrabold shadow-xl transition-all flex items-center justify-center gap-2 ${
                  maintenanceMode
                    ? 'bg-white/20 text-white/75 cursor-not-allowed'
                    : 'animate-shimmer bg-gradient-to-r from-[#E7C893] via-[#F4DDB0] to-[#DFB97A] hover:brightness-105 text-[#341118] cursor-pointer active:scale-[0.99]'
                }`}
              >
                {maintenanceMode ? (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Pembelian Ditutup Sementara</span>
                  </>
                ) : (
                  <>
                    <span>Aktifkan All-in-One Sekarang — {formattedPrice}</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <p className="text-center text-[11px] text-[#D7B6BD]">
                Pembayaran resmi Midtrans (QRIS, Virtual Account, GoPay &amp; ShopeePay) · Akun
                terverifikasi OTP
              </p>
            </div>
          </Reveal>

          {/* RIGHT BENTO STACK (5 cols): 3 Standalone Pillar Bento Cards */}
          <StaggerGroup
            stagger={0.1}
            delayChildren={0.1}
            className="lg:col-span-5 flex flex-col justify-between gap-4"
          >
            {MODULAR_BENTO_CARDS.map((card) => {
              const Icon = card.icon;
              const { theme } = card;
              return (
                <StaggerItem
                  key={card.id}
                  y={22}
                  className={`flex-1 rounded-[22px] border p-5 sm:p-6 shadow-[0_14px_34px_-24px_rgba(36,14,20,0.22)] transition-all duration-300 flex flex-col justify-between gap-3 ${theme.cardClass}`}
                >
                  {/* Top Meta Row: Icon + Satuan Tag + Action Pill */}
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${theme.iconClass}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <span
                        className={`text-[10.5px] font-bold uppercase tracking-[0.18em] ${theme.tagClass}`}
                      >
                        {card.tag}
                      </span>
                    </div>

                    {card.isComingSoon ? (
                      <a
                        href={SERVICE_ROUTES['moment-camera']}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateTo(SERVICE_ROUTES['moment-camera']);
                        }}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors ${theme.actionClass}`}
                      >
                        <Clock className="w-3 h-3" />
                        <span>Early Access · Coming Soon</span>
                      </a>
                    ) : (
                      <a
                        href={buildWaUrl(card.waMessage || '')}
                        target={cleanPhone ? '_blank' : undefined}
                        rel={cleanPhone ? 'noopener noreferrer' : undefined}
                        className={`inline-flex items-center gap-1 px-3.5 py-1.5 rounded-full border text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors ${theme.actionClass}`}
                      >
                        <span>Tanya Harga</span>
                        <ArrowRight className="w-3 h-3" />
                      </a>
                    )}
                  </div>

                  {/* Card Title & Concise 1-2 Line Description */}
                  <div>
                    <h3
                      className={`text-[17.5px] sm:text-[19.5px] font-serif font-bold leading-snug ${theme.titleClass}`}
                    >
                      {card.title}
                    </h3>
                    <p className={`text-xs sm:text-[13px] mt-1 leading-relaxed ${theme.subtitleClass}`}>
                      {card.subtitle}
                    </p>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
};
