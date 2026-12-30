import { ArrowLeftRight, Bookmark, Building2, MessageCircle, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { APP_CONSTANTS, FEE_EXEMPT_COUNTRIES } from '../data/constants';
import {
  convertUsdAmount,
  formatAmountWithCode,
  getPaymentCountryConfig,
  PAYMENT_COUNTRIES,
} from '../data/exchangeRates';
import type { ApplicantInfo, LocalWhatsAppRequest } from '../lib/localPortalStorage';
import { FilterChipButton, PillTag, SimpleSelectField } from '../components/Common';
import type { AccountSectionIndex, JobAlertRecord, SavedOpportunity } from '../types/models';

export function AccountScreen({
  applicantInfo,
  accountInitialSection,
  savedOpportunities,
  requests,
  jobAlerts,
  onDeleteAlert,
  onRemoveSaved,
  onSelectSection,
  onOpenGeneralPayNow,
  onOpenHiringEnquiry,
  onBackToJobs,
}: {
  applicantInfo: ApplicantInfo | null;
  accountInitialSection: AccountSectionIndex;
  savedOpportunities: SavedOpportunity[];
  requests: LocalWhatsAppRequest[];
  jobAlerts: JobAlertRecord[];
  onDeleteAlert: (alertId: string) => void;
  onRemoveSaved: (opportunityId: string) => void;
  onSelectSection: (section: AccountSectionIndex) => void;
  onOpenGeneralPayNow: () => void;
  onOpenHiringEnquiry: () => void;
  onBackToJobs: () => void;
}) {
  const [activeSection, setActiveSection] = useState<AccountSectionIndex>(accountInitialSection);

  useEffect(() => {
    setActiveSection(accountInitialSection);
  }, [accountInitialSection]);

  const tabs: Array<{ index: AccountSectionIndex; label: string }> = [
    { index: 0, label: `Requests (${requests.length})` },
    { index: 1, label: `Saved (${savedOpportunities.length})` },
    { index: 3, label: 'Payment Estimate' },
    { index: 4, label: 'For Employers' },
  ];

  const safeSection: AccountSectionIndex =
    activeSection === 2 || activeSection === 5 ? 0 : activeSection;

  return (
    <div className="w-full">
      {/* Clean White Header Band */}
      <section className="w-full bg-white border-b border-[#E6EAF0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5 space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Bookmark size={20} className="text-[#2563EB]" />
                <h1 className="font-display text-[21px] font-bold text-[#0F172A]">
                  {applicantInfo?.fullName
                    ? `${applicantInfo.fullName} — Saved & Requests`
                    : 'Saved & Requests'}
                </h1>
              </div>
              <p className="text-[13px] text-[#64748B] mt-0.5">
                Stored privately on this browser — no account or login required.
              </p>
            </div>
            <button
              type="button"
              onClick={onOpenGeneralPayNow}
              className="min-h-[40px] px-5 rounded-lg border border-[#D5DCE6] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 w-fit cursor-pointer"
            >
              <ArrowLeftRight size={15} className="text-[#2563EB]" />
              <span>Fee Calculator</span>
            </button>
          </div>

          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {tabs.map((tab) => (
              <FilterChipButton
                key={tab.index}
                label={tab.label}
                selected={safeSection === tab.index}
                onClick={() => {
                  setActiveSection(tab.index);
                  onSelectSection(tab.index);
                }}
              />
            ))}
          </div>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6">
        {safeSection === 0 && (
          <RequestsSection requests={requests} onBackToJobs={onBackToJobs} />
        )}
        {safeSection === 1 && (
          <SavedAndAlertsSection
            savedOpportunities={savedOpportunities}
            jobAlerts={jobAlerts}
            onDeleteAlert={onDeleteAlert}
            onRemoveSaved={onRemoveSaved}
          />
        )}
        {safeSection === 3 && (
          <CurrencyCalculatorSection
            defaultCountry={applicantInfo?.country}
            onBrowseJobs={onBackToJobs}
          />
        )}
        {safeSection === 4 && (
          <section className="max-w-xl rounded-xl bg-white border border-[#E6EAF0] p-6 space-y-4">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
                <Building2 size={20} />
              </div>
              <div>
                <h2 className="font-display text-[17px] font-bold text-[#0F172A]">
                  Hire International Talent
                </h2>
                <p className="text-[13px] text-[#64748B] mt-0.5">
                  Send your hiring requirements directly to {APP_CONSTANTS.APP_NAME} via WhatsApp —
                  no employer registration required.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onOpenHiringEnquiry}
              className="min-h-[42px] px-5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13.5px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <MessageCircle size={16} />
              <span>Send Hiring Enquiry</span>
            </button>
          </section>
        )}
      </div>
    </div>
  );
}

function RequestsSection({
  requests,
  onBackToJobs,
}: {
  requests: LocalWhatsAppRequest[];
  onBackToJobs: () => void;
}) {
  if (requests.length === 0) {
    return (
      <div className="max-w-lg rounded-xl bg-white border border-[#E6EAF0] p-8 text-center space-y-3">
        <h2 className="font-display text-[16px] font-bold text-[#0F172A]">
          No WhatsApp requests prepared yet
        </h2>
        <p className="text-[13px] text-[#64748B]">
          Open any job with <strong>Apply Now</strong>, click{' '}
          <strong>Continue with Application</strong>, accept the agency fee terms, and tap{' '}
          <strong>SUBMIT</strong> to prepare your WhatsApp message.
        </p>
        <button
          type="button"
          onClick={onBackToJobs}
          className="min-h-[40px] px-5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold cursor-pointer"
        >
          Browse Jobs
        </button>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {requests.map((req) => (
        <article
          key={req.id}
          className="rounded-xl bg-white border border-[#E6EAF0] p-4 space-y-3"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5 mb-1">
                <PillTag text={req.action} bgClass="bg-[#EFF6FF]" textClass="text-[#1D4ED8]" />
                <PillTag text={req.reference} bgClass="bg-[#F1F5F9]" textClass="text-[#334155]" />
              </div>
              <h3 className="font-display text-[14.5px] font-bold text-[#0F172A] truncate">
                {req.title}
              </h3>
              <p className="text-[12px] text-[#64748B] truncate">
                {req.organization} · {req.destinationCountry}
              </p>
            </div>
          </div>

          <div className="rounded-lg bg-[#F8FAFC] border border-[#F1F5F9] p-3 text-[12px] text-[#475569] space-y-1">
            <p>
              <strong className="text-[#0F172A]">Name:</strong> {req.applicantName} (
              {req.applicantCountry})
            </p>
            <p>
              <strong className="text-[#0F172A]">Contact:</strong> {req.applicantPhone} ·{' '}
              {req.applicantEmail}
            </p>
            {req.feeAccepted && req.agencyFeeUsd && (
              <p className="text-[#047857] font-medium">
                <strong>Fee Accepted:</strong> USD {req.agencyFeeUsd.toFixed(2)}
                {req.currencyCode && req.currencyCode !== 'USD' && req.agencyFeeLocal
                  ? ` (≈ ${req.agencyFeeLocal})`
                  : ''}
              </p>
            )}
          </div>

          <a
            href={req.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 min-h-[38px] px-4 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[12.5px] font-semibold transition-colors"
          >
            <MessageCircle size={14} />
            <span>Open WhatsApp</span>
          </a>
        </article>
      ))}
    </div>
  );
}

function SavedAndAlertsSection({
  savedOpportunities,
  jobAlerts,
  onDeleteAlert,
  onRemoveSaved,
}: {
  savedOpportunities: SavedOpportunity[];
  jobAlerts: JobAlertRecord[];
  onDeleteAlert: (alertId: string) => void;
  onRemoveSaved: (opportunityId: string) => void;
}) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
      <div className="space-y-3">
        <h2 className="font-display text-[16px] font-bold text-[#0F172A]">
          Saved Opportunities ({savedOpportunities.length})
        </h2>
        {savedOpportunities.length === 0 ? (
          <div className="rounded-xl bg-white border border-[#E6EAF0] p-6 text-[13px] text-[#64748B]">
            Click the bookmark icon on any job or scholarship to save it here.
          </div>
        ) : (
          savedOpportunities.map((saved) => (
            <div
              key={saved.id}
              className="rounded-xl bg-white border border-[#E6EAF0] p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-[14px] font-bold text-[#0F172A] truncate">{saved.title}</p>
                <p className="text-[12px] text-[#64748B] truncate">
                  {saved.organization} · {saved.country}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onRemoveSaved(saved.opportunityId)}
                aria-label="Remove saved listing"
                className="w-8 h-8 rounded-lg hover:bg-[#FEF2F2] flex items-center justify-center text-[#64748B] hover:text-[#DC2626] shrink-0 cursor-pointer"
              >
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>

      <div className="space-y-3">
        <h2 className="font-display text-[16px] font-bold text-[#0F172A]">
          Saved Search Alerts ({jobAlerts.length})
        </h2>
        {jobAlerts.length === 0 ? (
          <div className="rounded-xl bg-white border border-[#E6EAF0] p-6 text-[13px] text-[#64748B]">
            Use “Save this search” in the filter panel to keep track of role searches here.
          </div>
        ) : (
          jobAlerts.map((alert) => {
            const summary =
              [alert.country, alert.category, alert.query].filter(Boolean).join(' · ') ||
              'All listings';
            return (
              <div
                key={alert.id}
                className="rounded-xl bg-white border border-[#E6EAF0] p-4 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-[#0F172A] truncate">{alert.label}</p>
                  <p className="text-[12px] text-[#64748B] truncate">{summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteAlert(alert.id)}
                  aria-label="Delete alert"
                  className="w-8 h-8 rounded-lg hover:bg-[#FEF2F2] flex items-center justify-center text-[#64748B] hover:text-[#DC2626] shrink-0 cursor-pointer"
                >
                  <Trash2 size={15} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function CurrencyCalculatorSection({
  defaultCountry,
  onBrowseJobs,
}: {
  defaultCountry?: string;
  onBrowseJobs: () => void;
}) {
  const [selectedCountry, setSelectedCountry] = useState(
    defaultCountry || PAYMENT_COUNTRIES[0].name
  );
  const config = useMemo(() => getPaymentCountryConfig(selectedCountry), [selectedCountry]);
  const converted = useMemo(
    () => convertUsdAmount(APP_CONSTANTS.AGENCY_FEE_USD, config.currency),
    [config.currency]
  );
  const formatted = useMemo(
    () => formatAmountWithCode(converted, config.currency),
    [converted, config.currency]
  );
  const exempt = FEE_EXEMPT_COUNTRIES.has(config.name);

  return (
    <section className="max-w-lg rounded-xl bg-white border border-[#E6EAF0] p-5 space-y-4">
      <div className="flex items-center gap-2">
        <ArrowLeftRight size={18} className="text-[#2563EB] shrink-0" />
        <h2 className="font-display text-[17px] font-bold text-[#0F172A]">
          Reference Fee Estimate (USD {APP_CONSTANTS.AGENCY_FEE_USD.toFixed(2)})
        </h2>
      </div>
      <SimpleSelectField
        label="Select Country"
        value={selectedCountry}
        options={PAYMENT_COUNTRIES.map((c) => c.name)}
        onChange={setSelectedCountry}
      />
      <div
        className={`rounded-lg border p-4 space-y-1 ${
          exempt ? 'bg-[#ECFDF5] border-[#A7F3D0]' : 'bg-[#EFF6FF] border-[#DBEAFE]'
        }`}
      >
        <p
          className={`font-display text-[20px] font-bold ${
            exempt ? 'text-[#047857]' : 'text-[#0F172A]'
          }`}
        >
          {exempt ? 'Fee Exempt Region' : `${config.flag} ${formatted}`}
        </p>
        <p className="text-[12.5px] text-[#475569]">
          {exempt
            ? `No registration fee is charged in ${config.name}.`
            : `Approximate equivalent of USD ${APP_CONSTANTS.AGENCY_FEE_USD.toFixed(2)} in ${config.currency}. Payment instructions are provided via WhatsApp.`}
        </p>
      </div>
      <button
        type="button"
        onClick={onBrowseJobs}
        className="w-full min-h-[44px] rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[14px] font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>Browse Jobs to Apply</span>
      </button>
    </section>
  );
}
