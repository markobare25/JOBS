import { BadgeCheck, CalendarDays, MapPin, Plus } from 'lucide-react';
import { JobRecord, TINT_BG } from '../types';
import { SafeImage } from './ImageCard';

interface JobCardProps {
  job: JobRecord;
  onOpen: (job: JobRecord) => void;
  compact?: boolean;
}

export function JobCard({ job, onOpen, compact = false }: JobCardProps) {
  const tintClass = TINT_BG[job.tintKey || 'stone'];

  return (
    <article
      className={`${
        compact ? tintClass : 'bg-white border border-[#EBE2E2]'
      } rounded-[24px] p-4 flex flex-col justify-between gap-4 hover:shadow-md transition-all cursor-pointer group`}
      onClick={() => onOpen(job)}
    >
      <div className="space-y-3">
        <div className={`aspect-[16/10] w-full rounded-[18px] overflow-hidden ${compact ? 'bg-white/70' : tintClass}`}>
          <SafeImage
            imageKey={job.imageKey}
            alt={job.title}
            className="w-full h-full"
            imgClassName="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs text-[#777078] flex-wrap">
            <span>{job.category}</span>
            <span aria-hidden="true">·</span>
            <span>{job.isSample ? 'Sample Listing' : job.verifiedEmployer ? 'Verified Employer' : 'Approved'}</span>
            {job.verifiedEmployer && <BadgeCheck className="w-3.5 h-3.5 text-[#A94F68]" aria-label="Verified employer" />}
          </div>

          <h3 className="font-display text-base font-semibold text-[#242124] leading-snug line-clamp-2">
            {job.title}
          </h3>

          <p className="text-sm font-medium text-[#554F56] truncate">{job.companyName}</p>

          <div className="flex items-center gap-1.5 text-xs text-[#777078]">
            <MapPin className="w-3.5 h-3.5 shrink-0 text-[#A94F68]" />
            <span className="truncate">
              {job.location}
              <span aria-hidden="true"> · </span>
              {job.employmentType}
            </span>
          </div>

          {!compact && (
            <p className="text-xs text-[#777078] line-clamp-2 pt-0.5 leading-relaxed">
              {job.shortDescription}
            </p>
          )}
        </div>
      </div>

      <div className="pt-2 border-t border-black/5 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-bold text-[#242124] tabular-nums truncate">{job.salaryLabel}</p>
          {!compact && (
            <p className="text-[11px] text-[#777078] inline-flex items-center gap-1 mt-0.5 tabular-nums">
              <CalendarDays className="w-3 h-3" />
              Deadline {job.deadline}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(job);
          }}
          aria-label={`View ${job.title}`}
          className="w-10 h-10 rounded-full bg-white text-[#A94F68] border border-[#EBE2E2] group-hover:bg-[#A94F68] group-hover:text-white group-hover:border-[#A94F68] flex items-center justify-center shadow-sm transition-colors shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>
    </article>
  );
}
