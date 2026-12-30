import { Bookmark, ExternalLink, GraduationCap, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { OFFICIAL_SCHOLARSHIP_PORTALS } from '../data/constants';
import { FilterChipButton, PillTag } from '../components/Common';
import type { ScholarshipRecord } from '../types/models';

const FUNDING_FILTERS = ['All', 'Fully Funded', 'Partially Funded', 'Varies by Programme'];

export function ScholarshipsScreen({
  savedIds,
  onToggleSave,
  onOpenDetail,
}: {
  savedIds: Set<string>;
  onToggleSave: (scholarship: ScholarshipRecord) => void;
  onOpenDetail: (scholarship: ScholarshipRecord) => void;
}) {
  const [query, setQuery] = useState('');
  const [fundingFilter, setFundingFilter] = useState('All');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return OFFICIAL_SCHOLARSHIP_PORTALS.filter((s) => {
      const matchesFunding =
        fundingFilter === 'All' || s.fundingType.toLowerCase() === fundingFilter.toLowerCase();
      const matchesQuery =
        !q || `${s.title} ${s.provider} ${s.country} ${s.qualificationLevel}`.toLowerCase().includes(q);
      return matchesFunding && matchesQuery;
    });
  }, [query, fundingFilter]);

  return (
    <div className="space-y-4 pb-8">
      <section className="rounded-[26px] bg-[#DDE0F2] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <GraduationCap size={22} className="text-[#3E456B]" />
          <h1 className="font-display text-[22px] font-bold text-[#242124] leading-[28px]">
            Official Scholarships
          </h1>
        </div>
        <p className="text-[13px] text-[#3E456B] leading-[19px]">
          Direct links to {OFFICIAL_SCHOLARSHIP_PORTALS.length} verified government, foundation, and university
          scholarship portals.
        </p>
        <div className="relative">
          <Search
            size={18}
            className="text-[#A94F68] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search country, degree, Chevening…"
            data-testid="scholarships_search_input"
            className="w-full rounded-full bg-white pl-11 pr-4 py-3 text-[14px] text-[#242124] placeholder:text-[#777078] border border-transparent focus:border-[#A94F68] focus:outline-none"
          />
        </div>
      </section>

      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
        {FUNDING_FILTERS.map((option) => (
          <FilterChipButton
            key={option}
            label={option}
            selected={fundingFilter === option}
            onClick={() => setFundingFilter(option)}
          />
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((item) => {
          const saved = savedIds.has(item.id);
          return (
            <article
              key={item.id}
              data-testid={`scholarship_card_${item.id}`}
              onClick={() => onOpenDetail(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onOpenDetail(item);
                }
              }}
              className="rounded-[22px] bg-white border border-[#EBE2E2] hover:border-[#D9BFC2] p-4 space-y-2.5 transition-colors cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-[15px] font-semibold text-[#242124] leading-[20px]">
                    {item.title}
                  </h2>
                  <p className="text-[12px] text-[#777078] mt-0.5">{item.provider}</p>
                </div>
                <button
                  type="button"
                  aria-label={saved ? 'Remove bookmark' : 'Save scholarship'}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(item);
                  }}
                  className="w-9 h-9 -mr-1.5 -mt-1 rounded-full flex items-center justify-center hover:bg-[#FCF9FA] shrink-0 cursor-pointer"
                >
                  <Bookmark
                    size={18}
                    className={saved ? 'text-[#A94F68] fill-[#A94F68]' : 'text-[#777078]'}
                  />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <PillTag text={item.country} bgClass="bg-[#EBE2E2]" textClass="text-[#242124]" />
                <PillTag
                  text={item.fundingType}
                  bgClass={item.fundingType === 'Fully Funded' ? 'bg-[#E9EED8]' : 'bg-[#F1DCE8]'}
                  textClass={item.fundingType === 'Fully Funded' ? 'text-[#354624]' : 'text-[#A94F68]'}
                />
                <PillTag text={item.qualificationLevel} bgClass="bg-[#F7F5F5]" textClass="text-[#242124]" />
              </div>

              <p className="text-[13px] text-[#777078] line-clamp-2 leading-[19px]">{item.coverage}</p>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-semibold text-[#A94F68]">{item.sourceName}</span>
                <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#242124]">
                  View portal
                  <ExternalLink size={13} />
                </span>
              </div>
            </article>
          );
        })}
        {filtered.length === 0 && (
          <div className="rounded-[22px] bg-white border border-[#EBE2E2] p-7 text-center text-[13px] text-[#777078]">
            No scholarships match your current search.
          </div>
        )}
      </div>
    </div>
  );
}
