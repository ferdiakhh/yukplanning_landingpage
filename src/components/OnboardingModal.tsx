import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  X,
  ExternalLink,
  Loader2,
  ShieldCheck,
  CreditCard,
  Mail,
  Tag,
  Lock,
  Eye,
  EyeOff,
  RefreshCw,
  LogOut,
  MessageCircle,
  Edit3,
  Clock,
  KeyRound,
} from 'lucide-react';
import {
  API_BASE_URL,
  DASHBOARD_URL as DEFAULT_DASHBOARD_URL,
  SUPPORT_WHATSAPP,
} from '../config/env';

interface OnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTarget?: number;
  initialPlan?: string;
  supportWhatsapp?: string;
}

interface AuthUser {
  id: string;
  email: string;
  display_name: string;
  phone_number: string;
  is_email_verified: boolean;
  is_lifetime_active: boolean;
  has_active_access: boolean;
}

interface StoredSession {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
}

interface CheckoutData {
  order_id: string;
  invoice_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  amount: number;
  original_amount?: number;
  discount_amount?: number;
  promo_code?: string | null;
  status: string;
  payment_url: string;
  snap_token?: string;
  midtrans_client_key?: string;
  is_production?: boolean;
  is_simulator_mode: boolean;
  expires_at: string;
}

interface OrderStatusData {
  order_id: string;
  invoice_number: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  amount: number;
  original_amount?: number;
  discount_amount?: number;
  promo_code?: string | null;
  status: string;
  payment_url: string;
  snap_token?: string;
  payment_type?: string;
  is_simulator_mode: boolean;
  paid_at?: string;
  dashboard_url: string;
  expires_at: string;
}

interface MyOrderResponse {
  is_lifetime_active: boolean;
  has_active_access: boolean;
  active_order?: OrderStatusData | null;
}

interface AppliedPromoData {
  code: string;
  description: string;
  original_amount: number;
  discount_amount: number;
  final_amount: number;
}

type ModalStep = 'auth' | 'forgot_password' | 'verify_otp' | 'activate' | 'waiting_payment' | 'paid';

const SESSION_STORAGE_KEY = 'yp_lp_onboarding_session_v1';

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

function loadStoredSession(): StoredSession | null {
  try {
    const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as StoredSession;
    if (parsed?.accessToken && parsed?.user?.email) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function saveStoredSession(session: StoredSession | null): void {
  try {
    if (!session) {
      window.localStorage.removeItem(SESSION_STORAGE_KEY);
    } else {
      window.localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(session));
    }
  } catch {
    // Ignore storage quota / private mode errors
  }
}

function extractApiError(json: Record<string, unknown> | null, fallback: string): string {
  if (!json) return fallback;
  if (Array.isArray(json.errors) && json.errors.length > 0) {
    return json.errors.map(String).join(', ');
  }
  if (typeof json.message === 'string' && json.message.trim()) {
    return json.message;
  }
  return fallback;
}

declare global {
  interface Window {
    snap?: {
      pay: (
        snapToken: string,
        options?: {
          onSuccess?: (result: unknown) => void;
          onPending?: (result: unknown) => void;
          onError?: (result: unknown) => void;
          onClose?: () => void;
        }
      ) => void;
    };
  }
}

function ensureMidtransSnapScript(clientKey: string, isProduction: boolean): Promise<boolean> {
  return new Promise((resolve) => {
    if (window.snap) {
      resolve(true);
      return;
    }

    const existingScript = document.getElementById('midtrans-snap-script') as HTMLScriptElement | null;
    if (existingScript) {
      existingScript.addEventListener('load', () => resolve(Boolean(window.snap)));
      existingScript.addEventListener('error', () => resolve(false));
      return;
    }

    const script = document.createElement('script');
    script.id = 'midtrans-snap-script';
    script.src = isProduction
      ? 'https://app.midtrans.com/snap/snap.js'
      : 'https://app.sandbox.midtrans.com/snap/snap.js';
    script.setAttribute('data-client-key', clientKey);
    script.async = true;
    script.onload = () => resolve(Boolean(window.snap));
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onClose,
  supportWhatsapp,
}) => {
  const [step, setStep] = useState<ModalStep>('auth');
  const [authTab, setAuthTab] = useState<'register' | 'login'>('register');

  // Session state
  const [session, setSession] = useState<StoredSession | null>(null);
  const [isRestoringSession, setIsRestoringSession] = useState(false);

  // Auth form fields
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // OTP verification fields
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState('');

  // Forgot password fields
  const [forgotStage, setForgotStage] = useState<'request' | 'confirm'>('request');
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotOtp, setForgotOtp] = useState('');
  const [forgotNewPassword, setForgotNewPassword] = useState('');
  const [forgotConfirmPassword, setForgotConfirmPassword] = useState('');

  // Payment & activation state
  const [basePrice, setBasePrice] = useState<number>(40000);
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromoData | null>(null);
  const [promoError, setPromoError] = useState('');
  const [isValidatingPromo, setIsValidatingPromo] = useState(false);

  const [checkoutData, setCheckoutData] = useState<CheckoutData | null>(null);
  const [pendingOrder, setPendingOrder] = useState<OrderStatusData | null>(null);
  const [paidOrder, setPaidOrder] = useState<OrderStatusData | null>(null);

  // UI feedback
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [isOpeningDashboard, setIsOpeningDashboard] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  // Countdown timer for OTP resend
  useEffect(() => {
    if (resendCooldown <= 0) return;
    const t = setInterval(() => {
      setResendCooldown((prev) => (prev > 1 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(t);
  }, [resendCooldown]);

  const clearSession = useCallback(() => {
    saveStoredSession(null);
    setSession(null);
    setCheckoutData(null);
    setPendingOrder(null);
    setPaidOrder(null);
    setOtpCode('');
    setIsEditingEmail(false);
    setErrorMessage('');
    setInfoMessage('');
    setStep('auth');
  }, []);

  // Helper authenticated fetch with automatic 401 token refresh
  const authFetch = useCallback(
    async (
      path: string,
      init: RequestInit = {},
      overrideSession?: StoredSession | null
    ): Promise<{ res: Response; activeSession: StoredSession | null }> => {
      const current = overrideSession ?? session;
      if (!current) {
        throw new Error('Sesi autentikasi tidak ditemukan');
      }

      const doFetch = (token: string) =>
        fetch(`${API_BASE_URL}${path}`, {
          ...init,
          headers: {
            'Content-Type': 'application/json',
            ...(init.headers || {}),
            Authorization: `Bearer ${token}`,
          },
        });

      let res = await doFetch(current.accessToken);
      if (res.status === 401 && current.refreshToken) {
        try {
          const refreshRes = await fetch(`${API_BASE_URL}/auth/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ refresh_token: current.refreshToken }),
          });
          if (refreshRes.ok) {
            const refreshJson = await refreshRes.json();
            if (refreshJson?.data?.access_token && refreshJson?.data?.user) {
              const refreshed: StoredSession = {
                accessToken: refreshJson.data.access_token,
                refreshToken: refreshJson.data.refresh_token || current.refreshToken,
                user: refreshJson.data.user as AuthUser,
              };
              setSession(refreshed);
              saveStoredSession(refreshed);
              res = await doFetch(refreshed.accessToken);
              return { res, activeSession: refreshed };
            }
          }
        } catch {
          // Fallback to clearing session below
        }
        clearSession();
        return { res, activeSession: null };
      }

      return { res, activeSession: current };
    },
    [session, clearSession]
  );

  // Sync user's latest payment order & lifetime access status
  const syncMyOrder = useCallback(
    async (
      overrideSession?: StoredSession | null,
      options?: { silent?: boolean }
    ): Promise<MyOrderResponse | null> => {
      const active = overrideSession ?? session;
      if (!active) return null;

      if (!options?.silent) {
        setIsCheckingStatus(true);
      }
      try {
        const { res, activeSession } = await authFetch('/payments/my-order', { method: 'GET' }, active);
        if (!res.ok || !activeSession) return null;
        const json = await res.json();
        const data = json?.data as MyOrderResponse | undefined;
        if (!data) return null;

        if (data.has_active_access || data.is_lifetime_active) {
          const updatedSession: StoredSession = {
            ...activeSession,
            user: {
              ...activeSession.user,
              is_lifetime_active: data.is_lifetime_active,
              has_active_access: true,
            },
          };
          setSession(updatedSession);
          saveStoredSession(updatedSession);
          if (data.active_order && data.active_order.status === 'PAID') {
            setPaidOrder(data.active_order);
          }
          setPendingOrder(null);
          setStep('paid');
          return data;
        }

        const latest = data.active_order ?? null;
        if (latest && latest.status === 'PENDING') {
          setPendingOrder(latest);
        } else {
          setPendingOrder(null);
          if (step === 'waiting_payment' && latest && (latest.status === 'EXPIRED' || latest.status === 'FAILED')) {
            setErrorMessage(
              `Sesi pembayaran sebelumnya berakhir atau dibatalkan (${latest.status}). Anda dapat membuat sesi baru di bawah.`
            );
            setStep('activate');
          }
        }
        return data;
      } catch {
        return null;
      } finally {
        if (!options?.silent) {
          setIsCheckingStatus(false);
        }
      }
    },
    [session, authFetch, step]
  );

  // Fetch dynamic price + restore session whenever modal opens
  useEffect(() => {
    if (!isOpen) return;
    let active = true;

    fetch(`${API_BASE_URL}/public/app-config`)
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (!active || !json?.data) return;
        if (typeof json.data.lifetime_price_idr === 'number') {
          setBasePrice(json.data.lifetime_price_idr);
        }
      })
      .catch(() => {});

    const stored = loadStoredSession();
    if (stored) {
      setIsRestoringSession(true);
      setSession(stored);
      (async () => {
        try {
          const { res, activeSession } = await authFetch('/auth/me', { method: 'GET' }, stored);
          if (!active) return;
          if (!res.ok || !activeSession) {
            clearSession();
            return;
          }
          const json = await res.json();
          const freshUser = json?.data as AuthUser | undefined;
          if (!freshUser) {
            clearSession();
            return;
          }
          const updated: StoredSession = { ...activeSession, user: freshUser };
          setSession(updated);
          saveStoredSession(updated);

          if (!freshUser.is_email_verified) {
            setStep('verify_otp');
          } else if (freshUser.has_active_access || freshUser.is_lifetime_active) {
            await syncMyOrder(updated, { silent: true });
            setStep('paid');
          } else {
            const orderState = await syncMyOrder(updated, { silent: true });
            if (!active) return;
            if (orderState?.has_active_access) {
              setStep('paid');
            } else {
              setStep('activate');
            }
          }
        } catch {
          if (active) clearSession();
        } finally {
          if (active) setIsRestoringSession(false);
        }
      })();
    }

    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  // Poll status every 2.5s while waiting_payment or when a pendingOrder exists on activate step
  useEffect(() => {
    if (!isOpen || !session) return;
    const shouldPoll =
      step === 'waiting_payment' || (step === 'activate' && Boolean(pendingOrder));
    if (!shouldPoll) return;

    const timer = setInterval(() => {
      void syncMyOrder(session, { silent: true });
    }, 2500);

    return () => clearInterval(timer);
  }, [isOpen, session, step, pendingOrder, syncMyOrder]);

  if (!isOpen) return null;

  const launchMidtransPayment = async (
    target: Pick<CheckoutData, 'payment_url' | 'snap_token' | 'midtrans_client_key' | 'is_production' | 'is_simulator_mode'>
  ) => {
    if (
      !target.is_simulator_mode &&
      target.snap_token &&
      target.midtrans_client_key
    ) {
      const snapReady = await ensureMidtransSnapScript(
        target.midtrans_client_key,
        Boolean(target.is_production)
      );
      if (snapReady && window.snap) {
        window.snap.pay(target.snap_token, {
          onSuccess: () => void syncMyOrder(session),
          onPending: () => void syncMyOrder(session),
          onError: () => void syncMyOrder(session),
          onClose: () => void syncMyOrder(session),
        });
        return;
      }
    }

    window.open(target.payment_url, '_blank', 'noopener,noreferrer');
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (password.length < 8 || !/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMessage('Password minimal 8 karakter dan wajib mengandung kombinasi huruf & angka.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Konfirmasi password tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          display_name: customerName.trim(),
          email: customerEmail.trim(),
          phone_number: customerPhone.trim(),
          password,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.data?.access_token) {
        setErrorMessage(extractApiError(json, 'Gagal mendaftarkan akun baru.'));
        return;
      }

      const newSession: StoredSession = {
        accessToken: json.data.access_token,
        refreshToken: json.data.refresh_token,
        user: json.data.user as AuthUser,
      };
      setSession(newSession);
      saveStoredSession(newSession);
      setOtpCode('');
      setResendCooldown(60);
      setInfoMessage(`Kode OTP 6 digit telah dikirim ke ${newSession.user.email}.`);
      setStep('verify_otp');
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server YukPlanning saat ini.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: customerEmail.trim(),
          password,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json?.data?.access_token) {
        setErrorMessage(extractApiError(json, 'Email atau password salah.'));
        return;
      }

      const loggedSession: StoredSession = {
        accessToken: json.data.access_token,
        refreshToken: json.data.refresh_token,
        user: json.data.user as AuthUser,
      };
      setSession(loggedSession);
      saveStoredSession(loggedSession);

      if (!loggedSession.user.is_email_verified) {
        setStep('verify_otp');
        return;
      }

      if (loggedSession.user.has_active_access || loggedSession.user.is_lifetime_active) {
        await syncMyOrder(loggedSession, { silent: true });
        setStep('paid');
        return;
      }

      const orderState = await syncMyOrder(loggedSession, { silent: true });
      if (orderState?.has_active_access) {
        setStep('paid');
      } else {
        setStep('activate');
      }
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server YukPlanning saat ini.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const { res, activeSession } = await authFetch('/auth/verify-email', {
        method: 'POST',
        body: JSON.stringify({ code: otpCode.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json?.data || !activeSession) {
        setErrorMessage(extractApiError(json, 'Kode OTP tidak valid.'));
        return;
      }

      const verifiedUser = json.data as AuthUser;
      const updated: StoredSession = { ...activeSession, user: verifiedUser };
      setSession(updated);
      saveStoredSession(updated);

      if (verifiedUser.has_active_access || verifiedUser.is_lifetime_active) {
        setStep('paid');
      } else {
        await syncMyOrder(updated, { silent: true });
        setStep('activate');
      }
    } catch {
      setErrorMessage('Gagal memverifikasi kode OTP. Coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResendOtp = async () => {
    if (!session || resendCooldown > 0) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const { res } = await authFetch('/auth/resend-verification-otp', {
        method: 'POST',
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMessage(extractApiError(json, 'Gagal mengirim ulang kode OTP.'));
        return;
      }
      const cooldown = Number(json?.data?.cooldown_seconds) || 60;
      setResendCooldown(cooldown);
      setInfoMessage(`Kode OTP baru telah dikirim ke ${session.user.email}.`);
    } catch {
      setErrorMessage('Gagal mengirim ulang kode OTP.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdatePendingEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!session) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const { res } = await authFetch('/auth/pending-email', {
        method: 'PUT',
        body: JSON.stringify({ new_email: newEmailInput.trim() }),
      });
      const json = await res.json();
      if (!res.ok || !json?.data?.access_token) {
        setErrorMessage(extractApiError(json, 'Gagal memperbarui alamat email.'));
        return;
      }
      const updated: StoredSession = {
        accessToken: json.data.access_token,
        refreshToken: json.data.refresh_token,
        user: json.data.user as AuthUser,
      };
      setSession(updated);
      saveStoredSession(updated);
      setIsEditingEmail(false);
      setNewEmailInput('');
      setOtpCode('');
      setResendCooldown(60);
      setInfoMessage(`Email diperbarui ke ${updated.user.email} dan kode OTP baru telah dikirim.`);
    } catch {
      setErrorMessage('Gagal memperbarui alamat email.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPasswordRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMessage(extractApiError(json, 'Gagal mengirim OTP reset password.'));
        return;
      }
      setForgotStage('confirm');
      setResendCooldown(60);
      setInfoMessage('Jika email terdaftar, kode OTP 6 digit telah dikirim ke inbox Anda.');
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleResetPasswordConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    setInfoMessage('');

    if (
      forgotNewPassword.length < 8 ||
      !/[a-zA-Z]/.test(forgotNewPassword) ||
      !/[0-9]/.test(forgotNewPassword)
    ) {
      setErrorMessage('Password baru minimal 8 karakter dan wajib mengandung huruf & angka.');
      return;
    }
    if (forgotNewPassword !== forgotConfirmPassword) {
      setErrorMessage('Konfirmasi password baru tidak cocok.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`${API_BASE_URL}/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: forgotEmail.trim(),
          code: forgotOtp.trim(),
          new_password: forgotNewPassword,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setErrorMessage(extractApiError(json, 'Gagal mengatur ulang password.'));
        return;
      }

      setCustomerEmail(forgotEmail.trim());
      setPassword('');
      setAuthTab('login');
      setForgotStage('request');
      setForgotOtp('');
      setForgotNewPassword('');
      setForgotConfirmPassword('');
      setInfoMessage('Password berhasil diubah! Silakan masuk menggunakan password baru Anda.');
      setStep('auth');
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApplyPromo = async () => {
    const code = promoInput.trim().toUpperCase();
    if (!code) return;
    setPromoError('');
    setIsValidatingPromo(true);
    try {
      const res = await fetch(`${API_BASE_URL}/payments/validate-promo`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const json = await res.json();
      if (!res.ok || !json.data) {
        setAppliedPromo(null);
        setPromoError(json.message || 'Kode promo tidak valid');
        return;
      }
      setAppliedPromo(json.data as AppliedPromoData);
      setPromoInput(json.data.code);
    } catch {
      setPromoError('Gagal memvalidasi kode promo');
    } finally {
      setIsValidatingPromo(false);
    }
  };

  const handleCreateCheckout = async (forceNew = false) => {
    if (!session) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);

    try {
      const { res } = await authFetch('/payments/checkout', {
        method: 'POST',
        body: JSON.stringify({
          client_platform: 'web',
          ...(appliedPromo ? { promo_code: appliedPromo.code } : {}),
          force_new: forceNew,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.data) {
        setErrorMessage(extractApiError(json, 'Gagal membuat sesi pembayaran'));
        return;
      }

      const data = json.data as CheckoutData;
      setCheckoutData(data);

      if (data.status === 'PAID') {
        await syncMyOrder(session);
        setStep('paid');
        return;
      }

      setPendingOrder({
        order_id: data.order_id,
        invoice_number: data.invoice_number,
        customer_name: data.customer_name,
        customer_email: data.customer_email,
        customer_phone: data.customer_phone,
        amount: data.amount,
        original_amount: data.original_amount,
        discount_amount: data.discount_amount,
        promo_code: data.promo_code,
        status: data.status,
        payment_url: data.payment_url,
        snap_token: data.snap_token,
        is_simulator_mode: data.is_simulator_mode,
        dashboard_url: DEFAULT_DASHBOARD_URL,
        expires_at: data.expires_at,
      });

      setStep('waiting_payment');
      await launchMidtransPayment(data);
    } catch {
      setErrorMessage('Tidak dapat terhubung ke server pembayaran Midtrans/API saat ini.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancelPendingOrder = async (invoiceNumber: string) => {
    if (!session) return;
    setErrorMessage('');
    setInfoMessage('');
    setIsSubmitting(true);
    try {
      const { res } = await authFetch(
        `/payments/orders/${encodeURIComponent(invoiceNumber)}/cancel`,
        { method: 'POST' }
      );
      const json = await res.json();
      if (!res.ok) {
        setErrorMessage(extractApiError(json, 'Gagal membatalkan sesi pembayaran.'));
        await syncMyOrder(session, { silent: true });
        return;
      }
      setPendingOrder(null);
      setCheckoutData(null);
      setInfoMessage('Sesi pembayaran sebelumnya telah dibatalkan. Anda bisa membuat sesi baru.');
      setStep('activate');
    } catch {
      setErrorMessage('Gagal menghubungi server untuk membatalkan transaksi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDashboard = async () => {
    const rawDashboardUrl = (paidOrder?.dashboard_url || DEFAULT_DASHBOARD_URL).replace(/\/$/, '');
    const emailFallback = session?.user.email || paidOrder?.customer_email || '';
    const fallbackUrl = emailFallback
      ? `${rawDashboardUrl}/?email=${encodeURIComponent(emailFallback)}`
      : rawDashboardUrl;

    if (!session) {
      window.location.href = fallbackUrl;
      return;
    }

    setIsOpeningDashboard(true);
    try {
      const { res } = await authFetch('/auth/dashboard-handoff', { method: 'POST' });
      const json = await res.json();
      if (res.ok && json?.data?.code) {
        window.location.href = `${rawDashboardUrl}/?handoff=${encodeURIComponent(json.data.code)}`;
        return;
      }
    } catch {
      // Fallback ke halaman login dengan email terisi otomatis
    } finally {
      setIsOpeningDashboard(false);
    }
    window.location.href = fallbackUrl;
  };

  const finalPayableAmount = appliedPromo ? appliedPromo.final_amount : basePrice;
  const formattedFinalPayable = formatRupiah(finalPayableAmount);

  const cleanWaPhone = (supportWhatsapp || SUPPORT_WHATSAPP || '').replace(/[^0-9]/g, '');
  const activeInvoice = checkoutData?.invoice_number || pendingOrder?.invoice_number || '';
  const waHelpText = encodeURIComponent(
    `Halo Tim YukPlanning, saya butuh bantuan aktivasi/pembayaran untuk email ${
      session?.user.email || customerEmail || '-'
    }${activeInvoice ? ` (Invoice: ${activeInvoice})` : ''}.`
  );
  const waHelpUrl = cleanWaPhone ? `https://wa.me/${cleanWaPhone}?text=${waHelpText}` : '';

  const stepIndex =
    step === 'auth' || step === 'forgot_password'
      ? 1
      : step === 'verify_otp'
        ? 2
        : step === 'paid'
          ? 3
          : 3;

  return (
    <div className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full border border-[#EEDBD7] shadow-2xl overflow-hidden relative animate-fade-in max-h-[92vh] flex flex-col my-auto">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup modal"
          className="absolute top-4 right-4 sm:top-5 sm:right-5 w-8 h-8 rounded-full bg-[#FAF4F2] text-[#7D5A61] hover:text-[#3B151C] flex items-center justify-center transition-colors cursor-pointer z-10"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Step Indicator Header */}
        {!isRestoringSession && step !== 'forgot_password' && (
          <div className="px-5 sm:px-8 pt-5 pb-3 border-b border-[#F3E6E3] bg-[#FDF9F8]">
            <div className="flex items-center gap-2 text-[11px] font-semibold">
              {[
                { num: 1, label: 'Buat Akun' },
                { num: 2, label: 'Verifikasi OTP' },
                { num: 3, label: 'Aktivasi Lifetime' },
              ].map((item, idx) => {
                const isDone =
                  (item.num === 1 && Boolean(session)) ||
                  (item.num === 2 && Boolean(session?.user.is_email_verified)) ||
                  (item.num === 3 && step === 'paid');
                const isCurrent = stepIndex === item.num && !isDone;
                return (
                  <React.Fragment key={item.num}>
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                          isDone
                            ? 'bg-[#2A7545] text-white'
                            : isCurrent
                              ? 'bg-[#6A2330] text-white'
                              : 'bg-[#EDE0DD] text-[#8C6B72]'
                        }`}
                      >
                        {isDone ? '✓' : item.num}
                      </span>
                      <span
                        className={
                          isCurrent || isDone ? 'text-[#3B151C]' : 'text-[#9A7A81]'
                        }
                      >
                        {item.label}
                      </span>
                    </div>
                    {idx < 2 && <div className="flex-1 h-px bg-[#E6D4D0]" />}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        )}

        {isRestoringSession ? (
          <div className="p-10 text-center">
            <Loader2 className="w-8 h-8 animate-spin text-[#6A2330] mx-auto mb-3" />
            <p className="text-xs font-semibold text-[#7A5A62]">
              Memulihkan sesi akun &amp; status pembayaran Anda...
            </p>
          </div>
        ) : (
          <div className="p-5 sm:p-8 overflow-y-auto">
            {/* Shared Error & Info Banners */}
            {errorMessage && (
              <div className="mb-4 p-3.5 rounded-xl bg-[#FFF0F2] border border-[#F5CCD3] text-xs text-[#A63A4B] font-medium">
                ⚠️ {errorMessage}
              </div>
            )}
            {infoMessage && (
              <div className="mb-4 p-3.5 rounded-xl bg-[#EBF5E9] border border-[#C5E3BF] text-xs text-[#23633A] font-medium">
                ✓ {infoMessage}
              </div>
            )}

            {/* ==================== STEP 1: REGISTER / LOGIN ==================== */}
            {step === 'auth' && (
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9E5564] bg-[#FFF0F2] px-3 py-1 rounded-full border border-[#F5CCD3] mb-2">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Langkah 1 • Akun Pribadi Anda</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#3B151C] mb-1">
                  {authTab === 'register'
                    ? 'Buat Akun YukPlanning Dulu'
                    : 'Masuk ke Akun Anda'}
                </h3>
                <p className="text-xs text-[#7A5A62] mb-4">
                  {authTab === 'register'
                    ? 'Buat akun dengan password pilihan Anda sendiri dan verifikasi email via OTP sebelum melakukan pembayaran.'
                    : 'Masuk untuk melanjutkan verifikasi OTP, menyelesaikan pembayaran tertunda, atau membuka Dashboard.'}
                </p>

                {/* Tab Switcher */}
                <div className="grid grid-cols-2 p-1 bg-[#FAF4F2] rounded-xl border border-[#EFE0DB] mb-5">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('register');
                      setErrorMessage('');
                      setInfoMessage('');
                    }}
                    className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      authTab === 'register'
                        ? 'bg-white text-[#6A2330] shadow-xs'
                        : 'text-[#7A5A62] hover:text-[#3B151C]'
                    }`}
                  >
                    Daftar Akun Baru
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthTab('login');
                      setErrorMessage('');
                      setInfoMessage('');
                    }}
                    className={`py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      authTab === 'login'
                        ? 'bg-white text-[#6A2330] shadow-xs'
                        : 'text-[#7A5A62] hover:text-[#3B151C]'
                    }`}
                  >
                    Sudah Punya Akun? Masuk
                  </button>
                </div>

                {authTab === 'register' ? (
                  <form onSubmit={handleRegister} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#5C222D] mb-1">
                        Nama Lengkap Anda
                      </label>
                      <input
                        type="text"
                        required
                        minLength={2}
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Contoh: Andi Pratama"
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#5C222D] mb-1">
                        Alamat Email Aktif
                      </label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="nama@email.com"
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                      />
                      <p className="text-[11px] text-[#9A7A81] mt-1">
                        Kami akan mengirim kode OTP 6 digit ke email ini untuk memastikan tidak ada salah ketik.
                      </p>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#5C222D] mb-1">
                        Nomor WhatsApp Aktif
                      </label>
                      <input
                        type="tel"
                        required
                        minLength={8}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="0812xxxxxxxx"
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#5C222D] mb-1">
                          Buat Password
                        </label>
                        <div className="relative">
                          <input
                            type={showPassword ? 'text' : 'password'}
                            required
                            minLength={8}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Min. 8 karakter (huruf & angka)"
                            className="w-full px-3.5 pr-9 py-2.5 text-xs sm:text-sm border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9A7A81] hover:text-[#3B151C] cursor-pointer"
                          >
                            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-[#5C222D] mb-1">
                          Konfirmasi Password
                        </label>
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={8}
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Ulangi password"
                          className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full mt-2 py-3.5 text-xs sm:text-sm font-bold text-white bg-[#6A2330] hover:bg-[#541B26] disabled:opacity-60 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Mendaftarkan &amp; Mengirim OTP...</span>
                        </>
                      ) : (
                        <>
                          <span>Daftar &amp; Kirim Kode OTP Email</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-center gap-1.5 text-[11px] text-[#8C6B72] pt-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#4F7A43]" />
                      <span>Gratis buat akun • Pembayaran {formatRupiah(basePrice)} dilakukan setelah email terverifikasi</span>
                    </div>
                  </form>
                ) : (
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#5C222D] mb-1">
                        Email Terdaftar
                      </label>
                      <input
                        type="email"
                        required
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="nama@email.com"
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-xs font-semibold text-[#5C222D]">
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => {
                            setForgotEmail(customerEmail);
                            setForgotStage('request');
                            setErrorMessage('');
                            setInfoMessage('');
                            setStep('forgot_password');
                          }}
                          className="text-[11px] font-semibold text-[#6A2330] hover:underline cursor-pointer"
                        >
                          Lupa Password?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Masukkan password Anda"
                          className="w-full px-3.5 pr-9 py-2.5 text-xs sm:text-sm border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#9A7A81] hover:text-[#3B151C] cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 text-xs sm:text-sm font-bold text-white bg-[#6A2330] hover:bg-[#541B26] disabled:opacity-60 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Memverifikasi Akun...</span>
                        </>
                      ) : (
                        <>
                          <Lock className="w-4 h-4" />
                          <span>Masuk &amp; Lanjutkan</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* ==================== FORGOT PASSWORD ==================== */}
            {step === 'forgot_password' && (
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#9E5564] bg-[#FFF0F2] px-3 py-1 rounded-full border border-[#F5CCD3] mb-2">
                  <KeyRound className="w-3.5 h-3.5" />
                  <span>Reset Password Mandiri</span>
                </div>
                <h3 className="text-xl font-serif font-bold text-[#3B151C] mb-1">
                  Atur Ulang Password Anda
                </h3>
                <p className="text-xs text-[#7A5A62] mb-5">
                  {forgotStage === 'request'
                    ? 'Masukkan email terdaftar Anda. Kami akan mengirimkan kode OTP 6 digit untuk membuat password baru.'
                    : `Masukkan kode OTP 6 digit yang dikirim ke ${forgotEmail} beserta password baru Anda.`}
                </p>

                {forgotStage === 'request' ? (
                  <form onSubmit={handleForgotPasswordRequest} className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#5C222D] mb-1">
                        Email Terdaftar
                      </label>
                      <input
                        type="email"
                        required
                        value={forgotEmail}
                        onChange={(e) => setForgotEmail(e.target.value)}
                        placeholder="nama@email.com"
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="w-full py-3.5 text-xs sm:text-sm font-bold text-white bg-[#6A2330] hover:bg-[#541B26] disabled:opacity-60 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                      <span>Kirim Kode OTP Reset Password</span>
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleResetPasswordConfirm} className="space-y-3.5">
                    <div>
                      <label className="block text-xs font-semibold text-[#5C222D] mb-1">
                        Kode OTP 6 Digit
                      </label>
                      <input
                        type="text"
                        inputMode="numeric"
                        maxLength={6}
                        required
                        value={forgotOtp}
                        onChange={(e) => setForgotOtp(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                        placeholder="123456"
                        className="w-full px-3.5 py-2.5 text-center text-lg font-mono tracking-[0.35em] font-bold border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C222D] mb-1">
                        Password Baru (Min. 8 karakter, huruf &amp; angka)
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={forgotNewPassword}
                        onChange={(e) => setForgotNewPassword(e.target.value)}
                        placeholder="Password baru Anda"
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#5C222D] mb-1">
                        Konfirmasi Password Baru
                      </label>
                      <input
                        type="password"
                        required
                        minLength={8}
                        value={forgotConfirmPassword}
                        onChange={(e) => setForgotConfirmPassword(e.target.value)}
                        placeholder="Ulangi password baru"
                        className="w-full px-3.5 py-2.5 text-xs sm:text-sm border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isSubmitting || forgotOtp.length !== 6}
                      className="w-full py-3.5 text-xs sm:text-sm font-bold text-white bg-[#6A2330] hover:bg-[#541B26] disabled:opacity-60 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
                      <span>Simpan Password Baru</span>
                    </button>
                  </form>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setErrorMessage('');
                    setInfoMessage('');
                    setAuthTab('login');
                    setStep('auth');
                  }}
                  className="w-full mt-3 py-2 text-xs font-semibold text-[#7A5A62] hover:text-[#3B151C] cursor-pointer"
                >
                  ← Kembali ke Halaman Masuk
                </button>
              </div>
            )}

            {/* ==================== STEP 2: VERIFY EMAIL OTP ==================== */}
            {step === 'verify_otp' && session && (
              <div className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#FFF0F2] text-[#6A2330] flex items-center justify-center mx-auto mb-3 border border-[#F5CCD3]">
                  <Mail className="w-7 h-7" />
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#3B151C] mb-1">
                  Verifikasi Alamat Email Anda
                </h3>
                <p className="text-xs text-[#7A5A62] mb-5">
                  Masukkan kode OTP 6 digit yang telah kami kirim ke{' '}
                  <strong className="text-[#3B151C]">{session.user.email}</strong> (periksa juga folder Spam/Promosi).
                </p>

                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value.replace(/[^0-9]/g, '').slice(0, 6))}
                    placeholder="• • • • • •"
                    className="w-full py-3.5 px-4 text-center text-2xl font-mono font-extrabold tracking-[0.4em] text-[#6A2330] border-2 border-[#DEC2C6] rounded-2xl focus:outline-none focus:border-[#6A2330]"
                  />

                  <button
                    type="submit"
                    disabled={isSubmitting || otpCode.length !== 6}
                    className="w-full py-3.5 text-xs sm:text-sm font-bold text-white bg-[#6A2330] hover:bg-[#541B26] disabled:opacity-60 rounded-xl shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Memverifikasi...</span>
                      </>
                    ) : (
                      <>
                        <ShieldCheck className="w-4 h-4" />
                        <span>Verifikasi &amp; Lanjut ke Pembayaran</span>
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    disabled={resendCooldown > 0 || isSubmitting}
                    onClick={handleResendOtp}
                    className="font-semibold text-[#6A2330] hover:underline disabled:text-[#9A7A81] disabled:no-underline cursor-pointer"
                  >
                    {resendCooldown > 0
                      ? `Kirim ulang dalam ${resendCooldown}d`
                      : 'Kirim Ulang Kode OTP'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditingEmail((prev) => !prev);
                      setNewEmailInput(session.user.email);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[#7A5A62] hover:text-[#3B151C] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Salah ketik email?</span>
                  </button>
                </div>

                {isEditingEmail && (
                  <form
                    onSubmit={handleUpdatePendingEmail}
                    className="mt-4 p-3.5 bg-[#FAF5F2] rounded-2xl border border-[#EFE0DB] text-left space-y-2.5"
                  >
                    <label className="block text-xs font-semibold text-[#5C222D]">
                      Masukkan Email yang Benar
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="email"
                        required
                        value={newEmailInput}
                        onChange={(e) => setNewEmailInput(e.target.value)}
                        className="flex-1 px-3 py-2 text-xs bg-white border border-[#DEC2C6] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#873646]"
                      />
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="px-3.5 py-2 text-xs font-bold text-white bg-[#6A2330] hover:bg-[#541B26] rounded-xl cursor-pointer shrink-0"
                      >
                        Simpan
                      </button>
                    </div>
                  </form>
                )}

                <button
                  type="button"
                  onClick={clearSession}
                  className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#8C6B72] hover:text-[#3B151C] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Keluar / Ganti Akun</span>
                </button>
              </div>
            )}

            {/* ==================== STEP 3: ACTIVATE LIFETIME (WITH RESUME) ==================== */}
            {step === 'activate' && session && (
              <div>
                <div className="flex items-center justify-between mb-3">
                  <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2A7545] bg-[#EBF5E9] px-3 py-1 rounded-full border border-[#C5E3BF]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Email Terverifikasi</span>
                  </div>
                  <button
                    type="button"
                    onClick={clearSession}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#8C6B72] hover:text-[#3B151C] cursor-pointer"
                  >
                    <LogOut className="w-3 h-3" />
                    <span>Ganti Akun</span>
                  </button>
                </div>

                <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#3B151C] mb-1">
                  Aktifkan Akses Selamanya
                </h3>
                <p className="text-xs text-[#7A5A62] mb-4">
                  Akun <strong>{session.user.email}</strong> sudah siap. Lakukan satu kali pembayaran untuk membuka seluruh fitur perencanaan pernikahan selamanya.
                </p>

                {/* Resume Pending Order Banner */}
                {pendingOrder && pendingOrder.status === 'PENDING' ? (
                  <div className="p-4 rounded-2xl bg-[#FFF8F2] border border-[#F2D3B8] mb-5 space-y-3">
                    <div className="flex items-start gap-2.5">
                      <Clock className="w-4 h-4 text-[#B45309] mt-0.5 shrink-0" />
                      <div className="text-xs">
                        <div className="font-bold text-[#7C2D12]">
                          Anda Memiliki Pembayaran Tertunda
                        </div>
                        <p className="text-[#9A5B25] mt-0.5">
                          Invoice <strong className="font-mono">{pendingOrder.invoice_number}</strong> sebesar{' '}
                          <strong>{formatRupiah(pendingOrder.amount)}</strong> masih aktif dan menunggu diselesaikan.
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => {
                          setStep('waiting_payment');
                          void launchMidtransPayment({
                            payment_url: pendingOrder.payment_url,
                            snap_token: pendingOrder.snap_token,
                            midtrans_client_key: checkoutData?.midtrans_client_key,
                            is_production: checkoutData?.is_production,
                            is_simulator_mode: pendingOrder.is_simulator_mode,
                          });
                        }}
                        className="w-full py-3 text-xs sm:text-sm font-bold text-white bg-[#6A2330] hover:bg-[#541B26] rounded-xl flex items-center justify-center gap-2 shadow-sm cursor-pointer"
                      >
                        <span>Lanjutkan Pembayaran Midtrans</span>
                        <ExternalLink className="w-4 h-4" />
                      </button>

                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          disabled={isCheckingStatus}
                          onClick={() => void syncMyOrder(session)}
                          className="py-2.5 px-3 text-xs font-semibold text-[#5C222D] bg-white border border-[#DEC2C6] hover:bg-[#FFF0F2] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`} />
                          <span>Cek Status</span>
                        </button>
                        <button
                          type="button"
                          disabled={isSubmitting}
                          onClick={() => void handleCancelPendingOrder(pendingOrder.invoice_number)}
                          className="py-2.5 px-3 text-xs font-semibold text-[#8C5E68] bg-white border border-[#E5D3D0] hover:text-[#A63A4B] rounded-xl cursor-pointer"
                        >
                          Batalkan &amp; Buat Baru
                        </button>
                      </div>
                    </div>
                  </div>
                ) : (
                  <>
                    {/* Ringkasan Paket */}
                    <div className="p-4 bg-[#FAF5F2] rounded-2xl border border-[#EFE0DB] mb-4 space-y-2">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="text-xs font-bold text-[#3B151C]">
                            Paket Hari Bahagia (Lifetime Access)
                          </div>
                          <div className="text-[11px] text-[#7A5A62]">
                            Sekali bayar untuk selamanya • Termasuk akses pasangan &amp; panitia
                          </div>
                        </div>
                        <div className="text-right">
                          {appliedPromo && appliedPromo.discount_amount > 0 && (
                            <div className="text-[11px] text-[#9A7A81] line-through">
                              {formatRupiah(appliedPromo.original_amount)}
                            </div>
                          )}
                          <div className="text-lg font-serif font-bold text-[#6A2330]">
                            {formattedFinalPayable}
                          </div>
                        </div>
                      </div>
                      {appliedPromo && (
                        <div className="pt-2 border-t border-dashed border-[#E4CECA] flex items-center justify-between text-[11px]">
                          <span className="text-emerald-700 font-semibold">
                            ✓ Promo {appliedPromo.code} (-{formatRupiah(appliedPromo.discount_amount)})
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              setAppliedPromo(null);
                              setPromoInput('');
                              setPromoError('');
                            }}
                            className="text-[#8C5E68] hover:text-[#3B151C] underline cursor-pointer"
                          >
                            Hapus
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Promo Code Input */}
                    <div className="mb-5">
                      <label className="block text-xs font-semibold text-[#5C222D] mb-1">
                        Kode Promo / Voucher (Opsional)
                      </label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <Tag className="w-3.5 h-3.5 text-[#9A7A81] absolute left-3 top-1/2 -translate-y-1/2" />
                          <input
                            type="text"
                            value={promoInput}
                            onChange={(e) => {
                              setPromoInput(e.target.value.toUpperCase());
                              setPromoError('');
                            }}
                            placeholder="Masukkan kode promo (misal: NIKAH50)"
                            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm border border-[#DEC2C6] rounded-xl font-mono uppercase focus:outline-none focus:ring-2 focus:ring-[#873646]"
                          />
                        </div>
                        <button
                          type="button"
                          disabled={!promoInput.trim() || isValidatingPromo}
                          onClick={handleApplyPromo}
                          className="px-4 py-2 text-xs font-semibold border border-[#6A2330] text-[#6A2330] hover:bg-[#FFF0F2] disabled:opacity-50 rounded-xl cursor-pointer shrink-0"
                        >
                          {isValidatingPromo ? 'Cek...' : 'Terapkan'}
                        </button>
                      </div>
                      {promoError && (
                        <p className="text-[11px] text-[#A63A4B] mt-1">{promoError}</p>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={isSubmitting}
                      onClick={() => void handleCreateCheckout(false)}
                      className="w-full py-3.5 text-xs sm:text-sm font-bold text-white bg-[#6A2330] hover:bg-[#541B26] disabled:opacity-60 rounded-xl shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span>Menyiapkan Sesi Pembayaran Midtrans...</span>
                        </>
                      ) : (
                        <>
                          <CreditCard className="w-4 h-4" />
                          <span>
                            {finalPayableAmount === 0
                              ? 'Aktifkan Akun Gratis Sekarang'
                              : `Bayar ${formattedFinalPayable} via Midtrans`}
                          </span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>

                    <div className="flex items-center justify-center gap-2 text-[11px] text-[#8C6B72] pt-3">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#4F7A43]" />
                      <span>QRIS, Virtual Account BCA/Mandiri/BNI/BRI, &amp; E-Wallet via Midtrans</span>
                    </div>
                  </>
                )}

                {waHelpUrl && (
                  <div className="mt-4 pt-3 border-t border-[#F0E3E0] text-center">
                    <a
                      href={waHelpUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#2A7545] hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Sudah bayar atau butuh bantuan? Chat WhatsApp CS</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* ==================== STEP 4: WAITING PAYMENT ==================== */}
            {step === 'waiting_payment' && session && (checkoutData || pendingOrder) && (
              <div className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#FFF0F2] text-[#A63A4B] flex items-center justify-center mx-auto mb-4 border border-[#F5CCD3]">
                  <Loader2 className="w-7 h-7 animate-spin" />
                </div>

                <div className="text-xs font-semibold uppercase tracking-wider text-[#9E5564] mb-1">
                  Menunggu Pembayaran • {(checkoutData || pendingOrder)!.invoice_number}
                </div>
                <h3 className="text-xl sm:text-2xl font-serif font-bold text-[#3B151C] mb-2">
                  Selesaikan Pembayaran {formatRupiah((checkoutData || pendingOrder)!.amount)}
                </h3>
                <p className="text-xs text-[#7A5A62] mb-5">
                  Selesaikan pembayaran pada jendela Midtrans Snap. Jika tab tertutup, Anda cukup masuk kembali dengan email &amp; password Anda — status akan otomatis terdeteksi!
                </p>

                <div className="p-4 bg-[#FAF5F2] rounded-2xl border border-[#EFE0DB] mb-5 text-left space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#7A5A62]">Nomor Invoice</span>
                    <strong className="text-[#3B151C] font-mono">
                      {(checkoutData || pendingOrder)!.invoice_number}
                    </strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7A5A62]">Akun Penerima</span>
                    <strong className="text-[#3B151C]">{session.user.email}</strong>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#7A5A62]">Total Tagihan</span>
                    <strong className="text-[#6A2330]">
                      {formatRupiah((checkoutData || pendingOrder)!.amount)}
                    </strong>
                  </div>
                </div>

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      const target = checkoutData || pendingOrder!;
                      void launchMidtransPayment({
                        payment_url: target.payment_url,
                        snap_token: target.snap_token,
                        midtrans_client_key: checkoutData?.midtrans_client_key,
                        is_production: checkoutData?.is_production,
                        is_simulator_mode: target.is_simulator_mode,
                      });
                    }}
                    className="w-full py-3.5 text-xs sm:text-sm font-bold text-white bg-[#6A2330] hover:bg-[#541B26] rounded-xl flex items-center justify-center gap-2 shadow-md cursor-pointer"
                  >
                    <span>Buka Kembali Pembayaran Midtrans Snap</span>
                    <ExternalLink className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    disabled={isCheckingStatus}
                    onClick={() => void syncMyOrder(session)}
                    className="w-full py-2.5 text-xs font-bold text-[#6A2330] bg-[#FFF0F2] hover:bg-[#FFE3E7] rounded-xl flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${isCheckingStatus ? 'animate-spin' : ''}`} />
                    <span>Saya Sudah Bayar, Cek Status Sekarang</span>
                  </button>

                  <button
                    type="button"
                    disabled={isSubmitting}
                    onClick={() =>
                      void handleCancelPendingOrder((checkoutData || pendingOrder)!.invoice_number)
                    }
                    className="w-full py-2 text-xs font-semibold text-[#7A5A62] hover:text-[#A63A4B] cursor-pointer"
                  >
                    Batalkan &amp; Ganti Promo / Metode Pembayaran
                  </button>
                </div>

                {waHelpUrl && (
                  <div className="mt-4 pt-3 border-t border-[#F0E3E0]">
                    <a
                      href={waHelpUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-[11.5px] font-semibold text-[#2A7545] hover:underline"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Kendala pembayaran? Hubungi WhatsApp CS</span>
                    </a>
                  </div>
                )}
              </div>
            )}

            {/* ==================== STEP 5: PAID & LIFETIME ACTIVE ==================== */}
            {step === 'paid' && session && (
              <div className="text-center">
                <div className="w-14 h-14 rounded-2xl bg-[#EBF5E9] text-[#2A7545] flex items-center justify-center mx-auto mb-4 border border-[#C5E3BF]">
                  <CheckCircle2 className="w-8 h-8" />
                </div>

                <div className="text-xs font-semibold uppercase tracking-wider text-[#2A7545] mb-1">
                  AKSES LIFETIME AKTIF SELAMANYA
                </div>
                <h3 className="text-2xl font-serif font-bold text-[#3B151C] mb-2">
                  Selamat Datang, {session.user.display_name}! 💍
                </h3>
                <p className="text-xs text-[#7A5A62] mb-5">
                  Akun Anda telah aktif selamanya! Bukti pembayaran resmi telah dikirim ke{' '}
                  <strong>{session.user.email}</strong>. Anda dapat login kapan saja di Web maupun Aplikasi Android menggunakan email dan password pribadi Anda.
                </p>

                <div className="p-4 bg-[#FAF5F2] rounded-2xl border border-[#EFE0DB] mb-6 text-left space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#7A5A62]">Email Akun</span>
                    <strong className="text-[#3B151C]">{session.user.email}</strong>
                  </div>
                  {paidOrder && (
                    <div className="flex justify-between">
                      <span className="text-[#7A5A62]">Nomor Invoice</span>
                      <strong className="text-[#3B151C] font-mono">{paidOrder.invoice_number}</strong>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="text-[#7A5A62]">Status Paket</span>
                    <strong className="text-[#2A7545]">Aktif Seumur Hidup ✓</strong>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isOpeningDashboard}
                  onClick={() => void handleOpenDashboard()}
                  className="w-full py-3.5 text-xs sm:text-sm font-bold text-white bg-[#6A2330] hover:bg-[#541B26] disabled:opacity-60 rounded-xl flex items-center justify-center gap-2 shadow-md cursor-pointer"
                >
                  {isOpeningDashboard ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Menyiapkan Sesi Dashboard...</span>
                    </>
                  ) : (
                    <>
                      <span>Masuk ke Dashboard Sekarang</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
