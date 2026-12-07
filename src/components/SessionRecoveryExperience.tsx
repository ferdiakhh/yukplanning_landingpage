import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  Loader2,
  LogOut,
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
  onLogout: () => void;
  onDismissBanner?: () => void;
}

/**
 * Sticky Top Recovery Bar: tampil ramping dan tidak mengganggu di bagian paling atas halaman
 * ketika pengunjung memiliki sesi tertunda (OTP / Invoice Pending) atau sudah aktif (Lifetime).
 */
export const SessionRecoveryBanner: React.FC<SessionRecoveryBannerProps> = ({
  status,
  user,
  pendingOrder,
  isOpeningDashboard,
  onPayNowDirect,
  onOpenModal,
  onOpenDashboard,
  onLogout,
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

  if (!user || status === 'guest' || status === 'unpaid') return null;

  // 1. Invoice PENDING Aktif
  if (status === 'pending_payment' && pendingOrder) {
    return (
      <div className="sticky top-0 z-[55] bg-gradient-to-r from-[#4A1721] via-[#6A2330] to-[#4A1721] text-white border-b border-[#E8C5A0]/25 shadow-sm">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#F7DF94] opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#F7DF94]" />
            </span>
            <span className="truncate">
              <strong className="text-[#FCE9B8]">Pembayaran Tertunda:</strong>{' '}
              <span className="font-mono text-[11px] opacity-95">{pendingOrder.invoice_number}</span>{' '}
              <span className="hidden sm:inline opacity-90">
                ({formatRupiah(pendingOrder.amount)})
              </span>
            </span>
            {countdownLabel && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-[#FCE9B8] font-mono text-[10.5px] font-bold shrink-0">
                <Clock className="w-3 h-3" />
                <span>{countdownLabel}</span>
              </span>
            )}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 ml-auto">
            <button
              type="button"
              onClick={onOpenModal}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#FDE8EC] hover:bg-white/10 transition-colors cursor-pointer"
            >
              Detail
            </button>
            <button
              type="button"
              onClick={onPayNowDirect}
              className="px-3 py-1 rounded-lg bg-[#FCE9B8] hover:bg-white text-[#4A1721] text-[11px] font-extrabold transition-colors inline-flex items-center gap-1 shadow-xs cursor-pointer"
            >
              <span>Bayar Sekarang</span>
              <ExternalLink className="w-3 h-3" />
            </button>
            <button
              type="button"
              onClick={onLogout}
              title="Keluar / Ganti Akun"
              aria-label="Keluar / Ganti Akun"
              className="p-1 rounded-lg text-[#FDE8EC]/80 hover:text-white hover:bg-white/15 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 2. Belum Verifikasi OTP Email
  if (status === 'unverified') {
    return (
      <div className="sticky top-0 z-[55] bg-[#FFF5F6] text-[#5C222D] border-b border-[#F2CFD5]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Mail className="w-3.5 h-3.5 text-[#9E5564] shrink-0" />
            <span className="truncate">
              Akun <strong>{user.email}</strong> menunggu verifikasi kode OTP 6 digit.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0 ml-auto">
            <button
              type="button"
              onClick={onLogout}
              className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[#8C5E68] hover:text-[#3B151C] hover:bg-[#F5E4E7] inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span className="hidden sm:inline">Ganti Akun</span>
            </button>
            <button
              type="button"
              onClick={onOpenModal}
              className="px-3 py-1 rounded-lg bg-[#6A2330] hover:bg-[#521A24] text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <span>Masukkan OTP</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  // 3. Sudah Lunas / Aktif Selamanya
  if (status === 'active') {
    return (
      <div className="sticky top-0 z-[55] bg-[#EDF7EE] text-[#1E5631] border-b border-[#C6E4C9]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-[#2A7545] shrink-0" />
            <span className="truncate">
              Halo <strong>{user.display_name}</strong>! Akses Lifetime ({user.email}) sudah{' '}
              <strong>Aktif Selamanya</strong>.
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onLogout}
              className="px-2.5 py-1 rounded-lg text-[11px] font-semibold text-[#1E5631]/80 hover:text-[#1E5631] hover:bg-[#2A7545]/10 inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              <LogOut className="w-3 h-3" />
              <span>Ganti Akun</span>
            </button>
            <button
              type="button"
              disabled={isOpeningDashboard}
              onClick={onOpenDashboard}
              className="px-3 py-1 rounded-lg bg-[#2A7545] hover:bg-[#215E37] disabled:opacity-60 text-white text-[11px] font-bold inline-flex items-center gap-1 transition-colors cursor-pointer"
            >
              {isOpeningDashboard ? (
                <Loader2 className="w-3 h-3 animate-spin" />
              ) : (
                <>
                  <span>Masuk Dashboard</span>
                  <ArrowRight className="w-3 h-3" />
                </>
              )}
            </button>
            {onDismissBanner && (
              <button
                type="button"
                onClick={onDismissBanner}
                aria-label="Tutup banner"
                className="p-1 rounded-md text-[#2A7545]/70 hover:text-[#1E5631] hover:bg-[#2A7545]/10 cursor-pointer"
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
              <strong className="text-sm font-serif font-bold text-[#6A2330]">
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
