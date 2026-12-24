import { useEffect, useState } from 'react';
import { collection, doc, getDocs, limit, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import {
  AlertCircle,
  CheckCircle2,
  CreditCard,
  Download,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { AFRICAN_COUNTRIES, AGENCY_FEE_USD, PaymentRecord } from '../types';
import { useAuth } from '../context/AuthContext';
import {
  ExchangeRateResponse,
  fetchExchangeRates,
  fetchPaymentConfig,
  initiateServerPayment,
  notifyTelegramApplicant,
  PaymentProviderConfig,
  verifyServerPayment,
} from '../lib/api';
import { db, extractSafeErrorMessage, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampString, formatLocalCurrency, makeUniqueId } from '../lib/validation';

interface PaymentScreenProps {
  onContactSupport: () => void;
  contextJobTitle?: string;
  onContinueToApplication?: () => void;
}

export function PaymentScreen({
  onContactSupport,
  contextJobTitle,
  onContinueToApplication,
}: PaymentScreenProps) {
  const { firebaseUser, isDemoMode, userRecord, platformSettings } = useAuth();
  const [country, setCountry] = useState(userRecord?.country || 'Kenya');
  const [method, setMethod] = useState('');
  const [phone, setPhone] = useState(
    `${userRecord?.phoneCode || userRecord?.callingCode || '+254'}${userRecord?.phoneNumber || userRecord?.phone || ''}`.replace(/\s+/g, '')
  );

  const [fxData, setFxData] = useState<ExchangeRateResponse | null>(null);
  const [fxLoading, setFxLoading] = useState(false);
  const [fxError, setFxError] = useState('');
  const [providerConfig, setProviderConfig] = useState<PaymentProviderConfig | null>(null);

  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [processing, setProcessing] = useState(false);
  const [verifyingRef, setVerifyingRef] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  const feeUsd = platformSettings.feeAmountUsd ?? AGENCY_FEE_USD;
  const exemptList = (platformSettings.feeExemptCountries || '')
    .split(',')
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  const isEmployer = userRecord?.role === 'employer';
  const isCountryExempt = exemptList.includes(country.toLowerCase());
  const isPaid =
    isEmployer ||
    userRecord?.paymentStatus === 'paid' ||
    userRecord?.paymentStatus === 'exempt' ||
    !platformSettings.feeEnabled ||
    isCountryExempt;

  const countryInfo = AFRICAN_COUNTRIES.find((c) => c.name === country) || AFRICAN_COUNTRIES[0];

  useEffect(() => {
    setMethod(countryInfo.paymentMethods[0]);
  }, [countryInfo.name]); // eslint-disable-line react-hooks/exhaustive-deps

  const loadRates = async (selectedCountry: string) => {
    setFxLoading(true);
    setFxError('');
    try {
      const data = await fetchExchangeRates(selectedCountry, feeUsd);
      setFxData(data);
    } catch (err) {
      setFxError(err instanceof Error ? err.message : 'Unable to fetch live exchange rates.');
    } finally {
      setFxLoading(false);
    }
  };

  useEffect(() => {
    void loadRates(country);
  }, [country, feeUsd]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    void fetchPaymentConfig().then(setProviderConfig);
  }, []);

  const loadPayments = async () => {
    if (isDemoMode || !firebaseUser) return;
    try {
      const q = query(collection(db, 'payments'), where('userId', '==', firebaseUser.uid), limit(20));
      const snap = await getDocs(q);
      const rows = snap.docs.map((d) => d.data() as PaymentRecord);
      setPayments(rows);
    } catch (err) {
      console.error('Could not load payments:', err);
    }
  };

  useEffect(() => {
    void loadPayments();
  }, [firebaseUser?.uid, isDemoMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleInitiatePayment = async () => {
    if (!userRecord || !fxData?.selected) return;
    setError('');
    setStatusMessage('');

    if (isDemoMode) {
      const demoRef = `DEMO-${Date.now().toString(36).toUpperCase()}`;
      const demoPay: PaymentRecord = {
        id: makeUniqueId('demo-pay'),
        reference: demoRef,
        userId: userRecord.uid,
        userName: userRecord.fullName,
        userEmail: userRecord.email,
        country,
        usdAmount: feeUsd,
        localAmount: fxData.selected.localAmount,
        currency: fxData.selected.currency,
        exchangeRate: fxData.selected.rate,
        rateDate: fxData.updatedAt,
        method,
        provider: 'Demo Preview',
        status: 'pending',
      };
      setPayments((prev) => [demoPay, ...prev]);
      setStatusMessage(`Demo reference ${demoRef} recorded locally as Pending (no real charge).`);
      return;
    }

    if (!firebaseUser) return;

    const isKenyaMpesa = country === 'Kenya' && method.toLowerCase().includes('m-pesa');
    if (isKenyaMpesa && phone.replace(/[^0-9]/g, '').length < 9) {
      setError('Please enter your M-Pesa phone number (e.g., 254712345678).');
      return;
    }

    setProcessing(true);
    const idempotencyKey = `${firebaseUser.uid}-${country}-${feeUsd}-${new Date().toISOString().slice(0, 13)}`;
    try {
      const initiated = await initiateServerPayment({
        userId: firebaseUser.uid,
        userEmail: userRecord.email,
        userName: userRecord.fullName,
        country,
        method,
        phone,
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

      await loadPayments();

      if (initiated.status === 'redirect_required' && initiated.paymentLink) {
        setStatusMessage(`Payment reference ${tx.reference} created. Complete checkout using the secure provider link below.`);
        const safeLink = new URL(initiated.paymentLink);
        if (safeLink.protocol === 'https:') {
          window.location.href = safeLink.toString();
        }
      } else if (initiated.status === 'stk_push_sent') {
        setStatusMessage(
          `M-Pesa STK Push sent (Ref: ${tx.reference}). ${initiated.message || 'Enter your PIN on your phone, then click Verify Status.'}`
        );
      } else {
        setStatusMessage(
          `Transaction reference ${tx.reference} recorded as Pending. ${initiated.message || ''}`
        );
      }
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, 'payments');
      } catch (wrapped) {
        setError(extractSafeErrorMessage(wrapped));
      }
    } finally {
      setProcessing(false);
    }
  };

  const handleVerify = async (payment: PaymentRecord) => {
    setError('');
    setStatusMessage('');
    if (isDemoMode) {
      setStatusMessage(`Demo reference ${payment.reference} stays Pending in preview mode (no live gateway check).`);
      return;
    }
    setVerifyingRef(payment.reference);
    try {
      const result = await verifyServerPayment(payment.reference, payment.providerTxId);
      if (result.verified && userRecord) {
        void notifyTelegramApplicant({
          eventType: 'payment_confirmed',
          applicantId: userRecord.uid,
          fullName: userRecord.fullName,
          country: payment.country,
          email: userRecord.email,
          privacyConsent: true,
          dedupeKey: `payment_confirmed:${payment.reference}`,
        });
      }
      setStatusMessage(
        result.verified
          ? `Server verified payment ${payment.reference}. Your account activation will sync shortly.`
          : result.message || `Payment ${payment.reference} is still pending provider confirmation.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to verify payment right now.');
    } finally {
      setVerifyingRef(null);
    }
  };

  const downloadReceipt = (payment: PaymentRecord) => {
    const receiptText = [
      'TERRALINK CAREERS — REGISTRATION FEE RECEIPT',
      '============================================',
      `Transaction Reference: ${payment.reference}`,
      `Candidate: ${payment.userName} (${payment.userEmail})`,
      `Country: ${payment.country}`,
      `USD Fee Amount: $${payment.usdAmount.toFixed(2)} USD`,
      `Local Equivalent: ${formatLocalCurrency(payment.localAmount, payment.currency)}`,
      `Exchange Rate: 1 USD = ${payment.exchangeRate} ${payment.currency}`,
      `Rate Date: ${payment.rateDate}`,
      `Method: ${payment.method} (${payment.provider})`,
      `Status: ${payment.status.toUpperCase()}`,
      '',
      'Disclosure: This fee is an agency registration/service fee.',
      'It does not guarantee employment or visa approval.',
      'Support: ' + platformSettings.contactEmail,
    ].join('\n');

    const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Terralink-Receipt-${payment.reference}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-8 space-y-2">
        <p className="text-sm font-semibold text-[#A94F68]">
          {contextJobTitle ? 'Activate Your Application Access' : 'Complete Your Registration'}
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">
          {isPaid
            ? 'Application access is active'
            : `Your agency registration fee is USD ${feeUsd}.`}
        </h2>
        <p className="text-sm text-[#5E575D] max-w-2xl leading-relaxed">
          {contextJobTitle
            ? `Complete your one-time USD ${feeUsd} agency registration/service fee to proceed with job applications including "${contextJobTitle}".`
            : 'Pay your local currency equivalent once per eligible account to activate your job application access. Once confirmed, you do not pay this fee repeatedly.'}
        </p>
      </div>

      {isPaid ? (
        <div className="bg-[#E9EED8] rounded-[24px] p-6 flex items-start gap-4">
          <CheckCircle2 className="w-6 h-6 text-[#354624] shrink-0 mt-0.5" />
          <div className="space-y-1 text-sm text-[#354624]">
            <p className="font-display font-semibold text-base">No registration fee due</p>
            <p>
              {isEmployer
                ? 'Employer registration, company verification, and job posting are completely free on Terralink Careers.'
                : !platformSettings.feeEnabled
                ? 'Registration fees are currently disabled by platform compliance settings.'
                : isCountryExempt
                ? `Candidates in ${country} are exempt under current recruitment compliance rules.`
                : 'Your registration fee has been confirmed and your account can submit job applications.'}
            </p>
            {contextJobTitle && onContinueToApplication && (
              <button
                type="button"
                onClick={onContinueToApplication}
                className="mt-3 inline-flex items-center rounded-full bg-[#354624] hover:bg-[#243018] text-white font-semibold text-xs px-5 py-2.5 cursor-pointer"
              >
                Continue to Application: {contextJobTitle}
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124]">Your country</label>
                <select
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  className="w-full h-11 rounded-2xl bg-[#F7F5F5] px-4 text-sm outline-none focus:border-[#A94F68] border border-transparent"
                >
                  {AFRICAN_COUNTRIES.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name} ({c.currency})
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124]">Payment method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full h-11 rounded-2xl bg-[#F7F5F5] px-4 text-sm outline-none focus:border-[#A94F68] border border-transparent"
                >
                  {countryInfo.paymentMethods.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {method.toLowerCase().includes('m-pesa') || method.toLowerCase().includes('mobile') || method.toLowerCase().includes('momo') ? (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124] inline-flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-[#A94F68]" />
                  Mobile money phone number
                </label>
                <input
                  type="tel"
                  maxLength={25}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g., 254712345678"
                  className="w-full h-11 rounded-2xl bg-[#F7F5F5] px-4 text-sm tabular-nums outline-none focus:border-[#A94F68] border border-transparent"
                />
              </div>
            ) : (
              <div className="rounded-2xl bg-[#F7F5F5] p-4 flex items-center gap-3 text-sm text-[#554F56]">
                <CreditCard className="w-5 h-5 text-[#A94F68] shrink-0" />
                <span>Visa, Mastercard, and supported local channels are processed via Flutterwave server checkout.</span>
              </div>
            )}

            {/* Live FX breakdown */}
            <div className="rounded-2xl bg-[#FCF9FA] border border-[#EBE2E2] p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-semibold text-[#777078]">Live Currency Conversion</span>
                <button
                  type="button"
                  onClick={() => loadRates(country)}
                  disabled={fxLoading}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#A94F68] cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${fxLoading ? 'animate-spin' : ''}`} />
                  Refresh rate
                </button>
              </div>

              {fxLoading ? (
                <p className="text-sm text-[#777078]">Fetching live USD exchange rate...</p>
              ) : fxError ? (
                <p className="text-sm text-[#8D3E54]">{fxError}</p>
              ) : fxData?.selected ? (
                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm text-[#554F56]">Amount due ({fxData.selected.currency})</span>
                    <span className="font-display text-2xl font-bold text-[#242124] tabular-nums">
                      {formatLocalCurrency(fxData.selected.localAmount, fxData.selected.currency)}
                    </span>
                  </div>
                  <div className="text-xs text-[#777078] space-y-0.5 tabular-nums">
                    <p>
                      Rate: 1 USD = {fxData.selected.rate.toLocaleString(undefined, { maximumFractionDigits: 4 })}{' '}
                      {fxData.selected.currency}
                    </p>
                    <p>Conversion date: {fxData.updatedAt}</p>
                  </div>
                </div>
              ) : null}
            </div>

            {providerConfig && !providerConfig.flutterwaveConfigured && !providerConfig.mpesaConfigured && (
              <div className="rounded-2xl bg-[#ECE3DF] p-4 flex items-start gap-3 text-xs text-[#4A4144] leading-relaxed">
                <AlertCircle className="w-4 h-4 text-[#A94F68] shrink-0 mt-0.5" />
                <span>
                  Live payment gateway credentials are not yet configured in server secrets. Submitting below records a genuine <strong>pending</strong> transaction reference without simulating or faking a paid status.
                </span>
              </div>
            )}

            {error && (
              <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-3.5 text-sm text-[#8D3E54]">
                {error}
              </div>
            )}
            {statusMessage && (
              <div className="rounded-2xl bg-[#EEF3E8] border border-[#D4DFC5] p-3.5 text-sm text-[#354624]">
                {statusMessage}
              </div>
            )}

            <button
              type="button"
              disabled={processing || fxLoading || !fxData?.selected}
              onClick={handleInitiatePayment}
              className="w-full h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
            >
              {processing && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                Proceed to Pay{' '}
                {fxData?.selected
                  ? formatLocalCurrency(fxData.selected.localAmount, fxData.selected.currency)
                  : `USD ${feeUsd}`}
              </span>
            </button>
          </div>

          <aside className="lg:col-span-5 bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
            <div className="flex items-center gap-2 font-display font-semibold text-[#242124]">
              <ShieldCheck className="w-5 h-5 text-[#A94F68]" />
              <span>Important Payment Disclosures</span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#554F56] leading-relaxed">
              <li>• This USD {feeUsd} payment is an agency registration and platform service fee — <strong>not</strong> a guarantee of employment or a visa.</li>
              <li>• Charged once per eligible account only (never repeated per application).</li>
              <li>• Accounts are activated only after server-side payment verification or owner reconciliation.</li>
              <li>• Duplicate processing is blocked with unique transaction references.</li>
              <li>• Failed or disputed payments can be reported directly to support.</li>
            </ul>
            <button
              type="button"
              onClick={onContactSupport}
              className="w-full rounded-full border border-[#D9BFC2] hover:border-[#A94F68] text-[#A94F68] font-semibold text-sm py-2.5 transition-colors cursor-pointer"
            >
              Need help with a payment?
            </button>
          </aside>
        </div>
      )}

      {/* Payment history & downloadable receipts */}
      <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#242124]">Payment History &amp; Receipts</h3>
        {payments.length === 0 ? (
          <p className="text-sm text-[#777078]">No transactions recorded yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#EBE2E2] text-xs text-[#777078]">
                  <th className="py-2.5 pr-4 font-semibold">Reference</th>
                  <th className="py-2.5 pr-4 font-semibold">Amount</th>
                  <th className="py-2.5 pr-4 font-semibold">Method</th>
                  <th className="py-2.5 pr-4 font-semibold">Status</th>
                  <th className="py-2.5 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F2ECEB]">
                {payments.map((pay) => (
                  <tr key={pay.id}>
                    <td className="py-3 pr-4 font-mono text-xs text-[#242124]">{pay.reference}</td>
                    <td className="py-3 pr-4 tabular-nums font-medium">
                      {formatLocalCurrency(pay.localAmount, pay.currency)}
                    </td>
                    <td className="py-3 pr-4 text-xs text-[#554F56]">{pay.method}</td>
                    <td className="py-3 pr-4 text-xs font-semibold capitalize text-[#242124]">{pay.status}</td>
                    <td className="py-3 text-right space-x-2 whitespace-nowrap">
                      {pay.status === 'pending' && (
                        <button
                          type="button"
                          onClick={() => handleVerify(pay)}
                          disabled={verifyingRef === pay.reference}
                          className="text-xs font-semibold text-[#A94F68] hover:underline cursor-pointer"
                        >
                          {verifyingRef === pay.reference ? 'Checking...' : 'Verify'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => downloadReceipt(pay)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#242124] hover:text-[#A94F68] cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" />
                        Receipt
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
