import React, { useState } from 'react';
import {
  QrCode,
  Send,
  Palette,
  CheckCircle2,
  Users,
  Sparkles,
  ScanLine,
  Gift,
  ArrowRight,
  MessageSquareHeart,
} from 'lucide-react';

type FlowStep = 'studio' | 'rsvp' | 'kiosk';

interface PillarInvitationQrProps {
  onOpenModal: () => void;
}

export const PillarInvitationQr: React.FC<PillarInvitationQrProps> = ({ onOpenModal }) => {
  const [step, setStep] = useState<FlowStep>('studio');

  const steps: {
    id: FlowStep;
    num: string;
    title: string;
    desc: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'studio',
      num: '01',
      title: 'Desain di Studio Undangan',
      desc: 'Susun undangan website mewah lengkap dengan galeri, cerita cinta, peta lokasi, amplop digital, hingga ucapan tamu.',
      icon: Palette,
    },
    {
      id: 'rsvp',
      num: '02',
      title: 'Sebar WhatsApp & RSVP + QR Otomatis',
      desc: 'Kirim undangan personal dengan nama setiap tamu. Saat tamu mengisi RSVP, mereka langsung menerima QR Pass unik.',
      icon: Send,
    },
    {
      id: 'kiosk',
      num: '03',
      title: 'Scan QR di Meja Registrasi (Kios Pager Ayu)',
      desc: 'Hari-H panitia tinggal scan QR tamu — status hadir, kategori VIP, jumlah pax katering, & suvenir tercatat real-time.',
      icon: ScanLine,
    },
  ];

  return (
    <section
      id="pilar-undangan"
      className="py-18 sm:py-24 bg-gradient-to-b from-[#F2F6F3] via-[#F7FAF7] to-[#FAF6F1] border-t border-[#DDE8E0]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Chapter Header */}
        <div className="max-w-3xl mb-10 sm:mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#E3EFE7] border border-[#C1DACB] text-[11px] font-bold uppercase tracking-[0.14em] text-[#244236] mb-3">
            <QrCode className="w-3.5 h-3.5" />
            <span>Pilar 02 • Menjelang &amp; Hari-H • 1 Alur Terintegrasi</span>
          </div>
          <h2 className="text-[26px] sm:text-[38px] font-serif font-bold text-[#1E352B] tracking-[-0.015em] leading-[1.16]">
            Undangan Digital &amp; Buku Tamu QR dalam{' '}
            <span className="font-editorial italic font-bold text-[#6A2330]">
              Satu Alur yang Menyatu
            </span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-[#4B6358] leading-relaxed">
            Tidak perlu beli undangan di satu vendor lalu pusing impor ulang data tamu ke buku tamu
            QR di tempat lain. Di YukPlanning, daftar tamu dari undangan langsung siap di-scan oleh
            panitia di meja resepsi.
          </p>
        </div>

        {/* 3-Step Connected Selector */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 mb-8">
          {steps.map((item) => {
            const Icon = item.icon;
            const active = step === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setStep(item.id)}
                className={`text-left p-5 rounded-2xl border transition-all cursor-pointer ${
                  active
                    ? 'bg-[#223B31] text-white border-[#223B31] shadow-[0_18px_36px_-14px_rgba(34,59,49,0.45)]'
                    : 'bg-white/85 text-[#243E34] border-[#D3E2D8] hover:bg-white hover:border-[#9ABCA8]'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      active ? 'bg-white/15 text-[#E7C893]' : 'bg-[#EDF4F0] text-[#244236]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span
                    className={`font-editorial italic text-xl font-bold ${
                      active ? 'text-[#E7C893]' : 'text-[#89A898]'
                    }`}
                  >
                    Step {item.num}
                  </span>
                </div>
                <div className="text-[15.5px] sm:text-[16.5px] font-serif font-bold mb-1">{item.title}</div>
                <p
                  className={`text-xs leading-relaxed ${
                    active ? 'text-[#D2E3DA]' : 'text-[#5A7266]'
                  }`}
                >
                  {item.desc}
                </p>
              </button>
            );
          })}
        </div>

        {/* Rich Visual Stage per Step */}
        <div className="bg-white rounded-[28px] border border-[#D4E3D9] shadow-[0_18px_50px_-20px_rgba(30,53,43,0.16)] p-5 sm:p-8 overflow-hidden">
          {step === 'studio' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-fade-in">
              {/* Mockup Phone Invitation */}
              <div className="lg:col-span-5 flex justify-center">
                <div className="w-full max-w-[270px] rounded-[34px] bg-[#201A1B] p-2.5 shadow-2xl border border-[#C89B54]/40">
                  <div className="bg-[#FAF6F1] rounded-[26px] overflow-hidden">
                    <div className="relative h-56">
                      <img
                        src="/images/hero_wedding_couple.webp"
                        alt="Tampilan Undangan Digital YukPlanning"
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#341118]/90 via-[#341118]/20 to-transparent flex flex-col justify-end p-5 text-center text-white">
                        <span className="text-[9.5px] uppercase tracking-[0.25em] text-[#E7C893]">
                          The Wedding Of
                        </span>
                        <div className="font-serif text-[26px] font-bold mt-0.5">Andi &amp; Citra</div>
                        <div className="text-[11px] text-[#F2D9DC] mt-1">
                          Sabtu, 24 Oktober 2026 • Jakarta
                        </div>
                      </div>
                    </div>
                    <div className="p-4 text-center space-y-2.5">
                      <div className="text-[10.5px] text-[#7A5E64]">Kepada Yth. Bapak/Ibu/Saudara/i</div>
                      <div className="text-[15px] font-serif font-bold text-[#341118]">
                        Bpk. Hendra Wijaya &amp; Partner
                      </div>
                      <div className="py-2 px-4 rounded-full bg-[#5C1F2B] text-white text-[11px] font-bold">
                        Buka Undangan &amp; QR Pass
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Feature Highlights */}
              <div className="lg:col-span-7 space-y-5">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#244236] bg-[#EDF4F0] px-3 py-1 rounded-full">
                  <Sparkles className="w-3.5 h-3.5 text-[#C89B54]" />
                  <span>Digital Invitation Studio</span>
                </div>
                <h3 className="text-[26px] sm:text-[32px] font-serif font-bold text-[#1E352B] leading-[1.18]">
                  Tampil Memukau di Setiap Layar Smartphone Tamu
                </h3>
                <p className="text-sm text-[#4F665B] leading-relaxed">
                  Edit teks, jadwal akad &amp; resepsi, galeri foto prewedding, peta Google Maps,
                  hingga rekening amplop digital secara mandiri kapan saja — langsung terbit dengan
                  tautan khusus namamu.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {[
                    'Template Editorial & Adat Elegan',
                    'Nama Tamu Personal di Setiap Link',
                    'Ucapan, Doa, & Moderasi Komentar',
                    'Amplop Digital & Kirim Hadiah',
                  ].map((feat) => (
                    <div
                      key={feat}
                      className="flex items-center gap-2.5 p-3 rounded-xl bg-[#F6FAF7] border border-[#DFECE4] text-xs font-semibold text-[#243E34]"
                    >
                      <CheckCircle2 className="w-4 h-4 text-[#2D6A3E] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 'rsvp' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-fade-in">
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#244236] bg-[#EDF4F0] px-3 py-1 rounded-full">
                  <MessageSquareHeart className="w-3.5 h-3.5 text-[#2D6A3E]" />
                  <span>Sebar WhatsApp &amp; Konfirmasi RSVP</span>
                </div>
                <h3 className="text-[26px] sm:text-[32px] font-serif font-bold text-[#1E352B] leading-[1.18]">
                  Kirim Undangan Rapi, Pantau Kuota Pax Katering Real-Time
                </h3>
                <p className="text-sm text-[#4F665B] leading-relaxed">
                  Tentukan kategori tamu (Keluarga, VIP, Rekan Kerja), kirim teks pengantar WhatsApp
                  otomatis yang sopan, dan biarkan tamu mengonfirmasi kehadiran serta jumlah orang
                  sehingga anggaran kateringmu tetap presisi.
                </p>
                <div className="grid grid-cols-3 gap-3 pt-2">
                  {[
                    { val: '214', lbl: 'Hadir (RSVP)', cls: 'text-[#2D6A3E]' },
                    { val: '386', lbl: 'Total Pax', cls: 'text-[#5C1F2B]' },
                    { val: '100%', lbl: 'QR Siap Scan', cls: 'text-[#9A6E4A]' },
                  ].map((item) => (
                    <div
                      key={item.lbl}
                      className="p-3.5 rounded-2xl bg-[#F6FAF7] border border-[#DFECE4] text-center"
                    >
                      <div className={`text-[22px] sm:text-[26px] font-serif font-bold ${item.cls}`}>
                        {item.val}
                      </div>
                      <div className="text-[11px] text-[#5B7267] font-medium mt-0.5">
                        {item.lbl}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* RSVP + Auto QR Pass Mockup */}
              <div className="lg:col-span-6">
                <div className="p-5 rounded-2xl bg-[#FAF6F1] border border-[#E7D8C9] space-y-3">
                  <div className="flex items-center justify-between text-xs pb-3 border-b border-[#EFE3D8]">
                    <span className="font-bold text-[#341118]">Daftar Tamu &amp; Status RSVP</span>
                    <span className="text-[11px] font-semibold text-[#2D6A3E]">Live Sync ✓</span>
                  </div>
                  {[
                    { name: 'Bpk. Hendra Wijaya', group: 'VIP • Keluarga', pax: '2 Pax', status: 'Hadir' },
                    { name: 'Nadia Kusuma & Partner', group: 'Sahabat Kampus', pax: '2 Pax', status: 'Hadir' },
                    { name: 'Dimas Pratama', group: 'Rekan Kantor', pax: '1 Pax', status: 'Menunggu' },
                  ].map((guest) => (
                    <div
                      key={guest.name}
                      className="bg-white p-3.5 rounded-xl border border-[#EDE0D6] flex items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-xs sm:text-sm font-bold text-[#341118]">
                          {guest.name}
                        </div>
                        <div className="text-[11px] text-[#7A5E64]">
                          {guest.group} • {guest.pax}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-[10.5px] font-bold px-2.5 py-0.5 rounded-full ${
                            guest.status === 'Hadir'
                              ? 'bg-[#EDF5EE] text-[#2D6A3E]'
                              : 'bg-[#FDF4E6] text-[#9A6319]'
                          }`}
                        >
                          {guest.status}
                        </span>
                        <span className="w-8 h-8 rounded-lg bg-[#223B31] text-[#E7C893] flex items-center justify-center">
                          <QrCode className="w-4 h-4" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {step === 'kiosk' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center animate-fade-in">
              {/* Reception Kiosk Tablet Mockup */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl bg-[#1D322A] text-white p-5 border border-[#C89B54]/35 shadow-xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#E7C893]">
                        Kios Meja Registrasi • Akun Pager Ayu
                      </span>
                      <h4 className="text-[17.5px] font-serif font-bold">Check-in QR Tamu Resepsi</h4>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-[#2D6A3E] text-[10.5px] font-bold">
                      ● LIVE
                    </span>
                  </div>

                  {/* Verified Scan Card */}
                  <div className="bg-white/10 backdrop-blur-xs rounded-2xl p-4 border border-[#E7C893]/35 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-xl bg-white text-[#1D322A] flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-8 h-8 text-[#2D6A3E]" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#A7E6B9]">
                        Check-in Berhasil • 11:24 WIB
                      </span>
                      <div className="text-base font-bold truncate">Bpk. Hendra Wijaya</div>
                      <div className="flex flex-wrap gap-1.5 mt-1 text-[10.5px]">
                        <span className="px-2 py-0.5 rounded-full bg-[#C89B54]/25 text-[#FCE6B8] font-semibold">
                          VIP Keluarga
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/15 font-semibold">
                          2 Pax
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/15 font-semibold">
                          Suvenir ✓
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2.5 text-center text-xs">
                    <div className="bg-black/25 rounded-xl p-2.5 border border-white/10">
                      <div className="text-base font-bold text-[#F8DFB4]">148 / 214</div>
                      <div className="text-[10px] text-[#C5D9CE]">Tamu Hadir</div>
                    </div>
                    <div className="bg-black/25 rounded-xl p-2.5 border border-white/10">
                      <div className="text-base font-bold text-white">296 Pax</div>
                      <div className="text-[10px] text-[#C5D9CE]">Estimasi Katering</div>
                    </div>
                    <div className="bg-black/25 rounded-xl p-2.5 border border-white/10">
                      <div className="text-base font-bold text-[#A7E6B9]">142</div>
                      <div className="text-[10px] text-[#C5D9CE]">Suvenir Diambil</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Copy */}
              <div className="lg:col-span-6 space-y-4">
                <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#244236] bg-[#EDF4F0] px-3 py-1 rounded-full">
                  <ScanLine className="w-3.5 h-3.5" />
                  <span>Anti Antre &amp; Akurat di Hari-H</span>
                </div>
                <h3 className="text-[26px] sm:text-[32px] font-serif font-bold text-[#1E352B] leading-[1.18]">
                  Panitia Tinggal Scan QR — Bebas Buku Tamu Kertas yang Berantakan
                </h3>
                <p className="text-sm text-[#4F665B] leading-relaxed">
                  Kamu cukup membuatkan akun khusus <strong>Pager Ayu / Meja Registrasi</strong> dari
                  dashboard. Panitia langsung masuk ke layar Kios QR tanpa bisa melihat data
                  anggaran pribadimu.
                </p>
                <div className="space-y-2.5 pt-1">
                  {[
                    { icon: Users, text: 'Identifikasi otomatis tamu VIP, keluarga, dan jumlah pax' },
                    { icon: Gift, text: 'Catat pengambilan suvenir agar tidak ada yang terlewat' },
                    { icon: QrCode, text: 'Fallback cari nama manual jika tamu lupa membawa QR' },
                  ].map((item) => {
                    const Icon = item.icon;
                    return (
                      <div key={item.text} className="flex items-center gap-2.5 text-xs sm:text-sm text-[#243E34] font-medium">
                        <Icon className="w-4 h-4 text-[#2D6A3E] shrink-0" />
                        <span>{item.text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Footer Action */}
          <div className="mt-7 pt-5 border-t border-[#E6EFE9] flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-[#516A5E] font-medium">
              Sudah termasuk di <strong>Paket All-in-One</strong> atau bisa dipesan sebagai{' '}
              <strong>Layanan Satuan</strong>.
            </span>
            <button
              type="button"
              onClick={onOpenModal}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#223B31] hover:text-[#5C1F2B] cursor-pointer"
            >
              <span>Aktifkan Undangan &amp; Buku Tamu QR</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
