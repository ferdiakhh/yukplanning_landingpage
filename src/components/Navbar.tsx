import React, { useState, useRef, useEffect } from 'react';
import {
  Menu,
  X,
  LogOut,
  CheckCircle2,
  Loader2,
  ChevronDown,
  BookOpen,
  QrCode,
  Camera,
  ExternalLink,
  ShoppingBag,
  Mail,
  CreditCard,
} from 'lucide-react';
import { SUPPORT_WHATSAPP } from '../config/env';
import { AuthUser, formatRupiah, LandingSessionStatus } from '../utils/onboardingSession';
import { AUTH_ROUTES, navigateTo, SERVICE_ROUTES } from '../utils/navigation';
import { YukPlanningLogo } from './YukPlanningLogo';
import { ScrollProgressBar } from './MotionReveal';

interface NavbarProps {
  onOpenModal: () => void;
  sessionStatus?: LandingSessionStatus;
  user?: AuthUser | null;
  basePrice?: number;
  hideAnnouncementRibbon?: boolean;
  topSlot?: React.ReactNode;
  isOpeningDashboard?: boolean;
  onOpenDashboard?: () => void;
  onLogout?: () => void;
}

interface ServiceMenuItem {
  id: string;
  href: string;
  title: string;
  badge?: string;
  badgeStyle?: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  iconBox: string;
  isComingSoon?: boolean;
}

const SERVICE_ITEMS: ServiceMenuItem[] = [
  {
    id: 'planner',
    href: SERVICE_ROUTES['wedding-planner'],
    title: 'Wedding Planner',
    description: 'Tabungan komitmen berdua, anggaran & DP vendor, 10 milestone, hingga seserahan.',
    icon: BookOpen,
    iconBox: 'bg-[#FFF0F2] text-[#6A2330]',
  },
  {
    id: 'invitation',
    href: SERVICE_ROUTES['undangan-digital'],
    title: 'Undangan Digital & Buku Tamu QR',
    description: 'Desain undangan web di Studio, kirim WA & RSVP, lalu scan QR tamu di meja resepsi.',
    icon: QrCode,
    iconBox: 'bg-[#EDF4F0] text-[#2C4A3E]',
  },
  {
    id: 'camera',
    href: SERVICE_ROUTES['moment-camera'],
    title: 'YukMoment',
    badge: 'Coming Soon',
    badgeStyle: 'bg-[#F5EFEA] text-[#8A6D55] border-[#E5D7C8]',
    description: 'Digital disposable camera lewat scan QR meja tanpa download aplikasi.',
    icon: Camera,
    iconBox: 'bg-[#26181A] text-[#E5A95C]',
    isComingSoon: true,
  },
];

const NAV_LINKS = [
  { label: 'Harga', href: '/#harga' },
  { label: 'Testimoni', href: '/#testimoni' },
  { label: 'FAQ', href: '/#faq' },
];

const ANNOUNCEMENT_DISMISSED_KEY = 'yp_announcement_dismissed_v1';

export const Navbar: React.FC<NavbarProps> = ({
  onOpenModal,
  sessionStatus = 'guest',
  user = null,
  basePrice = 40000,
  hideAnnouncementRibbon = false,
  topSlot,
  isOpeningDashboard = false,
  onOpenDashboard,
  onLogout,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [announcementDismissed, setAnnouncementDismissed] = useState<boolean>(() => {
    try {
      return window.sessionStorage.getItem(ANNOUNCEMENT_DISMISSED_KEY) === '1';
    } catch {
      return false;
    }
  });
  const headerRef = useRef<HTMLElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const accountDropdownRef = useRef<HTMLDivElement>(null);
  const lastScrollYRef = useRef<number>(0);
  const headerHeightRef = useRef<number>(64);
  const isRevealedViaUpScrollRef = useRef<boolean>(false);

  // Measure real header height (adapts automatically when promo banner is open/closed)
  // and publish --yp-header-h so mobile Hero matches the exact top bar height with 0px gap.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const syncHeight = () => {
      const h = Math.round(el.getBoundingClientRect().height) || 64;
      headerHeightRef.current = h;
      document.documentElement.style.setProperty('--yp-header-h', `${h}px`);
      window.dispatchEvent(new Event('yp:header-resize'));
    };

    syncHeight();
    const ro = new ResizeObserver(syncHeight);
    ro.observe(el);
    window.addEventListener('resize', syncHeight);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncHeight);
    };
  }, [announcementDismissed, hideAnnouncementRibbon, Boolean(topSlot)]);

  // Mobile-only (< 1024px) 2-phase Smart Header:
  // 1) Near top (0..headerH): glides upward 1:1 glued to the Hero card so the top bar
  //    vanishes FIRST before the Hero expands to fullscreen.
  // 2) Below top: hides on scroll down, smoothly reveals on scroll up.
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const mq = window.matchMedia('(max-width: 1023px)');

    const applyHeaderPosition = () => {
      if (!mq.matches) {
        el.style.transition = '';
        el.style.transform = '';
        isRevealedViaUpScrollRef.current = false;
        return;
      }

      if (mobileMenuOpen) {
        el.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = 'translate3d(0, 0, 0)';
        isRevealedViaUpScrollRef.current = false;
        return;
      }

      const currentY = Math.max(0, window.scrollY);
      const prevY = lastScrollYRef.current;
      const delta = currentY - prevY;
      const headerH = headerHeightRef.current || 64;

      if (currentY <= 2) {
        isRevealedViaUpScrollRef.current = false;
        el.style.transition = 'none';
        el.style.transform = 'translate3d(0, 0, 0)';
        lastScrollYRef.current = currentY;
        return;
      }

      // Phase 1: Directly follow scroll 1:1 while leaving the top of the page
      if (currentY <= headerH && !isRevealedViaUpScrollRef.current) {
        el.style.transition = 'none';
        el.style.transform = `translate3d(0, ${-currentY}px, 0)`;
        lastScrollYRef.current = currentY;
        return;
      }

      // Phase 2: Past header height — hide on scroll down, reveal smoothly on scroll up
      if (delta > 8) {
        isRevealedViaUpScrollRef.current = false;
        el.style.transition = 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = 'translate3d(0, -100%, 0)';
        lastScrollYRef.current = currentY;
      } else if (delta < -10) {
        isRevealedViaUpScrollRef.current = true;
        el.style.transition = 'transform 280ms cubic-bezier(0.22, 1, 0.36, 1)';
        el.style.transform = 'translate3d(0, 0, 0)';
        lastScrollYRef.current = currentY;
      } else if (!isRevealedViaUpScrollRef.current && currentY > headerH) {
        el.style.transition = 'none';
        el.style.transform = 'translate3d(0, -100%, 0)';
      }
    };

    lastScrollYRef.current = Math.max(0, window.scrollY);
    applyHeaderPosition();

    window.addEventListener('scroll', applyHeaderPosition, { passive: true });
    mq.addEventListener('change', applyHeaderPosition);
    return () => {
      window.removeEventListener('scroll', applyHeaderPosition);
      mq.removeEventListener('change', applyHeaderPosition);
    };
  }, [mobileMenuOpen]);

  const handleDismissAnnouncement = () => {
    setAnnouncementDismissed(true);
    try {
      window.sessionStorage.setItem(ANNOUNCEMENT_DISMISSED_KEY, '1');
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
      if (accountDropdownRef.current && !accountDropdownRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formattedPrice = formatRupiah(basePrice);

  const primaryCtaLabel = (() => {
    switch (sessionStatus) {
      case 'unverified':
        return 'Verifikasi OTP';
      case 'pending_payment':
        return 'Lanjut Bayar';
      case 'unpaid':
        return 'Pilih Layanan';
      case 'active':
        return 'Dashboard';
      default:
        return 'Mulai';
    }
  })();

  const accountStatusMeta = (() => {
    switch (sessionStatus) {
      case 'unverified':
        return {
          badge: 'Belum Verifikasi OTP',
          badgeClass: 'bg-[#FFF4E5] text-[#9A5510] border-[#F3D7AD]',
          actionLabel: 'Verifikasi Email OTP',
          ActionIcon: Mail,
        };
      case 'pending_payment':
        return {
          badge: 'Menunggu Pembayaran',
          badgeClass: 'bg-[#FFF4E5] text-[#9A5510] border-[#F3D7AD]',
          actionLabel: 'Lanjutkan Pembayaran',
          ActionIcon: CreditCard,
        };
      case 'unpaid':
        return {
          badge: 'Terverifikasi · Belum Pilih Paket',
          badgeClass: 'bg-[#FAF1ED] text-[#6A2330] border-[#E7CFC6]',
          actionLabel: 'Pilih Layanan & Paket',
          ActionIcon: ShoppingBag,
        };
      case 'active':
        return {
          badge: 'All-in-One Aktif',
          badgeClass: 'bg-[#EFF7F1] text-[#1E5631] border-[#C6E4CD]',
          actionLabel: 'Buka Dashboard App',
          ActionIcon: ExternalLink,
        };
      default:
        return null;
    }
  })();

  const displayName = user?.display_name?.trim() || user?.email?.split('@')[0] || 'Akun Saya';
  const firstName = displayName.split(/\s+/)[0] || displayName;
  const userInitial = displayName.charAt(0).toUpperCase();

  const handlePrimaryCta = () => {
    setMobileMenuOpen(false);
    setServicesOpen(false);
    setAccountOpen(false);
    if (sessionStatus === 'active' && onOpenDashboard) {
      onOpenDashboard();
      return;
    }
    onOpenModal();
  };

  return (
    <header ref={headerRef} className="sticky top-0 z-50 will-change-transform">
      {/* Integrated Slim Status Ribbon (when logged in) OR Editorial Promo Announcement Ribbon */}
      {topSlot ? (
        topSlot
      ) : (
        !hideAnnouncementRibbon &&
        !announcementDismissed && (
          <div className="relative bg-gradient-to-r from-[#3B121B] via-[#5A1D2A] to-[#3B121B] text-[#FAF3EC] py-1.5 pl-3 pr-10 sm:px-12 text-center text-[11px] sm:text-xs font-medium flex items-center justify-center gap-2 border-b border-[#C89B54]/25">
          <span className="truncate">
            <span className="hidden sm:inline">Promo Paket All-in-One mulai </span>
            <span className="sm:hidden">All-in-One mulai </span>
            <strong className="text-[#F8DFB4]">{formattedPrice}</strong>
            <span className="hidden sm:inline"> · Tersedia juga layanan satuan.</span>
          </span>
          <a
            href="/#harga"
            onClick={(e) => {
              e.preventDefault();
              navigateTo('/#harga');
            }}
            className="font-bold text-[#F8DFB4] hover:text-white underline underline-offset-2 shrink-0"
          >
            Lihat Paket
          </a>
          <button
            type="button"
            onClick={handleDismissAnnouncement}
            aria-label="Tutup banner promo"
            title="Tutup banner"
            className="absolute right-2 sm:right-3 top-1/2 -translate-y-1/2 w-6 h-6 rounded-full hover:bg-white/15 text-[#E9D7D2] hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
        )
      )}

      {/* Main Editorial Navigation Bar */}
      <div className="glass-nav relative">
        <div className="relative max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 h-16 sm:h-[74px] flex items-center justify-between gap-4">
          {/* Left: Official YukPlanning SVG Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              setMobileMenuOpen(false);
              setServicesOpen(false);
              navigateTo('/');
            }}
            aria-label="YukPlanning Beranda"
            className="flex items-center group whitespace-nowrap shrink-0 hover:opacity-90 transition-opacity"
          >
            <YukPlanningLogo
              variant="burgundy"
              className="h-9 sm:h-11 w-auto group-hover:scale-[1.02] transition-transform"
            />
          </a>

          {/* Center (True Geometric Center on Desktop): Clean 1-Word Navigation */}
          <nav className="hidden lg:flex items-center gap-8 text-sm font-medium text-[#5E4248] whitespace-nowrap absolute left-1/2 -translate-x-1/2">
            {/* Services Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setServicesOpen((prev) => !prev)}
                className={`inline-flex items-center gap-1.5 py-1.5 px-2 rounded-lg transition-colors cursor-pointer ${
                  servicesOpen ? 'text-[#4A1721] bg-[#F5EAE5]/70' : 'hover:text-[#4A1721]'
                }`}
              >
                <span>Layanan</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    servicesOpen ? 'rotate-180 text-[#6A2330]' : ''
                  }`}
                />
              </button>

              {servicesOpen && (
                <div className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[440px] bg-[#FFFFFF] rounded-2xl border border-[#E6D3C5] shadow-[0_24px_60px_-15px_rgba(59,21,28,0.28)] p-3 animate-fade-in z-[70]">
                  <div className="px-3 pt-1.5 pb-2 flex items-center justify-between border-b border-[#F2E6DF] mb-2">
                    <span className="text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#9A6E4A]">
                      Layanan YukPlanning
                    </span>
                    <a
                      href="/#pengenalan-layanan"
                      onClick={(e) => {
                        e.preventDefault();
                        setServicesOpen(false);
                        navigateTo('/#pengenalan-layanan');
                      }}
                      className="text-[11px] font-semibold text-[#6A2330] hover:underline"
                    >
                      Lihat Semua
                    </a>
                  </div>
                  <div className="space-y-1">
                    {SERVICE_ITEMS.map((item) => {
                      const Icon = item.icon;
                      if (item.isComingSoon) {
                        return (
                          <div
                            key={item.id}
                            className="flex items-start gap-3 p-2.5 rounded-xl opacity-75 cursor-default select-none"
                          >
                            <span
                              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${item.iconBox}`}
                            >
                              <Icon className="w-4 h-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-xs font-bold text-[#3B151C]">
                                  {item.title}
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badgeStyle}`}
                                >
                                  {item.badge}
                                </span>
                              </div>
                              <p className="text-[11.5px] text-[#7A5E64] leading-snug mt-0.5 whitespace-normal">
                                {item.description}
                              </p>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <a
                          key={item.id}
                          href={item.href}
                          onClick={(e) => {
                            e.preventDefault();
                            setServicesOpen(false);
                            navigateTo(item.href);
                          }}
                          className="flex items-start gap-3 p-2.5 rounded-xl hover:bg-[#FAF5F0] transition-colors group"
                        >
                          <span
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${item.iconBox}`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-[#3B151C] group-hover:text-[#6A2330]">
                                {item.title}
                              </span>
                              {item.badge && item.badgeStyle && (
                                <span
                                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${item.badgeStyle}`}
                                >
                                  {item.badge}
                                </span>
                              )}
                            </div>
                            <p className="text-[11.5px] text-[#7A5E64] leading-snug mt-0.5 whitespace-normal">
                              {item.description}
                            </p>
                          </div>
                        </a>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {NAV_LINKS.map((link) => (
              <a
                key={link.label}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  navigateTo(link.href);
                }}
                className="hover:text-[#4A1721] transition-colors py-1"
              >
                {link.label}
              </a>
            ))}
          </nav>

          {/* Right: Clean Auth Link & Rounded-Full Primary Pill */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            {sessionStatus === 'guest' ? (
              <a
                href={AUTH_ROUTES.login}
                onClick={(e) => {
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  setServicesOpen(false);
                  navigateTo(AUTH_ROUTES.login);
                }}
                className="hidden sm:inline-flex items-center px-3 py-2 text-sm font-semibold text-[#5C222D] hover:text-[#341118] transition-colors"
              >
                Masuk
              </a>
            ) : (
              <div ref={accountDropdownRef} className="relative hidden sm:block">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen((prev) => !prev);
                    setServicesOpen(false);
                  }}
                  aria-expanded={accountOpen}
                  aria-haspopup="menu"
                  className="inline-flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-full bg-white/90 hover:bg-white border border-[#E6D4C7] hover:border-[#C89B54] transition-all cursor-pointer shadow-2xs"
                >
                  <span
                    className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 ${
                      sessionStatus === 'active'
                        ? 'bg-[#2A7545] text-white'
                        : 'bg-[#5C1F2B] text-[#F4DDB0]'
                    }`}
                  >
                    {userInitial}
                  </span>
                  <span className="text-xs font-bold text-[#341118] max-w-[96px] truncate">
                    {firstName}
                  </span>
                  <ChevronDown
                    className={`w-3.5 h-3.5 text-[#8A6D74] transition-transform duration-200 ${
                      accountOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {accountOpen && accountStatusMeta && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-2.5 w-[276px] rounded-2xl bg-white border border-[#E7D6C8] shadow-[0_24px_56px_-18px_rgba(45,14,22,0.28)] p-3 z-50 animate-fade-in"
                  >
                    <div className="px-2.5 py-2.5 rounded-xl bg-[#FAF6F1] border border-[#EFE2D8] mb-2">
                      <p className="text-xs font-bold text-[#341118] truncate">{displayName}</p>
                      {user?.email && (
                        <p className="text-[11px] text-[#7A5E64] truncate mt-0.5">{user.email}</p>
                      )}
                      <span
                        className={`inline-flex items-center gap-1 mt-2 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${accountStatusMeta.badgeClass}`}
                      >
                        {sessionStatus === 'pending_payment' && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#D97706] animate-pulse" />
                        )}
                        <span>{accountStatusMeta.badge}</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      onClick={handlePrimaryCta}
                      className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-bold text-[#3B151C] hover:bg-[#FAF1ED] transition-colors cursor-pointer text-left"
                    >
                      <accountStatusMeta.ActionIcon className="w-4 h-4 text-[#6A2330] shrink-0" />
                      <span>{accountStatusMeta.actionLabel}</span>
                    </button>

                    {onLogout && (
                      <div className="mt-1.5 pt-1.5 border-t border-[#F1E5DC]">
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setAccountOpen(false);
                            onLogout();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#8A5A63] hover:text-[#B91C1C] hover:bg-[#FEF2F2] transition-colors cursor-pointer text-left"
                        >
                          <LogOut className="w-4 h-4 shrink-0" />
                          <span>Keluar dari Akun</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              disabled={sessionStatus === 'active' && isOpeningDashboard}
              onClick={handlePrimaryCta}
              className={`px-4 py-2 sm:px-6 sm:py-2.5 text-xs sm:text-sm font-semibold text-white active:scale-98 rounded-full shadow-xs transition-all whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5 ${
                sessionStatus === 'active'
                  ? 'bg-[#2A7545] hover:bg-[#215E37]'
                  : 'animate-shimmer bg-[#5C1F2B] hover:bg-[#46151F] border border-[#C89B54]/35'
              }`}
            >
              {sessionStatus === 'pending_payment' && (
                <span className="w-2 h-2 rounded-full bg-[#FCE9B8] animate-pulse shrink-0" />
              )}
              {sessionStatus === 'active' && !isOpeningDashboard && (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              )}
              {sessionStatus === 'active' && isOpeningDashboard ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin shrink-0" />
              ) : null}
              <span>{primaryCtaLabel}</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Menu"
              className="lg:hidden p-2 text-[#4A1721] hover:bg-[#F3E6E0] rounded-xl transition-colors cursor-pointer shrink-0"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden border-b border-[#E6D3C5] bg-[#FFFDFB]/98 backdrop-blur-md px-5 py-4 space-y-3 animate-fade-in shadow-xl max-h-[82vh] overflow-y-auto">
            {sessionStatus !== 'guest' && accountStatusMeta && (
              <div className="p-3.5 rounded-2xl bg-[#FAF6F1] border border-[#EAE0D7] flex items-center gap-3">
                <span
                  className={`w-10 h-10 rounded-full text-sm font-bold flex items-center justify-center shrink-0 ${
                    sessionStatus === 'active'
                      ? 'bg-[#2A7545] text-white'
                      : 'bg-[#5C1F2B] text-[#F4DDB0]'
                  }`}
                >
                  {userInitial}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#341118] truncate">{displayName}</p>
                  {user?.email && (
                    <p className="text-[11px] text-[#7A5E64] truncate">{user.email}</p>
                  )}
                  <span
                    className={`inline-flex items-center mt-1 text-[10px] font-bold px-2 py-0.5 rounded-full border ${accountStatusMeta.badgeClass}`}
                  >
                    {accountStatusMeta.badge}
                  </span>
                </div>
              </div>
            )}

            <div>
              <div className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A6E4A] px-2 mb-1.5">
                Layanan YukPlanning
              </div>
              <div className="space-y-1">
                {SERVICE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  if (item.isComingSoon) {
                    return (
                      <div
                        key={item.id}
                        className="flex items-center gap-3 p-2.5 rounded-xl opacity-70 select-none"
                      >
                        <span
                          className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${item.iconBox}`}
                        >
                          <Icon className="w-4 h-4" />
                        </span>
                        <div className="min-w-0 flex-1 flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-[#3B151C]">{item.title}</span>
                          <span
                            className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-full border ${item.badgeStyle}`}
                          >
                            {item.badge}
                          </span>
                        </div>
                      </div>
                    );
                  }

                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      onClick={(e) => {
                        e.preventDefault();
                        setMobileMenuOpen(false);
                        navigateTo(item.href);
                      }}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-[#FAF3EC] transition-colors"
                    >
                      <span
                        className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${item.iconBox}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div className="min-w-0 flex-1 flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-bold text-[#3B151C]">{item.title}</span>
                        {item.badge && item.badgeStyle && (
                          <span
                            className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-full border ${item.badgeStyle}`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-[#F0E3DC] pt-2 space-y-1">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    navigateTo(link.href);
                  }}
                  className="block py-2 px-3 text-sm font-medium text-[#4A2028] hover:bg-[#FAF2EC] rounded-xl transition-colors"
                >
                  {link.label}
                </a>
              ))}
            </div>

            <div className="pt-3 border-t border-[#EFE0DB] space-y-2.5">
              {sessionStatus === 'guest' ? (
                <div className="grid grid-cols-2 gap-2.5">
                  <a
                    href={AUTH_ROUTES.login}
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileMenuOpen(false);
                      navigateTo(AUTH_ROUTES.login);
                    }}
                    className="py-2.5 text-xs font-bold text-[#5C222D] bg-[#FAF2EC] border border-[#E6CFC5] rounded-full flex items-center justify-center"
                  >
                    Masuk
                  </a>
                  <a
                    href={AUTH_ROUTES.register}
                    onClick={(e) => {
                      e.preventDefault();
                      setMobileMenuOpen(false);
                      navigateTo(AUTH_ROUTES.register);
                    }}
                    className="py-2.5 text-xs font-bold text-white bg-[#5C1F2B] rounded-full flex items-center justify-center"
                  >
                    Daftar Akun
                  </a>
                </div>
              ) : (
                onLogout && (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onLogout();
                    }}
                    className="w-full py-2.5 text-xs font-bold text-[#8A5A63] hover:text-[#B91C1C] bg-[#FAF2EC] border border-[#E6CFC5] rounded-full flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar dari Akun</span>
                  </button>
                )
              )}

              {SUPPORT_WHATSAPP && (
                <a
                  href={`https://wa.me/${SUPPORT_WHATSAPP.replace(/[^0-9]/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 text-xs font-semibold text-[#6A4E55] hover:text-[#3B151C] flex items-center justify-center"
                >
                  Butuh Bantuan? Chat WhatsApp
                </a>
              )}
            </div>
          </div>
        )}

        {/* Hairline Champagne Gold Scroll Reading Progress */}
        <div className="absolute bottom-0 inset-x-0">
          <ScrollProgressBar />
        </div>
      </div>
    </header>
  );
};
