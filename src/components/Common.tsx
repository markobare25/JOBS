import { ChevronDown, CheckCircle2, Loader2, UserCircle2 } from 'lucide-react';
import type { ReactNode } from 'react';

export function PillTag({
  text,
  bgClass = 'bg-[#EEF4FF]',
  textClass = 'text-[#071E46]',
}: {
  text: string;
  bgClass?: string;
  textClass?: string;
}) {
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-semibold leading-none whitespace-nowrap max-w-full truncate ${bgClass} ${textClass}`}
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
      <div className="min-w-0 flex items-center gap-2.5">
        <span className="w-1.5 h-6 rounded-full bg-[#071E46] shrink-0" aria-hidden="true" />
        <div className="min-w-0">
          <h2 className="font-display text-[19px] font-extrabold text-[#071E46] leading-[24px] tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="text-[12px] text-[#5B6B84] leading-[17px] mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="text-[13px] font-bold text-[#1250D8] hover:text-[#071E46] whitespace-nowrap shrink-0 px-1.5 py-1 rounded-full transition-colors cursor-pointer"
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
      <span className="block text-[12px] font-semibold text-[#071E46] mb-1.5">{label}</span>
      <div className="relative">
        <select
          id={id}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full appearance-none rounded-[14px] border border-[#D4DFEE] bg-white px-3.5 py-3 pr-10 text-[14px] text-[#071E46] focus:border-[#1250D8] focus:outline-none focus:ring-2 focus:ring-[#1250D8]/15 transition-colors cursor-pointer"
        >
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
        <ChevronDown
          size={18}
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#5B6B84]"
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
    'w-full rounded-[14px] border border-[#D4DFEE] bg-white px-3.5 py-3 text-[14px] text-[#071E46] placeholder:text-[#8B98AC] focus:border-[#1250D8] focus:outline-none focus:ring-2 focus:ring-[#1250D8]/15 transition-colors';

  return (
    <label className="block w-full">
      <span className="block text-[12px] font-semibold text-[#071E46] mb-1.5">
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

export function GoogleSignInButton({
  isLoading,
  onClick,
  label = 'Continue with Google',
}: {
  isLoading: boolean;
  onClick: () => void;
  label?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={isLoading}
      data-testid="google_sign_in_button"
      className="w-full min-h-[48px] rounded-full border border-[#D4DFEE] bg-white text-[#071E46] hover:bg-[#F4F7FC] active:scale-[0.99] transition-all flex items-center justify-center gap-2.5 px-5 py-2.5 font-semibold text-[14px] disabled:opacity-60 cursor-pointer"
    >
      {isLoading ? (
        <>
          <Loader2 size={18} className="animate-spin text-[#1250D8]" />
          <span>Signing in…</span>
        </>
      ) : (
        <>
          <UserCircle2 size={20} className="text-[#1250D8]" />
          <span>{label}</span>
        </>
      )}
    </button>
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
      className={`w-full rounded-[14px] border px-3.5 py-3 flex items-start gap-2.5 ${
        isError
          ? 'bg-[#FEF2F2] border-[#FECACA] text-[#B91C1C]'
          : 'bg-[#E8F5EE] border-[#BBF7D0] text-[#146C43]'
      }`}
    >
      <CheckCircle2 size={18} className="shrink-0 mt-0.5" aria-hidden="true" />
      <div className="text-[13px] leading-[19px]">{children || text}</div>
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
      className={`min-h-[38px] px-4 py-1.5 rounded-full text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
        selected
          ? 'bg-[#071E46] border-[#071E46] text-white shadow-sm'
          : 'bg-white border-[#D4DFEE] text-[#071E46] hover:border-[#1250D8] hover:bg-[#EEF4FF]'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}
