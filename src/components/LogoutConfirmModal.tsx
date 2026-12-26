import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { LogOut, X } from 'lucide-react';
import { AuthUser, LandingSessionStatus } from '../utils/onboardingSession';

interface LogoutConfirmModalProps {
  open: boolean;
  user: AuthUser | null;
  sessionStatus: LandingSessionStatus;
  onCancel: () => void;
  onConfirm: () => void;
}

export const LogoutConfirmModal: React.FC<LogoutConfirmModalProps> = ({
  open,
  user,
  sessionStatus,
  onCancel,
  onConfirm,
}) => {
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onCancel]);

  if (!open || typeof document === 'undefined') return null;

  const displayName = user?.display_name?.trim() || user?.email?.split('@')[0] || 'Akun YukPlanning';
  const initial = displayName.charAt(0).toUpperCase();

  const contextNote = (() => {
    switch (sessionStatus) {
      case 'pending_payment':
        return 'Tagihan pembayaran yang masih aktif tetap tersimpan dan bisa dilanjutkan kapan saja saat kamu masuk kembali.';
      case 'active':
        return 'Sesi di halaman ini dan Dashboard Web (app.yukplanning.tech) akan ikut keluar dengan aman.';
      case 'unverified':
        return 'Kamu bisa masuk kembali kapan saja untuk menyelesaikan verifikasi OTP emailmu.';
      default:
        return 'Kamu dapat masuk kembali kapan saja untuk melanjutkan pemilihan layanan YukPlanning.';
    }
  })();

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="logout-modal-title"
      className="fixed inset-0 z-[130] flex items-center justify-center p-4 bg-[#1E080E]/55 backdrop-blur-sm animate-fade-in"
      onClick={onCancel}
    >
      <div
        className="relative w-full max-w-[400px] rounded-[24px] bg-white border border-[#E8D7CB] shadow-[0_32px_70px_-20px_rgba(38,10,18,0.45)] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top subtle champagne hairline */}
        <div
          aria-hidden="true"
          className="h-1 w-full bg-gradient-to-r from-[#5C1F2B] via-[#C89B54] to-[#5C1F2B]"
        />

        <button
          type="button"
          onClick={onCancel}
          aria-label="Tutup dialog"
          className="absolute top-4 right-4 w-8 h-8 rounded-full text-[#8A6D74] hover:text-[#341118] hover:bg-[#FAF1ED] flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6 sm:p-7 text-center space-y-4">
          {/* Editorial Icon Medallion */}
          <div className="w-13 h-13 rounded-2xl bg-[#FAF1ED] border border-[#EBD6CC] text-[#6A2330] flex items-center justify-center mx-auto shadow-2xs">
            <LogOut className="w-5 h-5" />
          </div>

          <div className="space-y-1.5">
            <h2
              id="logout-modal-title"
              className="text-[22px] font-serif font-bold text-[#341118] tracking-[-0.015em]"
            >
              Keluar dari Akun?
            </h2>
            <p className="text-xs sm:text-[13px] text-[#6B5057] leading-relaxed">
              {contextNote}
            </p>
          </div>

          {user && (
            <div className="p-3 rounded-2xl bg-[#FAF6F1] border border-[#EFE2D8] flex items-center gap-3 text-left">
              <span
                className={`w-9 h-9 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                  sessionStatus === 'active'
                    ? 'bg-[#2A7545] text-white'
                    : 'bg-[#5C1F2B] text-[#F4DDB0]'
                }`}
              >
                {initial}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-bold text-[#341118] truncate">{displayName}</p>
                <p className="text-[11px] text-[#7A5E64] truncate">{user.email}</p>
              </div>
            </div>
          )}

          <div className="pt-2 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="py-3 px-4 rounded-full border border-[#E5D3C7] bg-white hover:bg-[#FAF6F1] text-xs sm:text-[13px] font-bold text-[#5E4248] transition-colors cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="py-3 px-4 rounded-full bg-gradient-to-b from-[#6A2330] to-[#4A1721] hover:brightness-105 text-white text-xs sm:text-[13px] font-bold shadow-[0_10px_22px_-8px_rgba(92,31,43,0.45)] transition-all cursor-pointer"
            >
              Ya, Keluar
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
