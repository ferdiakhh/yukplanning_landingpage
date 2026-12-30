import React from 'react';
import { formatRupiah, LandingSessionStatus } from '../utils/onboardingSession';
import { navigateTo } from '../utils/navigation';
import { Reveal } from './MotionReveal';

interface CtaBannerProps {
  onOpenModal: () => void;
  basePrice?: number;
  sessionStatus?: LandingSessionStatus;
  onOpenDashboard?: () => void;
}

export const CtaBanner: React.FC<CtaBannerProps> = ({
  onOpenModal,
  basePrice = 549999,
  sessionStatus = 'guest',
  onOpenDashboard,
}) => {
  const handleAction = () => {
    if (sessionStatus === 'active' && onOpenDashboard) {
      onOpenDashboard();
      return;
    }
    onOpenModal();
  };

  return (
    <section className="py-16 sm:py-20 lg:py-24 bg-[#FAF6F1] border-t border-[#EFE3D8]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Reveal
          y={28}
          scale={0.985}
          duration={0.82}
          className="relative rounded-[28px] bg-gradient-to-br from-[#4D1823] via-[#3A111A] to-[#280B12] text-white border border-[#C89B54]/35 shadow-[0_28px_68px_-22px_rgba(45,14,22,0.45)] overflow-hidden"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
            {/* LEFT: Calm Luxury Closing Editorial Copy */}
            <div className="lg:col-span-7 p-8 sm:p-12 lg:p-14 flex flex-col justify-center space-y-5 relative z-10">
              <p className="text-[10.5px] sm:text-[11px] font-bold uppercase tracking-[0.22em] text-[#E7C893]">
                Mulai Perjalanan Pernikahanmu
              </p>

              <h2 className="text-[26px] sm:text-[38px] lg:text-[44px] font-serif font-bold tracking-[-0.015em] leading-[1.14]">
                Wujudkan Hari Bahagia yang Lebih{' '}
                <span className="font-editorial italic font-bold text-[#E7C893] block sm:inline">
                  Tenang &amp; Berkesan.
                </span>
              </h2>

              <p className="text-sm sm:text-[15.5px] text-[#E6CDD2] leading-relaxed max-w-lg">
                Aktifkan Paket All-in-One sekali bayar{' '}
                <strong className="text-[#F9E3B8]">{formatRupiah(basePrice)}</strong> untuk akses
                selamanya, atau pilih layanan satuan sesuai kebutuhan acaramu.
              </p>

              <div className="pt-2 flex flex-wrap items-center gap-x-7 gap-y-3">
                <button
                  type="button"
                  onClick={handleAction}
                  className="animate-shimmer px-8 py-3.5 rounded-full bg-gradient-to-r from-[#E7C893] via-[#F4DDB0] to-[#DFB97A] hover:brightness-105 text-[#341118] text-sm font-extrabold shadow-xl transition-all inline-flex items-center justify-center cursor-pointer active:scale-98"
                >
                  <span>
                    {sessionStatus === 'active'
                      ? 'Masuk ke Dashboard'
                      : sessionStatus === 'pending_payment'
                        ? 'Lanjutkan Pembayaran'
                        : 'Mulai Sekarang'}
                  </span>
                </button>

                <a
                  href="/#harga"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('/#harga');
                  }}
                  className="inline-flex items-center text-sm font-semibold text-[#F4E3D6] hover:text-white transition-colors py-2"
                >
                  <span className="border-b border-[#E7C893]/60 hover:border-white pb-0.5 transition-colors">
                    Lihat Pilihan Paket
                  </span>
                </a>
              </div>
            </div>

            {/* RIGHT: Warm Editorial Wedding Rings Photography Bleed */}
            <div className="lg:col-span-5 relative min-h-[220px] sm:min-h-[260px] lg:min-h-0">
              <img
                src="/images/wedding_rings_flatlay.webp"
                alt="Cincin pernikahan YukPlanning"
                width={800}
                height={533}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
              {/* Soft Velvet Gradient Seamless Edge Blend */}
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t lg:bg-gradient-to-r from-[#2E0D15] via-[#2E0D15]/35 to-transparent pointer-events-none"
              />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
};
