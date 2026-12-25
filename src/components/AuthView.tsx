import React, { useEffect, useState } from 'react';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, ShieldAlert } from 'lucide-react';
import { CountryInfo } from '../types';
import { useAuth } from '../context/AuthContext';
import { formatErrorMessage } from '../lib/backend';
import { isValidEmail, isValidPassword, isValidPhone } from '../lib/validation';
import { CountrySelect } from './CountrySelect';

interface AuthViewProps {
  initialMode: 'login' | 'register';
  onBack: () => void;
  onSuccess: () => void;
}

type AuthMode = 'login' | 'register' | 'forgot' | 'reset';

export function AuthView({ initialMode, onBack, onSuccess }: AuthViewProps) {
  const { registerWithEmail, loginWithEmail, sendResetEmail, resetPasswordWithCode } = useAuth();
  const [mode, setMode] = useState<AuthMode>(() => {
    const token = new URLSearchParams(window.location.search).get('resetToken');
    return token ? 'reset' : initialMode;
  });

  const [fullName, setFullName] = useState('');
  const [country, setCountry] = useState('');
  const [callingCode, setCallingCode] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [resetCode, setResetCode] = useState(
    () => new URLSearchParams(window.location.search).get('resetToken') || ''
  );
  const [privacyConsent, setPrivacyConsent] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    const token = new URLSearchParams(window.location.search).get('resetToken');
    if (token) {
      setResetCode(token);
      setMode('reset');
      return;
    }
    setMode(initialMode);
    setError('');
    setInfo('');
    setPassword('');
    setConfirmPassword('');
  }, [initialMode]);

  const switchMode = (nextMode: AuthMode) => {
    setMode(nextMode);
    setError('');
    setInfo('');
    setPassword('');
    setConfirmPassword('');
    if (nextMode === 'login') {
      window.history.replaceState({}, '', '/login');
    } else if (nextMode === 'register') {
      window.history.replaceState({}, '', '/register');
    }
  };

  const handleCountryChange = (countryInfo: CountryInfo) => {
    setCountry(countryInfo.name);
    setCallingCode(countryInfo.callingCode);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (mode === 'reset') {
      if (!resetCode.trim()) {
        setError('Please enter your reset code.');
        return;
      }
      const pwdIssue = isValidPassword(password);
      if (pwdIssue) {
        setError(pwdIssue);
        return;
      }
      if (password !== confirmPassword) {
        setError('New password and confirm password do not match.');
        return;
      }
      setSubmitting(true);
      try {
        const msg = await resetPasswordWithCode(resetCode, password);
        setPassword('');
        setConfirmPassword('');
        setResetCode('');
        setMode('login');
        window.history.replaceState({}, '', '/login');
        setInfo(msg);
      } catch (err) {
        setError(formatErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        const res = await sendResetEmail(email);
        setInfo(
          res.message ||
            'Password reset request received. Please check your inbox or enter a reset code issued by an administrator.'
        );
      } catch (err) {
        setError(formatErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'login') {
      if (!password) {
        setError('Please enter your password.');
        return;
      }
      setSubmitting(true);
      try {
        await loginWithEmail(email, password);
        setPassword('');
        onSuccess();
      } catch (err) {
        setError(formatErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Registration validation
    if (fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!country.trim()) {
      setError('Please select your country.');
      return;
    }
    const cleanCode = callingCode.replace(/[^0-9+]/g, '');
    if (!/^\+?[0-9]{1,5}$/.test(cleanCode)) {
      setError('Please enter a valid country calling code (for example, +254).');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid phone number (7 to 15 digits).');
      return;
    }
    const pwdIssue = isValidPassword(password);
    if (pwdIssue) {
      setError(pwdIssue);
      return;
    }
    if (password !== confirmPassword) {
      setError('Password and confirm password do not match.');
      return;
    }
    if (!privacyConsent) {
      setError('Please accept the privacy notice so we can process your recruitment registration.');
      return;
    }

    setSubmitting(true);
    try {
      await registerWithEmail({
        fullName,
        country,
        callingCode: callingCode.trim().startsWith('+') ? callingCode.trim() : `+${callingCode.trim()}`,
        phone,
        email,
        password,
        role: 'job_seeker',
        privacyConsent,
      });
      setPassword('');
      setConfirmPassword('');
      onSuccess();
    } catch (err) {
      setError(formatErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5F5] flex flex-col">
      <header className="bg-white border-b border-[#EBE2E2]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#242124] hover:text-[#A94F68] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <span className="font-display text-base font-bold text-[#242124]">Terralink Careers</span>
          <div className="w-12" />
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-lg bg-white rounded-[28px] shadow-sm border border-[#EBE2E2] p-6 sm:p-8 space-y-6">
          <div className="space-y-2 text-center">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">
              {mode === 'reset'
                ? 'Set New Password'
                : mode === 'forgot'
                ? 'Reset Password'
                : mode === 'login'
                ? 'Job Seeker Login'
                : 'Create Job Seeker Account'}
            </h1>
            <p className="text-sm text-[#777078]">
              {mode === 'reset'
                ? 'Enter your reset code and choose a new password.'
                : mode === 'forgot'
                ? 'Enter your email address to request a password reset.'
                : mode === 'login'
                ? 'Sign in with your email and password to access your profile and applications.'
                : 'Register with your email and password to complete your profile and apply for opportunities.'}
            </p>
          </div>

          {error && (
            <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-4 flex items-start gap-3 text-sm text-[#8D3E54]">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {info && (
            <div className="rounded-2xl bg-[#EEF3E8] border border-[#D4DFC5] p-4 text-sm text-[#354624]">
              {info}
            </div>
          )}

          <form key={mode} onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-[#242124]">Full name</label>
                  <input
                    type="text"
                    name="name"
                    autoComplete="name"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm outline-none transition-colors"
                  />
                </div>

                <CountrySelect
                  label="Country"
                  value={country}
                  onChange={handleCountryChange}
                />

                <div className="grid grid-cols-3 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-[#242124]">Code</label>
                    <input
                      type="text"
                      name="tel-country-code"
                      autoComplete="off"
                      maxLength={10}
                      value={callingCode}
                      onChange={(e) => setCallingCode(e.target.value)}
                      placeholder="+254"
                      className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-3 text-sm tabular-nums outline-none"
                    />
                  </div>
                  <div className="col-span-2 space-y-1.5">
                    <label className="block text-sm font-semibold text-[#242124]">Phone number</label>
                    <input
                      type="tel"
                      name="tel-national"
                      autoComplete="off"
                      required
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter phone number"
                      className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm tabular-nums outline-none"
                    />
                  </div>
                </div>
              </>
            )}

            {mode === 'reset' && (
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#242124]">Reset code</label>
                <input
                  type="text"
                  required
                  maxLength={128}
                  value={resetCode}
                  onChange={(e) => setResetCode(e.target.value)}
                  placeholder="Paste your one-time reset code"
                  className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm font-mono outline-none transition-colors"
                />
              </div>
            )}

            {mode !== 'reset' && (
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#242124]">Email address</label>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                  maxLength={160}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter email address"
                  className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm outline-none transition-colors"
                />
              </div>
            )}

            {mode !== 'forgot' && (
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#242124]">
                  {mode === 'reset' ? 'New password' : 'Password'}
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="At least 8 chars with letters & numbers"
                    className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white pl-4 pr-12 text-sm outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#777078] hover:text-[#242124] cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {(mode === 'register' || mode === 'reset') && (
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#242124]">
                  {mode === 'reset' ? 'Confirm new password' : 'Confirm password'}
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    name="confirm-password"
                    autoComplete="new-password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white pl-4 pr-12 text-sm outline-none transition-colors"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full flex items-center justify-center text-[#777078] hover:text-[#242124] cursor-pointer"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            )}

            {mode === 'register' && (
              <label className="flex items-start gap-2.5 text-xs text-[#554F56] bg-[#F7F5F5] rounded-2xl p-3.5 cursor-pointer leading-relaxed">
                <input
                  type="checkbox"
                  checked={privacyConsent}
                  onChange={(e) => setPrivacyConsent(e.target.checked)}
                  className="mt-0.5 accent-[#A94F68]"
                />
                <span className="inline-flex items-start gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-[#A94F68] shrink-0 mt-0.5" />
                  <span>
                    I consent to Terralink Careers securely collecting and forwarding my recruitment registration summary (never my password or identity documents) to the recruitment team for processing.
                  </span>
                </span>
              </label>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {mode === 'reset'
                  ? 'Update Password'
                  : mode === 'forgot'
                  ? 'Request Reset'
                  : mode === 'login'
                  ? 'Sign In'
                  : 'Create Account'}
              </span>
            </button>
          </form>

          <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-[#777078] pt-2 border-t border-[#EBE2E2]">
            {mode === 'login' && (
              <>
                <button
                  type="button"
                  onClick={() => switchMode('forgot')}
                  className="hover:text-[#A94F68] font-medium cursor-pointer"
                >
                  Forgot password?
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('register')}
                  className="text-[#A94F68] font-semibold cursor-pointer"
                >
                  Create an account
                </button>
              </>
            )}
            {mode === 'register' && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="mx-auto text-[#A94F68] font-semibold cursor-pointer"
              >
                Already have an account? Sign in
              </button>
            )}
            {mode === 'forgot' && (
              <>
                <button
                  type="button"
                  onClick={() => switchMode('reset')}
                  className="text-[#A94F68] font-semibold cursor-pointer"
                >
                  Have a reset code?
                </button>
                <button
                  type="button"
                  onClick={() => switchMode('login')}
                  className="hover:text-[#A94F68] font-medium cursor-pointer"
                >
                  Back to sign in
                </button>
              </>
            )}
            {mode === 'reset' && (
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="mx-auto text-[#A94F68] font-semibold cursor-pointer"
              >
                Back to sign in
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
