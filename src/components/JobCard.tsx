import { ArrowRight, BadgeCheck, Bookmark, Briefcase, MapPin } from 'lucide-react';
import { useState } from 'react';
import { getDisplaySalary, getSponsorshipBadge } from '../data/jobFormatting';
import { SponsorshipTone, type JobRecord } from '../types/models';
import { PillTag } from './Common';

export function JobCard({
  job,
  isSaved,
  isApplied = false,
  onToggleSave,
  onClick,
  featuredImageUrl,
  featuredImageAlt,
  className = '',
}: {
  job: JobRecord;
  isSaved: boolean;
  isApplied?: boolean;
  onToggleSave: () => void;
  onClick: () => void;
  featuredImageUrl?: string;
  featuredImageAlt?: string;
  className?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);
  const badge = getSponsorshipBadge(job);
  const salary = getDisplaySalary(job.salaryLabel);
  const locationText = [job.city, job.destinationCountry].filter(Boolean).join(', ') || job.location || 'Global';

  const badgeColors =
    badge.tone === SponsorshipTone.CONFIRMED
      ? { bg: 'bg-[#E9EED8]', text: 'text-[#354624]' }
      : badge.tone === SponsorshipTone.ELIGIBLE
        ? { bg: 'bg-[#DDE0F2]', text: 'text-[#3E456B]' }
        : { bg: 'bg-[#FCF9FA]', text: 'text-[#777078]' };

  return (
    <article
      data-testid={`job_card_${job.id.slice(0, 16)}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick();
        }
      }}
      className={`group rounded-[22px] bg-white border border-[#EBE2E2] hover:border-[#D9BFC2] transition-all overflow-hidden cursor-pointer flex flex-col justify-between focus-visible:outline-2 focus-visible:outline-[#A94F68] ${className}`}
    >
      {featuredImageUrl && (
        <div className="relative w-full h-[152px] overflow-hidden bg-gradient-to-br from-[#F1DCE8] via-[#EBE2E2] to-[#DDE0F2]">
          {!imgFailed ? (
            <img
              src={featuredImageUrl}
              alt={featuredImageAlt || job.title}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#A94F68] gap-1.5">
              <Briefcase size={28} />
              <span className="text-xs font-semibold text-[#242124] px-3 text-center line-clamp-1">{job.category}</span>
            </div>
          )}
          <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-[16px] bg-white/95 text-[#242124] text-[11px] font-semibold leading-none shadow-sm">
            {job.destinationCountry || 'Global'}
          </span>
        </div>
      )}

      <div className="p-4 flex flex-col gap-2 flex-1 justify-between">
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0 flex-1">
              <h3 className="font-display text-[15px] font-semibold text-[#242124] leading-[20px] line-clamp-2">
                {job.title}
              </h3>
              <div className="flex items-center gap-1 mt-0.5 min-w-0">
                <span className="text-[13px] text-[#777078] truncate">{job.companyName}</span>
                {job.verifiedEmployer && (
                  <BadgeCheck size={15} className="text-[#A94F68] shrink-0" aria-label="Verified employer" />
                )}
              </div>
            </div>
            <button
              type="button"
              data-testid="bookmark_job_button"
              aria-label={isSaved ? 'Remove bookmark' : 'Save opportunity'}
              onClick={(e) => {
                e.stopPropagation();
                onToggleSave();
              }}
              className="w-9 h-9 -mr-1.5 -mt-1 rounded-full flex items-center justify-center hover:bg-[#FCF9FA] transition-colors shrink-0 cursor-pointer"
            >
              <Bookmark
                size={18}
                className={isSaved ? 'text-[#A94F68] fill-[#A94F68]' : 'text-[#777078]'}
              />
            </button>
          </div>

          <div className="flex items-center gap-1 text-[12px] text-[#242124] min-w-0">
            <MapPin size={14} className="text-[#A94F68] shrink-0" aria-hidden="true" />
            <span className="truncate">{locationText}</span>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {job.employmentType && <PillTag text={job.employmentType} bgClass="bg-[#F7F5F5]" textClass="text-[#242124]" />}
            {badge.tone !== SponsorshipTone.UNCONFIRMED && (
              <PillTag text={badge.label} bgClass={badgeColors.bg} textClass={badgeColors.text} />
            )}
            {isApplied && <PillTag text="Applied" bgClass="bg-[#F1DCE8]" textClass="text-[#A94F68]" />}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 pt-2 mt-1">
          <span
            className={`text-[13px] font-bold truncate tabular-nums ${
              salary ? 'text-[#A94F68]' : 'text-[#777078]'
            }`}
          >
            {salary || job.category || 'On-site role'}
          </span>
          <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#242124] whitespace-nowrap shrink-0 group-hover:text-[#A94F68] transition-colors">
            More Details
            <ArrowRight size={14} />
          </span>
        </div>
      </div>
    </article>
  );
}
