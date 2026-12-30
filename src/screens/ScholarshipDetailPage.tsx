import {
  ArrowLeft,
  Bookmark,
  Calendar,
  ExternalLink,
  GraduationCap,
  MapPin,
} from 'lucide-react';
import { APP_CONSTANTS } from '../data/constants';
import type { ScholarshipRecord } from '../types/models';

export function ScholarshipDetailPage({
  scholarship,
  isSaved,
  onBack,
  onToggleSave,
  onApplyNow,
}: {
  scholarship: ScholarshipRecord;
  isSaved: boolean;
  onBack: () => void;
  onToggleSave: () => void;
  onApplyNow: () => void;
}) {
  return (
    <div className="w-full">
      {/* Clean White Breadcrumb Bar */}
      <div className="w-full bg-white border-b border-[#E6EAF0]">
        <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#475569] hover:text-[#2563EB] transition-colors cursor-pointer"
          >
            <ArrowLeft size={16} />
            <span>Back to scholarships</span>
          </button>

          <button
            type="button"
            onClick={onToggleSave}
            aria-label={isSaved ? 'Remove bookmark' : 'Save scholarship'}
            className={`h-9 px-3 rounded-lg border inline-flex items-center gap-1.5 text-[12.5px] font-medium transition-colors cursor-pointer ${
              isSaved
                ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB]'
                : 'bg-white border-[#E6EAF0] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
            }`}
          >
            <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} />
            <span>{isSaved ? 'Saved' : 'Save'}</span>
          </button>
        </div>
      </div>

      <div className="max-w-[960px] mx-auto px-4 sm:px-6 py-6 space-y-5">
        <article className="rounded-xl bg-white border border-[#E6EAF0] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-5 sm:p-7 space-y-5">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
              <GraduationCap size={26} />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <p className="text-[13.5px] font-semibold text-[#475569]">{scholarship.provider}</p>
              <h1 className="font-display text-[22px] sm:text-[26px] font-bold text-[#0F172A] leading-tight">
                {scholarship.title}
              </h1>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-[13px] text-[#64748B]">
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={15} className="text-[#2563EB]" />
                  {scholarship.country}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Calendar size={14} className="text-[#94A3B8]" />
                  Deadline: {scholarship.deadline}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded-md bg-[#ECFDF5] border border-[#A7F3D0] text-[#047857] text-[12px] font-semibold">
              {scholarship.fundingType}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[#EFF6FF] border border-[#DBEAFE] text-[#1D4ED8] text-[12px] font-medium">
              {scholarship.qualificationLevel}
            </span>
            <span className="px-2.5 py-1 rounded-md bg-[#F8FAFC] border border-[#E6EAF0] text-[#475569] text-[12px] font-medium">
              {scholarship.scholarshipType}
            </span>
          </div>

          <div className="space-y-4 pt-4 border-t border-[#F1F5F9]">
            <div>
              <h2 className="font-display text-[17px] font-bold text-[#0F172A]">Coverage</h2>
              <p className="text-[14px] text-[#334155] leading-[22px] mt-1">
                {scholarship.coverage}
              </p>
            </div>
            <div>
              <h2 className="font-display text-[17px] font-bold text-[#0F172A]">Eligibility</h2>
              <p className="text-[14px] text-[#334155] leading-[22px] mt-1">
                {scholarship.eligibility}
              </p>
            </div>
            <div>
              <a
                href={scholarship.officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#2563EB] hover:text-[#1D4ED8]"
              >
                <span>Visit official scholarship portal ({scholarship.sourceName})</span>
                <ExternalLink size={14} />
              </a>
            </div>
          </div>
        </article>

        <section className="rounded-xl bg-white border border-[#DBEAFE] shadow-[0_4px_16px_rgba(37,99,235,0.06)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-[18px] font-bold text-[#0F172A]">
              Need application support for this scholarship?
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
            data-testid="scholarship_detail_apply_now"
            className="min-h-[48px] px-8 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14.5px] font-bold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-sm"
          >
            APPLY NOW
          </button>
        </section>
      </div>
    </div>
  );
}
