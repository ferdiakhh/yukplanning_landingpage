import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, MessageCircle, ArrowRight } from 'lucide-react';
import { SUPPORT_WHATSAPP } from '../config/env';
import { FAQ_ITEMS } from '../data/faqData';
import { EDITORIAL_EASE, Reveal, StaggerGroup, StaggerItem } from './MotionReveal';

interface FaqSectionProps {
  supportWhatsapp?: string;
}

export const FaqSection: React.FC<FaqSectionProps> = ({ supportWhatsapp }) => {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const cleanPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
  const consultWaUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        'Halo Tim YukPlanning! Saya punya pertanyaan seputar layanan dan paket YukPlanning.'
      )}`
    : '#harga';

  return (
    <section
      id="faq"
      className="py-16 sm:py-20 lg:py-24 bg-white border-t border-[#EFE3D8]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* LEFT COLUMN (4 cols): Clean Editorial Heading + Quiet WhatsApp Helper */}
          <Reveal y={22} className="lg:col-span-4 lg:sticky lg:top-28 space-y-5">
            <div>
              <h2 className="text-[26px] sm:text-[38px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.15]">
                Pertanyaan yang{' '}
                <span className="font-editorial italic font-bold text-[#7A2838] block sm:inline lg:block">
                  Sering Ditanyakan
                </span>
              </h2>
              <p className="mt-3 text-sm sm:text-[15px] text-[#6B5057] leading-relaxed">
                Jawaban singkat seputar layanan, paket harga, dan cara kerja ekosistem YukPlanning.
              </p>
            </div>

            <div className="pt-4 border-t border-[#EFE3D8] space-y-3">
              <p className="text-xs sm:text-[13px] text-[#7A5E64]">
                Belum menemukan jawaban yang kamu cari?
              </p>
              <a
                href={consultWaUrl}
                target={cleanPhone ? '_blank' : undefined}
                rel={cleanPhone ? 'noopener noreferrer' : undefined}
                className="group inline-flex items-center gap-2 px-5 py-3 rounded-full bg-[#FAF6F1] hover:bg-[#5C1F2B] text-[#4A1721] hover:text-white border border-[#E4D1C2] hover:border-[#5C1F2B] text-xs sm:text-[13px] font-bold transition-all"
              >
                <MessageCircle className="w-4 h-4 text-[#208A47] group-hover:text-[#A9E8BD] transition-colors" />
                <span>Chat Tim YukPlanning</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </a>
            </div>
          </Reveal>

          {/* RIGHT COLUMN (8 cols): Refined Hairline Editorial Accordion with Smooth Height Motion */}
          <StaggerGroup
            stagger={0.055}
            className="lg:col-span-8 border-t border-[#EAE0D5] divide-y divide-[#EAE0D5]"
          >
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              return (
                <StaggerItem
                  key={item.number}
                  y={16}
                  className={`transition-colors duration-200 ${
                    isOpen ? 'bg-[#FCF9F6]' : 'hover:bg-[#FDFBF9]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenIndex(isOpen ? null : idx)}
                    aria-expanded={isOpen}
                    className="w-full py-5 px-3 sm:px-5 text-left flex items-start justify-between gap-4 cursor-pointer group"
                  >
                    <div className="flex items-baseline gap-3.5 sm:gap-5 min-w-0">
                      <span
                        className={`font-serif italic text-[13px] sm:text-sm font-bold shrink-0 transition-colors ${
                          isOpen ? 'text-[#7A2838]' : 'text-[#B28E70]'
                        }`}
                      >
                        {item.number}
                      </span>
                      <span className="text-sm sm:text-[15.5px] font-semibold text-[#341118] group-hover:text-[#7A2838] transition-colors leading-snug">
                        {item.q}
                      </span>
                    </div>

                    <span
                      className={`w-7 h-7 rounded-full border flex items-center justify-center shrink-0 mt-0.5 transition-all duration-300 ${
                        isOpen
                          ? 'bg-[#5C1F2B] border-[#5C1F2B] text-white rotate-45'
                          : 'bg-white border-[#E4D5C7] text-[#6A4E55] group-hover:border-[#C89B54]'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </span>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        key="answer"
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.34, ease: EDITORIAL_EASE }}
                        className="overflow-hidden"
                      >
                        <div className="pb-5 pl-[42px] sm:pl-[58px] pr-6 sm:pr-12">
                          <p className="text-xs sm:text-[14px] text-[#5F454C] leading-relaxed">
                            {item.a}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </StaggerItem>
              );
            })}
          </StaggerGroup>
        </div>
      </div>
    </section>
  );
};
