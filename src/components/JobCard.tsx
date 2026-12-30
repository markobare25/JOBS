import { BadgeCheck, Bookmark, Building2, ChevronRight } from 'lucide-react';
import { getDisplaySalary, getSponsorshipBadge } from '../data/jobFormatting';
import { SponsorshipTone, type JobRecord } from '../types/models';
import { PillTag } from './Common';

export function JobCard({
  job,
  isSaved,
  isApplied,
  onOpen,
  onToggleSave,
}: {
  job: JobRecord;
  isSaved: boolean;
  isApplied: boolean;
  onOpen: () => void;
  onToggleSave: () => void;
}) {
  const badge = getSponsorshipBadge(job);
  const salary = getDisplaySalary(job.salaryLabel);

  const sponsorshipClasses =
    badge.tone === SponsorshipTone.CONFIRMED
      ? { bg: 'bg-[#E8F5EE]', text: 'text-[#146C43]' }
      : badge.tone === SponsorshipTone.ELIGIBLE
        ? { bg: 'bg-[#EEF4FF]', text: 'text-[#1250D8]' }
        : { bg: 'bg-[#F4F7FC]', text: 'text-[#5B6B84]' };

  return (
    <article
      onClick={onOpen}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen();
        }
      }}
      data-testid={`job_card_${job.id}`}
      className="w-full rounded-[20px] bg-white border border-[#E1E8F2] shadow-[0_4px_18px_rgba(7,30,70,0.06)] hover:shadow-[0_6px_24px_rgba(7,30,70,0.10)] hover:border-[#C7D7EE] transition-all p-4 flex items-center gap-3.5 cursor-pointer text-left"
    >
      {/* Navy building emblem matching screenshot */}
      <div className="w-12 h-12 rounded-full bg-[#071E46] text-white flex items-center justify-center shrink-0">
        <Building2 size={22} aria-hidden="true" />
      </div>

      {/* Main Info */}
      <div className="min-w-0 flex-1 space-y-1">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-display text-[15px] font-bold text-[#071E46] leading-[20px] line-clamp-2">
            {job.title}
          </h3>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onToggleSave();
            }}
            aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#EEF4FF] text-[#1250D8]'
                : 'text-[#8B98AC] hover:bg-[#F4F7FC] hover:text-[#071E46]'
            }`}
          >
            <Bookmark size={17} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="flex items-center gap-1 text-[12.5px] text-[#5B6B84] min-w-0">
          <span className="truncate">
            {job.companyName} · {job.location || job.destinationCountry}
          </span>
          {job.verifiedEmployer && (
            <BadgeCheck
              size={14}
              className="text-[#1250D8] shrink-0"
              aria-label="Verified employer"
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <PillTag
            text={job.employmentType || 'Full-time'}
            bgClass="bg-[#EEF4FF]"
            textClass="text-[#071E46]"
          />
          {salary && (
            <PillTag text={salary} bgClass="bg-[#E8F5EE]" textClass="text-[#146C43]" />
          )}
          <PillTag
            text={badge.label}
            bgClass={sponsorshipClasses.bg}
            textClass={sponsorshipClasses.text}
          />
          {isApplied && (
            <PillTag text="Applied" bgClass="bg-[#071E46]" textClass="text-white" />
          )}
        </div>
      </div>

      {/* Desktop / wide pill action button matching screenshot */}
      <span className="hidden sm:inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[#071E46] text-white text-[12px] font-bold whitespace-nowrap shrink-0">
        More Details
        <ChevronRight size={14} />
      </span>
    </article>
  );
}
