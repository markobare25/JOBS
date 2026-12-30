import { CheckCircle2, ChevronDown, ChevronUp, ExternalLink, Globe2 } from 'lucide-react';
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

export function VisaServicesScreen({ onNotice }: { onNotice: (msg: string) => void }) {
  const [selectedGuide, setSelectedGuide] = useState(COUNTRY_GUIDES[0].shortName);
  const [openFaq, setOpenFaq] = useState<number>(0);
  const [imgFailed, setImgFailed] = useState(false);

  const activeGuide = COUNTRY_GUIDES.find((g) => g.shortName === selectedGuide) || COUNTRY_GUIDES[0];
  const pathwayColors = ['bg-[#F1DCE8]', 'bg-[#DDE0F2]', 'bg-[#ECE3DF]', 'bg-[#E9EED8]'];

  return (
    <div className="space-y-5 pb-8">
      {/* Hero */}
      <section className="rounded-[28px] bg-[#EBE2E2] overflow-hidden">
        <div className="w-full h-[176px] bg-gradient-to-br from-[#F1DCE8] to-[#DDE0F2] overflow-hidden">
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
        <div className="p-5 space-y-1.5">
          <p className="text-[13px] font-bold text-[#A94F68]">Work Visas &amp; Immigration Guidance</p>
          <h1 className="font-display text-[22px] font-bold text-[#242124] leading-[28px]">
            Your Guide to International Work Visas
          </h1>
          <p className="text-[13px] text-[#777078] leading-[19px]">
            Explore work visa categories, country-specific requirements, travel documents, and relocation essentials.
          </p>
        </div>
      </section>

      {/* 4 Pathways */}
      <section className="space-y-2.5">
        <h2 className="font-display text-[17px] font-semibold text-[#242124]">Work Visa Pathways</h2>
        {VISA_PATHWAYS.map((item, idx) => (
          <div key={item.title} className={`${pathwayColors[idx % pathwayColors.length]} rounded-[20px] p-4 space-y-1`}>
            <h3 className="font-display text-[15px] font-semibold text-[#242124]">{item.title}</h3>
            <p className="text-[13px] text-[#242124]/85 leading-[19px]">{item.description}</p>
          </div>
        ))}
      </section>

      {/* Country-Specific Guides */}
      <section className="rounded-[24px] bg-white border border-[#EBE2E2] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Globe2 size={20} className="text-[#A94F68]" />
          <h2 className="font-display text-[17px] font-semibold text-[#242124]">Country-Specific Guides</h2>
        </div>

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

        <div className="rounded-[18px] bg-[#FCF9FA] border border-[#EBE2E2] p-4 space-y-2.5">
          <div>
            <h3 className="font-display text-[17px] font-semibold text-[#242124]">{activeGuide.fullName}</h3>
            <p className="text-[12px] font-semibold text-[#A94F68] mt-0.5">{activeGuide.pathway}</p>
          </div>
          <ul className="space-y-2">
            {activeGuide.highlights.map((bullet) => (
              <li key={bullet} className="flex items-start gap-2 text-[13px] text-[#242124] leading-[19px]">
                <CheckCircle2 size={16} className="text-[#A94F68] shrink-0 mt-0.5" aria-hidden="true" />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
          <a
            href={activeGuide.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] mt-1 rounded-full bg-[#242124] hover:bg-[#353035] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Official Government Site</span>
            <ExternalLink size={15} />
          </a>
        </div>
      </section>

      {/* Required Documents */}
      <section className="rounded-[24px] bg-white border border-[#EBE2E2] p-5 space-y-2.5">
        <h2 className="font-display text-[17px] font-semibold text-[#242124]">Required Travel Documents</h2>
        <ul className="space-y-2">
          {REQUIRED_DOCUMENTS.map((doc) => (
            <li key={doc} className="flex items-start gap-2 text-[13px] text-[#242124] leading-[19px]">
              <CheckCircle2 size={16} className="text-[#354624] shrink-0 mt-0.5" aria-hidden="true" />
              <span>{doc}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 8-Step Journey */}
      <section className="space-y-2">
        <h2 className="font-display text-[17px] font-semibold text-[#242124]">8-Step Employment Journey</h2>
        {JOURNEY_STEPS.map((step, idx) => (
          <div
            key={step}
            className="rounded-[16px] bg-white border border-[#EBE2E2] p-3.5 flex items-center gap-3"
          >
            <span className="font-display text-[15px] font-semibold text-[#A94F68] tabular-nums shrink-0">
              0{idx + 1}
            </span>
            <span className="text-[13px] text-[#242124] leading-[19px]">{step}</span>
          </div>
        ))}
      </section>

      {/* Support & Fee Disclosures */}
      <section className="space-y-2.5">
        <h2 className="font-display text-[17px] font-semibold text-[#242124]">Support &amp; Fee Disclosures</h2>
        {DEFAULT_VISA_SERVICES.map((svc) => (
          <article
            key={svc.id}
            className="rounded-[22px] bg-white border border-[#EBE2E2] p-4 space-y-1.5"
          >
            <h3 className="font-display text-[15px] font-semibold text-[#242124]">{svc.title}</h3>
            <p className="text-[13px] text-[#777078] leading-[19px]">{svc.summary}</p>
            <p className="text-[12px] text-[#242124] pt-1">
              <span className="font-bold">Provider:</span> {svc.provider}
            </p>
            <p className="text-[12px] text-[#777078]">
              <span className="font-semibold text-[#242124]">Charges:</span> {svc.feeDisclosure}
            </p>
            <p className="text-[12px] text-[#777078]">
              <span className="font-semibold text-[#242124]">Refund terms:</span> {svc.refundPolicy}
            </p>
          </article>
        ))}
      </section>

      {/* FAQs */}
      <section className="rounded-[24px] bg-white border border-[#EBE2E2] p-5 space-y-2">
        <h2 className="font-display text-[17px] font-semibold text-[#242124]">Frequently Asked Questions</h2>
        <div className="divide-y divide-[#F0EAE9]">
          {VISA_FAQS.map((faq, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={faq.question} className="py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="text-[13px] font-bold text-[#242124]">{faq.question}</span>
                  {expanded ? (
                    <ChevronUp size={18} className="text-[#A94F68] shrink-0" />
                  ) : (
                    <ChevronDown size={18} className="text-[#A94F68] shrink-0" />
                  )}
                </button>
                {expanded && <p className="text-[13px] text-[#777078] leading-[19px] mt-1.5">{faq.answer}</p>}
              </div>
            );
          })}
        </div>
      </section>

      <ContactBrandCard
        title="NEED VISA ASSISTANCE?"
        subtitle={`Contact ${APP_CONSTANTS.APP_NAME} via WhatsApp, Email, or Telegram for transparent work visa guidance.`}
        whatsappText={`Hello ${APP_CONSTANTS.APP_NAME}, I would like visa guidance for international employment.`}
        emailSubject={`Visa Assistance Enquiry – ${APP_CONSTANTS.APP_NAME}`}
        onNotice={onNotice}
      />
    </div>
  );
}
