import {
  BadgeCheck,
  Banknote,
  Bookmark,
  Briefcase,
  Building2,
  CalendarDays,
  Clock,
  Flag,
  Globe2,
  MapPin,
} from 'lucide-react';
import { JobRecord } from '../types';
import { cleanJobTitle, getDisplaySalary } from '../lib/jobFormatting';

interface JobCardProps {
  job: JobRecord;
  onOpen: (job: JobRecord) => void;
  onApplyClick?: (job: JobRecord) => void;
  onToggleSave?: (job: JobRecord) => void;
  onReport?: (job: JobRecord) => void;
  isSaved?: boolean;
  compact?: boolean;
  /**
   * When true AND `featuredImageUrl` is provided, renders the unique AI-generated featured photo.
   * All ordinary job listings leave this false so cards stay fast, lightweight, and image-free.
   */
  showImage?: boolean;
  featuredImageUrl?: string;
  featuredImageAlt?: string;
}

export function JobCard({
  job,
  onOpen,
  onApplyClick,
  onToggleSave,
  onReport,
  isSaved = false,
  compact = false,
  showImage = false,
  featuredImageUrl,
  featuredImageAlt,
}: JobCardProps) {
  const hasFeaturedPhoto = Boolean(showImage && featuredImageUrl);
  const displayTitle = cleanJobTitle(job.title);
  const displaySalary = getDisplaySalary(job.salaryLabel);
  const sourceBadge = job.isSample
    ? 'Sample Listing'
    : job.isExternal
    ? job.sourceName || 'Verified Feed'
    : job.verifiedEmployer
    ? 'Verified Employer'
    : 'Employer Posted';

  const sponsorshipLabel =
    job.sponsorshipStatus === 'subject_to_eligibility'
      ? 'Sponsorship subject to eligibility'
      : job.sponsorshipStatus === 'confirmed' || job.visaSponsorship
      ? 'Visa sponsorship'
      : 'Sponsorship not confirmed';

  const sponsorshipTone =
    job.sponsorshipStatus === 'subject_to_eligibility'
      ? 'bg-[#DDE0F2] text-[#3E456B]'
      : job.sponsorshipStatus === 'confirmed' || job.visaSponsorship
      ? 'bg-[#E9EED8] text-[#354624]'
      : 'bg-[#F7F5F5] text-[#6E676D]';

  return (
    <article
      className="bg-white border border-[#EBE2E2] rounded-[22px] p-4 flex flex-col justify-between gap-3 hover:border-[#D9BFC2] hover:shadow-md transition-all cursor-pointer group"
      onClick={() => onOpen(job)}
    >
      <div className="space-y-3">
        {hasFeaturedPhoto && (
          <div className="relative aspect-[16/9] w-full rounded-[16px] overflow-hidden bg-[#ECE3DF]">
            <img
              src={featuredImageUrl}
              alt={featuredImageAlt || job.title}
              loading="lazy"
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
            {onToggleSave && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(job);
                }}
                aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
                className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                  isSaved ? 'bg-[#A94F68] text-white' : 'bg-white/95 text-[#554F56] hover:text-[#A94F68]'
                }`}
              >
                <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            )}
          </div>
        )}

        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold min-w-0">
              <span className="inline-flex items-center gap-1 text-[#A94F68] truncate">
                {job.verifiedEmployer ? (
                  <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                ) : (
                  <Briefcase className="w-3 h-3 shrink-0" />
                )}
                <span className="truncate">{sourceBadge}</span>
              </span>
              {job.workMode === 'remote' && (
                <span className="text-[#3E456B] bg-[#DDE0F2] px-2 py-0.5 rounded-full shrink-0">
                  Remote
                </span>
              )}
            </div>

            {!hasFeaturedPhoto && onToggleSave && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleSave(job);
                }}
                aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
                className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                  isSaved ? 'bg-[#A94F68] text-white' : 'bg-[#F7F5F5] text-[#777078] hover:text-[#A94F68]'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" fill={isSaved ? 'currentColor' : 'none'} />
              </button>
            )}
          </div>

          <h3 className="font-display text-base font-semibold text-[#242124] leading-snug line-clamp-2">
            {displayTitle}
          </h3>

          <div className="space-y-1 text-xs text-[#554F56]">
            <p className="flex items-center gap-1.5 min-w-0">
              <Building2 className="w-3.5 h-3.5 shrink-0 text-[#8E868C]" />
              <span className="font-medium truncate">{job.companyName}</span>
            </p>
            <p className="flex items-center gap-1.5 text-[#777078] min-w-0">
              <MapPin className="w-3.5 h-3.5 shrink-0 text-[#A94F68]" />
              <span className="truncate">
                {job.location}
                {!job.location.toLowerCase().includes(job.destinationCountry.toLowerCase()) && (
                  <>
                    <span aria-hidden="true"> · </span>
                    {job.destinationCountry}
                  </>
                )}
              </span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${sponsorshipTone}`}>
              <Globe2 className="w-3 h-3 shrink-0" />
              {sponsorshipLabel}
            </span>
            <span className="inline-flex items-center gap-1 text-[#5E575D] bg-[#F7F5F5] px-2 py-0.5 rounded-full truncate">
              <Clock className="w-3 h-3 shrink-0" />
              {job.employmentType}
            </span>
            {!compact && job.experienceLevel && (
              <span className="text-[#5E575D] bg-[#F7F5F5] px-2 py-0.5 rounded-full truncate">
                {job.experienceLevel}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="pt-2.5 border-t border-[#F2ECEB] space-y-2.5">
        {(displaySalary || (!compact && job.deadline) || (onReport && !compact)) && (
          <div className="flex items-center justify-between gap-2">
            <div className="min-w-0">
              {displaySalary && (
                <p className="text-sm font-bold text-[#242124] tabular-nums truncate flex items-center gap-1.5">
                  <Banknote className="w-3.5 h-3.5 text-[#A94F68] shrink-0" />
                  <span className="truncate">{displaySalary}</span>
                </p>
              )}
              {!compact && job.deadline && (
                <p className="text-[11px] text-[#777078] inline-flex items-center gap-1 mt-0.5 tabular-nums">
                  <CalendarDays className="w-3 h-3" />
                  <span>Deadline: {job.deadline}</span>
                </p>
              )}
            </div>
            {onReport && !compact && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onReport(job);
                }}
                aria-label="Report suspicious listing"
                className="w-8 h-8 rounded-full hover:bg-[#FDF2F4] text-[#8E868C] hover:text-[#A94F68] flex items-center justify-center shrink-0 cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(job);
          }}
          className="w-full h-10 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-xs inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          More Details
        </button>
      </div>
    </article>
  );
}
