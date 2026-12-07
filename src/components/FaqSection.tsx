import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Plus, MessageCircle, ArrowRight } from 'lucide-react';
import { SUPPORT_WHATSAPP } from '../config/env';
import { EDITORIAL_EASE, Reveal, StaggerGroup, StaggerItem } from './MotionReveal';

interface FaqSectionProps {
  supportWhatsapp?: string;
}

interface FaqItem {
  number: string;
  q: string;
  a: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    number: '01',
    q: 'Apa itu YukPlanning?',
    a: 'YukPlanning adalah ekosistem pernikahan digital untuk calon pengantin Indonesia yang menyatukan Wedding Planner kolaboratif berdua, Undangan Digital yang terhubung langsung ke Buku Tamu QR & souvenir di hari-H, serta YukMoment (segera hadir) dalam satu tempat.',
  },
  {
    number: '02',
    q: 'Apakah Paket All-in-One benar-benar sekali bayar tanpa biaya bulanan?',
    a: 'Ya, cukup sekali bayar di awal dan akun aktif selamanya—tanpa biaya perpanjangan bulanan meskipun persiapan pernikahanmu berlangsung 1 hingga 2 tahun ke depan.',
  },
  {
    number: '03',
    q: 'Apakah bisa membeli layanan satuan saja tanpa Paket All-in-One?',
    a: 'Bisa. Kamu dapat memesan Wedding Planner saja atau Undangan Digital & Buku Tamu QR saja lewat tombol "Tanya Harga" di bagian Pilihan Paket. Namun jika membutuhkan keduanya, Paket All-in-One jauh lebih hemat.',
  },
  {
    number: '04',
    q: 'Apakah pasangan atau panitia meja registrasi (Pager Ayu) perlu bayar lagi?',
    a: 'Tidak perlu. Cukup satu akun aktif untuk satu acara pernikahan. Kamu bisa mengajak pasangan berkolaborasi berdua di HP masing-masing, serta membuatkan akses khusus panitia penerima tamu untuk hari-H.',
  },
  {
    number: '05',
    q: 'Bagaimana alur Undangan Digital yang terhubung dengan Buku Tamu QR & souvenir?',
    a: 'Daftar tamu yang kamu kirim undangan lewat WhatsApp otomatis memiliki QR Pass personal. Saat hari-H, panitia cukup scan QR tersebut di meja registrasi untuk mencatat kehadiran, mendeteksi tamu VIP, dan memantau pembagian souvenir agar tidak dobel.',
  },
  {
    number: '06',
    q: 'Kapan layanan YukMoment bisa digunakan?',
    a: 'YukMoment (digital disposable camera berbasis QR untuk melihat serunya acaramu dari mata para tamu) saat ini masih dalam tahap finalisasi pengembangan. Pemilik Paket All-in-One akan mendapatkan prioritas info dan akses saat resmi diluncurkan.',
  },
  {
    number: '07',
    q: 'Bagaimana jika saya sudah mendaftar & checkout tapi belum sempat membayar?',
    a: 'Jangan khawatir. Cukup buka kembali halaman ini atau masuk menggunakan akun yang sudah kamu daftarkan—tagihan tertundamu otomatis muncul kembali untuk langsung dilanjutkan tanpa perlu daftar ulang.',
  },
];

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
              <h2 className="text-2xl sm:text-[36px] font-serif font-bold text-[#341118] tracking-tight leading-[1.16]">
                Pertanyaan yang{' '}
                <span className="font-editorial italic font-semibold text-[#7A2838] block sm:inline lg:block">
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
                        className={`font-serif italic text-xs sm:text-sm font-bold shrink-0 transition-colors ${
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
