import { AlertCircle, ArrowLeft, CheckCircle2, Loader2 } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AFRICAN_COUNTRIES, APP_CONSTANTS } from '../data/constants';
import {
  loginUser,
  registerUser,
  requestPasswordReset,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhoneNumber,
} from '../lib/authService';

export function AuthScreen({
  initialMode = 'signin',
  onBackToJobs,
  onSuccess,
  isEmbedded = false,
}: {
  initialMode?: 'signin' | 'register';
  onBackToJobs?: () => void;
  onSuccess?: () => void;
  isEmbedded?: boolean;
}) {
  const [mode, setMode] = useState<'signin' | 'register'>(initialMode);
  const [fullName, setFullName] = useState('');
  const [countryName, setCountryName] = useState(AFRICAN_COUNTRIES[0].name);
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetBusy, setResetBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const submittingRef = useRef(false);

  useEffect(() => {
    setMode(initialMode);
    setError(null);
    setNotice(null);
  }, [initialMode]);

  const selectedCountry =
    AFRICAN_COUNTRIES.find((c) => c.name === countryName) || AFRICAN_COUNTRIES[0];

  const switchMode = (nextMode: 'signin' | 'register') => {
    if (busy || resetBusy) return;
    setMode(nextMode);
    setError(null);
    setNotice(null);
  };

  const handlePasswordReset = async () => {
    if (submittingRef.current || busy || resetBusy) return;
    setError(null);
    setNotice(null);

    const emailError = validateEmail(email);
    if (emailError) {
      setError('Enter your registered email address first, then click "Forgot password?".');
      return;
    }

    submittingRef.current = true;
    setResetBusy(true);
    try {
      await requestPasswordReset(email);
      setNotice(
        'Password reset link sent. Please check your email inbox (and spam folder) to choose a new password.'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send reset email.');
    } finally {
      setResetBusy(false);
      submittingRef.current = false;
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current || busy || resetBusy) return;

    setError(null);
    setNotice(null);

    if (mode === 'register') {
      const nameError = validateFullName(fullName);
      if (nameError) {
        setError(nameError);
        return;
      }
      const phoneCheck = validatePhoneNumber(phone, selectedCountry.callingCode);
      if (phoneCheck.error) {
        setError(phoneCheck.error);
        return;
      }
    }

    const emailError = validateEmail(email);
    if (emailError) {
      setError(emailError);
      return;
    }

    const passwordError = validatePassword(password, mode === 'register');
    if (passwordError) {
      setError(passwordError);
      return;
    }

    submittingRef.current = true;
    setBusy(true);
    try {
      if (mode === 'signin') {
        await loginUser(email, password);
        setPassword('');
        onSuccess?.();
      } else {
        const result = await registerUser({
          fullName,
          country: selectedCountry.name,
          callingCode: selectedCountry.callingCode,
          phone,
          email,
          password,
        });
        setPassword('');
        if (result.profileSyncWarning) {
          setNotice(
            `Account created, though saving extra profile details was delayed: ${result.profileSyncWarning}`
          );
        }
        onSuccess?.();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed. Please try again.');
    } finally {
      setBusy(false);
      submittingRef.current = false;
    }
  };

  return (
    <div className={isEmbedded ? 'py-2' : 'py-6 px-1 flex justify-center'}>
      <section className="w-full max-w-[440px] rounded-[28px] bg-white border border-[#E1E8F2] shadow-[0_12px_36px_rgba(7,30,70,0.08)] p-6 sm:p-7 space-y-5">
        <div className="space-y-1">
          <h1 className="font-display text-[26px] font-extrabold text-[#071E46] leading-tight">
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </h1>
          <p className="text-[14px] text-[#5B6B84] leading-[20px]">
            Access your {APP_CONSTANTS.APP_NAME} Job Seeker Portal.
          </p>
        </div>

        {/* Segmented pill toggle */}
        <div
          role="tablist"
          aria-label="Authentication mode"
          className="grid grid-cols-2 p-1 rounded-full bg-[#EEF3FB]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signin'}
            onClick={() => switchMode('signin')}
            className={`min-h-[42px] rounded-full text-[14px] font-bold transition-all cursor-pointer ${
              mode === 'signin'
                ? 'bg-[#071E46] text-white shadow-sm'
                : 'text-[#071E46] hover:bg-white/60'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'register'}
            onClick={() => switchMode('register')}
            className={`min-h-[42px] rounded-full text-[14px] font-bold transition-all cursor-pointer ${
              mode === 'register'
                ? 'bg-[#071E46] text-white shadow-sm'
                : 'text-[#071E46] hover:bg-white/60'
            }`}
          >
            Register
          </button>
        </div>

        {/* Inline error banner */}
        {error && (
          <div
            role="alert"
            className="rounded-[14px] bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 flex items-start gap-2.5 text-[#B91C1C]"
          >
            <AlertCircle size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-[13px] font-medium leading-[19px]">{error}</p>
          </div>
        )}

        {/* Inline success banner */}
        {notice && (
          <div
            role="status"
            className="rounded-[14px] bg-[#E8F5EE] border border-[#BBF7D0] px-4 py-3 flex items-start gap-2.5 text-[#146C43]"
          >
            <CheckCircle2 size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
            <p className="text-[13px] font-medium leading-[19px]">{notice}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          {mode === 'register' && (
            <>
              <label className="block space-y-1.5">
                <span className="block text-[13px] font-bold text-[#071E46]">Full name *</span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Jane Mwangi"
                  autoComplete="name"
                  disabled={busy}
                  className="w-full rounded-[14px] border border-[#D4DFEE] bg-white px-4 py-3 text-[15px] text-[#071E46] placeholder:text-[#8B98AC] focus:border-[#1250D8] focus:outline-none focus:ring-2 focus:ring-[#1250D8]/15 disabled:opacity-60"
                />
              </label>

              <label className="block space-y-1.5">
                <span className="block text-[13px] font-bold text-[#071E46]">Country *</span>
                <select
                  value={countryName}
                  onChange={(e) => setCountryName(e.target.value)}
                  disabled={busy}
                  className="w-full rounded-[14px] border border-[#D4DFEE] bg-white px-4 py-3 text-[15px] text-[#071E46] focus:border-[#1250D8] focus:outline-none focus:ring-2 focus:ring-[#1250D8]/15 cursor-pointer disabled:opacity-60"
                >
                  {AFRICAN_COUNTRIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.callingCode})
                    </option>
                  ))}
                </select>
              </label>

              <label className="block space-y-1.5">
                <span className="block text-[13px] font-bold text-[#071E46]">Phone number *</span>
                <div className="flex gap-2">
                  <div className="min-w-[76px] rounded-[14px] border border-[#D4DFEE] bg-[#F4F7FC] px-3 py-3 text-[15px] font-semibold text-[#071E46] flex items-center justify-center shrink-0">
                    {selectedCountry.callingCode}
                  </div>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="712 345 678"
                    autoComplete="tel-national"
                    disabled={busy}
                    className="flex-1 min-w-0 rounded-[14px] border border-[#D4DFEE] bg-white px-4 py-3 text-[15px] text-[#071E46] placeholder:text-[#8B98AC] focus:border-[#1250D8] focus:outline-none focus:ring-2 focus:ring-[#1250D8]/15 disabled:opacity-60"
                  />
                </div>
              </label>
            </>
          )}

          <label className="block space-y-1.5">
            <span className="block text-[13px] font-bold text-[#071E46]">Email *</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              disabled={busy || resetBusy}
              className="w-full rounded-[14px] border border-[#D4DFEE] bg-white px-4 py-3 text-[15px] text-[#071E46] placeholder:text-[#8B98AC] focus:border-[#1250D8] focus:outline-none focus:ring-2 focus:ring-[#1250D8]/15 disabled:opacity-60"
            />
          </label>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="auth-password-input" className="block text-[13px] font-bold text-[#071E46]">
                Password *
              </label>
              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={() => void handlePasswordReset()}
                  disabled={busy || resetBusy}
                  className="text-[12.5px] font-semibold text-[#1250D8] hover:text-[#071E46] cursor-pointer disabled:opacity-60"
                >
                  {resetBusy ? 'Sending…' : 'Forgot password?'}
                </button>
              )}
            </div>
            <input
              id="auth-password-input"
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
              autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
              disabled={busy || resetBusy}
              className="w-full rounded-[14px] border border-[#D4DFEE] bg-white px-4 py-3 text-[15px] text-[#071E46] placeholder:text-[#8B98AC] focus:border-[#1250D8] focus:outline-none focus:ring-2 focus:ring-[#1250D8]/15 disabled:opacity-60"
            />
          </div>

          <button
            type="submit"
            disabled={busy || resetBusy}
            className="w-full min-h-[50px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[15px] font-bold px-5 py-3 shadow-sm transition-colors disabled:opacity-60 flex items-center justify-center gap-2 cursor-pointer"
          >
            {busy ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                <span>{mode === 'signin' ? 'Signing In…' : 'Creating Account…'}</span>
              </>
            ) : mode === 'signin' ? (
              'Sign In & Continue'
            ) : (
              'Create Account & Continue'
            )}
          </button>
        </form>

        {onBackToJobs && (
          <button
            type="button"
            onClick={onBackToJobs}
            className="w-full inline-flex items-center justify-center gap-1.5 text-[14px] font-semibold text-[#1250D8] hover:text-[#071E46] underline underline-offset-4 pt-1 cursor-pointer"
          >
            <ArrowLeft size={15} />
            <span>Back to Browse Jobs</span>
          </button>
        )}
      </section>
    </div>
  );
}

