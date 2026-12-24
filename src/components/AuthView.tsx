import React, { useState } from 'react';
import { ArrowLeft, Briefcase, Eye, EyeOff, Loader2, ShieldAlert, UserRound } from 'lucide-react';
import { AFRICAN_COUNTRIES } from '../types';
import { useAuth } from '../context/AuthContext';
import { extractSafeErrorMessage } from '../lib/firebase';
import { isValidEmail, isValidPassword, isValidPhone } from '../lib/validation';

interface AuthViewProps {
  initialRole: 'job_seeker' | 'employer';
  initialMode: 'login' | 'register';
  onBack: () => void;
  onSuccess: () => void;
}

export function AuthView({ initialRole, initialMode, onBack, onSuccess }: AuthViewProps) {
  const { registerWithEmail, loginWithEmail, loginWithGoogle, sendResetEmail } = useAuth();
  const [role, setRole] = useState<'job_seeker' | 'employer'>(initialRole);
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>(initialMode);

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('Kenya');
  const [callingCode, setCallingCode] = useState('+254');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  const handleCountryChange = (nextCountry: string) => {
    setCountry(nextCountry);
    const matched = AFRICAN_COUNTRIES.find((c) => c.name === nextCountry);
    if (matched) setCallingCode(matched.callingCode);
  };

  const handleGoogle = async () => {
    setError('');
    setInfo('');
    setSubmitting(true);
    try {
      await loginWithGoogle(role);
      onSuccess();
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    if (mode === 'forgot') {
      setSubmitting(true);
      try {
        await sendResetEmail(email);
        setInfo('Password reset link sent. Please check your inbox and spam folder.');
      } catch (err) {
        setError(extractSafeErrorMessage(err));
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
        onSuccess();
      } catch (err) {
        setError(extractSafeErrorMessage(err));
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
    if (role === 'employer' && companyName.trim().length < 2) {
      setError('Please enter your company name.');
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

    setSubmitting(true);
    try {
      await registerWithEmail({
        fullName,
        companyName,
        country,
        callingCode,
        phone,
        email,
        password,
        role,
      });
      onSuccess();
    } catch (err) {
      setError(extractSafeErrorMessage(err));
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
              {mode === 'forgot'
                ? 'Reset Password'
                : mode === 'login'
                ? 'Welcome back'
                : role === 'employer'
                ? 'Create Hiring Account'
                : 'Create Job Seeker Account'}
            </h1>
            <p className="text-sm text-[#777078]">
              {mode === 'forgot'
                ? 'Enter your email address to receive a password reset link.'
                : mode === 'login'
                ? 'Sign in securely with your Terralink Careers account.'
                : 'Your role is locked after signup to keep accounts protected.'}
            </p>
          </div>

          {mode !== 'forgot' && (
            <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#F7F5F5]">
              <button
                type="button"
                onClick={() => setRole('job_seeker')}
                className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  role === 'job_seeker'
                    ? 'bg-white text-[#A94F68] shadow-sm'
                    : 'text-[#777078] hover:text-[#242124]'
                }`}
              >
                <UserRound className="w-4 h-4 shrink-0" />
                <span>Job Seeker</span>
              </button>
              <button
                type="button"
                onClick={() => setRole('employer')}
                className={`inline-flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-sm font-semibold transition-all cursor-pointer whitespace-nowrap ${
                  role === 'employer'
                    ? 'bg-white text-[#A94F68] shadow-sm'
                    : 'text-[#777078] hover:text-[#242124]'
                }`}
              >
                <Briefcase className="w-4 h-4 shrink-0" />
                <span>Hiring Team</span>
              </button>
            </div>
          )}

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

          {mode !== 'forgot' && (
            <>
              <button
                type="button"
                onClick={handleGoogle}
                disabled={submitting}
                className="w-full h-12 rounded-full border border-[#DDD4D4] hover:border-[#A94F68] hover:bg-[#FCF9FA] text-[#242124] font-semibold text-sm flex items-center justify-center gap-3 transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>Continue with Google</span>
              </button>

              <div className="flex items-center gap-3 text-xs text-[#777078]">
                <div className="flex-1 h-px bg-[#EBE2E2]" />
                <span>or with email</span>
                <div className="flex-1 h-px bg-[#EBE2E2]" />
              </div>
            </>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-[#242124]">Full name</label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g., Amina Ochieng"
                    className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm outline-none transition-colors"
                  />
                </div>

                {role === 'employer' && (
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-[#242124]">Company name</label>
                    <input
                      type="text"
                      required
                      maxLength={140}
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="e.g., Thames Care Hospital Group"
                      className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm outline-none transition-colors"
                    />
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-[#242124]">Country</label>
                    <select
                      value={country}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm outline-none transition-colors"
                    >
                      {AFRICAN_COUNTRIES.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.name}
                        </option>
                      ))}
                      <option value="United Kingdom">United Kingdom</option>
                      <option value="Canada">Canada</option>
                      <option value="Germany">Germany</option>
                      <option value="United States">United States</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="block text-sm font-semibold text-[#242124]">Calling code</label>
                    <input
                      type="text"
                      maxLength={10}
                      value={callingCode}
                      onChange={(e) => setCallingCode(e.target.value)}
                      className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm tabular-nums outline-none transition-colors"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-sm font-semibold text-[#242124]">Phone number</label>
                  <input
                    type="tel"
                    required
                    maxLength={30}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="712 345 678"
                    className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm tabular-nums outline-none transition-colors"
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label className="block text-sm font-semibold text-[#242124]">Email address</label>
              <input
                type="email"
                required
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm outline-none transition-colors"
              />
            </div>

            {mode !== 'forgot' && (
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#242124]">Password</label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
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

            {mode === 'register' && (
              <div className="space-y-1.5">
                <label className="block text-sm font-semibold text-[#242124]">Confirm password</label>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter your password"
                  className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm outline-none transition-colors"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {mode === 'forgot'
                  ? 'Send Reset Link'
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
                  onClick={() => {
                    setMode('forgot');
                    setError('');
                    setInfo('');
                  }}
                  className="hover:text-[#A94F68] font-medium cursor-pointer"
                >
                  Forgot password?
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('register');
                    setError('');
                    setInfo('');
                  }}
                  className="text-[#A94F68] font-semibold cursor-pointer"
                >
                  Create an account
                </button>
              </>
            )}
            {mode === 'register' && (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setInfo('');
                }}
                className="mx-auto text-[#A94F68] font-semibold cursor-pointer"
              >
                Already have an account? Sign in
              </button>
            )}
            {mode === 'forgot' && (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError('');
                  setInfo('');
                }}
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
