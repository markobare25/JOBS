import { useCallback, useEffect, useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { AGENCY_FEE_USD } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  ExchangeRateResponse,
  fetchExchangeRates,
  fetchPaymentConfig,
  initiateServerPayment,
  PaymentProviderConfig,
  verifyServerPayment,
} from '../lib/api';
import {
  convertUsdAmount,
  DEFAULT_FALLBACK_RATES,
  formatAmountWithCode,
  formatRateDate,
  getPaymentCountryConfig,
  isValidKenyanPhone,
  PAYMENT_COUNTRIES,
} from '../lib/exchangeRates';
import { db, extractSafeErrorMessage, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampString, makeUniqueId } from '../lib/validation';

interface PaymentScreenProps {
  onContactSupport?: () => void;
  contextJobTitle?: string;
  onContinueToApplication?: () => void;
}

type PaymentStage = 'form' | 'processing' | 'pending_verification' | 'confirmed';

export function PaymentScreen({
  contextJobTitle,
  onContinueToApplication,
}: PaymentScreenProps) {
  const { firebaseUser, isDemoMode, userRecord, platformSettings } = useAuth();
  const [country, setCountry] = useState('');
  const [method, setMethod] = useState('');
  const [phone, setPhone] = useState('');

  const [providerConfig, setProviderConfig] = useState<PaymentProviderConfig | null>(null);
  const [fxData, setFxData] = useState<ExchangeRateResponse>(() => {
    const fee = platformSettings.feeAmountUsd ?? AGENCY_FEE_USD;
    return {
      base: 'USD',
      usdAmount: fee,
      provider: 'Standard Fallback Rates',
      source: 'fallback',
      updatedAt: new Date().toISOString(),
      rates: DEFAULT_FALLBACK_RATES,
      selected: null,
    };
  });
  const [fxLoading, setFxLoading] = useState(false);

  const [stage, setStage] = useState<PaymentStage>('form');
  const [pendingRef, setPendingRef] = useState('');
  const [pendingTxId, setPendingTxId] = useState('');
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  const feeUsd = platformSettings.feeAmountUsd ?? AGENCY_FEE_USD;
  const isEmployer = userRecord?.role === 'employer';
  const isPaid =
    isEmployer ||
    userRecord?.paymentStatus === 'paid' ||
    userRecord?.paymentStatus === 'exempt' ||
    !platformSettings.feeEnabled;

  const hasCountry = country.trim().length > 0;
  const countryConfig = useMemo(() => getPaymentCountryConfig(country || 'Kenya'), [country]);

  // Only show payment methods that are actually configured or supported for the selected country
  const availableMethods = useMemo(() => {
    if (!hasCountry) return [];
    if (!providerConfig) return countryConfig.defaultMethods;
    const configured = countryConfig.defaultMethods.filter((m) =>
      m.provider === 'mpesa' ? providerConfig.mpesaConfigured : providerConfig.flutterwaveConfigured
    );
    // Keep the country's real supported gateway options selectable even if env keys are pending setup
    return configured.length > 0 ? configured : countryConfig.defaultMethods;
  }, [hasCountry, countryConfig, providerConfig]);

  useEffect(() => {
    if (!hasCountry) {
      setMethod('');
      return;
    }
    if (method && !availableMethods.some((m) => m.id === method)) {
      setMethod('');
    }
  }, [hasCountry, availableMethods, method]);

  useEffect(() => {
    void fetchPaymentConfig().then(setProviderConfig);
  }, []);

  const loadRates = useCallback(
    async (targetCountry: string, forceRefresh = false) => {
      if (!targetCountry.trim()) return;
      setFxLoading(true);
      try {
        const data = await fetchExchangeRates(targetCountry, feeUsd, forceRefresh);
        setFxData(data);
      } finally {
        setFxLoading(false);
      }
    },
    [feeUsd]
  );

  useEffect(() => {
    if (hasCountry) {
      void loadRates(country, false);
    }
  }, [hasCountry, country, loadRates]);

  const selectedMethodObj = availableMethods.find((m) => m.id === method);
  const requiresPhone = Boolean(selectedMethodObj?.requiresPhone);
  const isKenyaMpesa =
    hasCountry && countryConfig.name === 'Kenya' && selectedMethodObj?.provider === 'mpesa';

  const gatewayReady = providerConfig
    ? isKenyaMpesa
      ? providerConfig.mpesaConfigured
      : providerConfig.flutterwaveConfigured
    : true;

  const convertedAmount = fxData.selected?.localAmount ?? convertUsdAmount(feeUsd, countryConfig.currency, DEFAULT_FALLBACK_RATES[countryConfig.currency] ?? 1);
  const exchangeRate = fxData.selected?.rate ?? DEFAULT_FALLBACK_RATES[countryConfig.currency] ?? 1;
  const formattedLocalAmount = formatAmountWithCode(convertedAmount, countryConfig.currency);
  const rateSourceLabel =
    fxData.source === 'live'
      ? 'Live rate'
      : fxData.source === 'firestore'
      ? 'Cached server rate'
      : fxData.source === 'cached'
      ? 'Last cached rate'
      : 'Configured fallback rate';

  const handleInitiatePayment = async () => {
    if (!userRecord) return;
    if (!hasCountry) {
      setError('Please select your country.');
      return;
    }
    if (!selectedMethodObj) {
      setError('Please select a payment method.');
      return;
    }
    setError('');
    setStatusMessage('');

    let normalizedPhone = phone.replace(/[^0-9]/g, '');
    if (isKenyaMpesa) {
      const check = isValidKenyanPhone(phone);
      if (!check.valid) {
        setError('Please enter a valid Kenyan M-Pesa phone number (for example, 0712345678 or 254712345678).');
        return;
      }
      normalizedPhone = check.normalized;
    } else if (requiresPhone && normalizedPhone.length < 8) {
      setError('Please enter a valid mobile money phone number including country code.');
      return;
    }

    if (isDemoMode) {
      setError('Live payments are disabled in preview demo mode. Sign in with a registered job seeker account to pay the agency fee.');
      return;
    }

    if (!firebaseUser) {
      setError('Please sign in to proceed with payment.');
      return;
    }

    setStage('processing');
    const idempotencyKey = `${firebaseUser.uid}-${countryConfig.name}-${feeUsd}-${new Date().toISOString().slice(0, 13)}`;
    try {
      const initiated = await initiateServerPayment({
        userId: firebaseUser.uid,
        userEmail: userRecord.email,
        userName: userRecord.fullName,
        country: countryConfig.name,
        method: selectedMethodObj.id,
        phone: normalizedPhone,
        usdAmount: feeUsd,
        role: userRecord.role,
        idempotencyKey,
      });

      const tx = initiated.transaction;
      const payDocId = makeUniqueId('pay');

      await setDoc(doc(db, 'payments', payDocId), {
        id: payDocId,
        reference: clampString(tx.reference, 80),
        userId: firebaseUser.uid,
        userName: clampString(userRecord.fullName, 120),
        userEmail: clampString(userRecord.email, 160),
        country: clampString(tx.country, 80),
        usdAmount: tx.usdAmount,
        localAmount: tx.localAmount,
        currency: clampString(tx.currency, 10),
        exchangeRate: tx.exchangeRate,
        rateDate: clampString(tx.rateDate, 40),
        method: clampString(tx.method, 60),
        provider: clampString(tx.provider, 40),
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      setPendingRef(tx.reference);
      setPendingTxId(initiated.checkoutRequestId || '');

      if (initiated.status === 'redirect_required' && initiated.paymentLink) {
        const safeLink = new URL(initiated.paymentLink);
        if (safeLink.protocol === 'https:') {
          window.location.href = safeLink.toString();
          return;
        }
      }

      if (initiated.status === 'stk_push_sent') {
        setStage('pending_verification');
        setStatusMessage(
          initiated.message ||
            'An M-Pesa STK Push prompt has been sent to your phone. Enter your M-Pesa PIN, then click Check Payment Status.'
        );
      } else if (initiated.status === 'provider_not_configured') {
        setStage('pending_verification');
        setStatusMessage(
          initiated.message ||
            'Your pending payment reference has been recorded. Live gateway verification is awaiting server credentials.'
        );
      } else {
        setStage('pending_verification');
        setStatusMessage(
          initiated.message || 'Your payment is pending confirmation from the payment provider.'
        );
      }
    } catch (err) {
      setStage('form');
      try {
        handleFirestoreError(err, OperationType.CREATE, 'payments');
      } catch (wrapped) {
        setError(extractSafeErrorMessage(wrapped));
      }
    }
  };

  const handleVerifyStatus = async () => {
    if (!pendingRef) return;
    setCheckingStatus(true);
    setError('');
    try {
      const result = await verifyServerPayment(pendingRef, pendingTxId || undefined);
      if (result.verified) {
        setStage('confirmed');
        setStatusMessage(
          'Your payment has been verified by the server. Your premium membership access is being activated.'
        );
      } else if (result.status === 'failed') {
        setStage('form');
        setError(result.message || 'The payment failed or was cancelled. Please try again.');
      } else {
        setStatusMessage(
          result.message || 'Payment is still awaiting provider confirmation. Please try again shortly.'
        );
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check payment status. Please try again.');
    } finally {
      setCheckingStatus(false);
    }
  };

  if (isPaid || stage === 'confirmed') {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-8 flex flex-col items-center text-center gap-4">
        <CheckCircle2 className="w-12 h-12 text-[#354624]" />
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-[#242124]">
            {isPaid ? 'Premium Membership Active' : 'Payment Verified'}
          </h2>
          <p className="text-sm text-[#5E575D]">
            {statusMessage || 'You can now apply for jobs and scholarships directly on Terralink Careers.'}
          </p>
        </div>
        {contextJobTitle && onContinueToApplication && (
          <button
            type="button"
            onClick={onContinueToApplication}
            className="w-full h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            Continue to Application
          </button>
        )}
      </div>
    );
  }

  if (stage === 'processing') {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-[28px] border border-[#EBE2E2] p-8 flex flex-col items-center text-center gap-4">
        <Loader2 className="w-10 h-10 text-[#A94F68] animate-spin" />
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-[#242124]">Processing Payment</h2>
          <p className="text-sm text-[#5E575D]">
            {isKenyaMpesa
              ? `Sending M-Pesa STK Push for ${formattedLocalAmount} to your phone...`
              : `Connecting to payment gateway for ${formattedLocalAmount}...`}
          </p>
        </div>
      </div>
    );
  }

  if (stage === 'pending_verification') {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-8 space-y-5">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-6 h-6 text-[#A94F68] shrink-0 mt-0.5" />
          <div className="space-y-1">
            <h2 className="font-display text-lg font-bold text-[#242124]">Payment Pending Confirmation</h2>
            <p className="text-sm text-[#5E575D] leading-relaxed">{statusMessage}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#F7F5F5] p-4 space-y-1.5 text-sm">
          <div className="flex justify-between">
            <span className="text-[#777078]">Reference</span>
            <span className="font-mono font-semibold text-[#242124]">{pendingRef}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#777078]">Amount</span>
            <span className="font-semibold text-[#242124] tabular-nums">{formattedLocalAmount}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-[#777078]">Method</span>
            <span className="font-medium text-[#242124]">{selectedMethodObj?.label}</span>
          </div>
        </div>

        {error && (
          <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-3 text-sm text-[#8D3E54]">
            {error}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            disabled={checkingStatus}
            onClick={handleVerifyStatus}
            className="flex-1 h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            {checkingStatus && <Loader2 className="w-4 h-4 animate-spin" />}
            <span>Check Payment Status</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setStage('form');
              setError('');
            }}
            className="h-12 px-6 rounded-full border border-[#EBE2E2] hover:border-[#A94F68] text-[#242124] font-semibold text-sm cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-lg mx-auto bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-8 space-y-5">
      <div className="space-y-1">
        <h2 className="font-display text-xl font-bold text-[#242124]">Agency Fee Payment</h2>
        <p className="text-xs text-[#777078]">
          One-time USD {feeUsd} fee to activate premium on-site job and scholarship applications.
        </p>
      </div>

      {/* Selected Country */}
      <div className="space-y-1.5">
        <label htmlFor="payment-country" className="block text-sm font-semibold text-[#242124]">
          Selected Country
        </label>
        <select
          id="payment-country"
          value={country}
          onChange={(e) => {
            setCountry(e.target.value);
            setMethod('');
            setError('');
          }}
          className="w-full h-12 rounded-2xl bg-[#F7F5F5] px-4 text-sm text-[#242124] outline-none focus:border-[#A94F68] border border-transparent"
        >
          <option value="">Select country</option>
          {PAYMENT_COUNTRIES.map((c) => (
            <option key={c.name} value={c.name}>
              {c.flag} {c.name} ({c.currency})
            </option>
          ))}
        </select>
      </div>

      {/* Payment Method */}
      <div className="space-y-1.5">
        <label htmlFor="payment-method" className="block text-sm font-semibold text-[#242124]">
          Payment Method
        </label>
        <select
          id="payment-method"
          value={method}
          disabled={!hasCountry}
          onChange={(e) => {
            setMethod(e.target.value);
            setError('');
          }}
          className="w-full h-12 rounded-2xl bg-[#F7F5F5] px-4 text-sm text-[#242124] outline-none focus:border-[#A94F68] border border-transparent disabled:opacity-60"
        >
          <option value="">{hasCountry ? 'Select payment method' : 'Select country first'}</option>
          {availableMethods.map((m) => (
            <option key={m.id} value={m.id}>
              {m.label}
            </option>
          ))}
        </select>
      </div>

      {/* Phone Number */}
      <div className="space-y-1.5">
        <label
          htmlFor="payment-phone"
          className="flex items-center gap-1.5 text-sm font-semibold text-[#242124]"
        >
          <Smartphone className="w-4 h-4 text-[#A94F68]" />
          <span>Phone Number{requiresPhone ? ' *' : ' (optional)'}</span>
        </label>
        <input
          id="payment-phone"
          type="tel"
          autoComplete="off"
          maxLength={25}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="Enter phone number"
          className="w-full h-12 rounded-2xl bg-[#F7F5F5] px-4 text-sm text-[#242124] tabular-nums outline-none focus:border-[#A94F68] border border-transparent"
        />
      </div>

      {/* Agency Fee & Converted Local Currency Summary */}
      <div className="rounded-2xl bg-[#FCF9FA] border border-[#EBE2E2] p-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-[#5E575D]">Agency Fee</span>
          <span className="font-semibold text-[#242124] tabular-nums">USD {feeUsd.toFixed(2)}</span>
        </div>
        {hasCountry ? (
          <>
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#242124]">Your Payment Amount</span>
              <span className="font-display text-xl font-bold text-[#A94F68] tabular-nums">
                {formattedLocalAmount}
              </span>
            </div>
            <div className="pt-2 border-t border-[#EBE2E2] flex items-center justify-between gap-2 text-[11px] text-[#777078]">
              <div className="space-y-0.5 tabular-nums">
                <p>
                  1 USD = {exchangeRate.toLocaleString('en-US', { maximumFractionDigits: 4 })}{' '}
                  {countryConfig.currency} ({rateSourceLabel})
                </p>
                <p>Exchange rate last updated: {formatRateDate(fxData.updatedAt)}</p>
              </div>
              <button
                type="button"
                onClick={() => void loadRates(country, true)}
                disabled={fxLoading}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#A94F68] hover:text-[#8D3E54] cursor-pointer shrink-0 disabled:opacity-60"
                aria-label="Refresh exchange rate"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${fxLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </>
        ) : (
          <p className="text-xs text-[#777078] pt-1 border-t border-[#EBE2E2]">
            Select your country above to view the local currency amount and payment methods.
          </p>
        )}
      </div>

      {!gatewayReady && (
        <div className="rounded-2xl bg-[#ECE3DF] p-3.5 flex items-start gap-2.5 text-xs text-[#4A4144] leading-relaxed">
          <AlertCircle className="w-4 h-4 text-[#A94F68] shrink-0 mt-0.5" />
          <span>
            Live {isKenyaMpesa ? 'M-Pesa' : 'card/mobile money'} credentials are not yet active on the server. Submitting records a pending reference only; accounts are activated after verified confirmation.
          </span>
        </div>
      )}

      {error && (
        <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-3 text-sm text-[#8D3E54]">
          {error}
        </div>
      )}

      <button
        type="button"
        onClick={handleInitiatePayment}
        className="w-full h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer tabular-nums"
      >
        <span>{hasCountry ? `Proceed to Pay ${formattedLocalAmount}` : `Proceed to Pay USD ${feeUsd.toFixed(2)}`}</span>
      </button>

      <p className="flex items-center justify-center gap-1.5 text-[11px] text-[#777078] text-center">
        <ShieldCheck className="w-3.5 h-3.5 text-[#A94F68] shrink-0" />
        <span>Verified server-side before account activation. Charged once per account.</span>
      </p>
    </div>
  );
}
