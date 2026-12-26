import React, { useState } from 'react';
import {
  PiggyBank,
  PieChart,
  CheckSquare,
  Store,
  Check,
  Sparkles,
  Users,
  ArrowRight,
  Gift,
} from 'lucide-react';

type PlannerTabId = 'savings' | 'budget' | 'milestone' | 'vendors';

interface PillarWeddingPlannerProps {
  onOpenModal: () => void;
}

export const PillarWeddingPlanner: React.FC<PillarWeddingPlannerProps> = ({ onOpenModal }) => {
  const [activeTab, setActiveTab] = useState<PlannerTabId>('savings');
  const [checklist, setChecklist] = useState([
    { id: 1, title: 'Seperangkat Alat Sholat & Al-Qur’an', price: 'Rp 650.000', done: true },
    { id: 2, title: 'Skincare & Makeup Set (Rekomendasi)', price: 'Rp 1.850.000', done: true },
    { id: 3, title: 'Kebaya Akad & Kain Songket', price: 'Rp 2.400.000', done: false },
    { id: 4, title: 'Sepatu & Tas Hantaran', price: 'Rp 1.100.000', done: false },
  ]);

  const toggleItem = (id: number) => {
    setChecklist((prev) => prev.map((it) => (it.id === id ? { ...it, done: !it.done } : it)));
  };

  const tabs: {
    id: PlannerTabId;
    title: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    {
      id: 'savings',
      title: 'Tabungan Komitmen Berdua',
      subtitle: 'Skema 50:50 atau proporsional, target bulanan otomatis, & streak kedisiplinan.',
      icon: PiggyBank,
    },
    {
      id: 'budget',
      title: 'Anggaran & Pelacakan DP',
      subtitle: 'Pantau estimasi vs realisasi, cicilan DP per vendor, dan peringatan over-budget.',
      icon: PieChart,
    },
    {
      id: 'milestone',
      title: '10 Milestone & Rencana Seserahan',
      subtitle: '112+ checklist adat & KUA Indonesia, jadwal kalender, plus katalog seserahan.',
      icon: Gift,
    },
    {
      id: 'vendors',
      title: 'Vendor Hub & Tim Kolaborasi',
      subtitle: 'Bandingkan penawaran vendor, link ke pos anggaran, dan undang pasangan & panitia.',
      icon: Store,
    },
  ];

  return (
    <section
      id="pilar-planner"
      className="py-18 sm:py-24 bg-[#FAF6F1] relative overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Chapter Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10 sm:mb-12">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#FFF0F2] border border-[#F0C8D0] text-[11px] font-bold uppercase tracking-[0.14em] text-[#7A2838] mb-3">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Pilar 01 • Pra-Nikah (H-12 s/d H-1)</span>
            </div>
            <h2 className="text-[26px] sm:text-[38px] font-serif font-bold text-[#341118] tracking-[-0.015em] leading-[1.16]">
              Wedding Planner Kolaboratif yang{' '}
              <span className="font-editorial italic font-bold text-[#7A2838]">
                Menenangkan Hati &amp; Dompet
              </span>
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#664B52] leading-relaxed">
              Tinggalkan catatan berserakan di Excel dan chat grup yang tenggelam. Setiap progres
              tabungan, kontrak vendor, hingga kotak seserahan tersinkron otomatis antara kamu dan
              pasangan.
            </p>
          </div>

          <a
            href="#simulasi"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#5C1F2B] hover:text-[#7A2838] shrink-0"
          >
            <span>Coba Kalkulator Bujet Gratis</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Interactive Split Showcase */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 sm:gap-8 items-start">
          {/* Left: 4 Selectable Feature Rows */}
          <div className="lg:col-span-5 space-y-3">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full text-left p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                    isActive
                      ? 'bg-white border-[#C89B54]/60 shadow-[0_14px_34px_-12px_rgba(74,23,33,0.14)]'
                      : 'bg-white/55 border-[#EADBD1] hover:bg-white hover:border-[#DEC2B4]'
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                      isActive
                        ? 'bg-[#5C1F2B] text-[#F8DFB4]'
                        : 'bg-[#FAF0EA] text-[#7A2838]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <div
                      className={`text-[15.5px] sm:text-[16.5px] font-serif font-bold ${
                        isActive ? 'text-[#341118]' : 'text-[#5A3F45]'
                      }`}
                    >
                      {tab.title}
                    </div>
                    <p className="text-xs text-[#73575E] leading-relaxed mt-1">{tab.subtitle}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Live Interactive Preview Stage */}
          <div className="lg:col-span-7">
            <div className="editorial-card rounded-3xl p-5 sm:p-8 min-h-[380px] flex flex-col justify-between">
              {activeTab === 'savings' && (
                <div className="animate-fade-in space-y-5">
                  <div className="flex items-center justify-between gap-2 pb-4 border-b border-[#F2E6DE]">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#9A6E4A]">
                        Tabungan Bersama Berdua
                      </span>
                      <h3 className="text-[22px] font-serif font-bold text-[#341118]">
                        Target Dana Nikah: Rp 120.000.000
                      </h3>
                    </div>
                    <span className="px-3 py-1 rounded-full bg-[#EDF5EE] text-[#2D6A3E] text-xs font-bold border border-[#C6E2CA]">
                      🔥 Streak 6 Bulan
                    </span>
                  </div>

                  <div className="p-4 sm:p-5 rounded-2xl bg-[#FAF5F0] border border-[#EDE0D4]">
                    <div className="flex items-center justify-between text-xs font-semibold text-[#4A1721] mb-2">
                      <span>Terkumpul Saat Ini</span>
                      <span className="text-sm font-bold text-[#6A2330]">Rp 81.600.000 (68%)</span>
                    </div>
                    <div className="w-full h-3.5 bg-[#E9DCD3] rounded-full overflow-hidden flex mb-4">
                      <div className="h-full bg-[#5C1F2B]" style={{ width: '42%' }} />
                      <div className="h-full bg-[#C89B54]" style={{ width: '26%' }} />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="bg-white p-3.5 rounded-xl border border-[#EDE0D6]">
                        <div className="flex items-center gap-2 text-xs text-[#73575E]">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#5C1F2B]" />
                          <span>Kontribusi Pria (Andi)</span>
                        </div>
                        <div className="text-base font-bold text-[#341118] mt-1">Rp 50.400.000</div>
                        <div className="text-[11px] text-[#8E6F76]">62% dari total terkumpul</div>
                      </div>
                      <div className="bg-white p-3.5 rounded-xl border border-[#EDE0D6]">
                        <div className="flex items-center gap-2 text-xs text-[#73575E]">
                          <span className="w-2.5 h-2.5 rounded-full bg-[#C89B54]" />
                          <span>Kontribusi Wanita (Citra)</span>
                        </div>
                        <div className="text-base font-bold text-[#341118] mt-1">Rp 31.200.000</div>
                        <div className="text-[11px] text-[#8E6F76]">38% dari total terkumpul</div>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-[#6E5057] flex items-center justify-between bg-[#FFF8F6] px-4 py-3 rounded-xl border border-[#F2DCD8]">
                    <span>Rekomendasi setoran bulanan tersisa (8 bulan):</span>
                    <strong className="text-[#5C1F2B] font-bold">Rp 4.800.000 / bln</strong>
                  </div>
                </div>
              )}

              {activeTab === 'budget' && (
                <div className="animate-fade-in space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b border-[#F2E6DE]">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#9A6E4A]">
                        Real-Time Budget &amp; DP Tracking
                      </span>
                      <h3 className="text-[22px] font-serif font-bold text-[#341118]">
                        Kendali Setiap Rupiah Tanpa Over-Budget
                      </h3>
                    </div>
                    <span className="text-xs font-bold text-[#2D6A3E] bg-[#EDF5EE] px-2.5 py-1 rounded-full">
                      Aman ✓
                    </span>
                  </div>

                  <div className="space-y-3">
                    {[
                      {
                        cat: 'Katering & Konsumsi (500 Pax)',
                        est: 'Rp 48.000.000',
                        paid: 'Rp 19.200.000',
                        pct: 40,
                        status: 'DP 40% Lunas',
                      },
                      {
                        cat: 'Venue Gedung & Dekorasi',
                        est: 'Rp 36.000.000',
                        paid: 'Rp 25.000.000',
                        pct: 69,
                        status: 'Termin 2',
                      },
                      {
                        cat: 'Busana, MUA, & Dokumentasi',
                        est: 'Rp 22.000.000',
                        paid: 'Rp 22.000.000',
                        pct: 100,
                        status: 'Lunas ✓',
                      },
                    ].map((row) => (
                      <div
                        key={row.cat}
                        className="p-3.5 rounded-2xl bg-[#FAF6F1] border border-[#EFE2D8]"
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-[#341118] mb-1">
                          <span>{row.cat}</span>
                          <span className="text-[#6A2330]">{row.status}</span>
                        </div>
                        <div className="flex items-center justify-between text-[11px] text-[#755860] mb-2">
                          <span>Terbayar: {row.paid}</span>
                          <span>Estimasi: {row.est}</span>
                        </div>
                        <div className="w-full h-2 bg-[#E9DCD3] rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              row.pct === 100 ? 'bg-[#2D6A3E]' : 'bg-[#6A2330]'
                            }`}
                            style={{ width: `${row.pct}%` }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'milestone' && (
                <div className="animate-fade-in space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b border-[#F2E6DE]">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#9A6E4A]">
                        Interaktif • Coba Centang Daftar Seserahan
                      </span>
                      <h3 className="text-[22px] font-serif font-bold text-[#341118]">
                        10 Milestone &amp; Perencana Seserahan
                      </h3>
                    </div>
                    <span className="text-xs font-bold text-[#6A2330] bg-[#FFF0F2] px-2.5 py-1 rounded-full">
                      {checklist.filter((c) => c.done).length}/{checklist.length} Siap
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {checklist.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleItem(item.id)}
                        className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                          item.done
                            ? 'bg-[#F3F8F4] border-[#C9E2CF]'
                            : 'bg-[#FAF6F1] border-[#EFE2D8] hover:border-[#D4B4A2]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                              item.done
                                ? 'bg-[#2D6A3E] border-[#2D6A3E] text-white'
                                : 'bg-white border-[#C9B4AA]'
                            }`}
                          >
                            {item.done && <Check className="w-3.5 h-3.5" />}
                          </span>
                          <span
                            className={`text-xs sm:text-sm font-semibold truncate ${
                              item.done
                                ? 'line-through text-[#6D8574]'
                                : 'text-[#341118]'
                            }`}
                          >
                            {item.title}
                          </span>
                        </div>
                        <span className="text-xs font-bold text-[#6A2330] shrink-0">
                          {item.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'vendors' && (
                <div className="animate-fade-in space-y-4">
                  <div className="flex items-center justify-between pb-4 border-b border-[#F2E6DE]">
                    <div>
                      <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#9A6E4A]">
                        Vendor Hub &amp; Akses Kolaborasi
                      </span>
                      <h3 className="text-[22px] font-serif font-bold text-[#341118]">
                        Terhubung Langsung ke Anggaran &amp; Tim
                      </h3>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5C1F2B] bg-[#FAF0EA] px-2.5 py-1 rounded-full">
                      <Users className="w-3.5 h-3.5" />
                      <span>Multi-User</span>
                    </span>
                  </div>

                  <div className="space-y-2.5">
                    {[
                      {
                        name: 'Sasana Kriya Heritage Hall',
                        cat: 'Venue & Gedung',
                        status: 'Deal • DP 50%',
                        statusCls: 'bg-[#EDF5EE] text-[#2D6A3E]',
                        cost: 'Rp 32.000.000',
                      },
                      {
                        name: 'Puri Nusantara Catering',
                        cat: 'Katering 500 Pax',
                        status: 'Deal • DP 40%',
                        statusCls: 'bg-[#EDF5EE] text-[#2D6A3E]',
                        cost: 'Rp 46.000.000',
                      },
                      {
                        name: 'Lumina Floral & Pelaminan',
                        cat: 'Dekorasi Akad & Resepsi',
                        status: 'Negosiasi',
                        statusCls: 'bg-[#FDF4E6] text-[#9A6319]',
                        cost: 'Rp 15.500.000',
                      },
                    ].map((v) => (
                      <div
                        key={v.name}
                        className="p-3.5 rounded-2xl bg-[#FAF6F1] border border-[#EFE2D8] flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-xs sm:text-sm font-bold text-[#341118] truncate">
                            {v.name}
                          </div>
                          <div className="text-[11px] text-[#755860] mt-0.5">{v.cat}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <span
                            className={`inline-block text-[10.5px] font-bold px-2 py-0.5 rounded-full ${v.statusCls}`}
                          >
                            {v.status}
                          </span>
                          <div className="text-xs font-bold text-[#341118] mt-1">{v.cost}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Shared Card Footer */}
              <div className="mt-6 pt-4 border-t border-[#F2E6DE] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#73575E]">
                  <CheckSquare className="w-4 h-4 text-[#C89B54]" />
                  <span>Tersedia di Paket All-in-One maupun Satuan</span>
                </div>
                <button
                  type="button"
                  onClick={onOpenModal}
                  className="text-xs font-bold text-[#5C1F2B] hover:underline inline-flex items-center gap-1 cursor-pointer"
                >
                  <span>Mulai Susun Rencana</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
