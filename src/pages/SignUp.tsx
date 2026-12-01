import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BrandMark } from '../components/BrandMark';
import {
  ArrowRight,
  Mail,
  X,
  AlertCircle,
  Sun,
  Moon,
  RotateCcw,
  FastForward,
} from 'lucide-react';

export const SignUp: React.FC = () => {
  const [step, setStep] = useState<'email' | 'code'>('email');
  const [email, setEmail] = useState('');
  const [digits, setDigits] = useState<string[]>(['', '', '', '', '', '']);
  const [isSending, setIsSending] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [resendSeconds, setResendSeconds] = useState(0);
  const [demoSkipEnabled, setDemoSkipEnabled] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const localOverride = localStorage.getItem('plm_demo_skip_otp');
      if (localOverride === 'false') return false;
      if (localOverride === 'true') return true;
    }
    const envVal = (import.meta as any).env?.VITE_DEMO_SKIP_OTP;
    return envVal !== 'false';
  });

  const [showGmailModal, setShowGmailModal] = useState(false);
  const [gmailInput, setGmailInput] = useState('');
  const [gmailName, setGmailName] = useState('');

  const digitRefs = useRef<(HTMLInputElement | null)[]>([]);
  const { login, theme, toggleTheme } = useApp();
  const navigate = useNavigate();

  // Fetch server DEMO_SKIP_OTP flag on mount
  useEffect(() => {
    const localOverride = localStorage.getItem('plm_demo_skip_otp');
    if (localOverride === 'false') {
      setDemoSkipEnabled(false);
      return;
    }
    fetch('/api/config')
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && typeof data.demoSkipOtp === 'boolean') {
          setDemoSkipEnabled(data.demoSkipOtp);
        }
      })
      .catch(() => {});
  }, []);

  // 30-second countdown timer for "Resend code"
  useEffect(() => {
    if (resendSeconds <= 0) return;
    const timer = setInterval(() => {
      setResendSeconds((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [resendSeconds]);

  const completeSignIn = (
    targetEmail: string,
    isNewUser?: boolean,
    otpSkipped: boolean = false,
    displayName?: string
  ) => {
    const clean = targetEmail.trim().toLowerCase();
    const isAdminLogin =
      clean === 'admin@peoplelikeme.app' ||
      clean === 'admin@1234' ||
      clean === 'admin@peoplelikeme.in';
    const effectiveRole = isAdminLogin ? 'admin' : 'switcher';
    const nameToUse =
      displayName ||
      (isAdminLogin
        ? 'Platform Admin'
        : clean === 'bharatk6325@gmail.com'
        ? 'Bharat K.'
        : clean.split('@')[0].charAt(0).toUpperCase() + clean.split('@')[0].slice(1));

    const { targetRoute } = login(
      clean,
      effectiveRole,
      nameToUse,
      isAdminLogin || clean === 'bharatk6325@gmail.com' ? false : isNewUser,
      otpSkipped
    );
    navigate(targetRoute);
  };

  const handleSendCode = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    setAuthError(null);
    setIsSending(true);
    try {
      const res = await fetch('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Could not send code. Please try again.');
        setIsSending(false);
        return;
      }
      setDigits(['', '', '', '', '', '']);
      setStep('code');
      setResendSeconds(30);
      setTimeout(() => digitRefs.current[0]?.focus(), 60);
    } catch {
      // Offline / client-only fallback
      setDigits(['', '', '', '', '', '']);
      setStep('code');
      setResendSeconds(30);
    } finally {
      setIsSending(false);
    }
  };

  const verifyCodeValue = async (codeStr: string) => {
    if (codeStr.length !== 6 || isVerifying) return;
    setAuthError(null);
    setIsVerifying(true);
    const clean = email.trim().toLowerCase();
    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: clean, token: codeStr }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Wrong code. Please check and try again.');
        setIsVerifying(false);
        return;
      }
      setIsVerifying(false);
      completeSignIn(clean, data.isNewUser, false, data.user?.full_name);
    } catch {
      setIsVerifying(false);
      setAuthError('Unable to verify code right now. Please try again.');
    }
  };

  const handleDigitChange = (idx: number, val: string) => {
    const cleaned = val.replace(/\D/g, '');
    if (cleaned.length > 1) {
      // Handle multi-digit input or autofill
      const chars = cleaned.slice(0, 6).split('');
      const next = [...digits];
      chars.forEach((ch, i) => {
        if (idx + i < 6) next[idx + i] = ch;
      });
      setDigits(next);
      const focusIdx = Math.min(5, idx + chars.length);
      digitRefs.current[focusIdx]?.focus();
      const joined = next.join('');
      if (joined.length === 6) {
        verifyCodeValue(joined);
      }
      return;
    }

    const next = [...digits];
    next[idx] = cleaned;
    setDigits(next);
    if (cleaned && idx < 5) {
      digitRefs.current[idx + 1]?.focus();
    }
    const joined = next.join('');
    if (joined.length === 6) {
      verifyCodeValue(joined);
    }
  };

  const handleDigitKeyDown = (idx: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      digitRefs.current[idx - 1]?.focus();
    }
  };

  const handlePasteCode = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const next = ['', '', '', '', '', ''];
    pasted.split('').forEach((ch, idx) => {
      next[idx] = ch;
    });
    setDigits(next);
    digitRefs.current[Math.min(5, pasted.length - 1)]?.focus();
    if (pasted.length === 6) {
      verifyCodeValue(pasted);
    }
  };

  const handleSkipOtpDemo = async () => {
    if (isVerifying) return;
    const clean = email.trim().toLowerCase();
    if (!clean || !clean.includes('@')) {
      setAuthError('Please enter your email address first.');
      return;
    }
    setAuthError(null);
    setIsVerifying(true);
    try {
      const localOverride = localStorage.getItem('plm_demo_skip_otp');
      const res = await fetch('/api/auth/skip-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(localOverride === 'false' ? { 'x-demo-skip-otp': 'false' } : {}),
        },
        body: JSON.stringify({ email: clean }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setAuthError(data.error || 'Demo OTP skip is not permitted.');
        setIsVerifying(false);
        return;
      }
      setIsVerifying(false);
      completeSignIn(clean, data.isNewUser, true, data.user?.full_name);
    } catch {
      setIsVerifying(false);
      completeSignIn(clean, undefined, true);
    }
  };

  const handleGmailSignInSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gmailInput.trim()) return;
    const prefix = gmailInput.split('@')[0] || 'User';
    const finalName =
      gmailName.trim() || prefix.charAt(0).toUpperCase() + prefix.slice(1);
    setShowGmailModal(false);
    completeSignIn(gmailInput.trim(), undefined, false, finalName);
  };

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col justify-between p-6">
      <header className="max-w-md mx-auto w-full pt-2 flex items-center justify-between">
        <BrandMark />
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={toggleTheme}
            className="px-3 py-1.5 rounded-[12px] border border-border bg-bg hover:bg-surface text-[14px] text-muted hover:text-ink flex items-center gap-2 transition-colors"
          >
            {theme === 'dark' ? (
              <>
                <Sun className="w-5 h-5 text-primary" />
                <span>Light</span>
              </>
            ) : (
              <>
                <Moon className="w-5 h-5 text-primary" />
                <span>Dark</span>
              </>
            )}
          </button>
          <Link to="/" className="text-[14px] font-medium text-muted hover:text-ink px-2 py-1">
            Home
          </Link>
        </div>
      </header>

      <main className="max-w-md mx-auto w-full py-8 space-y-6">
        <div className="space-y-2">
          <h1 className="text-[28px] font-semibold text-ink leading-tight">
            {step === 'email' ? 'Sign in or create an account' : 'Enter your 6-digit code'}
          </h1>
          <p className="text-[16px] text-muted">
            {step === 'email'
              ? 'New emails create an account automatically; existing ones sign right back in.'
              : `We sent a 6-digit code to ${email}. It expires in 10 minutes.`}
          </p>
        </div>

        {authError && (
          <div
            role="alert"
            data-testid="otp-error-alert"
            className="p-4 rounded-[12px] bg-surface border border-danger text-[14px] text-danger flex items-start gap-2.5"
          >
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        {step === 'email' ? (
          <div className="bg-surface border border-border rounded-[12px] p-6 space-y-6">
            {/* 1. Continue with Google (up front) */}
            <button
              onClick={() => setShowGmailModal(true)}
              type="button"
              data-testid="continue-with-google-btn"
              className="w-full py-3 px-4 rounded-[12px] border border-border bg-bg hover:bg-surface font-medium text-[16px] flex items-center justify-center gap-3 transition-colors text-ink"
            >
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>Continue with Google</span>
            </button>

            <div className="relative flex items-center justify-center">
              <div className="border-t border-border w-full" />
              <span className="bg-surface px-3 text-[14px] text-muted absolute">
                or continue with email
              </span>
            </div>

            {/* 2. Continue with email -> Send code */}
            <form onSubmit={handleSendCode} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="otp-email-input" className="text-[14px] font-medium text-ink block">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-muted absolute left-3.5 top-3" />
                  <input
                    id="otp-email-input"
                    data-testid="otp-email-input"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full pl-11 pr-4 py-2.5 rounded-[12px] border border-border bg-bg text-ink text-[16px]"
                  />
                </div>
              </div>

              {/* Single primary button on screen */}
              <button
                type="submit"
                disabled={isSending}
                data-testid="send-otp-code-btn"
                className="w-full py-3 px-4 rounded-[12px] bg-primary text-white dark:text-[#0F0E14] font-semibold text-[16px] flex items-center justify-center gap-2 transition-opacity hover:opacity-95 disabled:opacity-50"
              >
                <span>{isSending ? 'Sending code...' : 'Send code'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            </form>
          </div>
        ) : (
          /* Step 2: 6-digit OTP verification screen + secondary Skip OTP (demo) on the side */
          <div
            data-testid="otp-code-screen"
            className="bg-surface border border-border rounded-[12px] p-6 space-y-6"
          >
            <div className="flex items-center justify-between">
              <span className="text-[14px] font-medium text-ink">6-digit code</span>
              <button
                type="button"
                data-testid="otp-change-email-btn"
                onClick={() => {
                  setStep('email');
                  setAuthError(null);
                }}
                className="text-[14px] font-medium text-primary hover:underline"
              >
                Change email
              </button>
            </div>

            {/* Six single-digit boxes; pasting fills them all */}
            <div className="grid grid-cols-6 gap-2 sm:gap-3" data-testid="otp-digit-boxes">
              {digits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => {
                    digitRefs.current[idx] = el;
                  }}
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  aria-label={`Digit ${idx + 1}`}
                  data-testid={`otp-digit-${idx}`}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleDigitKeyDown(idx, e)}
                  onPaste={handlePasteCode}
                  className="w-full h-12 text-center text-[20px] font-semibold rounded-[12px] border border-border bg-bg text-ink focus:border-primary"
                />
              ))}
            </div>

            {/* Primary Verify + Secondary "Skip OTP (demo)" button on the side */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <button
                type="button"
                disabled={digits.join('').length !== 6 || isVerifying}
                data-testid="verify-otp-btn"
                onClick={() => verifyCodeValue(digits.join(''))}
                className="flex-1 py-3 px-4 rounded-[12px] bg-primary text-white dark:text-[#0F0E14] font-semibold text-[16px] flex items-center justify-center gap-2 transition-opacity hover:opacity-95 disabled:opacity-50"
              >
                <span>{isVerifying ? 'Verifying...' : 'Verify code'}</span>
                <ArrowRight className="w-5 h-5" />
              </button>

              {demoSkipEnabled && (
                <button
                  type="button"
                  disabled={isVerifying}
                  data-testid="skip-otp-demo-btn"
                  onClick={handleSkipOtpDemo}
                  className="py-3 px-4 rounded-[12px] border border-border bg-bg hover:bg-surface text-ink font-medium text-[14px] flex items-center justify-center gap-2 shrink-0"
                >
                  <FastForward className="w-5 h-5 text-primary" />
                  <span>Skip OTP (demo)</span>
                </button>
              )}
            </div>

            {/* Resend code after 30 seconds */}
            <div className="flex items-center justify-between pt-2 border-t border-border text-[14px]">
              <span className="text-muted">Didn&apos;t get the email?</span>
              <button
                type="button"
                disabled={resendSeconds > 0 || isSending}
                data-testid="resend-otp-btn"
                onClick={() => handleSendCode()}
                className="font-medium text-primary disabled:text-muted flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>
                  {resendSeconds > 0 ? `Resend code in ${resendSeconds}s` : 'Resend code'}
                </span>
              </button>
            </div>
          </div>
        )}

        <p className="text-[14px] text-center text-muted">
          Privacy by default. Contact details are never shared without your explicit permission.
        </p>
      </main>

      <footer className="text-center text-[14px] text-muted py-4">
        Want to guide career changers instead?{' '}
        <Link to="/become-a-guide" className="text-primary hover:underline font-medium">
          Become a Career Guide
        </Link>
      </footer>

      {/* Google Sign-In Modal */}
      {showGmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
          <div
            className="w-full max-w-md bg-bg text-ink border border-border rounded-[12px] p-6 space-y-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <span className="text-[16px] font-semibold">Continue with Google</span>
              <button
                type="button"
                onClick={() => setShowGmailModal(false)}
                className="p-1 rounded-[8px] text-muted hover:text-ink"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleGmailSignInSubmit} className="space-y-4 text-[14px]">
              <div className="space-y-1.5">
                <label className="font-medium text-ink block">Your name</label>
                <input
                  type="text"
                  required
                  value={gmailName}
                  onChange={(e) => setGmailName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-border bg-surface text-[16px]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-ink block">Google email</label>
                <input
                  type="email"
                  required
                  value={gmailInput}
                  onChange={(e) => setGmailInput(e.target.value)}
                  placeholder="you@gmail.com"
                  className="w-full px-3.5 py-2.5 rounded-[12px] border border-border bg-surface text-[16px]"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowGmailModal(false)}
                  className="px-4 py-2.5 rounded-[12px] border border-border text-ink"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-[12px] bg-primary text-white dark:text-[#0F0E14] font-semibold"
                >
                  Continue
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
