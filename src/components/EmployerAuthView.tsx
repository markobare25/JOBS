import React, { useState } from 'react';
import { ArrowLeft, Briefcase, Eye, EyeOff, Loader2, ShieldCheck } from 'lucide-react';
import { AFRICAN_COUNTRIES, INTERNATIONAL_COUNTRIES } from '../types';
import { useAuth } from '../context/AuthContext';
import { formatErrorMessage } from '../lib/backend';
import { isSafeHttpUrl, isValidEmail, isValidPassword, isValidPhone } from '../lib/validation';

interface EmployerAuthViewProps {
  initialMode?: 'login' | 'register';
  onBack: () => void;
  onSuccess: () => void;
  onQuickEnquiry: () => void;
}

export function EmployerAuthView({
  initialMode = 'register',
  onBack,
  onSuccess,
  onQuickEnquiry,
}: EmployerAuthViewProps) {
  const { registerWithEmail, loginWithEmail, sendResetEmail } = useAuth();
  const [mode, setMode] = useState<'login' | 'register' | 'reset'>(initialMode);

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [country, setCountry] = useState('');
  const [physicalAddress, setPhysicalAddress] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const inferredCallingCode =
    AFRICAN_COUNTRIES.find((c) => c.name === country)?.callingCode ||
    (country === 'United Kingdom'
      ? '+44'
      : country === 'United States' || country === 'Canada'
      ? '+1'
      : country === 'Germany'
      ? '+49'
      : country === 'Australia'
      ? '+61'
      : country === 'UAE'
      ? '+971'
      : '+');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (mode === 'reset') {
      if (!email.trim()) {
        setError('Please enter your business email address.');
        return;
      }
      setSubmitting(true);
      try {
        const res = await sendResetEmail(email.trim());
        setMessage(res.message || 'Password reset request received. Please check your inbox or contact an administrator for a reset code.');
      } catch (err) {
        setError(formatErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    if (mode === 'login') {
      if (!email.trim() || !password) {
        setError('Please enter your email address and password.');
        return;
      }
      setSubmitting(true);
      try {
        await loginWithEmail(email.trim(), password);
        onSuccess();
      } catch (err) {
        setError(formatErrorMessage(err));
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Registration validation
    if (!fullName.trim() || fullName.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!companyName.trim() || companyName.trim().length < 2) {
      setError('Please enter your company name.');
      return;
    }
    if (!country.trim()) {
      setError('Please select your country.');
      return;
    }
    if (!physicalAddress.trim()) {
      setError('Please enter your company physical address.');
      return;
    }
    if (!isValidPhone(phone)) {
      setError('Please enter a valid business phone number (7 to 15 digits).');
      return;
    }
    if (!isValidEmail(email)) {
      setError('Please enter a valid official email address.');
      return;
    }
    const pwdIssue = isValidPassword(password);
    if (pwdIssue) {
      setError(pwdIssue);
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    if (website.trim() && !isSafeHttpUrl(website.trim().startsWith('http') ? website.trim() : `https://${website.trim()}`)) {
      setError('Please enter a valid company website URL or leave it blank.');
      return;
    }

    setSubmitting(true);
    try {
      const normalizedWebsite = website.trim()
        ? website.trim().startsWith('http')
          ? website.trim()
          : `https://${website.trim()}`
        : '';

      await registerWithEmail({
        fullName: fullName.trim(),
        companyName: companyName.trim(),
        country,
        callingCode: inferredCallingCode,
        phone: phone.trim(),
        physicalAddress: physicalAddress.trim(),
        website: normalizedWebsite,
        email: email.trim().toLowerCase(),
        password,
        role: 'employer',
        privacyConsent: true,
      });
      onSuccess();
    } catch (err) {
      setError(formatErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5F5] flex flex-col">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#242124] hover:text-[#A94F68] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Home</span>
          </button>
          <span className="text-xs font-semibold text-[#354624] bg-[#E9EED8] px-3 py-1.5 rounded-full">
            Free Employer Account
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-12 grid lg:grid-cols-12 gap-8 items-start">
        {/* Left intro panel */}
        <section className="lg:col-span-5 bg-[#EBE2E2] rounded-[28px] p-7 sm:p-8 space-y-6">
          <div className="w-12 h-12 rounded-2xl bg-white text-[#A94F68] flex items-center justify-center shadow-sm">
            <Briefcase className="w-6 h-6" />
          </div>
          <div className="space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A94F68]">Hiring Team Portal</p>
            <h1 className="font-display text-3xl font-bold text-[#242124] leading-tight">
              Welcome to Terralink Careers
            </h1>
            <p className="text-sm text-[#554F56] leading-relaxed">
              Connect with qualified professionals and find the right talent for your company.
            </p>
          </div>

          <div className="space-y-2.5 text-xs text-[#4A454B] bg-white/80 rounded-2xl p-4">
            <p className="font-semibold text-[#242124] inline-flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#A94F68]" />
              Employer Accounts Are 100% Free
            </p>
            <p>• Registration, company verification, and job posting carry zero fees.</p>
            <p>• Your vacancies and applicant records stay strictly isolated to your company.</p>
            <p>• Email and password authentication only (no third-party social login).</p>
          </div>

          <button
            type="button"
            onClick={onQuickEnquiry}
            className="text-xs font-semibold text-[#A94F68] hover:text-[#8D3E54] underline underline-offset-4 cursor-pointer"
          >
            Prefer to send a quick vacancy enquiry without an account?
          </button>
        </section>

        {/* Right email/password auth form */}
        <section className="lg:col-span-7 bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-2 bg-[#F7F5F5] p-1 rounded-full">
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setMessage('');
              }}
              className={`flex-1 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'register' ? 'bg-[#A94F68] text-white' : 'text-[#554F56] hover:text-[#242124]'
              }`}
            >
              Create Employer Account
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setMessage('');
              }}
              className={`flex-1 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors cursor-pointer ${
                mode === 'login' ? 'bg-[#242124] text-white' : 'text-[#554F56] hover:text-[#242124]'
              }`}
            >
              Employer Login
            </button>
          </div>

          {error && (
            <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-3.5 text-sm text-[#8D3E54]">
              {error}
            </div>
          )}
          {message && (
            <div className="rounded-2xl bg-[#E9EED8] border border-[#D4DFC5] p-3.5 text-sm text-[#354624]">
              {message}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#242124]">Full name *</label>
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Enter full name"
                      className={inputCls}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#242124]">Company name *</label>
                    <input
                      type="text"
                      required
                      maxLength={140}
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="Enter company name"
                      className={inputCls}
                    />
                  </div>
                </div>

                <div className="grid sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#242124]">Country *</label>
                    <select
                      required
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className={inputCls}
                    >
                      <option value="">Select country</option>
                      {INTERNATIONAL_COUNTRIES.filter((c) => c !== 'Remote / Worldwide').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                      <option value="Other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#242124]">Phone number *</label>
                    <input
                      type="tel"
                      required
                      maxLength={30}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Enter phone number"
                      className={`${inputCls} tabular-nums`}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#242124]">Company physical address *</label>
                  <input
                    type="text"
                    required
                    maxLength={280}
                    value={physicalAddress}
                    onChange={(e) => setPhysicalAddress(e.target.value)}
                    placeholder="Street, building, city, postal code"
                    className={inputCls}
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#242124]">Company website (optional)</label>
                  <input
                    type="text"
                    maxLength={240}
                    value={website}
                    onChange={(e) => setWebsite(e.target.value)}
                    placeholder="https://www.yourcompany.com"
                    className={inputCls}
                  />
                </div>
              </>
            )}

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#242124]">Email address *</label>
              <input
                type="email"
                autoComplete="email"
                required
                maxLength={160}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hr@yourcompany.com"
                className={inputCls}
              />
            </div>

            {mode !== 'reset' && (
              <div className={mode === 'register' ? 'grid sm:grid-cols-2 gap-4' : ''}>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#242124]">Password *</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                      required
                      minLength={mode === 'register' ? 8 : 1}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder={mode === 'register' ? 'At least 8 chars, letters & numbers' : 'Your password'}
                      className={`${inputCls} pr-11`}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777078] hover:text-[#242124] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {mode === 'register' && (
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-[#242124]">Confirm password *</label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? 'text' : 'password'}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter password"
                        className={`${inputCls} pr-11`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword((p) => !p)}
                        aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#777078] hover:text-[#242124] cursor-pointer"
                      >
                        {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {mode === 'register'
                  ? 'Create Free Employer Account'
                  : mode === 'login'
                  ? 'Sign In to Employer Dashboard'
                  : 'Send Password Reset Link'}
              </span>
            </button>

            {mode === 'login' && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMode('reset');
                    setError('');
                    setMessage('');
                  }}
                  className="text-xs font-semibold text-[#777078] hover:text-[#A94F68] cursor-pointer"
                >
                  Forgot your password?
                </button>
              </div>
            )}
            {mode === 'reset' && (
              <div className="text-center">
                <button
                  type="button"
                  onClick={() => {
                    setMode('login');
                    setError('');
                    setMessage('');
                  }}
                  className="text-xs font-semibold text-[#777078] hover:text-[#A94F68] cursor-pointer"
                >
                  Back to Employer Login
                </button>
              </div>
            )}
          </form>
        </section>
      </main>
    </div>
  );
}

const inputCls =
  'w-full h-11 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm text-[#242124] outline-none transition-colors';
