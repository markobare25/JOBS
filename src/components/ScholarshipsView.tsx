import { useMemo, useState } from 'react';
import { Award, Bookmark, CheckCircle2, GraduationCap, Search } from 'lucide-react';
import { OFFICIAL_SCHOLARSHIP_PORTALS, ScholarshipRecord } from '../types';

interface ScholarshipsViewProps {
  scholarships?: ScholarshipRecord[];
  savedIds?: Set<string>;
  appliedIds?: Set<string>;
  onSelectScholarship?: (scholarship: ScholarshipRecord) => void;
  onApplyScholarship?: (scholarship: ScholarshipRecord) => void;
  onToggleSave?: (item: {
    opportunityId: string;
    opportunityType: 'scholarship';
    title: string;
    organization: string;
    country: string;
    sourceName?: string;
  }) => void;
}

const LEVEL_FILTERS = ['All', 'Undergraduate', "Master's", 'PhD', 'Research'] as const;
const FUNDING_FILTERS = [
  'All',
  'Fully Funded',
  'Partially Funded',
  'Government',
  'International Student',
] as const;

export function ScholarshipsView({
  scholarships = [],
  savedIds,
  appliedIds,
  onSelectScholarship,
  onApplyScholarship,
  onToggleSave,
}: ScholarshipsViewProps) {
  const [query, setQuery] = useState('');
  const [country, setCountry] = useState('All');
  const [level, setLevel] = useState<string>('All');
  const [fundingFilter, setFundingFilter] = useState<string>('All');

  const mergedScholarships = useMemo(() => {
    const byId = new Map<string, ScholarshipRecord>();
    for (const s of scholarships) {
      if (s.active !== false) byId.set(s.id, s);
    }
    for (const p of OFFICIAL_SCHOLARSHIP_PORTALS) {
      if (!byId.has(p.id)) byId.set(p.id, p);
    }
    return Array.from(byId.values());
  }, [scholarships]);

  const countries = useMemo(() => {
    const set = new Set<string>();
    mergedScholarships.forEach((s) => {
      if (s.country) set.add(s.country);
    });
    return ['All', ...Array.from(set).sort()];
  }, [mergedScholarships]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return mergedScholarships.filter((s) => {
      if (country !== 'All' && s.country !== country) return false;
      if (level !== 'All') {
        const hay = s.qualificationLevel.toLowerCase();
        const needle = level.toLowerCase();
        if (needle === 'undergraduate') {
          if (!hay.includes('undergraduate') && !hay.includes('bachelor')) return false;
        } else if (!hay.includes(needle)) {
          return false;
        }
      }
      if (fundingFilter !== 'All') {
        if (fundingFilter === 'Fully Funded' && s.fundingType !== 'Fully Funded') return false;
        if (fundingFilter === 'Partially Funded' && s.fundingType !== 'Partially Funded') return false;
        if (fundingFilter === 'Government' && s.scholarshipType !== 'Government') return false;
        if (fundingFilter === 'International Student') {
          const hay = `${s.title} ${s.eligibility || ''} ${s.coverage}`.toLowerCase();
          if (!hay.includes('international') && !hay.includes('non-e') && !hay.includes('outside') && !hay.includes('commonwealth') && !hay.includes('worldwide')) {
            return false;
          }
        }
      }
      if (q) {
        const hay = `${s.title} ${s.provider} ${s.country} ${s.qualificationLevel} ${s.coverage} ${s.eligibility || ''} ${s.sourceName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [mergedScholarships, query, country, level, fundingFilter]);

  const hasActiveFilters = query.trim() !== '' || country !== 'All' || level !== 'All' || fundingFilter !== 'All';

  return (
    <div className="space-y-6">
      <section className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#A94F68]">
            <GraduationCap className="w-4 h-4" />
            Verified Official Portals
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#242124]">
            International Scholarships
          </h1>
          <p className="text-sm sm:text-base text-[#5E575D] max-w-2xl">
            Undergraduate, Master&apos;s, PhD, government, fully funded, and partially funded awards. All scholarship applications are submitted directly inside Terralink Careers for premium members.
          </p>
        </div>
        <div className="bg-white rounded-2xl px-5 py-3.5 text-center shrink-0">
          <p className="font-display text-2xl font-bold text-[#242124] tabular-nums">
            {filtered.length}
          </p>
          <p className="text-xs text-[#777078] font-medium">Available Awards</p>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 space-y-4">
        <div className="grid sm:grid-cols-12 gap-3">
          <div className="sm:col-span-5 relative">
            <Search className="w-4 h-4 text-[#8E868C] absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search scholarships, universities, or fields..."
              className="w-full h-11 rounded-full bg-[#F7F5F5] pl-10 pr-4 text-sm text-[#242124] outline-none focus:bg-white focus:border-[#A94F68] border border-transparent"
            />
          </div>
          <div className="sm:col-span-3">
            <select
              value={country}
              onChange={(e) => setCountry(e.target.value)}
              aria-label="Filter scholarships by country"
              className="w-full h-11 rounded-full bg-[#F7F5F5] px-4 text-sm text-[#242124] outline-none focus:bg-white focus:border-[#A94F68] border border-transparent"
            >
              {countries.map((c) => (
                <option key={c} value={c}>
                  {c === 'All' ? 'All Countries' : c}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              aria-label="Filter scholarships by level"
              className="w-full h-11 rounded-full bg-[#F7F5F5] px-4 text-sm text-[#242124] outline-none focus:bg-white focus:border-[#A94F68] border border-transparent"
            >
              {LEVEL_FILTERS.map((lv) => (
                <option key={lv} value={lv}>
                  {lv === 'All' ? 'All Levels' : lv}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <select
              value={fundingFilter}
              onChange={(e) => setFundingFilter(e.target.value)}
              aria-label="Filter scholarships by funding"
              className="w-full h-11 rounded-full bg-[#F7F5F5] px-4 text-sm text-[#242124] outline-none focus:bg-white focus:border-[#A94F68] border border-transparent"
            >
              {FUNDING_FILTERS.map((ff) => (
                <option key={ff} value={ff}>
                  {ff === 'All' ? 'All Funding' : ff}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {LEVEL_FILTERS.map((lv) => (
            <button
              key={lv}
              type="button"
              onClick={() => setLevel(lv)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer transition-colors ${
                level === lv
                  ? 'bg-[#A94F68] text-white'
                  : 'bg-[#F7F5F5] text-[#554F56] hover:bg-[#EBE2E2]'
              }`}
            >
              {lv === 'All' ? 'All Degrees' : lv}
            </button>
          ))}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setCountry('All');
                setLevel('All');
                setFundingFilter('All');
              }}
              className="rounded-full px-3.5 py-1.5 text-xs font-semibold text-[#A94F68] hover:underline cursor-pointer"
            >
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Scholarship Cards */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center space-y-2">
          <p className="font-display text-lg font-semibold text-[#242124]">
            No scholarships match your filters
          </p>
          <p className="text-sm text-[#777078]">
            Try clearing your search or selecting a different country or study level.
          </p>
        </div>
      ) : (
        <section className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((s) => {
            const isSaved = Boolean(savedIds?.has(s.id));
            const isApplied = Boolean(appliedIds?.has(s.id));
            return (
              <article
                key={s.id}
                className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 flex flex-col justify-between gap-4 hover:shadow-md transition-shadow"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-2xl bg-[#F1DCE8] text-[#A94F68] flex items-center justify-center shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="flex items-center gap-1.5">
                      {s.fundingType && (
                        <span
                          className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                            s.fundingType === 'Fully Funded'
                              ? 'bg-[#E9EED8] text-[#354624]'
                              : s.fundingType === 'Partially Funded'
                              ? 'bg-[#DDE0F2] text-[#2A3154]'
                              : 'bg-[#F7F5F5] text-[#554F56]'
                          }`}
                        >
                          {s.fundingType}
                        </span>
                      )}
                      {onToggleSave && (
                        <button
                          type="button"
                          onClick={() =>
                            onToggleSave({
                              opportunityId: s.id,
                              opportunityType: 'scholarship',
                              title: s.title,
                              organization: s.provider,
                              country: s.country,
                              sourceName: s.sourceName,
                            })
                          }
                          aria-label={isSaved ? 'Remove saved scholarship' : 'Save scholarship'}
                          className={`w-8 h-8 rounded-full flex items-center justify-center cursor-pointer transition-colors ${
                            isSaved
                              ? 'bg-[#F1DCE8] text-[#A94F68]'
                              : 'bg-[#F7F5F5] text-[#777078] hover:text-[#A94F68]'
                          }`}
                        >
                          <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#A94F68]">
                      {s.country} · {s.qualificationLevel}
                    </p>
                    <h2 className="font-display text-lg font-bold text-[#242124] leading-snug">
                      {s.title}
                    </h2>
                    <p className="text-xs font-medium text-[#554F56]">{s.provider}</p>
                  </div>

                  <div className="space-y-2 text-xs text-[#554F56] leading-relaxed">
                    <p>
                      <span className="font-semibold text-[#242124]">Coverage:</span> {s.coverage}
                    </p>
                    {s.eligibility && (
                      <p>
                        <span className="font-semibold text-[#242124]">Eligibility:</span> {s.eligibility}
                      </p>
                    )}
                    <p>
                      <span className="font-semibold text-[#242124]">Deadline:</span>{' '}
                      {s.deadline || 'Check official portal'}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-[#F0EAE9] flex items-center justify-between gap-2">
                  <span className="text-[11px] text-[#8E868C] truncate">Agency Managed</span>
                  {isApplied ? (
                    <span className="rounded-full bg-[#E9EED8] text-[#354624] text-xs font-semibold px-4 py-2 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Applied
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => (onSelectScholarship ? onSelectScholarship(s) : onApplyScholarship?.(s))}
                      className="rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-xs font-semibold px-5 py-2 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      More Details
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
