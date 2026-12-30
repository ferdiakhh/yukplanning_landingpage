import React, { useState, useEffect, useMemo } from 'react';
import { ArrowRight, X } from 'lucide-react';
import {
  DEFAULT_PUBLIC_PLANS,
  getPublicPlan,
  PublicServicePlan,
} from '../config/catalog';
import { formatRupiah, LandingSessionStatus } from '../utils/onboardingSession';
import { YukPlanningMark } from './YukPlanningLogo';

interface StickyBottomCtaProps {
  onOpenModal: () => void;
  hidden?: boolean;
  sessionStatus?: LandingSessionStatus;
  basePrice?: number;
  catalogPlans?: PublicServicePlan[];
  onOpenDashboard?: () => void;
}

export const StickyBottomCta: React.FC<StickyBottomCtaProps> = ({
  onOpenModal,
  hidden = false,
  sessionStatus = 'guest',
  basePrice,
  catalogPlans,
  onOpenDashboard,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 560) {
        setIsVisible(true);
      } else {
        setIsVisible(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const { startingPrice, allInOnePrice } = useMemo(() => {
    const plans =
      catalogPlans && catalogPlans.length > 0 ? catalogPlans : DEFAULT_PUBLIC_PLANS;
    const availablePrices = plans
      .filter((p) => p.is_available && !p.is_coming_soon && p.price_idr > 0)
      .map((p) => p.price_idr);
    const minPrice = availablePrices.length > 0 ? Math.min(...availablePrices) : 79999;
    const aioPlan = getPublicPlan('all_in_one', plans);
    const resolvedAio =
      aioPlan.price_idr > 0 ? aioPlan.price_idr : basePrice && basePrice > 0 ? basePrice : 549999;
    return {
      startingPrice: minPrice,
      allInOnePrice: resolvedAio,
    };
  }, [catalogPlans, basePrice]);

  if (hidden || !isVisible || isDismissed) return null;

  const formattedStart = formatRupiah(startingPrice);
  const formattedAllInOne = formatRupiah(allInOnePrice);

  const ctaLabel = (() => {
    switch (sessionStatus) {
      case 'unverified':
        return 'Verifikasi OTP';
      case 'pending_payment':
        return 'Lanjut Bayar';
      case 'unpaid':
        return 'Pilih Layanan';
      case 'active':
        return 'Masuk Dashboard';
      default:
        return 'Pilih Layanan';
    }
  })();

  const handleAction = () => {
    if (sessionStatus === 'active' && onOpenDashboard) {
      onOpenDashboard();
      return;
    }
    onOpenModal();
  };

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[95%] max-w-2xl animate-fade-in">
      <div className="bg-[#361119]/95 text-[#FAF6F1] backdrop-blur-md px-4 sm:px-6 py-3 rounded-2xl sm:rounded-full border border-[#C89B54]/40 shadow-[0_20px_50px_-12px_rgba(34,11,17,0.6)] flex items-center justify-between gap-3">
        {/* Left Info */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <span className="w-8 h-8 rounded-full bg-[#5C1F2B] flex items-center justify-center shrink-0 border border-[#C89B54]/45 p-1">
            <YukPlanningMark variant="light" className="w-full h-full" />
          </span>
          <div className="min-w-0">
            <div className="text-xs sm:text-sm font-bold truncate flex items-center gap-1.5">
              <span className="sm:hidden">Layanan YukPlanning</span>
              <span className="hidden sm:inline">Paket Modular YukPlanning</span>
              {sessionStatus === 'guest' && (
                <span className="text-[10px] bg-[#C89B54] text-[#2B0E14] px-2 py-0.5 rounded-full font-extrabold hidden sm:inline">
                  Sekali Bayar
                </span>
              )}
            </div>
            <div className="text-[11px] text-[#E9D7D2] truncate">
              {sessionStatus === 'active' ? (
                <>Akun YukPlanning aktif</>
              ) : (
                <>
                  <span>Mulai </span>
                  <strong>{formattedStart}</strong>
                  <span className="hidden sm:inline">
                    {' '}
                    · All-in-One <strong>{formattedAllInOne}</strong>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleAction}
            className="animate-shimmer px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-bold text-[#361119] bg-gradient-to-r from-[#F6E4C1] to-[#E5C17B] hover:from-white hover:to-[#F6E4C1] rounded-xl sm:rounded-full transition-all flex items-center gap-1.5 shadow-md cursor-pointer whitespace-nowrap"
          >
            <span>{ctaLabel}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setIsDismissed(true)}
            aria-label="Tutup"
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-[#E9D7D2] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
