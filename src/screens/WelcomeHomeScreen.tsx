import {
  ArrowRight,
  Bookmark,
  Briefcase,
  Building2,
  Code2,
  Globe,
  HeartPulse,
  Loader2,
  MapPin,
  Shield,
  Star,
  Truck,
  Utensils,
  Wrench,
  Zap,
} from 'lucide-react';
import { useMemo } from 'react';
import heroProfessionalImg from '../assets/images/terrajobs_hero_man_1798641518501.jpg';
import { getDisplaySalary } from '../data/jobFormatting';
import type { JobRecord } from '../types/models';

function getJobCategoryIcon(job: JobRecord) {
  const text = `${job.title} ${job.category} ${job.industry || ''}`.toLowerCase();
  if (/caregiv|care worker|care assistant|support worker|elderly|home care/.test(text)) {
    return HeartPulse;
  }
  if (/nurse|nursing|medical|doctor|clinic|health|pharmac/.test(text)) {
    return Building2;
  }
  if (/driver|truck|hgv|delivery|courier|logistics|transport|fleet|forklift/.test(text)) {
    return Truck;
  }
  if (/chef|cook|waiter|waitress|hotel|hospitality|restaurant|kitchen|barista/.test(text)) {
    return Utensils;
  }
  if (/security|guard|patrol|officer/.test(text)) {
    return Shield;
  }
  if (/software|developer|cyber|data|cloud|it |information technology|ai /.test(text)) {
    return Code2;
  }
  if (/electrician|plumber|welder|mechanic|carpenter|engineer|construction|trade|maintenance/.test(text)) {
    return Wrench;
  }
  return Building2;
}

function formatRelativeAge(publishedAt?: string | null): string {
  if (!publishedAt) return 'New';
  const parsed = Date.parse(publishedAt);
  if (Number.isNaN(parsed)) return 'Recent';
  const diffMs = Date.now() - parsed;
  if (diffMs < 0) return 'Today';
  const hours = Math.floor(diffMs / 3600000);
  if (hours < 1) return 'Just now';
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function WelcomeHomeScreen({
  latestJobs,
  isLoadingJobs,
  savedIds,
  onViewAllJobs,
  onMoreDetails,
  onToggleSaveJob,
}: {
  latestJobs: JobRecord[];
  isLoadingJobs: boolean;
  savedIds: Set<string>;
  onViewAllJobs: () => void;
  onMoreDetails: (job: JobRecord) => void;
  onToggleSaveJob: (job: JobRecord) => void;
}) {
  const featuredList = useMemo(() => latestJobs.slice(0, 8), [latestJobs]);

  return (
    <div className="w-full bg-[#F8FBFF]">
      {/* Exact Reference Hero Section: Blue-and-White Clean Corporate Intro + Portrait */}
      <section className="relative w-full overflow-hidden bg-gradient-to-br from-[#F4F9FF] via-[#FAFDFF] to-[#EAF3FF] border-b border-[#E3EEFB]">
        {/* Soft background decorative shapes behind portrait */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute right-[-4%] top-[8%] w-[240px] h-[240px] sm:w-[340px] sm:h-[340px] rounded-full bg-[#DCEAFF]/65 blur-[2px]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-[28%] bottom-[-45px] w-[180px] h-[180px] rounded-full bg-[#E6F1FF]/60"
        />

        <div className="relative max-w-[1160px] mx-auto px-4 sm:px-6 pt-6 sm:pt-9 grid grid-cols-[1.18fr_0.82fr] sm:grid-cols-[1.2fr_0.8fr] items-end gap-2 sm:gap-6">
          {/* Left: Headline, Intro, Existing Stats */}
          <div className="pb-6 sm:pb-10 space-y-3 sm:space-y-4 z-10 min-w-0">
            <h1 className="font-display text-[22px] sm:text-[34px] md:text-[42px] font-extrabold text-[#06214D] leading-[1.13] tracking-tight">
              Find Your Dream Job
              <br />
              Anywhere, Anytime
            </h1>

            <p className="text-[12.5px] sm:text-[15px] md:text-[16px] text-[#334E73] leading-[1.45] max-w-[38ch]">
              TerraJobs connects talented professionals with top employers worldwide. Build your
              career with confidence.
            </p>

            {/* 3-Column Stats matching reference */}
            <div className="grid grid-cols-3 divide-x divide-[#D3E2F5] pt-1 max-w-[320px] sm:max-w-[400px]">
              <div className="pr-2 sm:pr-4 text-center flex flex-col items-center gap-0.5">
                <Globe size={18} className="text-[#1162E8] mb-0.5" aria-hidden="true" />
                <span className="font-display text-[14px] sm:text-[18px] font-extrabold text-[#1162E8] leading-tight">
                  100+
                </span>
                <span className="text-[10.5px] sm:text-[12px] font-medium text-[#334E73] leading-tight">
                  Countries
                </span>
              </div>

              <div className="px-2 sm:px-4 text-center flex flex-col items-center gap-0.5">
                <Briefcase size={18} className="text-[#1162E8] mb-0.5" aria-hidden="true" />
                <span className="font-display text-[14px] sm:text-[18px] font-extrabold text-[#1162E8] leading-tight">
                  100K+
                </span>
                <span className="text-[10.5px] sm:text-[12px] font-medium text-[#334E73] leading-tight">
                  Jobs Secured
                </span>
              </div>

              <div className="pl-2 sm:pl-4 text-center flex flex-col items-center gap-0.5">
                <Star
                  size={18}
                  className="text-[#1162E8] mb-0.5"
                  fill="currentColor"
                  aria-hidden="true"
                />
                <span className="font-display text-[14px] sm:text-[18px] font-extrabold text-[#1162E8] leading-tight">
                  Trusted
                </span>
                <span className="text-[10.5px] sm:text-[12px] font-medium text-[#334E73] leading-tight">
                  Platform
                </span>
              </div>
            </div>
          </div>

          {/* Right: Cutout-Style Professional Portrait */}
          <div className="relative flex justify-end items-end self-end h-[210px] sm:h-[290px] md:h-[340px] -mr-3 sm:mr-0">
            <img
              src={heroProfessionalImg}
              alt="Smiling business professional in a navy suit"
              className="h-full w-auto max-w-none sm:max-w-full object-contain object-bottom mix-blend-multiply select-none pointer-events-none"
            />
          </div>
        </div>
      </section>

      {/* Latest Job Opportunities Section (No search form, no dropdowns, no browse banner) */}
      <section className="max-w-[1160px] mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              aria-hidden="true"
              className="w-[4px] h-[22px] sm:h-[26px] rounded-full bg-[#1162E8] shrink-0"
            />
            <h2 className="font-display text-[18px] sm:text-[23px] font-extrabold text-[#06214D] tracking-tight truncate">
              Latest Job Opportunities
            </h2>
          </div>

          <button
            type="button"
            onClick={onViewAllJobs}
            data-testid="view_all_jobs_button"
            className="inline-flex items-center gap-1 text-[13px] sm:text-[14.5px] font-bold text-[#0F5FE0] hover:text-[#0A46AD] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span>View All Jobs</span>
            <ArrowRight size={16} strokeWidth={2.5} />
          </button>
        </div>

        {isLoadingJobs && featuredList.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E6EEF9] p-12 flex items-center justify-center gap-2.5 text-[#334E73] text-[14px]">
            <Loader2 size={20} className="animate-spin text-[#1162E8]" />
            <span>Loading latest opportunities…</span>
          </div>
        ) : featuredList.length === 0 ? (
          <div className="rounded-2xl bg-white border border-[#E6EEF9] p-10 text-center space-y-3">
            <p className="text-[14px] text-[#334E73]">No job listings available right now.</p>
            <button
              type="button"
              onClick={onViewAllJobs}
              className="min-h-[42px] px-6 rounded-xl bg-[#1162E8] hover:bg-[#0D51C4] text-white text-[13.5px] font-semibold cursor-pointer"
            >
              Browse Jobs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-4">
            {featuredList.map((job) => {
              const Icon = getJobCategoryIcon(job);
              const isSaved = savedIds.has(job.id);
              const salary = getDisplaySalary(job.salaryLabel) || 'Competitive package';
              const summary =
                job.shortDescription?.trim() ||
                job.description?.trim() ||
                `Explore this ${job.employmentType || 'full-time'} role with ${job.companyName} in ${job.destinationCountry}.`;

              return (
                <article
                  key={job.id}
                  data-testid={`home_job_card_${job.id}`}
                  className="rounded-2xl bg-white border border-[#E6EEF9] shadow-[0_3px_14px_rgba(17,98,232,0.06)] hover:border-[#BFD7FA] hover:shadow-[0_8px_22px_rgba(17,98,232,0.1)] transition-all p-4 sm:p-5 flex flex-col justify-between gap-3.5"
                >
                  <div className="flex items-start gap-3.5">
                    <button
                      type="button"
                      onClick={() => onMoreDetails(job)}
                      aria-label={`View ${job.title}`}
                      className="w-12 h-12 rounded-xl bg-[#EBF3FF] text-[#1162E8] flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Icon size={24} strokeWidth={1.9} />
                    </button>

                    <button
                      type="button"
                      onClick={() => onMoreDetails(job)}
                      className="flex-1 min-w-0 text-left space-y-1 cursor-pointer"
                    >
                      <h3 className="font-display text-[16px] sm:text-[17px] font-extrabold text-[#06214D] leading-snug line-clamp-1">
                        {job.title}
                      </h3>
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12.5px] text-[#334E73]">
                        <span className="inline-flex items-center gap-1 whitespace-nowrap">
                          <Briefcase size={13} className="text-[#4F6D93]" />
                          {job.employmentType || 'Full-time'}
                        </span>
                        <span className="inline-flex items-center gap-1 min-w-0">
                          <MapPin size={13} className="text-[#4F6D93] shrink-0" />
                          <span className="truncate">{job.location || job.destinationCountry}</span>
                        </span>
                      </div>
                      <p className="text-[12.5px] sm:text-[13px] text-[#334E73] leading-[18px] line-clamp-2 pt-0.5">
                        {summary}
                      </p>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleSaveJob(job)}
                      aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
                      className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                        isSaved
                          ? 'text-[#1162E8] bg-[#EBF3FF]'
                          : 'text-[#334E73] hover:text-[#1162E8] hover:bg-[#F1F6FE]'
                      }`}
                    >
                      <Bookmark size={18} fill={isSaved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2 text-[13.5px]">
                      <span className="font-extrabold text-[#06214D] truncate">{salary}</span>
                      <span className="text-[12px] font-medium text-[#4F6D93] whitespace-nowrap shrink-0">
                        {formatRelativeAge(job.publishedAt)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onMoreDetails(job)}
                      data-testid={`home_more_details_${job.id}`}
                      className="w-full min-h-[42px] rounded-xl bg-[#EBF3FF] hover:bg-[#DCEBFF] text-[#0F5FE0] text-[13.5px] font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Zap size={15} fill="currentColor" strokeWidth={1.6} />
                      <span>More Details</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
