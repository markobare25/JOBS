import { BadgeCheck, Bookmark, CalendarDays, ExternalLink, Flag, Globe2, MapPin } from 'lucide-react';
import { JobRecord, TINT_BG } from '../types';
import { SafeImage } from './ImageCard';

interface JobCardProps {
  job: JobRecord;
  onOpen: (job: JobRecord) => void;
  onApplyClick?: (job: JobRecord) => void;
  onToggleSave?: (job: JobRecord) => void;
  onReport?: (job: JobRecord) => void;
  isSaved?: boolean;
  compact?: boolean;
}

export function JobCard({
  job,
  onOpen,
  onApplyClick,
  onToggleSave,
  onReport,
  isSaved = false,
  compact = false,
}: JobCardProps) {
  const tintClass = TINT_BG[job.tintKey || 'stone'];
  const sourceBadge = job.isSample
    ? 'Sample Listing'
    : job.isExternal
    ? `External · ${job.sourceName || 'Public Feed'}`
    : job.verifiedEmployer
    ? 'Verified Employer'
    : 'Employer Posted';

  return (
    <article
      className={`${
        compact ? tintClass : 'bg-white border border-[#EBE2E2]'
      } rounded-[24px] p-4 flex flex-col justify-between gap-3.5 hover:shadow-md transition-all cursor-pointer group`}
      onClick={() => onOpen(job)}
    >
      <div className="space-y-3">
        <div className={`relative aspect-[16/10] w-full rounded-[18px] overflow-hidden ${compact ? 'bg-white/70' : tintClass}`}>
          <SafeImage
            imageKey={job.imageKey}
            src={job.companyLogo}
            alt={job.title}
            className="w-full h-full"
            imgClassName={
              job.companyLogo
                ? 'w-full h-full object-contain bg-white p-4'
                : 'w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300'
            }
          />
          {onToggleSave && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave(job);
              }}
              aria-label={isSaved ? 'Remove bookmark' : 'Save opportunity'}
              className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-colors cursor-pointer ${
                isSaved ? 'bg-[#A94F68] text-white' : 'bg-white/95 text-[#554F56] hover:text-[#A94F68]'
              }`}
            >
              <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
            </button>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold">
            <span className="inline-flex items-center gap-1 text-[#A94F68] truncate">
              {job.isExternal ? <Globe2 className="w-3 h-3 shrink-0" /> : job.verifiedEmployer ? <BadgeCheck className="w-3.5 h-3.5 shrink-0" /> : null}
              <span className="truncate">{sourceBadge}</span>
            </span>
            {job.workMode === 'remote' && (
              <span className="text-[#3E456B] bg-[#DDE0F2] px-2 py-0.5 rounded-full shrink-0">Remote</span>
            )}
          </div>

          <h3 className="font-display text-base font-semibold text-[#242124] leading-snug line-clamp-2">
            {job.title}
          </h3>

          <p className="text-sm font-medium text-[#554F56] truncate">{job.companyName}</p>

          <div className="flex items-center gap-1.5 text-xs text-[#777078]">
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
          </div>

          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
            <span
              className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full ${
                job.sponsorshipStatus === 'subject_to_eligibility'
                  ? 'bg-[#DDE0F2] text-[#3E456B]'
                  : job.sponsorshipStatus === 'confirmed' || job.visaSponsorship
                  ? 'bg-[#E9EED8] text-[#354624]'
                  : 'bg-[#F7F5F5] text-[#6E676D]'
              }`}
            >
              <Globe2 className="w-3 h-3 shrink-0" />
              {job.sponsorshipStatus === 'subject_to_eligibility'
                ? 'Sponsorship subject to eligibility'
                : job.sponsorshipStatus === 'confirmed' || job.visaSponsorship
                ? 'Confirmed sponsorship'
                : 'Sponsorship not confirmed'}
            </span>
            <span className="text-[#5E575D] bg-[#F7F5F5] px-2 py-0.5 rounded-full truncate">
              {job.employmentType}
            </span>
            {!compact && job.experienceLevel && (
              <span className="text-[#5E575D] bg-[#F7F5F5] px-2 py-0.5 rounded-full truncate">
                {job.experienceLevel}
              </span>
            )}
          </div>

          {!compact && (job.publishedAt || job.lastVerifiedAt) && (
            <p className="text-[11px] text-[#8E868C] tabular-nums">
              {job.publishedAt ? `Posted ${job.publishedAt}` : ''}
              {job.publishedAt && job.lastVerifiedAt ? ' · ' : ''}
              {job.lastVerifiedAt ? `Verified ${job.lastVerifiedAt}` : ''}
            </p>
          )}
        </div>
      </div>

      <div className="pt-2.5 border-t border-black/5 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-sm font-bold text-[#242124] tabular-nums truncate">{job.salaryLabel}</p>
            {!compact && (
              <p className="text-[11px] text-[#777078] inline-flex items-center gap-1 mt-0.5 tabular-nums">
                <CalendarDays className="w-3 h-3" />
                {job.deadline}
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

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            if (onApplyClick) {
              onApplyClick(job);
            } else {
              onOpen(job);
            }
          }}
          className="w-full h-10 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <span>{job.isExternal ? 'APPLY NOW · Official Site' : 'APPLY NOW'}</span>
          {job.isExternal && <ExternalLink className="w-3.5 h-3.5" />}
        </button>
      </div>
    </article>
  );
}
