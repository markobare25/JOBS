import {
  BadgeCheck,
  Bookmark,
  ExternalLink,
  Flag,
  MapPin,
  Share2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  APP_CONSTANTS,
  INTERNATIONAL_COUNTRIES,
  REPORT_REASONS,
} from '../data/constants';
import {
  getBriefJobDetails,
  getDisplaySalary,
  getSponsorshipBadge,
} from '../data/jobFormatting';
import { shareJob } from '../lib/externalActions';
import { signInWithGooglePopup } from '../lib/firebase';
import {
  GoogleSignInButton,
  PillTag,
  SimpleSelectField,
  TextField,
} from '../components/Common';
import {
  SponsorshipTone,
  type HiringEnquiryRecord,
  type JobRecord,
  type ScholarshipRecord,
} from '../types/models';

function BottomSheetModal({
  onClose,
  title,
  children,
}: {
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#242124]/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-[600px] max-h-[90vh] bg-white rounded-t-[28px] sm:rounded-[28px] overflow-hidden flex flex-col shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-[#EBE2E2]" />
        </div>
        <div className="overflow-y-auto px-5 py-4 space-y-3">{children}</div>
      </div>
    </div>
  );
}

export function JobDetailSheet({
  job,
  isSaved,
  isApplied,
  busy,
  onDismiss,
  onToggleSave,
  onApply,
  onReport,
  onNotice,
}: {
  job: JobRecord;
  isSaved: boolean;
  isApplied: boolean;
  busy: boolean;
  onDismiss: () => void;
  onToggleSave: () => void;
  onApply: (coverNote: string) => void;
  onReport: () => void;
  onNotice: (msg: string) => void;
}) {
  const details = useMemo(() => getBriefJobDetails(job), [job]);
  const badge = useMemo(() => getSponsorshipBadge(job), [job]);
  const salary = useMemo(() => getDisplaySalary(job.salaryLabel), [job.salaryLabel]);
  const [coverNote, setCoverNote] = useState('');

  const sponsorshipClass =
    badge.tone === SponsorshipTone.CONFIRMED
      ? { bg: 'bg-[#E9EED8]', text: 'text-[#354624]' }
      : badge.tone === SponsorshipTone.ELIGIBLE
        ? { bg: 'bg-[#DDE0F2]', text: 'text-[#3E456B]' }
        : { bg: 'bg-[#F7F5F5]', text: 'text-[#777078]' };

  return (
    <BottomSheetModal onClose={onDismiss} title={job.title}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <h2 className="font-display text-[20px] font-bold text-[#242124] leading-[26px]">
            {job.title}
          </h2>
          <div className="flex items-center gap-1.5 text-[14px] text-[#777078]">
            <span>{job.companyName}</span>
            {job.verifiedEmployer && (
              <BadgeCheck size={16} className="text-[#A94F68] shrink-0" aria-label="Verified" />
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => void shareJob(job.title, job.companyName, job.destinationCountry, onNotice)}
            aria-label="Share job"
            className="w-9 h-9 rounded-full hover:bg-[#FCF9FA] flex items-center justify-center text-[#A94F68] cursor-pointer"
          >
            <Share2 size={18} />
          </button>
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
            className={`w-9 h-9 rounded-full hover:bg-[#FCF9FA] flex items-center justify-center cursor-pointer ${
              isSaved ? 'text-[#A94F68]' : 'text-[#777078]'
            }`}
          >
            <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close"
            className="w-9 h-9 rounded-full hover:bg-[#FCF9FA] flex items-center justify-center text-[#777078] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-[14px] text-[#242124]">
        <MapPin size={16} className="text-[#A94F68] shrink-0" aria-hidden="true" />
        <span>{job.location || job.destinationCountry}</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {salary && <PillTag text={salary} bgClass="bg-[#F1DCE8]" textClass="text-[#A94F68]" />}
        <PillTag text={job.employmentType} bgClass="bg-[#F7F5F5]" textClass="text-[#242124]" />
        <PillTag
          text={badge.label}
          bgClass={sponsorshipClass.bg}
          textClass={sponsorshipClass.text}
        />
      </div>

      <div className="space-y-1">
        <h3 className="font-display text-[15px] font-semibold text-[#242124]">About the Role</h3>
        <p className="text-[13px] text-[#777078] leading-[20px]">{details.description}</p>
      </div>

      <div className="space-y-1">
        <h3 className="font-display text-[15px] font-semibold text-[#242124]">Key Qualifications</h3>
        <ul className="space-y-1">
          {details.qualifications.map((q) => (
            <li key={q} className="text-[13px] text-[#242124] leading-[19px]">
              • {q}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-1.5">
        <h3 className="font-display text-[15px] font-semibold text-[#242124]">Skills</h3>
        <div className="flex flex-wrap gap-1.5">
          {details.keySkills.map((skill) => (
            <PillTag key={skill} text={skill} bgClass="bg-[#EBE2E2]" textClass="text-[#242124]" />
          ))}
        </div>
      </div>

      <div className="space-y-1">
        <h3 className="font-display text-[15px] font-semibold text-[#242124]">Responsibilities</h3>
        <ul className="space-y-1">
          {details.responsibilities.map((r) => (
            <li key={r} className="text-[13px] text-[#242124] leading-[19px]">
              • {r}
            </li>
          ))}
        </ul>
      </div>

      {!isApplied && (
        <TextField
          label="Optional cover note"
          multiline
          rows={3}
          value={coverNote}
          onChange={setCoverNote}
          placeholder="Add a brief note about your experience or availability"
        />
      )}

      <div className="space-y-2 pt-1">
        <button
          type="button"
          disabled={busy || isApplied}
          onClick={() => onApply(coverNote)}
          data-testid="apply_job_button"
          className="w-full min-h-[50px] rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-[14px] font-bold px-5 py-3 transition-colors disabled:opacity-55 cursor-pointer"
        >
          {isApplied ? 'Application Submitted' : 'Apply Now'}
        </button>

        {job.sourceUrl && (
          <a
            href={job.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[48px] rounded-full border border-[#D9BFC2] bg-white hover:bg-[#FCF9FA] text-[#242124] text-[14px] font-bold px-5 py-2.5 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <span>Open Official Source</span>
            <ExternalLink size={16} />
          </a>
        )}

        <button
          type="button"
          onClick={onReport}
          className="w-full py-2 text-[13px] font-semibold text-[#777078] hover:text-[#242124] inline-flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Flag size={15} />
          <span>Report this listing</span>
        </button>
      </div>
    </BottomSheetModal>
  );
}

export function ScholarshipDetailSheet({
  scholarship,
  isSaved,
  onDismiss,
  onToggleSave,
}: {
  scholarship: ScholarshipRecord;
  isSaved: boolean;
  onDismiss: () => void;
  onToggleSave: () => void;
}) {
  return (
    <BottomSheetModal onClose={onDismiss} title={scholarship.title}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="font-display text-[20px] font-bold text-[#242124] leading-[26px]">
            {scholarship.title}
          </h2>
          <p className="text-[14px] text-[#777078]">{scholarship.provider}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? 'Remove bookmark' : 'Save scholarship'}
            className={`w-9 h-9 rounded-full hover:bg-[#FCF9FA] flex items-center justify-center cursor-pointer ${
              isSaved ? 'text-[#A94F68]' : 'text-[#777078]'
            }`}
          >
            <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close"
            className="w-9 h-9 rounded-full hover:bg-[#FCF9FA] flex items-center justify-center text-[#777078] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <PillTag text={scholarship.country} bgClass="bg-[#EBE2E2]" textClass="text-[#242124]" />
        <PillTag
          text={scholarship.fundingType}
          bgClass="bg-[#E9EED8]"
          textClass="text-[#354624]"
        />
        <PillTag
          text={scholarship.qualificationLevel}
          bgClass="bg-[#DDE0F2]"
          textClass="text-[#3E456B]"
        />
      </div>

      <div className="space-y-1">
        <h3 className="font-display text-[15px] font-semibold text-[#242124]">Coverage</h3>
        <p className="text-[13px] text-[#777078] leading-[20px]">{scholarship.coverage}</p>
      </div>

      <div className="space-y-1">
        <h3 className="font-display text-[15px] font-semibold text-[#242124]">Eligibility</h3>
        <p className="text-[13px] text-[#777078] leading-[20px]">{scholarship.eligibility}</p>
      </div>

      <p className="text-[13px] font-bold text-[#A94F68]">Deadline: {scholarship.deadline}</p>

      <a
        href={scholarship.officialUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full min-h-[50px] rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-[14px] font-bold px-5 py-3 inline-flex items-center justify-center gap-2 transition-colors"
      >
        <span>Visit Official Portal</span>
        <ExternalLink size={16} />
      </a>
    </BottomSheetModal>
  );
}

export function ReportListingDialog({
  title,
  busy,
  onDismiss,
  onSubmit,
}: {
  title: string;
  busy: boolean;
  onDismiss: () => void;
  onSubmit: (reason: string, details: string) => void;
}) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onDismiss();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onDismiss]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#242124]/45 backdrop-blur-[2px] p-4"
      onClick={onDismiss}
      role="dialog"
      aria-modal="true"
      aria-label="Report Listing"
    >
      <div
        className="w-full max-w-md bg-white rounded-[24px] p-5 space-y-3 shadow-xl border border-[#EBE2E2]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-[19px] font-bold text-[#242124]">Report Listing</h2>
        <p className="text-[12px] text-[#777078]">{title}</p>
        <SimpleSelectField
          label="Reason"
          value={reason}
          options={REPORT_REASONS}
          onChange={setReason}
        />
        <TextField
          label="Details (optional)"
          multiline
          rows={3}
          value={details}
          onChange={setDetails}
        />
        <div className="flex items-center justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onDismiss}
            className="min-h-[42px] px-4 py-2 rounded-full text-[13px] font-semibold text-[#777078] hover:text-[#242124] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onSubmit(reason, details)}
            className="min-h-[42px] px-5 py-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-[13px] font-bold disabled:opacity-50 cursor-pointer"
          >
            Submit Report
          </button>
        </div>
      </div>
    </div>
  );
}

export function HiringEnquirySheet({
  defaultEmail,
  defaultName,
  busy,
  onDismiss,
  onSubmit,
}: {
  defaultEmail: string;
  defaultName: string;
  busy: boolean;
  onDismiss: () => void;
  onSubmit: (enquiry: HiringEnquiryRecord) => void;
}) {
  const [company, setCompany] = useState('');
  const [contact, setContact] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState('');
  const [country, setCountry] = useState('United Kingdom');
  const [roleTitle, setRoleTitle] = useState('');
  const [vacancies, setVacancies] = useState('1');
  const [notes, setNotes] = useState('');

  const canSubmit =
    !busy && company.trim().length >= 2 && contact.trim().length >= 2 && roleTitle.trim().length >= 2;

  return (
    <BottomSheetModal onClose={onDismiss} title="Hiring Enquiry">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-[20px] font-bold text-[#242124]">Hiring Enquiry</h2>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close"
          className="w-9 h-9 rounded-full hover:bg-[#FCF9FA] flex items-center justify-center text-[#777078] cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>
      <TextField label="Company name" required value={company} onChange={setCompany} />
      <TextField label="Contact name" required value={contact} onChange={setContact} />
      <TextField label="Email" type="email" required value={email} onChange={setEmail} />
      <TextField label="Phone" type="tel" value={phone} onChange={setPhone} />
      <SimpleSelectField
        label="Destination Country"
        value={country}
        options={INTERNATIONAL_COUNTRIES}
        onChange={setCountry}
      />
      <TextField label="Role title" required value={roleTitle} onChange={setRoleTitle} />
      <TextField
        label="Vacancies"
        value={vacancies}
        onChange={(v) => setVacancies(v.replace(/\D/g, ''))}
      />
      <TextField label="Notes" multiline rows={3} value={notes} onChange={setNotes} />
      <button
        type="button"
        disabled={!canSubmit}
        onClick={() => {
          const parsed = Number.parseInt(vacancies, 10);
          onSubmit({
            companyName: company,
            contactName: contact,
            email,
            phone: phone.trim() || null,
            destinationCountry: country,
            roleTitle,
            vacancies: Number.isFinite(parsed) && parsed > 0 ? parsed : 1,
            notes: notes.trim() || null,
          });
        }}
        className="w-full min-h-[50px] rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-[14px] font-bold px-5 py-3 transition-colors disabled:opacity-50 cursor-pointer"
      >
        Send Enquiry
      </button>
    </BottomSheetModal>
  );
}

export function AuthPromptSheet({
  isLoading,
  onSetLoading,
  onError,
  onDismiss,
}: {
  isLoading: boolean;
  onSetLoading: (loading: boolean) => void;
  onError: (msg: string) => void;
  onDismiss: () => void;
}) {
  const handleSignIn = async () => {
    onSetLoading(true);
    try {
      await signInWithGooglePopup();
      onDismiss();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      onSetLoading(false);
    }
  };

  return (
    <BottomSheetModal onClose={onDismiss} title={`Sign in to ${APP_CONSTANTS.APP_NAME}`}>
      <div className="flex flex-col items-center text-center gap-3.5 py-2">
        <div className="w-full flex justify-end -mb-3 -mt-1">
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close"
            className="w-9 h-9 rounded-full hover:bg-[#FCF9FA] flex items-center justify-center text-[#777078] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
        <h2 className="font-display text-[22px] font-bold text-[#242124]">
          {APP_CONSTANTS.APP_NAME}
        </h2>
        <p className="text-[14px] text-[#777078] leading-[20px] max-w-sm">
          Sign in with Google to save opportunities, apply to jobs, or manage your employer account.
        </p>
        <div className="w-full pt-1">
          <GoogleSignInButton isLoading={isLoading} onClick={handleSignIn} />
        </div>
      </div>
    </BottomSheetModal>
  );
}
