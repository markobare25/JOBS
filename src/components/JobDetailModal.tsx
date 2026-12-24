import { useState } from 'react';
import { BadgeCheck, CalendarDays, CheckCircle2, Globe2, Loader2, MapPin, Plane, X } from 'lucide-react';
import { JobRecord } from '../types';
import { SafeImage } from './ImageCard';

interface JobDetailModalProps {
  job: JobRecord | null;
  canApply: boolean;
  isSignedIn: boolean;
  alreadyApplied: boolean;
  isEmployerOrAdmin: boolean;
  onClose: () => void;
  onApply: (job: JobRecord, coverNote: string) => Promise<void>;
  onRedirectToPayment: (job: JobRecord) => void;
  onRedirectToAuth: () => void;
}

export function JobDetailModal({
  job,
  canApply,
  isSignedIn,
  alreadyApplied,
  isEmployerOrAdmin,
  onClose,
  onApply,
  onRedirectToPayment,
  onRedirectToAuth,
}: JobDetailModalProps) {
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!job) return null;

  const handleAction = async () => {
    setError('');
    if (!isSignedIn) {
      onRedirectToAuth();
      return;
    }
    if (job.isSample) {
      setError('This is a demonstration sample listing. Administrators can replace sample jobs with verified employer postings.');
      return;
    }
    if (!canApply) {
      onRedirectToPayment(job);
      return;
    }
    setSubmitting(true);
    try {
      await onApply(job, coverNote);
      setCoverNote('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not submit application.');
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
        {/* Mobile drag handle */}
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#DDD4D4]" />
        </div>

        <div className="relative h-48 sm:h-56 w-full shrink-0 bg-[#ECE3DF]">
          <SafeImage imageKey={job.imageKey} alt={job.title} className="w-full h-full" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close job details"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/95 text-[#242124] flex items-center justify-center shadow-sm hover:bg-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-6 space-y-5 flex-1">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#A94F68]">
              {job.category}
              <span aria-hidden="true"> · </span>
              {job.isSample ? 'Sample Listing (Demo)' : job.verifiedEmployer ? 'Verified Employer' : 'Approved Listing'}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#242124]">{job.title}</h2>
            <p className="text-sm font-medium text-[#554F56] inline-flex items-center gap-1.5">
              {job.companyName}
              {job.verifiedEmployer && <BadgeCheck className="w-4 h-4 text-[#A94F68]" />}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-[#F7F5F5] rounded-2xl p-4">
            <div>
              <p className="text-[#777078]">Location</p>
              <p className="font-semibold text-[#242124] mt-0.5 inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#A94F68]" />
                {job.location}
              </p>
            </div>
            <div>
              <p className="text-[#777078]">Salary</p>
              <p className="font-semibold text-[#242124] mt-0.5 tabular-nums">{job.salaryLabel}</p>
            </div>
            <div>
              <p className="text-[#777078]">Experience</p>
              <p className="font-semibold text-[#242124] mt-0.5">{job.experienceLevel}</p>
            </div>
            <div>
              <p className="text-[#777078]">Deadline</p>
              <p className="font-semibold text-[#242124] mt-0.5 tabular-nums inline-flex items-center gap-1">
                <CalendarDays className="w-3.5 h-3.5 text-[#A94F68]" />
                {job.deadline}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#554F56]">
            <span className="inline-flex items-center gap-1.5">
              <Globe2 className="w-4 h-4 text-[#A94F68]" />
              {job.visaSponsorship ? 'Visa sponsorship available' : 'No visa sponsorship listed'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Plane className="w-4 h-4 text-[#A94F68]" />
              {job.relocationAssistance ? 'Relocation assistance available' : 'Self-arranged relocation'}
            </span>
            <span className="tabular-nums">{job.vacancies} vacancies</span>
          </div>

          {job.isSample && (
            <div className="rounded-2xl bg-[#ECE3DF] p-4 text-xs text-[#4A4144] leading-relaxed">
              This is a sample demonstration listing to showcase how international opportunities appear on Terralink Careers. Real employer openings require administrator verification.
            </div>
          )}

          <div className="space-y-3 text-sm text-[#4A454B] leading-relaxed">
            <div>
              <h3 className="font-display font-semibold text-[#242124] mb-1">About the role</h3>
              <p>{job.description}</p>
            </div>
            {job.responsibilities && (
              <div>
                <h3 className="font-display font-semibold text-[#242124] mb-1">Responsibilities</h3>
                <p>{job.responsibilities}</p>
              </div>
            )}
            {job.qualifications && (
              <div>
                <h3 className="font-display font-semibold text-[#242124] mb-1">Qualifications</h3>
                <p>{job.qualifications}</p>
              </div>
            )}
            {job.benefits && (
              <div>
                <h3 className="font-display font-semibold text-[#242124] mb-1">Benefits</h3>
                <p>{job.benefits}</p>
              </div>
            )}
          </div>

          {!isEmployerOrAdmin && isSignedIn && canApply && !alreadyApplied && !job.isSample && (
            <div className="space-y-1.5 pt-2 border-t border-[#EBE2E2]">
              <label className="block text-sm font-semibold text-[#242124]">
                Short cover note (optional)
              </label>
              <textarea
                rows={3}
                maxLength={1500}
                value={coverNote}
                onChange={(e) => setCoverNote(e.target.value)}
                placeholder="Share a brief highlight of your relevant experience and availability..."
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

        <div className="p-4 sm:p-5 border-t border-[#EBE2E2] bg-white flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#DDD4D4] text-[#242124] font-semibold text-sm px-5 py-3 hover:bg-[#F7F5F5] cursor-pointer"
          >
            Close
          </button>

          {isEmployerOrAdmin ? (
            <span className="text-xs text-[#777078]">Viewing in preview mode</span>
          ) : alreadyApplied ? (
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E9EED8] text-[#354624] font-semibold text-sm px-6 py-3">
              <CheckCircle2 className="w-4 h-4" />
              Applied
            </span>
          ) : (
            <button
              type="button"
              disabled={submitting}
              onClick={handleAction}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-7 py-3 transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>
                {!isSignedIn
                  ? 'Sign In to Apply'
                  : job.isSample
                  ? 'Sample Listing'
                  : !canApply
                  ? 'Activate Access to Apply'
                  : 'Apply Now'}
              </span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
