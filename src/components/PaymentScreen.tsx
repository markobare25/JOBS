import { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { AFRICAN_COUNTRIES, AGENCY_FEE_USD } from '../types';
import { useAuth } from '../context/AuthContext';
import { ExchangeRateResponse, fetchExchangeRates, initiateServerPayment } from '../lib/api';
import { db, extractSafeErrorMessage, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampString, formatLocalCurrency, makeUniqueId } from '../lib/validation';

interface PaymentScreenProps {
  onContactSupport?: () => void;
  contextJobTitle?: string;
  onContinueToApplication?: () => void;
}

export function PaymentScreen({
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

  const [processing, setProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [error, setError] = useState('');

  const feeUsd = platformSettings.feeAmountUsd ?? AGENCY_FEE_USD;
  const isEmployer = userRecord?.role === 'employer';
  const isPaid =
    isEmployer ||
    userRecord?.paymentStatus === 'paid' ||
    userRecord?.paymentStatus === 'exempt' ||
    !platformSettings.feeEnabled;

  const countryInfo = AFRICAN_COUNTRIES.find((c) => c.name === country) || AFRICAN_COUNTRIES[0];
  const requiresPhone =
    method.toLowerCase().includes('m-pesa') ||
    method.toLowerCase().includes('mobile') ||
    method.toLowerCase().includes('momo');

  useEffect(() => {
    setMethod(countryInfo.paymentMethods[0]);
  }, [countryInfo.name]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    let active = true;
    const loadRates = async () => {
      setFxLoading(true);
      setFxError('');
      try {
        const data = await fetchExchangeRates(country, feeUsd);
        if (active) setFxData(data);
      } catch (err) {
        if (active) setFxError(err instanceof Error ? err.message : 'Unable to fetch exchange rate.');
      } finally {
        if (active) setFxLoading(false);
      }
    };
    void loadRates();
    return () => {
      active = false;
    };
  }, [country, feeUsd]);

  const handleInitiatePayment = async () => {
    if (!userRecord || !fxData?.selected) return;
    setError('');
    setStatusMessage('');

    if (isDemoMode) {
      const demoRef = `DEMO-${Date.now().toString(36).toUpperCase()}`;
      setStatusMessage(`Ref: ${demoRef}`);
      return;
    }

    if (!firebaseUser) return;

    const isKenyaMpesa = country === 'Kenya' && method.toLowerCase().includes('m-pesa');
    if (isKenyaMpesa && phone.replace(/[^0-9]/g, '').length < 9) {
      setError('Enter your M-Pesa phone number.');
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

      if (initiated.status === 'redirect_required' && initiated.paymentLink) {
        const safeLink = new URL(initiated.paymentLink);
        if (safeLink.protocol === 'https:') {
          window.location.href = safeLink.toString();
        }
      } else if (initiated.status === 'stk_push_sent') {
        setStatusMessage(`STK Push sent (${tx.reference}).`);
      } else {
        setStatusMessage(`Ref: ${tx.reference}`);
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

  if (isPaid) {
    return (
      <div className="max-w-lg mx-auto bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-8 flex flex-col items-center text-center gap-4">
        <CheckCircle2 className="w-10 h-10 text-[#354624]" />
        <p className="font-display text-xl font-bold text-[#242124]">Paid</p>
        {contextJobTitle && onContinueToApplication && (
          <button
            type="button"
            onClick={onContinueToApplication}
            className="w-full h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm transition-colors cursor-pointer"
          >
            Continue
          </button>
        )}
      </div>
    );
  }

  const buttonAmount = fxData?.selected
    ? formatLocalCurrency(fxData.selected.localAmount, fxData.selected.currency)
    : `USD ${feeUsd}`;

  return (
    <div className="max-w-lg mx-auto bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-8 space-y-5">
      <div className="space-y-1.5">
        <label className="block text-sm font-semibold text-[#242124]">Country</label>
        <select
          value={country}
          onChange={(e) => setCountry(e.target.value)}
          className="w-full h-12 rounded-2xl bg-[#F7F5F5] px-4 text-sm text-[#242124] outline-none focus:border-[#A94F68] border border-transparent"
        >
          {AFRICAN_COUNTRIES.map((c) => (
            <option key={c.name} value={c.name}>
              {c.name}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1.5">
        <label className="block text-sm font-semibold text-[#242124]">Method of Payment</label>
        <select
          value={method}
          onChange={(e) => setMethod(e.target.value)}
          className="w-full h-12 rounded-2xl bg-[#F7F5F5] px-4 text-sm text-[#242124] outline-none focus:border-[#A94F68] border border-transparent"
        >
          {countryInfo.paymentMethods.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {requiresPhone && (
        <div className="space-y-1.5">
          <label className="block text-sm font-semibold text-[#242124]">Phone Number</label>
          <input
            type="tel"
            maxLength={25}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="254712345678"
            className="w-full h-12 rounded-2xl bg-[#F7F5F5] px-4 text-sm text-[#242124] tabular-nums outline-none focus:border-[#A94F68] border border-transparent"
          />
        </div>
      )}

      {(error || fxError) && (
        <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-3 text-sm text-[#8D3E54]">
          {error || fxError}
        </div>
      )}

      {statusMessage && (
        <div className="rounded-2xl bg-[#EEF3E8] border border-[#D4DFC5] p-3 text-sm text-[#354624]">
          {statusMessage}
        </div>
      )}

      <button
        type="button"
        disabled={processing || fxLoading || !fxData?.selected}
        onClick={handleInitiatePayment}
        className="w-full h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60 tabular-nums"
      >
        {(processing || fxLoading) && <Loader2 className="w-4 h-4 animate-spin" />}
        <span>Proceed to Pay {buttonAmount}</span>
      </button>
    </div>
  );
}
