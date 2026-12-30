import { Bookmark, ExternalLink, GraduationCap, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { OFFICIAL_SCHOLARSHIP_PORTALS } from '../data/constants';
import { FilterChipButton, PillTag } from '../components/Common';
import type { ScholarshipRecord } from '../types/models';

const FUNDING_FILTERS = ['All', 'Fully Funded', 'Partially Funded', 'Varies by Programme'];

export function ScholarshipsScreen({
  savedIds,
  onToggleSave,
  onMoreDetails,
}: {
  savedIds: Set<string>;
  onToggleSave: (scholarship: ScholarshipRecord) => void;
  onMoreDetails: (scholarship: ScholarshipRecord) => void;
}) {
  const [query, setQuery] = useState('');
  const [fundingFilter, setFundingFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFFICIAL_SCHOLARSHIP_PORTALS.filter((s) => {
      const matchesFunding =
        fundingFilter === 'All' || s.fundingType.toLowerCase() === fundingFilter.toLowerCase();
      const matchesQuery =
        !q ||
        `${s.title} ${s.provider} ${s.country} ${s.qualificationLevel}`.toLowerCase().includes(q);
      return matchesFunding && matchesQuery;
    });
  }, [query, fundingFilter]);

  return (
    <div className="w-full">
      {/* Clean White Header Band */}
      <section className="w-full bg-white border-b border-[#E6EAF0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <GraduationCap size={20} className="text-[#2563EB]" />
                <h1 className="font-display text-[21px] font-bold text-[#0F172A]">
                  Scholarships
                </h1>
              </div>
              <p className="text-[13px] text-[#64748B]">
                Direct access to {OFFICIAL_SCHOLARSHIP_PORTALS.length} verified government,
                foundation, and university scholarship portals.
              </p>
            </div>
            <div className="relative w-full sm:w-[320px]">
              <Search
                size={16}
                className="text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search country, degree, or program"
                data-testid="scholarships_search_input"
                className="w-full h-[40px] rounded-lg bg-white pl-9 pr-3 text-[13.5px] text-[#0F172A] placeholder:text-[#94A3B8] border border-[#D5DCE6] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15"
              />
            </div>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {FUNDING_FILTERS.map((option) => (
              <FilterChipButton
                key={option}
                label={option}
                selected={fundingFilter === option}
                onClick={() => setFundingFilter(option)}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-4">
        <p className="text-[13.5px] text-[#64748B]">
          <strong className="font-bold text-[#0F172A]">{filtered.length}</strong> scholarships
          found
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((item) => {
            const saved = savedIds.has(item.id);
            return (
              <article
                key={item.id}
                data-testid={`scholarship_card_${item.id}`}
                className="h-full rounded-xl bg-white border border-[#E6EAF0] shadow-[0_1px_3px_rgba(15,23,42,0.03)] hover:border-[#BFD4FA] hover:shadow-[0_6px_18px_rgba(15,23,42,0.06)] p-4 flex flex-col justify-between gap-3 transition-all"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onMoreDetails(item)}
                      className="min-w-0 flex-1 text-left cursor-pointer"
                    >
                      <p className="text-[11.5px] font-medium text-[#64748B] truncate">
                        {item.provider}
                      </p>
                      <h2 className="font-display text-[14.5px] font-bold text-[#0F172A] leading-snug line-clamp-2 mt-0.5">
                        {item.title}
                      </h2>
                    </button>
                    <button
                      type="button"
                      aria-label={saved ? 'Remove bookmark' : 'Save scholarship'}
                      onClick={() => onToggleSave(item)}
                      className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 cursor-pointer ${
                        saved
                          ? 'bg-[#EFF6FF] border-[#BFDBFE] text-[#2563EB]'
                          : 'border-[#E6EAF0] bg-white text-[#94A3B8] hover:text-[#0F172A]'
                      }`}
                    >
                      <Bookmark size={14} fill={saved ? 'currentColor' : 'none'} />
                    </button>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <PillTag text={item.country} bgClass="bg-[#EFF6FF]" textClass="text-[#1D4ED8]" />
                    <PillTag
                      text={item.fundingType}
                      bgClass={
                        item.fundingType === 'Fully Funded' ? 'bg-[#ECFDF5]' : 'bg-[#F1F5F9]'
                      }
                      textClass={
                        item.fundingType === 'Fully Funded' ? 'text-[#047857]' : 'text-[#334155]'
                      }
                    />
                    <PillTag
                      text={item.qualificationLevel}
                      bgClass="bg-[#F8FAFC]"
                      textClass="text-[#475569]"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => onMoreDetails(item)}
                    className="w-full text-left cursor-pointer"
                  >
                    <p className="text-[12.5px] text-[#64748B] line-clamp-2 leading-[18px]">
                      {item.coverage}
                    </p>
                  </button>
                </div>

                <div className="space-y-2 pt-2.5 border-t border-[#F1F5F9]">
                  <div className="flex items-center justify-between gap-2 text-[11.5px]">
                    <span className="text-[#64748B] truncate">{item.sourceName}</span>
                    <a
                      href={item.officialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#2563EB] hover:text-[#1D4ED8] font-medium inline-flex items-center gap-1 whitespace-nowrap shrink-0"
                    >
                      Portal
                      <ExternalLink size={11} />
                    </a>
                  </div>

                  <button
                    type="button"
                    onClick={() => onMoreDetails(item)}
                    className="w-full min-h-[38px] px-3 rounded-lg bg-[#EFF6FF] hover:bg-[#DBEAFE] border border-[#DBEAFE] text-[#1D4ED8] text-[12.5px] font-semibold transition-colors cursor-pointer"
                  >
                    More Details
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div className="rounded-xl bg-white border border-[#E6EAF0] p-10 text-center text-[13.5px] text-[#64748B]">
            No scholarships match your current search.
          </div>
        )}
      </div>
    </div>
  );
}
