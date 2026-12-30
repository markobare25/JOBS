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
        !q ||
        `${s.title} ${s.provider} ${s.country} ${s.qualificationLevel}`.toLowerCase().includes(q);
      return matchesFunding && matchesQuery;
    });
  }, [query, fundingFilter]);

  return (
    <div className="space-y-4 pb-8">
      <section className="rounded-[24px] bg-gradient-to-br from-[#F1ECFF] to-[#E6F0FF] border border-[#DCE6F5] p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-full bg-[#5B32C4] text-white flex items-center justify-center shrink-0">
            <GraduationCap size={20} />
          </span>
          <h1 className="font-display text-[22px] font-extrabold text-[#071E46] leading-[28px]">
            Official Scholarships
          </h1>
        </div>
        <p className="text-[13px] text-[#3B4C6B] leading-[19px]">
          Direct links to {OFFICIAL_SCHOLARSHIP_PORTALS.length} verified government, foundation, and
          university scholarship portals.
        </p>
        <div className="relative">
          <Search
            size={18}
            className="text-[#1250D8] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search country, degree, Chevening…"
            data-testid="scholarships_search_input"
            className="w-full rounded-full bg-white pl-11 pr-4 py-3 text-[14px] text-[#071E46] placeholder:text-[#6B7A93] border border-[#D4DFEE] focus:border-[#1250D8] focus:outline-none"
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
              className="rounded-[20px] bg-white border border-[#E1E8F2] shadow-[0_4px_16px_rgba(7,30,70,0.05)] hover:border-[#1250D8]/50 p-4 space-y-2.5 transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <h2 className="font-display text-[15px] font-bold text-[#071E46] leading-[20px]">
                    {item.title}
                  </h2>
                  <p className="text-[12px] text-[#5B6B84] mt-0.5">{item.provider}</p>
                </div>
                <button
                  type="button"
                  aria-label={saved ? 'Remove bookmark' : 'Save scholarship'}
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggleSave(item);
                  }}
                  className="w-9 h-9 -mr-1.5 -mt-1 rounded-full flex items-center justify-center hover:bg-[#F4F7FC] shrink-0 cursor-pointer"
                >
                  <Bookmark
                    size={18}
                    className={saved ? 'text-[#1250D8] fill-[#1250D8]' : 'text-[#8B98AC]'}
                  />
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                <PillTag text={item.country} bgClass="bg-[#EEF4FF]" textClass="text-[#071E46]" />
                <PillTag
                  text={item.fundingType}
                  bgClass={item.fundingType === 'Fully Funded' ? 'bg-[#E8F5EE]' : 'bg-[#F1ECFF]'}
                  textClass={
                    item.fundingType === 'Fully Funded' ? 'text-[#146C43]' : 'text-[#5B32C4]'
                  }
                />
                <PillTag
                  text={item.qualificationLevel}
                  bgClass="bg-[#F4F7FC]"
                  textClass="text-[#475B7A]"
                />
              </div>

              <p className="text-[13px] text-[#5B6B84] line-clamp-2 leading-[19px]">
                {item.coverage}
              </p>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11px] font-semibold text-[#1250D8]">{item.sourceName}</span>
                <span className="inline-flex items-center gap-1 text-[12px] font-bold text-[#071E46]">
                  View portal
                  <ExternalLink size={13} />
                </span>
              </div>
            </article>
          );
        })}
        {filtered.length === 0 && (
          <div className="rounded-[22px] bg-white border border-[#E1E8F2] p-7 text-center text-[13px] text-[#5B6B84]">
            No scholarships match your current search.
          </div>
        )}
      </div>
    </div>
  );
}
