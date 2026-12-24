import { useState } from 'react';
import {
  BadgeCheck,
  Bookmark,
  CalendarDays,
  CheckCircle2,
  Flag,
  Globe2,
  Loader2,
  Lock,
  MapPin,
  Plane,
  ShieldCheck,
  X,
} from 'lucide-react';
import { JobRecord } from '../types';
import { cleanJobTitle, getBriefJobDetails, getDisplaySalary } from '../lib/jobFormatting';
import { SafeImage } from './ImageCard';

interface JobDetailModalProps {
  job: JobRecord | null;
  canApply: boolean;
  isSignedIn: boolean;
  profileCompleted?: boolean;
  alreadyApplied: boolean;
  isEmployerOrAdmin: boolean;
  isSaved?: boolean;
  onToggleSave?: (job: JobRecord) => void;
  onReport?: (job: JobRecord) => void;
  onClose: () => void;
  onApply: (job: JobRecord, coverNote: string) => Promise<void>;
  onRedirectToProfile?: (job: JobRecord) => void;
  onRedirectToPayment: (job: JobRecord) => void;
  onRedirectToAuth: (job: JobRecord) => void;
}

export function JobDetailModal({
  job,
  canApply,
  isSignedIn,
  profileCompleted = true,
  alreadyApplied,
  isEmployerOrAdmin,
  isSaved = false,
  onToggleSave,
  onReport,
  onClose,
  onApply,
  onRedirectToProfile,
  onRedirectToPayment,
  onRedirectToAuth,
}: JobDetailModalProps) {
  const [coverNote, setCoverNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!job) return null;

  const displayTitle = cleanJobTitle(job.title);
  const displaySalary = getDisplaySalary(job.salaryLabel);
  const briefDetails = getBriefJobDetails(job);

  // Strict agency sequence: 1) Login -> 2) Premium Agency Fee Payment -> 3) Profile Completion -> 4) On-Site Submit
  const handleAction = async () => {
    setError('');
    if (!isSignedIn) {
      onRedirectToAuth(job);
      return;
    }
    if (!canApply) {
      onRedirectToPayment(job);
      return;
    }
    if (!profileCompleted && onRedirectToProfile) {
      onRedirectToProfile(job);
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
        <div className="sm:hidden pt-3 pb-1 flex justify-center">
          <div className="w-10 h-1.5 rounded-full bg-[#DDD4D4]" />
        </div>

        <div className="relative h-44 sm:h-52 w-full shrink-0 bg-[#ECE3DF]">
          <SafeImage
            imageKey={job.imageKey}
            src={job.companyLogo}
            alt={job.title}
            className="w-full h-full"
            imgClassName={job.companyLogo ? 'w-full h-full object-contain bg-white p-8' : 'w-full h-full object-cover'}
          />
          <div className="absolute top-4 right-4 flex items-center gap-2">
            {onToggleSave && (
              <button
                type="button"
                onClick={() => onToggleSave(job)}
                aria-label={isSaved ? 'Remove bookmark' : 'Save opportunity'}
                className={`w-10 h-10 rounded-full flex items-center justify-center shadow-sm cursor-pointer ${
                  isSaved ? 'bg-[#A94F68] text-white' : 'bg-white/95 text-[#242124]'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close job details"
              className="w-10 h-10 rounded-full bg-white/95 text-[#242124] flex items-center justify-center shadow-sm hover:bg-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 space-y-5 flex-1">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold text-[#A94F68]">
              {job.category}
              <span aria-hidden="true"> · </span>
              {job.verifiedEmployer ? 'Verified Employer' : 'Terralink Agency Managed'}
            </p>
            <h2 className="font-display text-2xl font-bold text-[#242124]">{displayTitle}</h2>
            <p className="text-sm font-medium text-[#554F56] inline-flex items-center gap-1.5">
              {job.companyName}
              {job.verifiedEmployer && <BadgeCheck className="w-4 h-4 text-[#A94F68]" />}
            </p>
            {(job.publishedAt || job.lastVerifiedAt) && (
              <p className="text-xs text-[#777078] tabular-nums">
                {job.publishedAt ? `Published: ${job.publishedAt}` : ''}
                {job.publishedAt && job.lastVerifiedAt ? ' · ' : ''}
                {job.lastVerifiedAt ? `Last verified: ${job.lastVerifiedAt}` : ''}
              </p>
            )}
          </div>

          <div className={`grid grid-cols-2 ${displaySalary ? 'sm:grid-cols-4' : 'sm:grid-cols-3'} gap-3 text-xs bg-[#F7F5F5] rounded-2xl p-4`}>
            <div>
              <p className="text-[#777078]">Location</p>
              <p className="font-semibold text-[#242124] mt-0.5 inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#A94F68] shrink-0" />
                <span className="truncate">{job.location}</span>
              </p>
            </div>
            {displaySalary && (
              <div>
                <p className="text-[#777078]">Salary</p>
                <p className="font-semibold text-[#242124] mt-0.5 tabular-nums">{displaySalary}</p>
              </div>
            )}
            <div>
              <p className="text-[#777078]">Type</p>
              <p className="font-semibold text-[#242124] mt-0.5">{job.employmentType}</p>
            </div>
            <div>
              <p className="text-[#777078]">Deadline</p>
              <p className="font-semibold text-[#242124] mt-0.5 tabular-nums inline-flex items-center gap-1">
                <CalendarDays className="w-3.5 h-3.5 text-[#A94F68] shrink-0" />
                <span>{job.deadline}</span>
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium text-[#554F56]">
            <span
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full font-semibold ${
                job.sponsorshipStatus === 'subject_to_eligibility'
                  ? 'bg-[#DDE0F2] text-[#3E456B]'
                  : job.sponsorshipStatus === 'confirmed' || job.visaSponsorship
                  ? 'bg-[#E9EED8] text-[#354624]'
                  : 'bg-[#F7F5F5] text-[#5E575D]'
              }`}
            >
              <Globe2 className="w-4 h-4 shrink-0" />
              {job.sponsorshipStatus === 'subject_to_eligibility'
                ? 'Sponsorship available subject to eligibility'
                : job.sponsorshipStatus === 'confirmed' || job.visaSponsorship
                ? 'Confirmed sponsorship (source-stated)'
                : 'Sponsorship not confirmed'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Plane className="w-4 h-4 text-[#A94F68]" />
              {job.relocationAssistance ? 'Relocation support mentioned' : 'Relocation not confirmed'}
            </span>
            {job.experienceLevel && <span>Experience: {job.experienceLevel}</span>}
            {job.workMode && <span className="capitalize">Mode: {job.workMode}</span>}
            {job.eligibleNationalities && <span>Eligibility: {job.eligibleNationalities}</span>}
          </div>

          <div className="rounded-2xl bg-[#FCF4F6] border border-[#EBCAD3] p-4 flex items-start gap-3 text-xs text-[#5F2536] leading-relaxed">
            <ShieldCheck className="w-5 h-5 text-[#A94F68] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-semibold">Premium Member On-Site Application</p>
              <p>
                All applications are submitted directly inside Terralink Careers and processed by our agency team for premium members only. No external applications are required.
              </p>
            </div>
          </div>

          <div className="space-y-4 text-sm text-[#4A454B] leading-relaxed">
            <div>
              <h3 className="font-display font-semibold text-[#242124] mb-1">Job Description</h3>
              <p>{briefDetails.description}</p>
            </div>
            <div>
              <h3 className="font-display font-semibold text-[#242124] mb-1.5">Qualifications</h3>
              <ul className="space-y-1.5 list-disc list-inside text-[#4A454B]">
                {briefDetails.qualifications.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="font-display font-semibold text-[#242124] mb-1.5">Key Skills</h3>
              <div className="flex flex-wrap gap-1.5">
                {briefDetails.keySkills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 rounded-full bg-[#F7F5F5] text-xs font-semibold text-[#3F3A40]"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
            {briefDetails.responsibilities.length > 0 && (
              <div>
                <h3 className="font-display font-semibold text-[#242124] mb-1.5">Key Responsibilities</h3>
                <ul className="space-y-1.5 list-disc list-inside text-[#4A454B]">
                  {briefDetails.responsibilities.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            )}
            {job.requiredDocuments && (
              <div>
                <h3 className="font-display font-semibold text-[#242124] mb-1">Required Documents</h3>
                <p>{job.requiredDocuments}</p>
              </div>
            )}
            {job.benefits && (
              <div>
                <h3 className="font-display font-semibold text-[#242124] mb-1">Benefits</h3>
                <p>{job.benefits}</p>
              </div>
            )}
          </div>

          {!isEmployerOrAdmin && isSignedIn && canApply && !alreadyApplied && (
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

        <div className="p-4 sm:p-5 border-t border-[#EBE2E2] bg-white flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#DDD4D4] text-[#242124] font-semibold text-sm px-5 py-2.5 hover:bg-[#F7F5F5] cursor-pointer"
            >
              Close
            </button>
            {onReport && (
              <button
                type="button"
                onClick={() => onReport(job)}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#777078] hover:text-[#A94F68] px-3 py-2 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
                Report
              </button>
            )}
          </div>

          {isEmployerOrAdmin ? (
            <span className="text-xs text-[#777078]">Viewing in employer preview</span>
          ) : alreadyApplied ? (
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
