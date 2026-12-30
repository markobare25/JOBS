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
import { PillTag, SimpleSelectField, TextField } from '../components/Common';
import { AuthScreen } from './AuthScreen';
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
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#071E46]/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full max-w-[600px] max-h-[90vh] bg-white rounded-t-[26px] sm:rounded-[26px] overflow-hidden flex flex-col shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-center pt-2.5 pb-1 sm:hidden">
          <div className="w-10 h-1 rounded-full bg-[#DCE6F5]" />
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
      ? { bg: 'bg-[#E8F5EE]', text: 'text-[#146C43]' }
      : badge.tone === SponsorshipTone.ELIGIBLE
        ? { bg: 'bg-[#EEF4FF]', text: 'text-[#1250D8]' }
        : { bg: 'bg-[#F4F7FC]', text: 'text-[#5B6B84]' };

  return (
    <BottomSheetModal onClose={onDismiss} title={job.title}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-0.5">
          <h2 className="font-display text-[20px] font-extrabold text-[#071E46] leading-[26px]">
            {job.title}
          </h2>
          <div className="flex items-center gap-1.5 text-[14px] text-[#5B6B84]">
            <span>{job.companyName}</span>
            {job.verifiedEmployer && (
              <BadgeCheck size={16} className="text-[#1250D8] shrink-0" aria-label="Verified" />
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() =>
              void shareJob(job.title, job.companyName, job.destinationCountry, onNotice)
            }
            aria-label="Share job"
            className="w-9 h-9 rounded-full hover:bg-[#F4F7FC] flex items-center justify-center text-[#1250D8] cursor-pointer"
          >
            <Share2 size={18} />
          </button>
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
            className={`w-9 h-9 rounded-full hover:bg-[#F4F7FC] flex items-center justify-center cursor-pointer ${
              isSaved ? 'text-[#1250D8]' : 'text-[#8B98AC]'
            }`}
          >
            <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close"
            className="w-9 h-9 rounded-full hover:bg-[#F4F7FC] flex items-center justify-center text-[#5B6B84] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-[14px] text-[#071E46]">
        <MapPin size={16} className="text-[#1250D8] shrink-0" aria-hidden="true" />
        <span>{job.location || job.destinationCountry}</span>
      </div>

      <div className="flex flex-wrap gap-1.5">
        {salary && <PillTag text={salary} bgClass="bg-[#E8F5EE]" textClass="text-[#146C43]" />}
        <PillTag text={job.employmentType} bgClass="bg-[#EEF4FF]" textClass="text-[#071E46]" />
        <PillTag
          text={badge.label}
          bgClass={sponsorshipClass.bg}
          textClass={sponsorshipClass.text}
        />
      </div>

      <div className="space-y-1">
        <h3 className="font-display text-[15px] font-bold text-[#071E46]">About the Role</h3>
        <p className="text-[13px] text-[#5B6B84] leading-[20px]">{details.description}</p>
      </div>

      <div className="space-y-1">
        <h3 className="font-display text-[15px] font-bold text-[#071E46]">Key Qualifications</h3>
        <ul className="space-y-1">
          {details.qualifications.map((q) => (
            <li key={q} className="text-[13px] text-[#071E46] leading-[19px]">
              • {q}
            </li>
          ))}
        </ul>
      </div>

      <div className="space-y-1.5">
        <h3 className="font-display text-[15px] font-bold text-[#071E46]">Skills</h3>
        <div className="flex flex-wrap gap-1.5">
          {details.keySkills.map((skill) => (
            <PillTag key={skill} text={skill} bgClass="bg-[#EEF4FF]" textClass="text-[#071E46]" />
          ))}
        </div>
      </div>

      <div className="space-y-1">
        <h3 className="font-display text-[15px] font-bold text-[#071E46]">Responsibilities</h3>
        <ul className="space-y-1">
          {details.responsibilities.map((r) => (
            <li key={r} className="text-[13px] text-[#071E46] leading-[19px]">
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
          className="w-full min-h-[48px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[14px] font-bold px-5 py-3 transition-colors disabled:opacity-55 cursor-pointer"
        >
          {isApplied ? 'Application Submitted' : 'Apply Now'}
        </button>

        {job.sourceUrl && (
          <a
            href={job.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] rounded-full border border-[#C7D7EE] bg-white hover:bg-[#EEF4FF] text-[#071E46] text-[14px] font-bold px-5 py-2.5 inline-flex items-center justify-center gap-2 transition-colors"
          >
            <span>Open Official Source</span>
            <ExternalLink size={16} />
          </a>
        )}

        <button
          type="button"
          onClick={onReport}
          className="w-full py-2 text-[13px] font-semibold text-[#5B6B84] hover:text-[#071E46] inline-flex items-center justify-center gap-1.5 cursor-pointer"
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
          <h2 className="font-display text-[20px] font-extrabold text-[#071E46] leading-[26px]">
            {scholarship.title}
          </h2>
          <p className="text-[14px] text-[#5B6B84]">{scholarship.provider}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? 'Remove bookmark' : 'Save scholarship'}
            className={`w-9 h-9 rounded-full hover:bg-[#F4F7FC] flex items-center justify-center cursor-pointer ${
              isSaved ? 'text-[#1250D8]' : 'text-[#8B98AC]'
            }`}
          >
            <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close"
            className="w-9 h-9 rounded-full hover:bg-[#F4F7FC] flex items-center justify-center text-[#5B6B84] cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5">
        <PillTag text={scholarship.country} bgClass="bg-[#EEF4FF]" textClass="text-[#071E46]" />
        <PillTag
          text={scholarship.fundingType}
          bgClass="bg-[#E8F5EE]"
          textClass="text-[#146C43]"
        />
        <PillTag
          text={scholarship.qualificationLevel}
          bgClass="bg-[#F1ECFF]"
          textClass="text-[#5B32C4]"
        />
      </div>

      <div className="space-y-1">
        <h3 className="font-display text-[15px] font-bold text-[#071E46]">Coverage</h3>
        <p className="text-[13px] text-[#5B6B84] leading-[20px]">{scholarship.coverage}</p>
      </div>

      <div className="space-y-1">
        <h3 className="font-display text-[15px] font-bold text-[#071E46]">Eligibility</h3>
        <p className="text-[13px] text-[#5B6B84] leading-[20px]">{scholarship.eligibility}</p>
      </div>

      <p className="text-[13px] font-bold text-[#1250D8]">Deadline: {scholarship.deadline}</p>

      <a
        href={scholarship.officialUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full min-h-[48px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[14px] font-bold px-5 py-3 inline-flex items-center justify-center gap-2 transition-colors"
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071E46]/45 backdrop-blur-[2px] p-4"
      onClick={onDismiss}
      role="dialog"
      aria-modal="true"
      aria-label="Report Listing"
    >
      <div
        className="w-full max-w-md bg-white rounded-[24px] p-5 space-y-3 shadow-xl border border-[#E1E8F2]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="font-display text-[19px] font-bold text-[#071E46]">Report Listing</h2>
        <p className="text-[12px] text-[#5B6B84]">{title}</p>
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
            className="min-h-[42px] px-4 py-2 rounded-full text-[13px] font-semibold text-[#5B6B84] hover:text-[#071E46] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onSubmit(reason, details)}
            className="min-h-[42px] px-5 py-2 rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[13px] font-bold disabled:opacity-50 cursor-pointer"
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
    !busy &&
    company.trim().length >= 2 &&
    contact.trim().length >= 2 &&
    roleTitle.trim().length >= 2;

  return (
    <BottomSheetModal onClose={onDismiss} title="Hiring Enquiry">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-[20px] font-bold text-[#071E46]">Hiring Enquiry</h2>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close"
          className="w-9 h-9 rounded-full hover:bg-[#F4F7FC] flex items-center justify-center text-[#5B6B84] cursor-pointer"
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
        className="w-full min-h-[48px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[14px] font-bold px-5 py-3 transition-colors disabled:opacity-50 cursor-pointer"
      >
        Send Enquiry
      </button>
    </BottomSheetModal>
  );
}

export function AuthPromptSheet({
  initialMode = 'signin',
  onDismiss,
}: {
  initialMode?: 'signin' | 'register';
  onDismiss: () => void;
}) {
  return (
    <BottomSheetModal onClose={onDismiss} title={`Sign in to ${APP_CONSTANTS.APP_NAME}`}>
      <div className="flex justify-end -mb-3">
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close"
          className="w-9 h-9 rounded-full hover:bg-[#F4F7FC] flex items-center justify-center text-[#5B6B84] cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>
      <AuthScreen initialMode={initialMode} onSuccess={onDismiss} isEmbedded />
    </BottomSheetModal>
  );
}
