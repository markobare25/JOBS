import { CheckCircle2, ChevronDown, ChevronUp, Globe2 } from 'lucide-react';
import { useState } from 'react';
import {
  APP_CONSTANTS,
  COUNTRY_GUIDES,
  DEFAULT_VISA_SERVICES,
  JOURNEY_STEPS,
  REQUIRED_DOCUMENTS,
  VISA_FAQS,
  VISA_PATHWAYS,
} from '../data/constants';
import { ContactBrandCard } from '../components/ContactBrandCard';
import { FilterChipButton } from '../components/Common';
import type { CountryGuide } from '../types/models';

export function VisaServicesScreen({
  onNotice,
  onApplyVisa,
}: {
  onNotice: (msg: string) => void;
  onApplyVisa: (guide: CountryGuide) => void;
}) {
  const [selectedGuide, setSelectedGuide] = useState(COUNTRY_GUIDES[0].shortName);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [imgFailed, setImgFailed] = useState(false);

  const activeGuide =
    COUNTRY_GUIDES.find((g) => g.shortName === selectedGuide) || COUNTRY_GUIDES[0];

  return (
    <div className="w-full">
      {/* Clean White Page Header */}
      <section className="w-full bg-white border-b border-[#E6EAF0]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-5">
          <div className="flex items-center gap-2">
            <Globe2 size={20} className="text-[#2563EB]" />
            <h1 className="font-display text-[21px] font-bold text-[#0F172A]">
              Visa &amp; Immigration Guidance
            </h1>
          </div>
          <p className="text-[13px] text-[#64748B] mt-1 max-w-2xl">
            Explore work visa categories, country-specific requirements, travel documents, and
            relocation guidance.
          </p>
        </div>
      </section>

      <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Hero Overview Card */}
        <section className="rounded-xl bg-white border border-[#E6EAF0] shadow-[0_1px_3px_rgba(15,23,42,0.03)] overflow-hidden grid grid-cols-1 md:grid-cols-[1.4fr_1fr]">
          <div className="p-5 sm:p-6 flex flex-col justify-center space-y-2.5">
            <span className="inline-flex w-fit px-2.5 py-1 rounded-md bg-[#EFF6FF] border border-[#DBEAFE] text-[#1D4ED8] text-[11.5px] font-semibold">
              Global Mobility Guide
            </span>
            <h2 className="font-display text-[22px] font-bold text-[#0F172A] leading-snug">
              Your Guide to International Work Visas
            </h2>
            <p className="text-[13.5px] text-[#475569] leading-[21px]">
              Review verified embassy pathways, required documents, and transparent fee disclosures
              before preparing your international application.
            </p>
          </div>
          <div className="min-h-[180px] bg-[#EFF6FF] overflow-hidden">
            {!imgFailed && (
              <img
                src="/images/visa_journey.jpg"
                alt="Organized passport and travel documents"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </section>

        {/* 4 Work Visa Pathways */}
        <section className="space-y-3">
          <h2 className="font-display text-[17px] font-bold text-[#0F172A]">Work Visa Pathways</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
            {VISA_PATHWAYS.map((item) => (
              <div
                key={item.title}
                className="rounded-xl bg-white border border-[#E6EAF0] shadow-[0_1px_3px_rgba(15,23,42,0.03)] p-4 space-y-1.5"
              >
                <h3 className="font-display text-[14.5px] font-bold text-[#0F172A]">
                  {item.title}
                </h3>
                <p className="text-[12.5px] text-[#64748B] leading-[19px]">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Country-Specific Guides & Required Docs */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-6 items-start">
          <section className="rounded-xl bg-white border border-[#E6EAF0] p-5 space-y-4">
            <h2 className="font-display text-[16.5px] font-bold text-[#0F172A]">
              Country-Specific Guides
            </h2>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {COUNTRY_GUIDES.map((guide) => (
                <FilterChipButton
                  key={guide.shortName}
                  label={guide.shortName}
                  selected={selectedGuide === guide.shortName}
                  onClick={() => setSelectedGuide(guide.shortName)}
                />
              ))}
            </div>

            <div className="rounded-xl bg-[#F8FAFC] border border-[#E6EAF0] p-4 space-y-3">
              <div>
                <h3 className="font-display text-[17px] font-bold text-[#0F172A]">
                  {activeGuide.fullName}
                </h3>
                <p className="text-[12.5px] font-semibold text-[#2563EB] mt-0.5">
                  {activeGuide.pathway}
                </p>
              </div>
              <ul className="space-y-2">
                {activeGuide.highlights.map((bullet) => (
                  <li
                    key={bullet}
                    className="flex items-start gap-2 text-[13px] text-[#334155] leading-[19px]"
                  >
                    <CheckCircle2
                      size={15}
                      className="text-[#2563EB] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
              <div className="pt-2 border-t border-[#E6EAF0] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <p className="text-[12px] text-[#64748B]">
                  Apply through our agency team. USD {APP_CONSTANTS.AGENCY_FEE_USD.toFixed(2)}{' '}
                  agency fee applies upon submission.
                </p>
                <button
                  type="button"
                  onClick={() => onApplyVisa(activeGuide)}
                  data-testid="visa_guide_apply_now"
                  className="inline-flex items-center justify-center min-h-[42px] px-6 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-bold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Continue with Application
                </button>
              </div>
            </div>
          </section>

          <section className="rounded-xl bg-white border border-[#E6EAF0] p-5 space-y-3">
            <h2 className="font-display text-[16.5px] font-bold text-[#0F172A]">
              Required Travel Documents
            </h2>
            <ul className="space-y-2.5">
              {REQUIRED_DOCUMENTS.map((doc) => (
                <li
                  key={doc}
                  className="flex items-start gap-2 text-[13px] text-[#334155] leading-[19px]"
                >
                  <CheckCircle2
                    size={15}
                    className="text-[#047857] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <span>{doc}</span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* 8-Step Employment Journey */}
        <section className="space-y-3">
          <h2 className="font-display text-[17px] font-bold text-[#0F172A]">
            8-Step Employment Journey
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {JOURNEY_STEPS.map((step, idx) => (
              <div
                key={step}
                className="rounded-xl bg-white border border-[#E6EAF0] p-3.5 flex items-start gap-3"
              >
                <span className="w-7 h-7 rounded-lg bg-[#EFF6FF] border border-[#DBEAFE] font-display text-[12px] font-bold text-[#1D4ED8] flex items-center justify-center shrink-0">
                  0{idx + 1}
                </span>
                <span className="text-[12.5px] text-[#334155] leading-[18px]">{step}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Support & Fee Disclosures */}
        <section className="space-y-3">
          <h2 className="font-display text-[17px] font-bold text-[#0F172A]">
            Support &amp; Fee Disclosures
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DEFAULT_VISA_SERVICES.map((svc) => (
              <article
                key={svc.id}
                className="rounded-xl bg-white border border-[#E6EAF0] p-4 space-y-1.5"
              >
                <h3 className="font-display text-[14.5px] font-bold text-[#0F172A]">
                  {svc.title}
                </h3>
                <p className="text-[12.5px] text-[#64748B] leading-[19px]">{svc.summary}</p>
                <p className="text-[12px] text-[#334155] pt-1">
                  <span className="font-semibold text-[#0F172A]">Provider:</span> {svc.provider}
                </p>
                <p className="text-[12px] text-[#64748B]">
                  <span className="font-semibold text-[#0F172A]">Charges:</span> {svc.feeDisclosure}
                </p>
                <p className="text-[12px] text-[#64748B]">
                  <span className="font-semibold text-[#0F172A]">Refund terms:</span>{' '}
                  {svc.refundPolicy}
                </p>
              </article>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="rounded-xl bg-white border border-[#E6EAF0] p-5 space-y-2">
          <h2 className="font-display text-[16.5px] font-bold text-[#0F172A]">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-[#F1F5F9]">
            {VISA_FAQS.map((faq, idx) => {
              const expanded = openFaq === idx;
              return (
                <div key={faq.question} className="py-3">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(expanded ? -1 : idx)}
                    className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="text-[13.5px] font-semibold text-[#0F172A]">
                      {faq.question}
                    </span>
                    {expanded ? (
                      <ChevronUp size={17} className="text-[#2563EB] shrink-0" />
                    ) : (
                      <ChevronDown size={17} className="text-[#64748B] shrink-0" />
                    )}
                  </button>
                  {expanded && (
                    <p className="text-[13px] text-[#64748B] leading-[19px] mt-1.5">
                      {faq.answer}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <ContactBrandCard onNotice={onNotice} />
      </div>
    </div>
  );
}
