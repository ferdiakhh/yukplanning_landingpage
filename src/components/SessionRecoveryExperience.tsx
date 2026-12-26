import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Loader2,
  Mail,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  AuthUser,
  formatRupiah,
  getRemainingCountdown,
  LandingSessionStatus,
  OrderStatusData,
} from '../utils/onboardingSession';

interface SessionRecoveryBannerProps {
  status: LandingSessionStatus;
  user: AuthUser | null;
  pendingOrder: OrderStatusData | null;
  isOpeningDashboard: boolean;
  onPayNowDirect: () => void;
  onOpenModal: () => void;
  onOpenDashboard: () => void;
  onDismissBanner?: () => void;
}

/**
 * Slim 1-Line Editorial Status Ribbon: dirender menyatu di dalam <header> (slot yang sama
 * dengan promo ribbon) sehingga tingginya ikut terukur oleh --yp-header-h dan tidak pernah
 * memotong Hero Mobile maupun merusak animasi Smart Header.
 */
export const SessionRecoveryBanner: React.FC<SessionRecoveryBannerProps> = ({
  status,
  user,
  pendingOrder,
  isOpeningDashboard,
  onPayNowDirect,
  onOpenModal,
  onOpenDashboard,
  onDismissBanner,
}) => {
  const [countdownLabel, setCountdownLabel] = useState<string | null>(() =>
    getRemainingCountdown(pendingOrder?.expires_at)?.label ?? null
  );

  useEffect(() => {
    if (status !== 'pending_payment' || !pendingOrder?.expires_at) {
      setCountdownLabel(null);
      return;
    }
    const update = () => {
      setCountdownLabel(getRemainingCountdown(pendingOrder.expires_at)?.label ?? null);
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [status, pendingOrder?.expires_at]);

  if (!user || status === 'guest') return null;

  // 1. Invoice PENDING Aktif — 1 baris ramping & tenang (tanpa invoice kepotong & tanpa tombol dobel)
  if (status === 'pending_payment' && pendingOrder) {
    return (
      <div className="bg-gradient-to-r from-[#3B121B] via-[#5A1D2A] to-[#3B121B] text-[#FAF3EC] border-b border-[#C89B54]/25">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="relative flex h-1.5 w-1.5 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F4DDB0] opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#F4DDB0]" />
            </span>

            {/* Mobile concise copy */}
            <span className="sm:hidden truncate font-medium text-[#FAF3EC]">
              Tagihan aktif · <strong className="text-[#F4DDB0]">{formatRupiah(pendingOrder.amount)}</strong>
            </span>

            {/* Desktop fuller editorial copy */}
            <span className="hidden sm:inline truncate text-[#FAF3EC]/95">
              <strong className="text-[#F4DDB0]">Pembayaran tertunda:</strong>{' '}
              <span className="font-mono text-[11px] text-[#FAF3EC]/85">
                {pendingOrder.invoice_number}
              </span>{' '}
              · <strong>{formatRupiah(pendingOrder.amount)}</strong>
            </span>

            {countdownLabel && (
              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full bg-white/10 border border-[#E7C893]/25 text-[#F4DDB0] font-mono text-[10px] font-bold shrink-0">
                <Clock className="w-2.5 h-2.5" />
                <span>{countdownLabel}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={onOpenModal}
              className="hidden sm:inline text-[11px] font-medium text-[#F4E3D7]/85 hover:text-white transition-colors cursor-pointer"
            >
              Detail
            </button>
            <button
              type="button"
              onClick={onPayNowDirect}
              className="inline-flex items-center gap-1 font-bold text-[#F4DDB0] hover:text-white underline decoration-[#C89B54]/75 underline-offset-4 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Bayar</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Belum Verifikasi OTP Email — 1 baris ramping
  if (status === 'unverified') {
    return (
      <div className="bg-[#4A1721] text-[#FAF3EC] border-b border-[#C89B54]/25">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="w-3.5 h-3.5 text-[#E7C893] shrink-0" />
            <span className="sm:hidden truncate font-medium">Email belum diverifikasi OTP</span>
            <span className="hidden sm:inline truncate">
              Akun <strong className="text-[#F4DDB0]">{user.email}</strong> menunggu verifikasi kode
              OTP 6 digit.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenModal}
            className="inline-flex items-center gap-1 font-bold text-[#F4DDB0] hover:text-white underline decoration-[#C89B54]/75 underline-offset-4 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span>Verifikasi</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  // 2b. Akun Terverifikasi OTP, Belum Memilih Layanan / Paket — 1 baris ramping
  if (status === 'unpaid') {
    return (
      <div className="bg-gradient-to-r from-[#3B121B] via-[#531926] to-[#3B121B] text-[#FAF3EC] border-b border-[#C89B54]/25">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Sparkles className="w-3.5 h-3.5 text-[#E7C893] shrink-0" />
            <span className="sm:hidden truncate font-medium">
              Akun aktif · Belum pilih layanan
            </span>
            <span className="hidden sm:inline truncate">
              Akun <strong className="text-[#F4DDB0]">{user.display_name}</strong> sudah
              terverifikasi — pilih layanan untuk mulai.
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenModal}
            className="inline-flex items-center gap-1 font-bold text-[#F4DDB0] hover:text-white underline decoration-[#C89B54]/75 underline-offset-4 transition-colors cursor-pointer shrink-0 whitespace-nowrap"
          >
            <span>Pilih Layanan</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>
    );
  }

  // 3. Sudah Lunas / Aktif Selamanya — 1 baris ramping
  if (status === 'active') {
    return (
      <div className="bg-[#1F4E30] text-[#EFF8F2] border-b border-[#86C79A]/25">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-2 text-[11px] sm:text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#A7E6BA] shrink-0" />
            <span className="sm:hidden truncate font-medium">Paket All-in-One sudah aktif</span>
            <span className="hidden sm:inline truncate">
              Halo <strong>{user.display_name}</strong> · Paket All-in-One Lifetime sudah{' '}
              <strong className="text-[#B8F0C9]">Aktif Selamanya</strong>.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              disabled={isOpeningDashboard}
              onClick={onOpenDashboard}
              className="inline-flex items-center gap-1 font-bold text-[#C6F6D5] hover:text-white underline decoration-[#86C79A]/70 underline-offset-4 transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
            >
              {isOpeningDashboard ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <>
                  <span>Buka App</span>
                  <ArrowRight className="w-3 h-3" />
                </>
              )}
            </button>
            {onDismissBanner && (
              <button
                type="button"
                onClick={onDismissBanner}
                aria-label="Tutup banner"
                className="p-0.5 rounded text-[#C6F6D5]/75 hover:text-white cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return null;
};

interface PendingInvoiceFloatingCardProps {
  visible: boolean;
  user: AuthUser | null;
  pendingOrder: OrderStatusData | null;
  onPayNowDirect: () => void;
  onOpenDetailModal: () => void;
  onDismiss: () => void;
}

/**
 * Floating Smart Recovery Card (tampil elegan 1x per sesi browser jika ada Invoice PENDING aktif).
 * Tidak memblokir seluruh layar seperti modal paksa, memberi akses 1-klik langsung ke Invoice Midtrans,
 * dan menyusut mulus ke Sticky Recovery Bar jika user klik "Nanti Dulu".
 */
export const PendingInvoiceFloatingCard: React.FC<PendingInvoiceFloatingCardProps> = ({
  visible,
  user,
  pendingOrder,
  onPayNowDirect,
  onOpenDetailModal,
  onDismiss,
}) => {
  const [countdownLabel, setCountdownLabel] = useState<string | null>(() =>
    getRemainingCountdown(pendingOrder?.expires_at)?.label ?? null
  );

  useEffect(() => {
    if (!visible || !pendingOrder?.expires_at) return;
    const update = () => {
      setCountdownLabel(getRemainingCountdown(pendingOrder.expires_at)?.label ?? null);
    };
    update();
    const t = setInterval(update, 1000);
    return () => clearInterval(t);
  }, [visible, pendingOrder?.expires_at]);

  if (!visible || !user || !pendingOrder || !countdownLabel) return null;

  return (
    <div
      role="dialog"
      aria-label="Lanjutkan Pembayaran Tertunda"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:bottom-6 sm:right-6 z-40 sm:w-[390px] animate-fade-in"
    >
      <div className="bg-white/98 backdrop-blur-md rounded-3xl border border-[#E9D1CC] shadow-[0_20px_50px_rgba(59,21,28,0.22)] overflow-hidden">
        {/* Luxury Burgundy Accent Header */}
        <div className="bg-gradient-to-r from-[#5C222D] via-[#7A2D3C] to-[#5C222D] px-4 py-3 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
              <Sparkles className="w-3.5 h-3.5 text-[#FCE9B8]" />
            </span>
            <div className="min-w-0">
              <div className="text-xs font-bold leading-tight truncate">
                Lanjutkan Pembayaran Anda
              </div>
              <div className="text-[10.5px] text-[#F4D0D7] flex items-center gap-1 mt-0.5">
                <Clock className="w-3 h-3 text-[#FCE9B8]" />
                <span>Berlaku {countdownLabel} lagi</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onDismiss}
            aria-label="Tutup pengingat"
            className="w-7 h-7 rounded-full bg-white/12 hover:bg-white/25 text-white/90 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4">
          <p className="text-xs text-[#6B4C53] leading-relaxed mb-3">
            Halo <strong className="text-[#3B151C]">{user.display_name}</strong>, tagihan Paket Lifetime Anda masih siap diselesaikan tanpa perlu daftar ulang:
          </p>

          {/* Compact Invoice Summary Box */}
          <div className="p-3 rounded-2xl bg-[#FAF5F2] border border-[#EFE0DB] mb-3.5 space-y-1.5 text-[11.5px]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#7A5A62]">No. Invoice</span>
              <strong className="font-mono text-[#3B151C] truncate">
                {pendingOrder.invoice_number}
              </strong>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#7A5A62]">Akun</span>
              <span className="font-semibold text-[#3B151C] truncate">{user.email}</span>
            </div>
            <div className="flex items-center justify-between gap-2 pt-1.5 border-t border-dashed border-[#E5D1CC]">
              <span className="font-semibold text-[#5C222D]">Total Tagihan</span>
              <strong className="text-[15.5px] font-serif font-bold text-[#6A2330]">
                {formatRupiah(pendingOrder.amount)}
              </strong>
            </div>
          </div>

          {/* Primary 1-Click Invoice CTA */}
          <button
            type="button"
            onClick={onPayNowDirect}
            className="w-full py-3 px-4 rounded-xl bg-[#6A2330] hover:bg-[#541B26] text-white text-xs sm:text-[13px] font-bold shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <CreditCard className="w-4 h-4" />
            <span>Buka Invoice &amp; Bayar Sekarang</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>

          {/* Secondary Actions */}
          <div className="mt-2.5 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onOpenDetailModal}
              className="text-[11.5px] font-semibold text-[#6A2330] hover:underline cursor-pointer"
            >
              Lihat Detail / Ganti Promo
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="text-[11.5px] font-semibold text-[#8C6B72] hover:text-[#3B151C] cursor-pointer"
            >
              Nanti Dulu
            </button>
          </div>

          <div className="mt-3 pt-2.5 border-t border-[#F3E6E3] flex items-center justify-center gap-1.5 text-[10.5px] text-[#8C6B72]">
            <ShieldCheck className="w-3.5 h-3.5 text-[#4F7A43] shrink-0" />
            <span>Pembayaran aman via Midtrans (QRIS, VA, E-Wallet)</span>
          </div>
        </div>
      </div>
    </div>
  );
};
