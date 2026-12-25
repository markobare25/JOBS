import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileCheck2,
  Loader2,
  Smartphone,
  XCircle,
} from 'lucide-react';
import { AGENCY_FEE_USD, PaymentRecord } from '../types';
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
  getPaymentCountryConfig,
  isValidKenyanPhone,
  PAYMENT_COUNTRIES,
} from '../lib/exchangeRates';
import { db, extractSafeErrorMessage, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampString, isSafeHttpUrl, makeUniqueId, sanitizeDocId } from '../lib/validation';

interface PaymentScreenProps {
  onContactSupport?: () => void;
  contextJobTitle?: string;
  onContinueToApplication?: () => void;
}

type PaymentStage = 'form' | 'processing' | 'pending_verification' | 'confirmed';
type PaymentTab = 'online' | 'manual';

const MANUAL_METHODS = [
  'M-Pesa Paybill / Till',
  'Bank Transfer',
  'MTN Mobile Money',
  'Airtel Money',
  'Card / Flutterwave Receipt',
  'Other Offline Method',
];

function formatDate(ts?: { toDate?: () => Date } | string): string {
  if (!ts) return '—';
  try {
    const d = typeof ts === 'string' ? new Date(ts) : ts.toDate ? ts.toDate() : null;
    if (!d || Number.isNaN(d.getTime())) return '—';
    return d.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return '—';
  }
}

export function PaymentScreen({
  contextJobTitle,
  onContinueToApplication,
}: PaymentScreenProps) {
  const { firebaseUser, isDemoMode, userRecord, platformSettings } = useAuth();
  const [activeTab, setActiveTab] = useState<PaymentTab>('online');
  const [country, setCountry] = useState(userRecord?.country || '');
  const [method, setMethod] = useState('');
  const [phone, setPhone] = useState('');

  // Manual payment proof fields
  const [manualMethod, setManualMethod] = useState(MANUAL_METHODS[0]);
  const [manualReference, setManualReference] = useState('');
  const [manualProofUrl, setManualProofUrl] = useState('');
  const [manualProofNote, setManualProofNote] = useState('');
  const [manualSubmitting, setManualSubmitting] = useState(false);

  // Payment history
  const [paymentHistory, setPaymentHistory] = useState<PaymentRecord[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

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

  const availableMethods = useMemo(() => {
    if (!hasCountry) return [];
    if (!providerConfig) return countryConfig.defaultMethods;
    const configured = countryConfig.defaultMethods.filter((m) =>
      m.provider === 'mpesa' ? providerConfig.mpesaConfigured : providerConfig.flutterwaveConfigured
    );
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

  const loadPaymentHistory = useCallback(async () => {
    if (!firebaseUser || isDemoMode) {
      setPaymentHistory([]);
      return;
    }
    setHistoryLoading(true);
    try {
      const q = query(
        collection(db, 'payments'),
        where('userId', '==', firebaseUser.uid),
        limit(30)
      );
      const snap = await getDocs(q);
      const rows = snap.docs
        .map((d) => d.data() as PaymentRecord)
        .sort((a, b) => {
          const ta = a.createdAt?.toMillis?.() ?? 0;
          const tb = b.createdAt?.toMillis?.() ?? 0;
          return tb - ta;
        });
      setPaymentHistory(rows);
    } catch {
      // Non-fatal if history cannot be loaded temporarily
    } finally {
      setHistoryLoading(false);
    }
  }, [firebaseUser, isDemoMode]);

  useEffect(() => {
    void loadPaymentHistory();
  }, [loadPaymentHistory]);

  const loadRates = useCallback(
    async (targetCountry: string, forceRefresh = false) => {
      if (!targetCountry.trim()) return;
      const data = await fetchExchangeRates(targetCountry, feeUsd, forceRefresh);
      setFxData(data);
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

  const convertedAmount =
    fxData.selected?.localAmount ??
    convertUsdAmount(feeUsd, countryConfig.currency, DEFAULT_FALLBACK_RATES[countryConfig.currency] ?? 1);
  const formattedLocalAmount = formatAmountWithCode(convertedAmount, countryConfig.currency);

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
      void loadPaymentHistory();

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
            'Your pending payment reference has been recorded. You may also submit proof of payment under "Submit Payment Proof" for administrator review.'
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

  const handleSubmitManualProof = async () => {
    if (!userRecord) return;
    setError('');
    setStatusMessage('');

    if (isDemoMode || !firebaseUser) {
      setError('Please sign in with a registered job seeker account to submit payment proof.');
      return;
    }
    if (!hasCountry) {
      setError('Please select the country you paid from.');
      return;
    }
    const rawRef = manualReference.trim();
    if (rawRef.length < 4) {
      setError('Please enter your transaction reference or receipt code.');
      return;
    }
    const trimmedUrl = manualProofUrl.trim();
    if (trimmedUrl && !isSafeHttpUrl(trimmedUrl)) {
      setError('Proof link must start with https:// or http:// (or leave it blank).');
      return;
    }

    const safeRef = sanitizeDocId(rawRef).slice(0, 80);
    const rate = fxData.selected?.rate ?? DEFAULT_FALLBACK_RATES[countryConfig.currency] ?? 1;
    const localAmount = fxData.selected?.localAmount ?? convertUsdAmount(feeUsd, countryConfig.currency, rate);

    const combinedNote = [
      rawRef !== safeRef ? `Original ref: ${rawRef}` : '',
      manualProofNote.trim(),
    ]
      .filter(Boolean)
      .join(' — ');

    setManualSubmitting(true);
    try {
      const payDocId = makeUniqueId('pay');
      const payload: Record<string, unknown> = {
        id: payDocId,
        reference: safeRef,
        userId: firebaseUser.uid,
        userName: clampString(userRecord.fullName, 120),
        userEmail: clampString(userRecord.email, 160),
        country: clampString(countryConfig.name, 80),
        usdAmount: feeUsd,
        localAmount,
        currency: clampString(countryConfig.currency, 10),
        exchangeRate: rate > 0 ? rate : 1,
        rateDate: clampString(fxData.updatedAt || new Date().toISOString(), 40),
        method: clampString(manualMethod, 60),
        provider: 'manual',
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (trimmedUrl) {
        payload.proofUrl = clampString(trimmedUrl, 600);
      }
      if (combinedNote) {
        payload.proofNote = clampString(combinedNote, 600);
      }

      await setDoc(doc(db, 'payments', payDocId), payload);

      setPendingRef(safeRef);
      setManualReference('');
      setManualProofUrl('');
      setManualProofNote('');
      setStage('pending_verification');
      setStatusMessage(
        'Your payment proof has been submitted and is pending administrator review. Once approved, your account will unlock automatically.'
      );
      void loadPaymentHistory();
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'payments');
      } catch (wrapped) {
        setError(extractSafeErrorMessage(wrapped));
      }
    } finally {
      setManualSubmitting(false);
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
          result.message || 'Payment is still awaiting confirmation. Please try again shortly.'
        );
      }
      void loadPaymentHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to check payment status. Please try again.');
    } finally {
      setCheckingStatus(false);
    }
  };

  const renderStatusBadge = (status: PaymentRecord['status']) => {
    if (status === 'confirmed') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#E9EED8] text-[#354624] px-2.5 py-0.5 text-[11px] font-semibold">
          <CheckCircle2 className="w-3 h-3" />
          Approved
        </span>
      );
    }
    if (status === 'rejected' || status === 'failed') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#FDF2F4] text-[#8D3E54] px-2.5 py-0.5 text-[11px] font-semibold">
          <XCircle className="w-3 h-3" />
          {status === 'rejected' ? 'Rejected' : 'Failed'}
        </span>
      );
    }
    if (status === 'refunded') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-[#DDE0F2] text-[#2F3559] px-2.5 py-0.5 text-[11px] font-semibold">
          Refunded
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-[#F1DCE8] text-[#8D3E54] px-2.5 py-0.5 text-[11px] font-semibold">
        <Clock className="w-3 h-3" />
        Pending
      </span>
    );
  };

  const historySection = (
    <div className="max-w-lg mx-auto bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-7 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="font-display text-base font-bold text-[#242124]">Payment History</h3>
        {historyLoading && <Loader2 className="w-4 h-4 animate-spin text-[#A94F68]" />}
      </div>
      {paymentHistory.length === 0 ? (
        <p className="text-xs text-[#777078]">
          {isDemoMode
            ? 'Payment history is saved for registered accounts and syncs across all your devices.'
            : 'No payment records submitted yet.'}
        </p>
      ) : (
        <div className="space-y-3">
          {paymentHistory.map((item) => (
            <div key={item.id} className="rounded-2xl bg-[#F7F5F5] p-4 space-y-1.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-semibold text-[#242124] truncate">{item.reference}</span>
                {renderStatusBadge(item.status)}
              </div>
              <div className="flex items-center justify-between text-[#5E575D]">
                <span>{item.method}</span>
                <span className="font-semibold text-[#242124] tabular-nums">
                  {formatAmountWithCode(item.localAmount, item.currency)} (USD {item.usdAmount.toFixed(2)})
                </span>
              </div>
              <div className="flex items-center justify-between text-[#777078]">
                <span>{item.country}</span>
                <span>{formatDate(item.createdAt)}</span>
              </div>
              {item.proofUrl && isSafeHttpUrl(item.proofUrl) && (
                <a
                  href={item.proofUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[#A94F68] font-semibold hover:underline"
                >
                  <span>View submitted receipt</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
              {item.adminNote && (
                <div className="mt-1.5 rounded-xl bg-white border border-[#EBE2E2] px-3 py-2 text-[#4A454B]">
                  <span className="font-semibold text-[#242124]">Review note: </span>
                  {item.adminNote}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );

  if (isPaid || stage === 'confirmed') {
    return (
      <div className="space-y-5">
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
        {paymentHistory.length > 0 && historySection}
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
      <div className="space-y-5">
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
              <span className="font-medium text-[#242124]">
                {activeTab === 'manual' ? manualMethod : selectedMethodObj?.label}
              </span>
            </div>
          </div>

          {error && (
            <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-3 text-sm text-[#8D3E54]">
              {error}
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3">
            {activeTab === 'online' && (
              <button
                type="button"
                disabled={checkingStatus}
                onClick={handleVerifyStatus}
                className="flex-1 h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {checkingStatus && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Check Payment Status</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setStage('form');
                setError('');
                void loadPaymentHistory();
              }}
              className="flex-1 h-12 px-6 rounded-full border border-[#EBE2E2] hover:border-[#A94F68] text-[#242124] font-semibold text-sm cursor-pointer"
            >
              Back to Payment Options
            </button>
          </div>
        </div>
        {historySection}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="max-w-lg mx-auto bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-8 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-xl font-bold text-[#242124]">Agency Fee Payment</h2>
          <p className="text-xs text-[#777078]">
            One-time fee of USD {feeUsd.toFixed(2)} ({hasCountry ? formattedLocalAmount : 'converted at checkout'}) unlocks job and scholarship applications.
          </p>
        </div>

        {/* Mode switch */}
        <div className="flex items-center gap-1.5 bg-[#F7F5F5] p-1 rounded-full">
          <button
            type="button"
            onClick={() => {
              setActiveTab('online');
              setError('');
            }}
            className={`flex-1 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'online' ? 'bg-[#242124] text-white' : 'text-[#5E575D] hover:text-[#242124]'
            }`}
          >
            Pay Online
          </button>
          <button
            type="button"
            onClick={() => {
              setActiveTab('manual');
              setError('');
            }}
            className={`flex-1 py-2 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === 'manual' ? 'bg-[#A94F68] text-white' : 'text-[#5E575D] hover:text-[#242124]'
            }`}
          >
            Submit Payment Proof
          </button>
        </div>

        {/* Country (shared) */}
        <div className="space-y-1.5">
          <label htmlFor="payment-country" className="block text-sm font-semibold text-[#242124]">
            Country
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

        {activeTab === 'online' ? (
          <>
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

            <div className="space-y-1.5">
              <label
                htmlFor="payment-phone"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#242124]"
              >
                <Smartphone className="w-4 h-4 text-[#A94F68]" />
                <span>Phone Number</span>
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
              <span>
                {hasCountry
                  ? `Proceed to Pay ${formattedLocalAmount}`
                  : `Proceed to Pay USD ${feeUsd.toFixed(2)}`}
              </span>
            </button>
          </>
        ) : (
          <>
            <p className="text-xs text-[#5E575D] bg-[#F7F5F5] rounded-2xl p-3.5 leading-relaxed">
              Already paid via M-Pesa, bank transfer, or mobile money? Submit your transaction reference below for administrator verification. Your membership will unlock immediately after approval.
            </p>

            <div className="space-y-1.5">
              <label htmlFor="manual-method" className="block text-sm font-semibold text-[#242124]">
                Payment Method Used
              </label>
              <select
                id="manual-method"
                value={manualMethod}
                onChange={(e) => setManualMethod(e.target.value)}
                className="w-full h-12 rounded-2xl bg-[#F7F5F5] px-4 text-sm text-[#242124] outline-none focus:border-[#A94F68] border border-transparent"
              >
                {MANUAL_METHODS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="manual-ref" className="block text-sm font-semibold text-[#242124]">
                Transaction Reference *
              </label>
              <input
                id="manual-ref"
                type="text"
                maxLength={80}
                value={manualReference}
                onChange={(e) => setManualReference(e.target.value)}
                placeholder="e.g. QK12ABC345 or bank reference"
                className="w-full h-12 rounded-2xl bg-[#F7F5F5] px-4 text-sm text-[#242124] font-mono outline-none focus:border-[#A94F68] border border-transparent"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="manual-proof-url" className="block text-sm font-semibold text-[#242124]">
                Receipt / Proof Link (optional)
              </label>
              <input
                id="manual-proof-url"
                type="url"
                maxLength={600}
                value={manualProofUrl}
                onChange={(e) => setManualProofUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full h-12 rounded-2xl bg-[#F7F5F5] px-4 text-sm text-[#242124] outline-none focus:border-[#A94F68] border border-transparent"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="manual-proof-note" className="block text-sm font-semibold text-[#242124]">
                Sender Name / Details (optional)
              </label>
              <textarea
                id="manual-proof-note"
                rows={3}
                maxLength={500}
                value={manualProofNote}
                onChange={(e) => setManualProofNote(e.target.value)}
                placeholder="Sender name, phone number used, date/time of transfer..."
                className="w-full rounded-2xl bg-[#F7F5F5] px-4 py-3 text-sm text-[#242124] outline-none focus:border-[#A94F68] border border-transparent resize-none"
              />
            </div>

            {error && (
              <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-3 text-sm text-[#8D3E54]">
                {error}
              </div>
            )}

            <button
              type="button"
              disabled={manualSubmitting}
              onClick={handleSubmitManualProof}
              className="w-full h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {manualSubmitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <FileCheck2 className="w-4 h-4" />
              )}
              <span>Submit Proof for Admin Review</span>
            </button>
          </>
        )}
      </div>

      {historySection}
    </div>
  );
}
