import {
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  MapPin,
} from 'lucide-react';
import { getDisplaySalary, getSponsorshipBadge } from '../data/jobFormatting';
import { SponsorshipTone, type JobRecord } from '../types/models';

const EMBLEM_STYLES = [
  'bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE]',
  'bg-[#F1F5F9] text-[#0F172A] border-[#E2E8F0]',
  'bg-[#ECFDF5] text-[#047857] border-[#D1FAE5]',
  'bg-[#EEF2FF] text-[#3730A3] border-[#E0E7FF]',
  'bg-[#F8FAFC] text-[#334155] border-[#E2E8F0]',
];

function getEmblemStyle(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  return EMBLEM_STYLES[Math.abs(hash) % EMBLEM_STYLES.length];
}

function getInitials(companyName: string): string {
  const words = companyName.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'TS';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

function formatRelativeAge(publishedAt?: string | null): string | null {
  if (!publishedAt) return null;
  const parsed = Date.parse(publishedAt);
  if (Number.isNaN(parsed)) return null;
  const diffMs = Date.now() - parsed;
  if (diffMs < 0) return 'Today';
  const hours = Math.floor(diffMs / 3600000);
  if (hours < 1) return 'Just now';
  if (hours === 1) return '1 hr ago';
  if (hours < 24) return `${hours} hrs ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return '1 day ago';
  if (days <= 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function JobCard({
  job,
  viewMode = 'grid',
  isSaved,
  onMoreDetails,
  onToggleSave,
}: {
  job: JobRecord;
  viewMode?: 'grid' | 'list';
  isSaved: boolean;
  onMoreDetails: () => void;
  onToggleSave: () => void;
}) {
  const badge = getSponsorshipBadge(job);
  const salary = getDisplaySalary(job.salaryLabel);
  const emblemClass = getEmblemStyle(job.companyName || job.id);
  const initials = getInitials(job.companyName || '');
  const postedLabel = formatRelativeAge(job.publishedAt);
  const summary =
    job.shortDescription?.trim() ||
    job.description?.trim() ||
    `Explore this ${job.employmentType || 'full-time'} role with ${job.companyName} in ${job.destinationCountry}.`;

  if (viewMode === 'list') {
    return (
      <article
        data-testid={`job_card_${job.id}`}
        className="w-full rounded-xl bg-white border border-[#E6EAF0] shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-[#BFD4FA] hover:shadow-[0_6px_18px_rgba(15,23,42,0.06)] transition-all p-4 flex flex-col sm:flex-row sm:items-center gap-4"
      >
        <button
          type="button"
          onClick={onMoreDetails}
          className="flex-1 min-w-0 flex items-start gap-3.5 text-left cursor-pointer"
        >
          <div
            className={`w-11 h-11 rounded-lg border font-display text-[13px] font-bold flex items-center justify-center shrink-0 ${emblemClass}`}
          >
            {initials || <Building2 size={18} />}
          </div>
          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center gap-1.5 text-[12px] text-[#64748B] min-w-0">
              <span className="truncate font-medium text-[#475569]">{job.companyName}</span>
              {job.verifiedEmployer && (
                <BadgeCheck size={14} className="text-[#2563EB] shrink-0" aria-label="Verified" />
              )}
            </div>
            <h3 className="font-display text-[15px] font-bold text-[#0F172A] leading-snug line-clamp-1">
              {job.title}
            </h3>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#64748B]">
              <span className="inline-flex items-center gap-1">
                <Briefcase size={13} className="text-[#94A3B8]" />
                {job.employmentType || 'Full-time'}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} className="text-[#94A3B8]" />
                {job.location || job.destinationCountry}
              </span>
              {salary && <span className="font-semibold text-[#0F172A]">{salary}</span>}
              {postedLabel && <span className="text-[#64748B]">{postedLabel}</span>}
              {job.isSample && (
                <span className="text-[#92400E] bg-[#FEF3C7] px-2 py-0.5 rounded text-[11px] font-medium">
                  Demo · Est.
                </span>
              )}
              {badge.tone === SponsorshipTone.CONFIRMED && !job.isSample && (
                <span className="text-[#047857] bg-[#ECFDF5] px-2 py-0.5 rounded text-[11px] font-medium">
                  Visa Sponsored
                </span>
              )}
            </div>
          </div>
        </button>

        <div className="flex items-center gap-2 sm:shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#F1F5F9]">
          <button
            type="button"
            onClick={onMoreDetails}
            data-testid={`more_details_${job.id}`}
            className="flex-1 sm:flex-none min-h-[38px] px-4 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#DBEAFE] text-[#1D4ED8] text-[12.5px] font-semibold transition-colors whitespace-nowrap cursor-pointer"
          >
            More Details
          </button>
          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
            className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB]'
                : 'border-[#E6EAF0] bg-white text-[#64748B] hover:border-[#CBD5E1] hover:text-[#0F172A]'
            }`}
          >
            <Bookmark size={15} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>
      </article>
    );
  }

  return (
    <article
      data-testid={`job_card_${job.id}`}
      className="h-full rounded-xl bg-white border border-[#E6EAF0] shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-[#BFD4FA] hover:shadow-[0_6px_18px_rgba(15,23,42,0.06)] transition-all p-4 flex flex-col justify-between gap-3"
    >
      <div className="space-y-3">
        {/* Header: Emblem + Employer & Title + Bookmark */}
        <div className="flex items-start gap-3">
          <button
            type="button"
            onClick={onMoreDetails}
            className={`w-10 h-10 rounded-lg border font-display text-[12.5px] font-bold flex items-center justify-center shrink-0 cursor-pointer ${emblemClass}`}
            aria-label={`View ${job.title}`}
          >
            {initials || <Building2 size={18} />}
          </button>

          <button
            type="button"
            onClick={onMoreDetails}
            className="min-w-0 flex-1 text-left cursor-pointer"
          >
            <div className="flex items-center gap-1 text-[11.5px] text-[#64748B] min-w-0">
              <span className="truncate font-medium">{job.companyName}</span>
              {job.verifiedEmployer && (
                <BadgeCheck
                  size={13}
                  className="text-[#2563EB] shrink-0"
                  aria-label="Verified employer"
                />
              )}
            </div>
            <h3 className="font-display text-[14.5px] font-bold text-[#0F172A] leading-[20px] line-clamp-1 mt-0.5">
              {job.title}
            </h3>
          </button>

          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
            className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB]'
                : 'border-[#E6EAF0] bg-white text-[#94A3B8] hover:text-[#0F172A] hover:border-[#CBD5E1]'
            }`}
          >
            <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
          </button>
        </div>

        {/* Meta row matching reference card */}
        <button
          type="button"
          onClick={onMoreDetails}
          className="w-full text-left space-y-2.5 cursor-pointer"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-[#64748B]">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Briefcase size={13} className="text-[#94A3B8]" />
              {job.employmentType || 'Full-time'}
            </span>
            <span className="inline-flex items-center gap-1 min-w-0">
              <MapPin size={13} className="text-[#94A3B8] shrink-0" />
              <span className="truncate">{job.location || job.destinationCountry}</span>
            </span>
          </div>

          <p className="text-[12.5px] text-[#64748B] leading-[18px] line-clamp-2 min-h-[36px]">
            {summary}
          </p>
        </button>
      </div>

      {/* Footer: Salary + Visa tag + clean single MORE DETAILS button */}
      <div className="space-y-2.5 pt-2.5 border-t border-[#F1F5F9]">
        <div className="flex items-center justify-between gap-2 min-h-[20px]">
          <span className="text-[12.5px] font-bold text-[#0F172A] truncate">
            {salary || 'Competitive package'}
          </span>
          <span
            className={`text-[11px] font-medium px-2 py-0.5 rounded whitespace-nowrap shrink-0 ${
              job.isSample
                ? 'bg-[#FEF3C7] text-[#92400E]'
                : badge.tone === SponsorshipTone.CONFIRMED
                  ? 'bg-[#ECFDF5] text-[#047857]'
                  : badge.tone === SponsorshipTone.ELIGIBLE
                    ? 'bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'bg-[#F8FAFC] text-[#64748B]'
            }`}
          >
            {job.isSample
              ? 'Demo · Est.'
              : badge.tone === SponsorshipTone.CONFIRMED
                ? 'Visa Sponsored'
                : badge.tone === SponsorshipTone.ELIGIBLE
                  ? 'Visa Eligible'
                  : job.destinationCountry}
          </span>
        </div>
        {postedLabel && (
          <p className="text-[11px] text-[#64748B] font-medium">{postedLabel}</p>
        )}

        <button
          type="button"
          onClick={onMoreDetails}
          data-testid={`more_details_${job.id}`}
          className="w-full min-h-[38px] px-3 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#DBEAFE] text-[#1D4ED8] text-[12.5px] font-semibold transition-colors cursor-pointer"
        >
          More Details
        </button>
      </div>
    </article>
  );
}
