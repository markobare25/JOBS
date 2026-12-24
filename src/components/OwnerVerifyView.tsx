import { useEffect, useState } from 'react';
import { doc, getDoc, serverTimestamp, updateDoc } from 'firebase/firestore';
import { ArrowLeft, CheckCircle2, Loader2, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import { fetchOwnerVerifyPreview, submitOwnerVerifyDecision } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { db } from '../lib/firebase';
import { clampString } from '../lib/validation';
import type { CompanyVerificationRecord, JobRecord } from '../types';

interface OwnerVerifyViewProps {
  onBack: () => void;
}

export function OwnerVerifyView({ onBack }: OwnerVerifyViewProps) {
  const { isAdmin } = useAuth();
  const params = new URLSearchParams(window.location.search);
  const type = (params.get('type') === 'job' ? 'job' : 'employer') as 'employer' | 'job';
  const id = params.get('id') || '';
  const token = params.get('token') || '';

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [item, setItem] = useState<{
    type: 'employer' | 'job';
    id: string;
    title: string;
    companyName: string;
    country: string;
    registrationNumber?: string;
    businessLicenseNumber?: string;
    contactName?: string;
    email?: string;
    phone?: string;
    website?: string;
    status: 'pending' | 'approved' | 'rejected';
    reviewerNotes?: string;
    submittedAt: string;
    decidedAt?: string;
  } | null>(null);
  const [passcode, setPasscode] = useState('');
  const [reviewerNotes, setReviewerNotes] = useState('');
  const [saving, setSaving] = useState(false);
  const [decisionResult, setDecisionResult] = useState<'approved' | 'rejected' | null>(null);

  const [tokenValid, setTokenValid] = useState(false);

  useEffect(() => {
    let active = true;
    if (!id || !token) {
      setError('Missing verification link parameters. Open the protected review link sent to your Telegram.');
      setLoading(false);
      return;
    }
    void fetchOwnerVerifyPreview(type, id, token)
      .then(async (res) => {
        if (!active) return;
        setTokenValid(Boolean(res.valid));
        if (res.item) {
          setItem(res.item);
          return;
        }
        // Fallback: if owner is signed in as admin, load live details directly from Firestore
        if (isAdmin) {
          try {
            if (type === 'employer') {
              const verSnap = await getDoc(doc(db, 'company_verifications', `ver_${id}`));
              if (verSnap.exists() && active) {
                const v = verSnap.data() as CompanyVerificationRecord;
                setItem({
                  type: 'employer',
                  id,
                  title: `Verification: ${v.registeredCompanyName}`,
                  companyName: v.registeredCompanyName,
                  country: v.countryOfRegistration,
                  registrationNumber: v.registrationNumber,
                  businessLicenseNumber: v.businessLicenseNumber,
                  contactName: v.contactPerson,
                  email: v.officialBusinessEmail,
                  phone: v.businessPhone,
                  website: v.website,
                  status: v.status,
                  reviewerNotes: v.reviewerNotes,
                  submittedAt: '',
                });
                return;
              }
            } else {
              const jobSnap = await getDoc(doc(db, 'jobs', id));
              if (jobSnap.exists() && active) {
                const j = jobSnap.data() as JobRecord;
                setItem({
                  type: 'job',
                  id,
                  title: j.title,
                  companyName: j.companyName,
                  country: j.destinationCountry,
                  status: j.approvalStatus === 'approved' ? 'approved' : j.approvalStatus === 'rejected' ? 'rejected' : 'pending',
                  submittedAt: '',
                });
                return;
              }
            }
          } catch {
            // Leave generic item below
          }
        }
        if (active) {
          setItem({
            type,
            id,
            title: type === 'employer' ? 'Company Verification Request' : 'Job Vacancy Review',
            companyName: id,
            country: 'Check Telegram alert details',
            status: 'pending',
            submittedAt: '',
          });
        }
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Invalid or expired verification link.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [type, id, token, isAdmin]);

  const handleDecision = async (decision: 'approved' | 'rejected') => {
    setError('');
    setSaving(true);
    try {
      await submitOwnerVerifyDecision({
        type,
        id,
        token: token || undefined,
        passcode: passcode.trim() || undefined,
        decision,
        reviewerNotes: reviewerNotes.trim(),
      });

      // If the owner is also signed in with the verified admin account, sync decision directly to Firestore
      if (isAdmin && id) {
        if (type === 'employer') {
          await updateDoc(doc(db, 'employers', id), {
            verified: decision === 'approved',
            approvalStatus: decision,
            verificationNotes: clampString(reviewerNotes, 600),
            updatedAt: serverTimestamp(),
          }).catch(() => {});
          await updateDoc(doc(db, 'company_verifications', `ver_${id}`), {
            status: decision,
            reviewerNotes: clampString(reviewerNotes, 600),
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        } else {
          await updateDoc(doc(db, 'jobs', id), {
            approvalStatus: decision,
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
      }

      setDecisionResult(decision);
      setItem((prev) => (prev ? { ...prev, status: decision, reviewerNotes } : prev));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save verification decision.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5F5] flex flex-col">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#242124] hover:text-[#A94F68] cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Terralink Careers</span>
          </button>
          <span className="text-xs font-semibold text-[#A94F68] bg-[#F1DCE8] px-3 py-1 rounded-full">
            Private Owner Review
          </span>
        </div>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-6 py-8">
        <div className="bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-8 space-y-6 shadow-sm">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-7 h-7 text-[#A94F68] shrink-0 mt-0.5" />
            <div>
              <h1 className="font-display text-2xl font-bold text-[#242124]">
                {type === 'employer' ? 'Company Verification Review' : 'Job Vacancy Review'}
              </h1>
              <p className="text-xs text-[#777078] mt-0.5">
                Protected link issued via Telegram. Not indexed or exposed in public navigation.
              </p>
            </div>
          </div>

          {loading ? (
            <div className="py-12 flex items-center justify-center gap-2 text-sm text-[#777078]">
              <Loader2 className="w-5 h-5 animate-spin text-[#A94F68]" />
              Validating review token...
            </div>
          ) : error && !item ? (
            <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-5 flex items-start gap-3 text-sm text-[#8D3E54]">
              <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          ) : item && tokenValid ? (
            <div className="space-y-5">
              <div className="rounded-2xl bg-[#F7F5F5] p-5 grid sm:grid-cols-2 gap-3 text-sm">
                <Detail label="Company" value={item.companyName} />
                <Detail label="Country" value={item.country} />
                <Detail label="Item" value={item.title} />
                <Detail label="Current Status" value={item.status.toUpperCase()} />
                {item.registrationNumber && <Detail label="Registration No." value={item.registrationNumber} />}
                {item.businessLicenseNumber && <Detail label="Business Licence" value={item.businessLicenseNumber} />}
                {item.contactName && <Detail label="Contact Person" value={item.contactName} />}
                {item.email && <Detail label="Email" value={item.email} />}
                {item.phone && <Detail label="Phone" value={item.phone} />}
                {item.website && <Detail label="Website" value={item.website} />}
              </div>

              {error && (
                <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-3.5 text-sm text-[#8D3E54]">
                  {error}
                </div>
              )}

              {decisionResult && (
                <div className={`rounded-2xl p-4 text-sm font-semibold flex items-center gap-2 ${
                  decisionResult === 'approved' ? 'bg-[#E9EED8] text-[#354624]' : 'bg-[#FDF2F4] text-[#8D3E54]'
                }`}>
                  {decisionResult === 'approved' ? <CheckCircle2 className="w-5 h-5" /> : <XCircle className="w-5 h-5" />}
                  Decision saved: {decisionResult.toUpperCase()}
                  {!isAdmin && ' (Sign in as owner to sync Firestore record immediately if needed.)'}
                </div>
              )}

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#242124]">Owner passcode (optional if using valid Telegram link)</label>
                  <input
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="OWNER_ACCESS_KEY"
                    className="w-full h-11 rounded-2xl bg-[#F7F5F5] px-4 text-sm outline-none border border-transparent focus:border-[#A94F68]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-[#242124]">Reviewer notes (optional)</label>
                  <textarea
                    rows={3}
                    maxLength={600}
                    value={reviewerNotes}
                    onChange={(e) => setReviewerNotes(e.target.value)}
                    placeholder="Add brief approval or rejection reason..."
                    className="w-full rounded-2xl bg-[#F7F5F5] p-3.5 text-sm outline-none border border-transparent focus:border-[#A94F68]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleDecision('approved')}
                  className="flex-1 h-12 rounded-full bg-[#354624] hover:bg-[#2A381D] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <CheckCircle2 className="w-4 h-4" />
                  Approve
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleDecision('rejected')}
                  className="flex-1 h-12 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  <XCircle className="w-4 h-4" />
                  Reject
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </main>
    </div>
  );
}

function Detail({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs text-[#777078]">{label}</p>
      <p className="font-semibold text-[#242124] break-words">{value}</p>
    </div>
  );
}
