import React, { useEffect, useState } from 'react';
import { MessageCircle } from 'lucide-react';
import { SUPPORT_WHATSAPP } from '../config/env';

interface FloatingWhatsAppButtonProps {
  supportWhatsapp?: string;
  hidden?: boolean;
}

export const FloatingWhatsAppButton: React.FC<FloatingWhatsAppButtonProps> = ({
  supportWhatsapp,
  hidden = false,
}) => {
  const [hasPassedHero, setHasPassedHero] = useState(false);
  const [isStickyCtaVisible, setIsStickyCtaVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      const isMobile = window.innerWidth < 1024;
      setHasPassedHero(window.scrollY > (isMobile ? 520 : 220));
      setIsStickyCtaVisible(window.scrollY > 560);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  if (hidden || !hasPassedHero) return null;

  const cleanPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
  if (!cleanPhone) return null;

  const href = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    'Halo Tim YukPlanning! Saya ingin bertanya tentang layanan Wedding Planner, Undangan Digital + QR, atau YukMoment.'
  )}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Tanya YukPlanning di WhatsApp"
      className={`animate-fade-in fixed right-4 sm:right-6 z-30 inline-flex items-center gap-2 px-3.5 sm:px-4 py-2.5 rounded-full bg-[#208A47] hover:bg-[#197239] text-white text-xs font-bold shadow-[0_12px_28px_-6px_rgba(32,138,71,0.55)] border border-white/20 transition-all duration-300 hover:scale-105 ${
        isStickyCtaVisible ? 'bottom-[98px] xl:bottom-6' : 'bottom-5 sm:bottom-6'
      }`}
    >
      <MessageCircle className="w-4 h-4 fill-current shrink-0" />
      <span className="hidden sm:inline">Tanya di WhatsApp</span>
    </a>
  );
};
