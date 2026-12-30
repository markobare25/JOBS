import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  MessageCircle,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState, type FormEvent, type ReactNode } from 'react';
import {
  APP_CONSTANTS,
  INTERNATIONAL_COUNTRIES,
  REPORT_REASONS,
} from '../data/constants';
import {
  convertUsdAmount,
  formatAmountWithCode,
  getPaymentCountryConfig,
} from '../data/exchangeRates';
import {
  buildWhatsAppUrl,
  formatWhatsAppActionMessage,
  openExternalUrl,
  type WhatsAppActionContext,
} from '../lib/externalActions';
import {
  createReferenceCode,
  type ApplicantInfo,
  type LocalWhatsAppRequest,
} from '../lib/localPortalStorage';
import { SimpleSelectField, TextField } from '../components/Common';
import type { HiringEnquiryRecord } from '../types/models';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function ModalShell({
  onClose,
  title,
  maxWidth = 'max-w-[500px]',
  children,
}: {
  onClose: () => void;
  title: string;
  maxWidth?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#0F172A]/45 backdrop-blur-[2px] p-0 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`w-full ${maxWidth} max-h-[92vh] bg-white rounded-t-2xl sm:rounded-xl border border-[#E6EAF0] overflow-hidden flex flex-col shadow-[0_20px_50px_rgba(15,23,42,0.18)]`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="overflow-y-auto px-5 sm:px-6 py-5 space-y-4">{children}</div>
      </div>
    </div>
  );
}

interface FieldErrors {
  fullName?: string;
  phoneNumber?: string;
  email?: string;
  country?: string;
  terms?: string;
}

function stripCallingCode(phone: string, callingCode?: string): string {
  const trimmed = phone.trim();
  if (!trimmed || !callingCode) return trimmed;
  if (trimmed.startsWith(callingCode)) {
    return trimmed.slice(callingCode.length).trim();
  }
  const codeDigits = callingCode.replace(/\D/g, '');
  const digits = trimmed.replace(/\D/g, '');
  if (trimmed.startsWith('+') && digits.startsWith(codeDigits)) {
    return trimmed.replace(new RegExp(`^\\+${codeDigits}\\s*`), '').trim();
  }
  return trimmed;
}

/**
 * Application Form Modal triggered when the user clicks APPLY NOW
 * on a dedicated Job Details or Scholarship Details page.
 * Order: Full Name -> Country (auto phone code) -> Phone Number -> Email -> Terms.
 * Blank/invalid fields display in red.
 */
export function ApplicationFormModal({
  context,
  defaultApplicant,
  onClose,
  onRecorded,
}: {
  context: WhatsAppActionContext;
  defaultApplicant: ApplicantInfo | null;
  onClose: () => void;
  onRecorded: (record: LocalWhatsAppRequest, applicant: ApplicantInfo) => void;
}) {
  const initialCountry = defaultApplicant?.country || '';
  const initialCallingCode = initialCountry
    ? getPaymentCountryConfig(initialCountry).callingCode
    : undefined;

  const [fullName, setFullName] = useState(defaultApplicant?.fullName || '');
  const [country, setCountry] = useState(initialCountry);
  const [phoneNumber, setPhoneNumber] = useState(
    stripCallingCode(defaultApplicant?.phoneNumber || '', initialCallingCode)
  );
  const [email, setEmail] = useState(defaultApplicant?.email || '');
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [preparedRequest, setPreparedRequest] = useState<LocalWhatsAppRequest | null>(null);
  const submittingRef = useRef(false);

  const countryConfig = useMemo(() => {
    if (!country) return null;
    return getPaymentCountryConfig(country);
  }, [country]);

  const feeEstimate = useMemo(() => {
    if (!countryConfig) return null;
    const localAmount = convertUsdAmount(APP_CONSTANTS.AGENCY_FEE_USD, countryConfig.currency);
    const localFormatted = formatAmountWithCode(localAmount, countryConfig.currency);
    return {
      flag: countryConfig.flag,
      currency: countryConfig.currency,
      localFormatted,
      isUsd: countryConfig.currency === 'USD',
    };
  }, [countryConfig]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    const nextErrors: FieldErrors = {};
    const trimmedName = fullName.trim();
    const trimmedCountry = country.trim();
    const activeConfig = trimmedCountry ? getPaymentCountryConfig(trimmedCountry) : null;
    const localPhone = stripCallingCode(phoneNumber, activeConfig?.callingCode);
    const localDigits = localPhone.replace(/\D/g, '');
    const fullPhone = activeConfig && localPhone ? `${activeConfig.callingCode} ${localPhone}` : localPhone;
    const totalDigits = fullPhone.replace(/\D/g, '').length;
    const trimmedEmail = email.trim().toLowerCase();

    if (trimmedName.length < 2) {
      nextErrors.fullName = 'Full name is required.';
    }
    if (!trimmedCountry) {
      nextErrors.country = 'Please select your country.';
    }
    if (!localPhone) {
      nextErrors.phoneNumber = 'Phone number is required.';
    } else if (localDigits.length < 5 || totalDigits > 16) {
      nextErrors.phoneNumber = 'Please enter a valid phone number.';
    }
    if (!trimmedEmail) {
      nextErrors.email = 'Email address is required.';
    } else if (!EMAIL_REGEX.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!acceptedTerms) {
      nextErrors.terms = 'You must tick this box to accept the terms and agency fee.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    submittingRef.current = true;
    const config = activeConfig || getPaymentCountryConfig(trimmedCountry);
    const localAmount = convertUsdAmount(APP_CONSTANTS.AGENCY_FEE_USD, config.currency);
    const localFormatted = formatAmountWithCode(localAmount, config.currency);
    const reference = createReferenceCode('TS');

    const message = formatWhatsAppActionMessage({
      reference,
      action: 'Apply Now',
      fullName: trimmedName,
      phoneNumber: fullPhone,
      email: trimmedEmail,
      country: trimmedCountry,
      opportunityType: context.opportunityType,
      title: context.title,
      organization: context.organization,
      destinationCountry: context.country,
      salaryOrFunding: context.salaryOrFunding,
      feeAccepted: true,
      agencyFeeUsd: APP_CONSTANTS.AGENCY_FEE_USD,
      agencyFeeLocalFormatted: localFormatted,
      currencyCode: config.currency,
    });

    const whatsappUrl = buildWhatsAppUrl(message);
    const applicant: ApplicantInfo = {
      fullName: trimmedName,
      phoneNumber: fullPhone,
      email: trimmedEmail,
      country: trimmedCountry,
    };
    const record: LocalWhatsAppRequest = {
      id: reference,
      reference,
      action: 'Apply Now',
      opportunityId: context.opportunityId,
      opportunityType: context.opportunityType || 'job',
      title: context.title || `${APP_CONSTANTS.APP_NAME} Application`,
      organization: context.organization || APP_CONSTANTS.APP_NAME,
      destinationCountry: context.country || trimmedCountry,
      applicantName: trimmedName,
      applicantPhone: fullPhone,
      applicantEmail: trimmedEmail,
      applicantCountry: trimmedCountry,
      feeAccepted: true,
      agencyFeeUsd: APP_CONSTANTS.AGENCY_FEE_USD,
      agencyFeeLocal: localFormatted,
      currencyCode: config.currency,
      whatsappUrl,
      submittedAtIso: new Date().toISOString(),
    };

    onRecorded(record, applicant);
    setPreparedRequest(record);
    openExternalUrl(whatsappUrl);
    submittingRef.current = false;
  };

  const inputClass = (hasError: boolean) =>
    `w-full rounded-lg border px-3.5 py-2.5 text-[14px] text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:ring-2 transition-colors ${
      hasError
        ? 'border-[#DC2626] bg-[#FEF2F2] focus:border-[#DC2626] focus:ring-[#DC2626]/20'
        : 'border-[#D5DCE6] bg-white focus:border-[#2563EB] focus:ring-[#2563EB]/15'
    }`;

  return (
    <ModalShell
      onClose={onClose}
      title={context.title ? `Apply for ${context.title}` : 'Application Form'}
      maxWidth="max-w-[490px]"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1 min-w-0">
          <span className="inline-flex items-center px-2 py-0.5 rounded bg-[#EFF6FF] border border-[#DBEAFE] text-[#1D4ED8] text-[11px] font-semibold">
            {preparedRequest ? 'Application Ready' : 'Application Form'}
          </span>
          <h2 className="font-display text-[19px] font-bold text-[#0F172A] leading-snug">
            {preparedRequest ? 'WhatsApp Submission Ready' : context.title || 'Apply Now'}
          </h2>
          {context.organization && !preparedRequest && (
            <p className="text-[12.5px] text-[#64748B] truncate">
              {context.organization}
              {context.country ? ` · ${context.country}` : ''}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="w-8 h-8 rounded-lg hover:bg-[#F1F5F9] flex items-center justify-center text-[#64748B] shrink-0 cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {preparedRequest ? (
        <div className="space-y-4">
          <div className="rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] p-4 flex items-start gap-2.5 text-[#1E3A8A]">
            <CheckCircle2 size={18} className="text-[#2563EB] shrink-0 mt-0.5" />
            <p className="text-[13px] leading-[19px]">
              Your application (Ref: <strong>{preparedRequest.reference}</strong>) is ready in
              WhatsApp with your accepted agency fee terms. Your message is only sent once you tap{' '}
              <strong>Send</strong> inside WhatsApp.
            </p>
          </div>

          <div className="rounded-lg bg-[#F8FAFC] border border-[#E6EAF0] p-3.5 space-y-1.5 text-[12.5px]">
            <div className="flex justify-between gap-2">
              <span className="text-[#64748B]">Full Name</span>
              <span className="font-semibold text-[#0F172A]">{preparedRequest.applicantName}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#64748B]">Country</span>
              <span className="font-semibold text-[#0F172A]">{preparedRequest.applicantCountry}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#64748B]">Phone Number</span>
              <span className="font-semibold text-[#0F172A]">{preparedRequest.applicantPhone}</span>
            </div>
            <div className="flex justify-between gap-2">
              <span className="text-[#64748B]">Email Address</span>
              <span className="font-semibold text-[#0F172A] truncate max-w-[65%]">
                {preparedRequest.applicantEmail}
              </span>
            </div>
            <div className="flex justify-between gap-2 pt-1.5 border-t border-[#E6EAF0]">
              <span className="text-[#64748B]">Agency Fee</span>
              <span className="font-bold text-[#047857]">
                {preparedRequest.currencyCode &&
                preparedRequest.currencyCode !== 'USD' &&
                preparedRequest.agencyFeeLocal
                  ? `Accepted (≈ ${preparedRequest.agencyFeeLocal})`
                  : 'Accepted'}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <a
              href={preparedRequest.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full min-h-[44px] rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold px-4 py-2.5 inline-flex items-center justify-center gap-2 transition-colors"
            >
              <MessageCircle size={17} />
              <span>Open WhatsApp</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              className="w-full min-h-[40px] rounded-lg border border-[#D5DCE6] bg-white hover:bg-[#F8FAFC] text-[#334155] text-[13px] font-semibold cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
          <p className="text-[13px] text-[#64748B] leading-[19px]">
            Complete all fields below and accept the agency fee terms to submit your application via
            WhatsApp.
          </p>

          {/* 1. Full Name */}
          <label className="block space-y-1">
            <span className="block text-[12.5px] font-semibold text-[#0F172A]">
              Full Name <span className="text-[#DC2626]">*</span>
            </span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (errors.fullName) setErrors((prev) => ({ ...prev, fullName: undefined }));
              }}
              placeholder="Enter your full name"
              autoComplete="name"
              aria-invalid={Boolean(errors.fullName)}
              data-testid="app_full_name"
              className={inputClass(Boolean(errors.fullName))}
            />
            {errors.fullName && (
              <p className="text-[12px] font-medium text-[#DC2626] flex items-center gap-1">
                <AlertCircle size={13} className="shrink-0" />
                <span>{errors.fullName}</span>
              </p>
            )}
          </label>

          {/* 2. Country (automatically sets calling code below) */}
          <label className="block space-y-1">
            <span className="block text-[12.5px] font-semibold text-[#0F172A]">
              Country <span className="text-[#DC2626]">*</span>
            </span>
            <div className="relative">
              <select
                value={country}
                onChange={(e) => {
                  const nextCountry = e.target.value;
                  setCountry(nextCountry);
                  if (nextCountry) {
                    const nextCode = getPaymentCountryConfig(nextCountry).callingCode;
                    setPhoneNumber((prev) => stripCallingCode(prev, nextCode));
                  }
                  if (errors.country) setErrors((prev) => ({ ...prev, country: undefined }));
                }}
                aria-invalid={Boolean(errors.country)}
                data-testid="app_country_select"
                className={`${inputClass(Boolean(errors.country))} appearance-none pr-9 cursor-pointer`}
              >
                <option value="">Select your country</option>
                {INTERNATIONAL_COUNTRIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <ChevronDown
                size={16}
                className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[#64748B]"
                aria-hidden="true"
              />
            </div>
            {errors.country && (
              <p className="text-[12px] font-medium text-[#DC2626] flex items-center gap-1">
                <AlertCircle size={13} className="shrink-0" />
                <span>{errors.country}</span>
              </p>
            )}
          </label>

          {/* 3. Phone Number with automatic country calling code */}
          <label className="block space-y-1">
            <span className="block text-[12.5px] font-semibold text-[#0F172A]">
              Phone Number <span className="text-[#DC2626]">*</span>
            </span>
            <div className="flex items-stretch gap-2">
              <div
                data-testid="app_phone_code"
                aria-label="Country calling code"
                className={`min-w-[88px] px-3 rounded-lg border flex items-center justify-center gap-1.5 text-[14px] font-semibold whitespace-nowrap shrink-0 select-none ${
                  countryConfig
                    ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1D4ED8]'
                    : 'border-[#D5DCE6] bg-[#F8FAFC] text-[#94A3B8]'
                }`}
              >
                {countryConfig ? (
                  <>
                    <span aria-hidden="true">{countryConfig.flag}</span>
                    <span>{countryConfig.callingCode}</span>
                  </>
                ) : (
                  <span>Code</span>
                )}
              </div>
              <input
                type="tel"
                value={phoneNumber}
                onChange={(e) => {
                  const nextVal = e.target.value;
                  setPhoneNumber(
                    countryConfig && nextVal.startsWith(countryConfig.callingCode)
                      ? stripCallingCode(nextVal, countryConfig.callingCode)
                      : nextVal
                  );
                  if (errors.phoneNumber) {
                    setErrors((prev) => ({ ...prev, phoneNumber: undefined }));
                  }
                }}
                placeholder={countryConfig ? 'Enter phone number' : 'Select country first'}
                autoComplete="tel-national"
                aria-invalid={Boolean(errors.phoneNumber)}
                data-testid="app_phone_number"
                className={`flex-1 min-w-0 ${inputClass(Boolean(errors.phoneNumber))}`}
              />
            </div>
            {errors.phoneNumber && (
              <p className="text-[12px] font-medium text-[#DC2626] flex items-center gap-1">
                <AlertCircle size={13} className="shrink-0" />
                <span>{errors.phoneNumber}</span>
              </p>
            )}
          </label>

          {/* 4. Email Address */}
          <label className="block space-y-1">
            <span className="block text-[12.5px] font-semibold text-[#0F172A]">
              Email Address <span className="text-[#DC2626]">*</span>
            </span>
            <input
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
              }}
              placeholder="you@example.com"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              data-testid="app_email_address"
              className={inputClass(Boolean(errors.email))}
            />
            {errors.email && (
              <p className="text-[12px] font-medium text-[#DC2626] flex items-center gap-1">
                <AlertCircle size={13} className="shrink-0" />
                <span>{errors.email}</span>
              </p>
            )}
          </label>

          {/* 5. Agency Fee + Terms & Conditions Checkbox */}
          <div
            className={`rounded-lg border p-3.5 space-y-2.5 transition-colors ${
              errors.terms
                ? 'border-[#DC2626] bg-[#FEF2F2]'
                : 'border-[#DBEAFE] bg-[#EFF6FF]/60'
            }`}
          >
            <div className="flex items-center justify-between gap-2 text-[12.5px]">
              <span className="font-semibold text-[#0F172A]">Agency Fee</span>
              {feeEstimate && !feeEstimate.isUsd && (
                <span className="font-bold text-[#1D4ED8] text-right">
                  {feeEstimate.flag} {feeEstimate.localFormatted}
                </span>
              )}
            </div>

            <label className="flex items-start gap-2.5 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => {
                  setAcceptedTerms(e.target.checked);
                  if (errors.terms) setErrors((prev) => ({ ...prev, terms: undefined }));
                }}
                data-testid="app_terms_checkbox"
                aria-invalid={Boolean(errors.terms)}
                className={`mt-0.5 w-4 h-4 rounded shrink-0 cursor-pointer ${
                  errors.terms ? 'accent-[#DC2626] ring-2 ring-[#DC2626]/40' : 'accent-[#2563EB]'
                }`}
              />
              <span className="text-[12.5px] text-[#334155] leading-[18px]">
                I accept the <strong>Terms &amp; Conditions</strong> and agree to pay the{' '}
                <strong>
                  USD {APP_CONSTANTS.AGENCY_FEE_USD.toFixed(2)}
                  {feeEstimate && !feeEstimate.isUsd
                    ? ` (approx. ${feeEstimate.localFormatted})`
                    : ''}
                </strong>{' '}
                agency fee
                {country ? ` for ${country}` : ''}.
              </span>
            </label>

            {errors.terms && (
              <p className="text-[12px] font-medium text-[#DC2626] flex items-center gap-1">
                <AlertCircle size={13} className="shrink-0" />
                <span>{errors.terms}</span>
              </p>
            )}
          </div>

          <button
            type="submit"
            data-testid="app_submit_button"
            className="w-full min-h-[46px] mt-1 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14.5px] font-bold tracking-wide px-4 py-2.5 inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <MessageCircle size={17} />
            <span>SUBMIT</span>
          </button>
        </form>
      )}
    </ModalShell>
  );
}

export function ReportListingDialog({
  title,
  onDismiss,
  onSubmit,
}: {
  title: string;
  onDismiss: () => void;
  onSubmit: (reason: string, details: string) => void;
}) {
  const [reason, setReason] = useState(REPORT_REASONS[0]);
  const [details, setDetails] = useState('');

  return (
    <ModalShell onClose={onDismiss} title="Report Listing" maxWidth="max-w-md">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-[18px] font-bold text-[#0F172A]">Report Listing</h2>
          <p className="text-[12.5px] text-[#64748B] truncate max-w-[300px]">{title}</p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close"
          className="w-8 h-8 rounded-lg hover:bg-[#F1F5F9] flex items-center justify-center text-[#64748B] cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      <SimpleSelectField
        label="Reason"
        value={reason}
        options={REPORT_REASONS}
        onChange={setReason}
      />

      <TextField
        label="Additional Details (optional)"
        value={details}
        onChange={setDetails}
        placeholder="Explain what needs review..."
        multiline
        rows={3}
      />

      <div className="flex items-center justify-end gap-2 pt-1">
        <button
          type="button"
          onClick={onDismiss}
          className="px-4 py-2 rounded-lg text-[13px] font-medium text-[#64748B] hover:bg-[#F1F5F9] cursor-pointer"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => onSubmit(reason, details)}
          className="px-5 py-2 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold cursor-pointer"
        >
          Submit via WhatsApp
        </button>
      </div>
    </ModalShell>
  );
}

export function HiringEnquirySheet({
  defaultEmail,
  defaultName,
  onDismiss,
  onSubmit,
}: {
  defaultEmail: string;
  defaultName: string;
  onDismiss: () => void;
  onSubmit: (enquiry: HiringEnquiryRecord) => void;
}) {
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState(defaultName);
  const [email, setEmail] = useState(defaultEmail);
  const [phone, setPhone] = useState('');
  const [destinationCountry, setDestinationCountry] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [vacancies, setVacancies] = useState('1');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!companyName.trim() || !contactName.trim() || !email.trim() || !roleTitle.trim()) {
      setError('Please complete company name, contact name, email, and role title.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Please enter a valid contact email.');
      return;
    }
    onSubmit({
      companyName: companyName.trim(),
      contactName: contactName.trim(),
      email: email.trim(),
      phone: phone.trim() || null,
      destinationCountry: destinationCountry.trim() || null,
      roleTitle: roleTitle.trim(),
      vacancies: Math.max(1, Number.parseInt(vacancies, 10) || 1),
      notes: notes.trim() || null,
    });
  };

  return (
    <ModalShell onClose={onDismiss} title="Hire International Talent">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="font-display text-[19px] font-bold text-[#0F172A]">
            Hire International Talent
          </h2>
          <p className="text-[13px] text-[#64748B]">
            Send your hiring enquiry directly to {APP_CONSTANTS.APP_NAME} on WhatsApp.
          </p>
        </div>
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Close"
          className="w-8 h-8 rounded-lg hover:bg-[#F1F5F9] flex items-center justify-center text-[#64748B] cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-3.5 py-2.5 text-[12.5px] font-medium text-[#B91C1C]"
        >
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        <TextField
          label="Company / Organization"
          value={companyName}
          onChange={setCompanyName}
          placeholder="Your company name"
          required
        />
        <TextField
          label="Contact Name"
          value={contactName}
          onChange={setContactName}
          placeholder="Your full name"
          required
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TextField
            label="Work Email"
            type="email"
            value={email}
            onChange={setEmail}
            placeholder="hr@company.com"
            required
          />
          <TextField
            label="Phone (optional)"
            type="tel"
            value={phone}
            onChange={setPhone}
            placeholder="+44 20 7946 0000"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <TextField
            label="Destination Country"
            value={destinationCountry}
            onChange={setDestinationCountry}
            placeholder="e.g. United Kingdom"
          />
          <TextField
            label="Vacancies"
            value={vacancies}
            onChange={setVacancies}
            placeholder="1"
          />
        </div>
        <TextField
          label="Role Title"
          value={roleTitle}
          onChange={setRoleTitle}
          placeholder="e.g. Registered Nurse, Warehouse Operative"
          required
        />
        <TextField
          label="Notes (optional)"
          value={notes}
          onChange={setNotes}
          placeholder="Timeline, requirements, sponsorship availability..."
          multiline
          rows={3}
        />

        <button
          type="submit"
          className="w-full min-h-[44px] rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <MessageCircle size={17} />
          <span>Send Enquiry on WhatsApp</span>
        </button>
      </form>
    </ModalShell>
  );
}
