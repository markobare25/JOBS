import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Flag,
  Globe2,
  MapPin,
  Share2,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useMemo } from 'react';
import { APP_CONSTANTS } from '../data/constants';
import {
  getBriefJobDetails,
  getDisplaySalary,
  getSponsorshipBadge,
} from '../data/jobFormatting';
import { shareJob } from '../lib/externalActions';
import { SponsorshipTone, type JobRecord } from '../types/models';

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

export function JobDetailPage({
  job,
  isSaved,
  onBack,
  onToggleSave,
  onApplyNow,
  onReport,
  onNotice,
}: {
  job: JobRecord;
  isSaved: boolean;
  onBack: () => void;
  onToggleSave: () => void;
  onApplyNow: () => void;
  onReport: () => void;
  onNotice: (msg: string) => void;
}) {
  const details = useMemo(() => getBriefJobDetails(job), [job]);
  const badge = useMemo(() => getSponsorshipBadge(job), [job]);
  const salary = useMemo(() => getDisplaySalary(job.salaryLabel), [job.salaryLabel]);
  const postedLabel = useMemo(() => formatRelativeAge(job.publishedAt), [job.publishedAt]);

  const sponsorshipClass =
    badge.tone === SponsorshipTone.CONFIRMED
      ? 'bg-[#ECFDF5] text-[#047857] border-[#A7F3D0]'
      : badge.tone === SponsorshipTone.ELIGIBLE
        ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#DBEAFE]'
        : 'bg-[#F8FAFC] text-[#475569] border-[#E6EAF0]';

  const initials = useMemo(() => {
    const words = (job.companyName || '').trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return 'TS';
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }, [job.companyName]);

  return (
    <div className="w-full">
      {/* Clean White Breadcrumb / Back Bar */}
      <div className="w-full bg-white border-b border-[#E6EAF0]">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            data-testid="job_detail_back_button"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#475569] hover:text-[#2563EB] transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Back to jobs</span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onToggleSave}
              aria-label={isSaved ? 'Remove bookmark' : 'Save job'}
              className={`h-9 px-3 rounded-lg border inline-flex items-center gap-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB]'
                  : 'bg-white border-[#E6EAF0] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
              }`}
            >
              <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
              <span className="hidden sm:inline">{isSaved ? 'Saved' : 'Save'}</span>
            </button>
            <button
              type="button"
              onClick={() =>
                void shareJob(job.title, job.companyName, job.destinationCountry, onNotice)
              }
              aria-label="Share job"
              className="h-9 px-3 rounded-lg border border-[#E6EAF0] bg-white hover:bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A] inline-flex items-center gap-1.5 text-[12.5px] font-medium transition-colors cursor-pointer"
            >
              <Share2 size={14} />
              <span className="hidden sm:inline">Share</span>
            </button>
            <button
              type="button"
              onClick={onReport}
              aria-label="Report listing"
              className="w-9 h-9 rounded-lg border border-[#E6EAF0] bg-white hover:bg-[#FEF2F2] text-[#64748B] hover:text-[#DC2626] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <Flag size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Main Dedicated Job Details Layout */}
      <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Header Summary Card */}
        <article className="rounded-xl bg-white border border-[#E6EAF0] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5 sm:p-7 space-y-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] text-[#1D4ED8] font-display text-[17px] font-bold flex items-center justify-center shrink-0">
              {initials || <Building2 size={24} />}
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center gap-1.5 text-[13.5px] text-[#475569]">
                <span className="font-semibold truncate">{job.companyName}</span>
                {job.verifiedEmployer && (
                  <BadgeCheck
                    size={16}
                    className="text-[#2563EB] shrink-0"
                    aria-label="Verified employer"
                  />
                )}
              </div>
              <h1 className="font-display text-[22px] sm:text-[26px] font-bold text-[#0F172A] leading-tight">
                {job.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[13px] text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={15} className="text-[#2563EB]" />
                  {job.location || job.destinationCountry}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Briefcase size={15} className="text-[#94A3B8]" />
                  {job.employmentType || 'Full-time'}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Globe2 size={15} className="text-[#94A3B8]" />
                  {job.destinationCountry}
                </span>
              </div>
            </div>
          </div>

          {/* Key Metadata Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-[#F1F5F9]">
            <div className="rounded-lg bg-[#F8FAFC] border border-[#E6EAF0] p-3">
              <p className="text-[11px] font-medium text-[#64748B] uppercase tracking-wide">
                {job.isSample ? 'Estimated Salary' : 'Salary'}
              </p>
              <p className="text-[13px] font-bold text-[#0F172A] mt-0.5 leading-snug">
                {salary || 'Competitive package'}
              </p>
            </div>
            <div className="rounded-lg bg-[#F8FAFC] border border-[#E6EAF0] p-3">
              <p className="text-[11px] font-medium text-[#64748B] uppercase tracking-wide">
                Experience
              </p>
              <p className="text-[13.5px] font-semibold text-[#0F172A] mt-0.5 truncate">
                {job.experienceLevel || 'Open level'}
              </p>
            </div>
            <div className="rounded-lg bg-[#F8FAFC] border border-[#E6EAF0] p-3">
              <p className="text-[11px] font-medium text-[#64748B] uppercase tracking-wide">
                Category
              </p>
              <p className="text-[13.5px] font-semibold text-[#0F172A] mt-0.5 truncate">
                {job.category || 'General'}
              </p>
            </div>
            <div className="rounded-lg bg-[#F8FAFC] border border-[#E6EAF0] p-3">
              <p className="text-[11px] font-medium text-[#64748B] uppercase tracking-wide">
                Vacancies
              </p>
              <p className="text-[13.5px] font-semibold text-[#0F172A] mt-0.5 inline-flex items-center gap-1">
                <Users size={13} className="text-[#64748B]" />
                {job.vacancies || 1} {job.vacancies === 1 ? 'opening' : 'openings'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-[12px] font-semibold ${sponsorshipClass}`}
            >
              <ShieldCheck size={14} />
              {badge.label}
            </span>
            {job.relocationAssistance && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-[#DBEAFE] bg-[#EFF6FF] text-[#1D4ED8] text-[12px] font-medium">
                Relocation assistance available
              </span>
            )}
            {job.deadline && /^\d{4}-\d{2}-\d{2}$/.test(job.deadline) && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E6EAF0] bg-[#F8FAFC] text-[#475569] text-[12px] font-medium">
                <Calendar size={13} />
                Closes {job.deadline}
              </span>
            )}
            {postedLabel && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-[#E6EAF0] bg-[#F8FAFC] text-[#475569] text-[12px] font-medium">
                <Calendar size={13} />
                Posted {postedLabel}
              </span>
            )}
            {job.isSample && (
              <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-[#FDE68A] bg-[#FEF3C7] text-[#92400E] text-[12px] font-semibold">
                Demonstration Listing · Estimated Monthly Salary
              </span>
            )}
          </div>
        </article>

        {/* Full Description & Details Card */}
        <article className="rounded-xl bg-white border border-[#E6EAF0] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5 sm:p-7 space-y-6">
          <section className="space-y-2">
            <h2 className="font-display text-[17px] font-bold text-[#0F172A]">Job Description</h2>
            <p className="text-[14px] text-[#334155] leading-[23px] whitespace-pre-line">
              {job.description?.trim() || details.description}
            </p>
          </section>

          <section className="space-y-2.5 pt-4 border-t border-[#F1F5F9]">
            <h2 className="font-display text-[17px] font-bold text-[#0F172A]">
              Key Responsibilities
            </h2>
            <ul className="space-y-2">
              {details.responsibilities.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[14px] text-[#334155] leading-[21px]"
                >
                  <CheckCircle2
                    size={16}
                    className="text-[#2563EB] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-2.5 pt-4 border-t border-[#F1F5F9]">
            <h2 className="font-display text-[17px] font-bold text-[#0F172A]">
              Qualifications &amp; Requirements
            </h2>
            <ul className="space-y-2">
              {details.qualifications.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-2.5 text-[14px] text-[#334155] leading-[21px]"
                >
                  <CheckCircle2
                    size={16}
                    className="text-[#047857] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="space-y-2.5 pt-4 border-t border-[#F1F5F9]">
            <h2 className="font-display text-[17px] font-bold text-[#0F172A]">Key Skills</h2>
            <div className="flex flex-wrap gap-2">
              {details.keySkills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1 rounded-md bg-[#F8FAFC] border border-[#E6EAF0] text-[#334155] text-[12.5px] font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </section>

          {job.benefits && job.benefits.trim() && (
            <section className="space-y-2 pt-4 border-t border-[#F1F5F9]">
              <h2 className="font-display text-[17px] font-bold text-[#0F172A]">Benefits</h2>
              <p className="text-[14px] text-[#334155] leading-[22px] whitespace-pre-line">
                {job.benefits}
              </p>
            </section>
          )}
        </article>

        {/* Bottom APPLY NOW Action Card (explicit step requested after reading details) */}
        <section className="rounded-xl bg-white border border-[#DBEAFE] shadow-[0_4px_16px_rgba(37,99,235,0.06)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-[18px] font-bold text-[#0F172A]">
              Ready to apply for this position?
            </h2>
            <p className="text-[13px] text-[#64748B] leading-[19px]">
              Click Apply Now to fill in your details and review the USD{' '}
              {APP_CONSTANTS.AGENCY_FEE_USD.toFixed(2)} agency fee terms before submitting via
              WhatsApp.
            </p>
          </div>
          <button
            type="button"
            onClick={onApplyNow}
            data-testid="job_detail_apply_now"
            className="min-h-[48px] px-8 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14.5px] font-bold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            APPLY NOW
          </button>
        </section>
      </div>
    </div>
  );
}
