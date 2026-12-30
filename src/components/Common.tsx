import { ChevronDown, CheckCircle2 } from 'lucide-react';
import type { ReactNode } from 'react';

export function PillTag({
  text,
  bgClass = 'bg-[#F1F5F9]',
  textClass = 'text-[#334155]',
}: {
  text: string;
  bgClass?: string;
  textClass?: string;
}) {
  return (
    <span
      className={`inline-flex items-center px-2 py-1 rounded-md text-[11px] font-medium leading-none whitespace-nowrap max-w-full truncate ${bgClass} ${textClass}`}
    >
      {text}
    </span>
  );
}

export function SectionHeader({
  title,
  subtitle,
  actionLabel,
  onAction,
}: {
  title: string;
  subtitle?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <h2 className="font-display text-[18px] font-bold text-[#0F172A] leading-tight tracking-tight">
          {title}
        </h2>
        {subtitle && (
          <p className="text-[13px] text-[#64748B] leading-[18px] mt-0.5">{subtitle}</p>
        )}
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="text-[13px] font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {actionLabel} &rsaquo;
        </button>
      )}
    </div>
  );
}

export function SimpleSelectField({
  label,
  value,
  options,
  onChange,
  id,
}: {
  label: string;
  value: string;
  options: string[];
  onChange: (value: string) => void;
  id?: string;
}) {
  return (
    <label className="block w-full" htmlFor={id}>
      <span className="block text-[12px] font-medium text-[#334155] mb-1.5">{label}</span>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-lg border border-[#D5DCE6] bg-white px-3 py-2.5 pr-9 text-[13.5px] text-[#0F172A] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 transition-colors cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDown
          size={16}
          className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[#64748B]"
          aria-hidden="true"
        />
      </div>
    </label>
  );
}

export function TextField({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
  multiline = false,
  rows = 3,
  testId,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  type?: 'text' | 'email' | 'tel' | 'url' | 'password';
  required?: boolean;
  multiline?: boolean;
  rows?: number;
  testId?: string;
}) {
  const sharedClass =
    'w-full rounded-lg border border-[#D5DCE6] bg-white px-3 py-2.5 text-[13.5px] text-[#0F172A] placeholder:text-[#94A3B8] focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/15 transition-colors';

  return (
    <label className="block w-full">
      <span className="block text-[12px] font-medium text-[#334155] mb-1.5">
        {label}
        {required && ' *'}
      </span>
      {multiline ? (
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          rows={rows}
          data-testid={testId}
          className={`${sharedClass} resize-y min-h-[82px]`}
        />
      ) : (
        <input
          type={type}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          data-testid={testId}
          className={sharedClass}
        />
      )}
    </label>
  );
}

export function StatusBanner({
  text,
  isError = false,
  children,
}: {
  text?: string;
  isError?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={`w-full rounded-lg border px-3.5 py-2.5 flex items-start gap-2.5 ${
        isError
          ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
          : 'bg-[#ECFDF5] border-[#A7F3D0] text-[#047857]'
      }`}
    >
      <CheckCircle2 size={17} className="shrink-0 mt-0.5" aria-hidden="true" />
      <div className="text-[13px] leading-[18px]">{children || text}</div>
    </div>
  );
}

export function FilterChipButton({
  label,
  selected,
  onClick,
  icon,
}: {
  label: string;
  selected: boolean;
  onClick: () => void;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[34px] px-3 py-1.5 rounded-lg text-[12.5px] font-medium whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
        selected
          ? 'bg-[#EFF6FF] border-[#2563EB] text-[#1D4ED8]'
          : 'bg-white border-[#E6EAF0] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
