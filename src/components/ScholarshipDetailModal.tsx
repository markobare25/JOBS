import { useState } from 'react';
import {
  Award,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  GraduationCap,
  Loader2,
  Lock,
  MapPin,
  ShieldCheck,
  X,
} from 'lucide-react';
import { ScholarshipRecord } from '../types';

interface ScholarshipDetailModalProps {
  scholarship: ScholarshipRecord | null;
  canApply: boolean;
  isSignedIn: boolean;
  profileCompleted?: boolean;
  alreadyApplied: boolean;
  isSaved?: boolean;
  onToggleSave?: (scholarship: ScholarshipRecord) => void;
  onClose: () => void;
  onApply: (scholarship: ScholarshipRecord, coverNote: string) => Promise<void>;
  onRedirectToPayment: (scholarship: ScholarshipRecord) => void;
  onRedirectToProfile?: (scholarship: ScholarshipRecord) => void;
  onRedirectToAuth: (scholarship: ScholarshipRecord) => void;
}

export function ScholarshipDetailModal({
  scholarship,
  canApply,
  isSignedIn,
  profileCompleted = true,
  alreadyApplied,
  isSaved = false,
  onToggleSave,
  onClose,
  onApply,
  onRedirectToPayment,
  onRedirectToProfile,
  onRedirectToAuth,
}: ScholarshipDetailModalProps) {
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!scholarship) return null;

  // Strict agency flow: 1) Login -> 2) Premium Agency Fee Payment -> 3) Profile Completion -> 4) On-Site Submit
  const handleAction = async () => {
    setError('');
    if (!isSignedIn) {
      onRedirectToAuth(scholarship);
      return;
    }
    if (!canApply) {
      onRedirectToPayment(scholarship);
      return;
    }
    if (!profileCompleted && onRedirectToProfile) {
      onRedirectToProfile(scholarship);
      return;
    }
    setSubmitting(true);
    try {
      await onApply(scholarship, coverNote);
      setCoverNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit scholarship application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="bg-white w-full sm:max-w-2xl max-h-[92vh] rounded-t-[28px] sm:rounded-[28px] overflow-hidden flex flex-col shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#DDD4D4]" />
        </div>

        <div className="bg-[#EBE2E2] p-6 flex items-start justify-between gap-4 shrink-0">
          <div className="space-y-1.5 min-w-0">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#A94F68]">
              <GraduationCap className="w-4 h-4 shrink-0" />
              <span>{scholarship.country} · {scholarship.qualificationLevel}</span>
            </p>
            <h2 className="font-display text-2xl font-bold text-[#242124] leading-snug">
              {scholarship.title}
            </h2>
            <p className="text-sm font-medium text-[#554F56]">{scholarship.provider}</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(scholarship)}
                aria-label={isSaved ? 'Remove bookmark' : 'Save scholarship'}
                className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm cursor-pointer ${
                  isSaved ? 'bg-[#A94F68] text-white' : 'bg-white text-[#242124]'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close scholarship details"
              className="w-10 h-10 rounded-full bg-white text-[#242124] flex items-center justify-center shadow-sm cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 space-y-5 flex-1">
          <div className="grid sm:grid-cols-3 gap-3 text-xs bg-[#F7F5F5] rounded-2xl p-4">
            <div>
              <p className="text-[#777078]">Country</p>
              <p className="font-semibold text-[#242124] mt-0.5 inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#A94F68] shrink-0" />
                <span>{scholarship.country}</span>
              </p>
            </div>
            <div>
              <p className="text-[#777078]">Funding</p>
              <p className="font-semibold text-[#242124] mt-0.5 inline-flex items-center gap-1">
                <Award className="w-3.5 h-3.5 text-[#A94F68] shrink-0" />
                <span>{scholarship.fundingType || 'See coverage'}</span>
              </p>
            </div>
            <div>
              <p className="text-[#777078]">Deadline</p>
              <p className="font-semibold text-[#242124] mt-0.5 inline-flex items-center gap-1">
                <CalendarDays className="w-3.5 h-3.5 text-[#A94F68] shrink-0" />
                <span>{scholarship.deadline || 'Open cycle'}</span>
              </p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FCF4F6] border border-[#EBCAD3] p-4 flex items-start gap-3 text-xs text-[#5F2536] leading-relaxed">
            <ShieldCheck className="w-5 h-5 text-[#A94F68] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Premium Member On-Site Application</p>
              <p>
                All scholarship applications are submitted directly inside Terralink Careers and handled by our agency team for premium members only.
              </p>
            </div>
          </div>

          <div className="space-y-3 text-sm text-[#4A454B] leading-relaxed">
            <div>
              <h3 className="font-display font-semibold text-[#242124] mb-1">Funding Coverage</h3>
              <p>{scholarship.coverage}</p>
            </div>
            {scholarship.eligibility && (
              <div>
                <h3 className="font-display font-semibold text-[#242124] mb-1">Eligibility Requirements</h3>
                <p>{scholarship.eligibility}</p>
              </div>
            )}
            <div>
              <h3 className="font-display font-semibold text-[#242124] mb-1">Institution / Provider</h3>
              <p>{scholarship.provider} ({scholarship.sourceName})</p>
            </div>
          </div>

          {isSignedIn && canApply && !alreadyApplied && (
            <div className="space-y-1.5 pt-2 border-t border-[#EBE2E2]">
              <label className="block text-sm font-semibold text-[#242124]">
                Statement of interest (optional)
              </label>
              <textarea
                rows={3}
                maxLength={1500}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                placeholder="Briefly describe your academic background, target field, and scholarship goals..."
                className="w-full rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white p-3.5 text-sm outline-none"
              />
            </div>
          )}

          {error && (
            <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-3.5 text-sm text-[#8D3E54]">
              {error}
            </div>
          )}
        </div>

        <div className="p-4 sm:p-5 border-t border-[#EBE2E2] bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#DDD4D4] text-[#242124] font-semibold text-sm px-5 py-2.5 hover:bg-[#F7F5F5] cursor-pointer"
          >
            Close
          </button>

          {alreadyApplied ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E9EED8] text-[#354624] font-semibold text-sm px-6 py-2.5">
              <CheckCircle2 className="w-4 h-4" />
              Applied
            </span>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={() => void handleAction()}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-7 py-2.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : !canApply && isSignedIn ? (
                <Lock className="w-4 h-4" />
              ) : null}
              <span>
                {!isSignedIn
                  ? 'APPLY NOW'
                  : !canApply
                  ? 'APPLY NOW · Pay Agency Fee'
                  : !profileCompleted
                  ? 'Complete Profile to Apply'
                  : 'SUBMIT APPLICATION'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
