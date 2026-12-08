import React from 'react';
import { Mail, Phone } from 'lucide-react';
import { SUPPORT_EMAIL, SUPPORT_WHATSAPP } from '../config/env';
import { AUTH_ROUTES, navigateTo, SERVICE_ROUTES } from '../utils/navigation';
import { YukPlanningLogo } from './YukPlanningLogo';

interface FooterProps {
  supportWhatsapp?: string;
}

export const Footer: React.FC<FooterProps> = ({ supportWhatsapp }) => {
  const displayWa = supportWhatsapp || SUPPORT_WHATSAPP;
  const cleanPhone = (displayWa || '').replace(/[^0-9]/g, '');

  return (
    <footer className="bg-[#2B0E15] text-[#EAD6DA] border-t border-[#C89B54]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-24 sm:pt-16 sm:pb-24">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/10">
          {/* Brand Column */}
          <div className="md:col-span-5 space-y-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/');
              }}
              aria-label="YukPlanning Beranda"
              className="inline-flex items-center hover:opacity-90 transition-opacity"
            >
              <YukPlanningLogo variant="light" className="h-12 sm:h-14 w-auto" />
            </a>

            <p className="text-xs sm:text-[13px] text-[#CFAEB5] leading-relaxed max-w-sm">
              Ekosistem pernikahan digital Indonesia yang menyatukan Wedding Planner kolaboratif,
              Undangan Digital + Buku Tamu QR, hingga YukMoment untuk hari bahagia yang tenang
              dan tak terlupakan.
            </p>
          </div>

          {/* Layanan Column */}
          <div className="md:col-span-3 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#E7C893]">
              3 Pilar Layanan
            </h4>
            <ul className="space-y-2 text-xs text-[#DFC5CA]">
              <li>
                <a
                  href={SERVICE_ROUTES['wedding-planner']}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(SERVICE_ROUTES['wedding-planner']);
                  }}
                  className="hover:text-white transition-colors"
                >
                  Wedding Planner
                </a>
              </li>
              <li>
                <a
                  href={SERVICE_ROUTES['undangan-digital']}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(SERVICE_ROUTES['undangan-digital']);
                  }}
                  className="hover:text-white transition-colors"
                >
                  Undangan Digital &amp; Buku Tamu QR
                </a>
              </li>
              <li>
                <span className="text-[#9E7C84] cursor-default select-none">
                  YukMoment (Coming Soon)
                </span>
              </li>
              <li>
                <a
                  href={`${SERVICE_ROUTES['wedding-planner']}#simulasi`}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(`${SERVICE_ROUTES['wedding-planner']}#simulasi`);
                  }}
                  className="hover:text-white transition-colors"
                >
                  Kalkulator Bujet Nikah
                </a>
              </li>
            </ul>
          </div>

          {/* Akses & Kontak Column */}
          <div className="md:col-span-4 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-[0.16em] text-[#E7C893]">
              Bantuan &amp; Akses Akun
            </h4>
            <ul className="space-y-2.5 text-xs text-[#DFC5CA]">
              <li>
                <a
                  href={AUTH_ROUTES.login}
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo(AUTH_ROUTES.login);
                  }}
                  className="inline-flex items-center gap-1.5 text-[#F8DFB4] hover:text-white font-semibold"
                >
                  <span>Masuk ke Dashboard YukPlanning</span>
                </a>
              </li>
              <li>
                <a
                  href="/#harga"
                  onClick={(e) => {
                    e.preventDefault();
                    navigateTo('/#harga');
                  }}
                  className="hover:text-white transition-colors"
                >
                  Paket All-in-One &amp; Layanan Satuan
                </a>
              </li>
              <li>
                <a
                  href={cleanPhone ? `https://wa.me/${cleanPhone}` : '#faq'}
                  target={cleanPhone ? '_blank' : undefined}
                  rel={cleanPhone ? 'noopener noreferrer' : undefined}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-[#E7C893]" />
                  <span>{displayWa}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SUPPORT_EMAIL}`}
                  className="inline-flex items-center gap-2 hover:text-white transition-colors"
                >
                  <Mail className="w-3.5 h-3.5 text-[#E7C893]" />
                  <span>{SUPPORT_EMAIL}</span>
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-[#B8949B]">
          <div>© {new Date().getFullYear()} YukPlanning Indonesia. Seluruh hak cipta dilindungi.</div>
          <div className="flex items-center gap-4">
            <a
              href="/#faq"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/#faq');
              }}
              className="hover:text-white transition-colors"
            >
              Tanya Jawab
            </a>
            <a
              href="/#harga"
              onClick={(e) => {
                e.preventDefault();
                navigateTo('/#harga');
              }}
              className="hover:text-white transition-colors"
            >
              Paket &amp; Harga
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
};
