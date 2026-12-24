import { useMemo, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';
import { AFRICAN_COUNTRIES, CountryInfo } from '../types';

interface CountrySelectProps {
  value: string;
  onChange: (country: CountryInfo) => void;
  label?: string;
}

export function CountrySelect({ value, onChange, label }: CountrySelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  const selected = AFRICAN_COUNTRIES.find((c) => c.name === value) || null;

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return AFRICAN_COUNTRIES;
    return AFRICAN_COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.callingCode.includes(q) ||
        c.currency.toLowerCase().includes(q)
    );
  }, [query]);

  return (
    <div ref={wrapperRef} className="relative space-y-1.5">
      {label && <label className="block text-sm font-semibold text-[#242124]">{label}</label>}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full h-12 rounded-2xl bg-[#F7F5F5] border border-transparent hover:border-[#D9BFC2] focus:border-[#A94F68] focus:bg-white px-4 text-sm flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
      >
        <span className="inline-flex items-center gap-2.5 truncate">
          {selected ? (
            <>
              <span className="text-lg leading-none" aria-hidden="true">{selected.flag}</span>
              <span className="font-medium text-[#242124]">{selected.name}</span>
              <span className="text-xs text-[#777078] tabular-nums">{selected.callingCode}</span>
            </>
          ) : (
            <span className="text-[#777078]">Select country</span>
          )}
        </span>
        <ChevronDown className={`w-4 h-4 text-[#777078] shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-40 left-0 right-0 mt-1.5 bg-white rounded-2xl border border-[#EBE2E2] shadow-lg overflow-hidden">
          <div className="p-2.5 border-b border-[#F2ECEB] flex items-center gap-2">
            <Search className="w-4 h-4 text-[#777078] shrink-0" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search country or code..."
              className="w-full text-sm bg-transparent outline-none text-[#242124] placeholder:text-[#777078]"
            />
          </div>
          <div className="max-h-56 overflow-y-auto py-1">
            {matches.length === 0 ? (
              <p className="px-4 py-3 text-xs text-[#777078]">No countries match "{query}".</p>
            ) : (
              matches.map((country) => (
                <button
                  key={country.name}
                  type="button"
                  onClick={() => {
                    onChange(country);
                    setOpen(false);
                    setQuery('');
                  }}
                  className={`w-full px-4 py-2.5 text-left text-sm flex items-center justify-between gap-2 hover:bg-[#FCF4F6] transition-colors cursor-pointer ${
                    country.name === value ? 'bg-[#F1DCE8]/60 font-semibold text-[#A94F68]' : 'text-[#242124]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <span className="text-lg leading-none" aria-hidden="true">{country.flag}</span>
                    <span>{country.name}</span>
                  </span>
                  <span className="text-xs text-[#777078] tabular-nums">{country.callingCode}</span>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
