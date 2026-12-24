import React, { useState } from 'react';
import { Flag, Loader2, ShieldAlert, X } from 'lucide-react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { reportSuspiciousListing } from '../lib/api';
import { db } from '../lib/firebase';
import { clampString, makeUniqueId } from '../lib/validation';

interface ReportListingModalProps {
  open: boolean;
  opportunityId: string;
  opportunityTitle: string;
  sourceName?: string;
  reporterId?: string;
  reporterEmail?: string;
  onClose: () => void;
}

const REPORT_REASONS = [
  'Suspected scam or fraudulent fee request',
  'Expired or closed opportunity',
  'Misleading salary or visa claim',
  'Broken or suspicious external link',
  'Duplicate or spam listing',
  'Other concern',
];

export function ReportListingModal({
  open,
  opportunityId,
  opportunityTitle,
  sourceName,
  reporterId,
  reporterEmail,
  onClose,
}: ReportListingModalProps) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submittedRef, setSubmittedRef] = useState('');

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await reportSuspiciousListing({
        opportunityId,
        opportunityTitle,
        sourceName,
        reason,
        details: clampString(details, 600),
        reporterEmail,
      });

      if (reporterId) {
        try {
          const reportId = makeUniqueId('rpt');
          await setDoc(doc(db, 'listing_reports', reportId), {
            id: reportId,
            reporterId,
            opportunityId: clampString(opportunityId, 160),
            opportunityTitle: clampString(opportunityTitle, 180),
            sourceName: clampString(sourceName || 'Platform', 80),
            reason: clampString(reason, 120),
            details: clampString(details, 1000),
            status: 'open',
            createdAt: serverTimestamp(),
          });
        } catch {
          // Server Telegram report already recorded
        }
      }

      setSubmittedRef(res.reportRef);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit report right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full max-w-md rounded-[28px] p-6 space-y-5 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8D3E54]">
              <Flag className="w-3.5 h-3.5" />
              Report Listing
            </p>
            <h3 className="font-display text-lg font-bold text-[#242124] leading-snug">
              {opportunityTitle}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report modal"
            className="w-9 h-9 rounded-full bg-[#F7F5F5] flex items-center justify-center text-[#554F56] hover:text-[#242124] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submittedRef ? (
          <div className="space-y-4">
            <div className="rounded-2xl bg-[#E9EED8] p-4 text-sm text-[#354624]">
              Thank you for flagging this opportunity. Reference <strong>{submittedRef}</strong> has been sent to our verification team for review.
            </div>
            <button
              type="button"
              onClick={() => {
                setSubmittedRef('');
                setDetails('');
                onClose();
              }}
              className="w-full h-11 rounded-full bg-[#A94F68] text-white font-semibold text-sm cursor-pointer"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-3 text-xs text-[#8D3E54] flex items-start gap-2">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#242124]">Reason</label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full h-11 rounded-2xl bg-[#F7F5F5] px-4 text-sm outline-none focus:border-[#A94F68] border border-transparent"
              >
                {REPORT_REASONS.map((r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-[#242124]">Additional details (optional)</label>
              <textarea
                rows={3}
                maxLength={600}
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="Share what looked suspicious or incorrect..."
                className="w-full rounded-2xl bg-[#F7F5F5] p-3.5 text-sm outline-none focus:border-[#A94F68] border border-transparent"
              />
            </div>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="flex-1 h-11 rounded-full border border-[#DDD4D4] text-sm font-semibold text-[#242124] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="flex-1 h-11 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit Report
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
