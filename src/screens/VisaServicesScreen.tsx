import { CheckCircle2, ChevronDown, ChevronUp, ExternalLink, Globe2 } from 'lucide-react';
import { useState } from 'react';
import {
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
  const pathwayColors = [
    'bg-[#EEF4FF] border-[#C7D7EE]',
    'bg-[#F1ECFF] border-[#DDD2FF]',
    'bg-[#E8F5EE] border-[#C4E6D3]',
    'bg-[#FFF2E2] border-[#FAD7AE]',
  ];

  return (
    <div className="space-y-5 pb-8">
      {/* Hero */}
      <section className="rounded-[24px] bg-white border border-[#E1E8F2] shadow-[0_6px_22px_rgba(7,30,70,0.06)] overflow-hidden">
        <div className="w-full h-[176px] bg-gradient-to-br from-[#071E46] to-[#1250D8] overflow-hidden">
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
          <p className="text-[12.5px] font-bold text-[#1250D8]">
            Work Visas &amp; Immigration Guidance
          </p>
          <h1 className="font-display text-[22px] font-extrabold text-[#071E46] leading-[28px]">
            Your Guide to International Work Visas
          </h1>
          <p className="text-[13px] text-[#5B6B84] leading-[19px]">
            Explore work visa categories, country-specific requirements, travel documents, and
            relocation essentials.
          </p>
        </div>
      </section>

      {/* 4 Pathways */}
      <section className="space-y-2.5">
        <h2 className="font-display text-[18px] font-bold text-[#071E46]">Work Visa Pathways</h2>
        {VISA_PATHWAYS.map((item, idx) => (
          <div
            key={item.title}
            className={`${pathwayColors[idx % pathwayColors.length]} border rounded-[18px] p-4 space-y-1`}
          >
            <h3 className="font-display text-[15px] font-bold text-[#071E46]">{item.title}</h3>
            <p className="text-[13px] text-[#334666] leading-[19px]">{item.description}</p>
          </div>
        ))}
      </section>

      {/* Country-Specific Guides */}
      <section className="rounded-[24px] bg-white border border-[#E1E8F2] p-5 space-y-3">
        <div className="flex items-center gap-2">
          <Globe2 size={20} className="text-[#1250D8]" />
          <h2 className="font-display text-[17px] font-bold text-[#071E46]">
            Country-Specific Guides
          </h2>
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

        <div className="rounded-[18px] bg-[#F4F7FC] border border-[#DCE6F5] p-4 space-y-2.5">
          <div>
            <h3 className="font-display text-[17px] font-bold text-[#071E46]">
              {activeGuide.fullName}
            </h3>
            <p className="text-[12px] font-bold text-[#1250D8] mt-0.5">{activeGuide.pathway}</p>
          </div>
          <ul className="space-y-2">
            {activeGuide.highlights.map((bullet) => (
              <li
                key={bullet}
                className="flex items-start gap-2 text-[13px] text-[#071E46] leading-[19px]"
              >
                <CheckCircle2
                  size={16}
                  className="text-[#1250D8] shrink-0 mt-0.5"
                  aria-hidden="true"
                />
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
          <a
            href={activeGuide.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full min-h-[46px] mt-1 rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[13px] font-bold flex items-center justify-center gap-1.5 transition-colors"
          >
            <span>Official Government Site</span>
            <ExternalLink size={15} />
          </a>
        </div>
      </section>

      {/* Required Documents */}
      <section className="rounded-[24px] bg-white border border-[#E1E8F2] p-5 space-y-2.5">
        <h2 className="font-display text-[17px] font-bold text-[#071E46]">
          Required Travel Documents
        </h2>
        <ul className="space-y-2">
          {REQUIRED_DOCUMENTS.map((doc) => (
            <li
              key={doc}
              className="flex items-start gap-2 text-[13px] text-[#071E46] leading-[19px]"
            >
              <CheckCircle2
                size={16}
                className="text-[#146C43] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{doc}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* 8-Step Journey */}
      <section className="space-y-2">
        <h2 className="font-display text-[17px] font-bold text-[#071E46]">
          8-Step Employment Journey
        </h2>
        {JOURNEY_STEPS.map((step, idx) => (
          <div
            key={step}
            className="rounded-[16px] bg-white border border-[#E1E8F2] p-3.5 flex items-center gap-3"
          >
            <span className="font-display text-[15px] font-extrabold text-[#1250D8] tabular-nums shrink-0">
              0{idx + 1}
            </span>
            <span className="text-[13px] text-[#071E46] leading-[19px]">{step}</span>
          </div>
        ))}
      </section>

      {/* Support & Fee Disclosures */}
      <section className="space-y-2.5">
        <h2 className="font-display text-[17px] font-bold text-[#071E46]">
          Support &amp; Fee Disclosures
        </h2>
        {DEFAULT_VISA_SERVICES.map((svc) => (
          <article
            key={svc.id}
            className="rounded-[20px] bg-white border border-[#E1E8F2] p-4 space-y-1.5"
          >
            <h3 className="font-display text-[15px] font-bold text-[#071E46]">{svc.title}</h3>
            <p className="text-[13px] text-[#5B6B84] leading-[19px]">{svc.summary}</p>
            <p className="text-[12px] text-[#071E46] pt-1">
              <span className="font-bold">Provider:</span> {svc.provider}
            </p>
            <p className="text-[12px] text-[#5B6B84]">
              <span className="font-semibold text-[#071E46]">Charges:</span> {svc.feeDisclosure}
            </p>
            <p className="text-[12px] text-[#5B6B84]">
              <span className="font-semibold text-[#071E46]">Refund terms:</span> {svc.refundPolicy}
            </p>
          </article>
        ))}
      </section>

      {/* FAQs */}
      <section className="rounded-[24px] bg-white border border-[#E1E8F2] p-5 space-y-2">
        <h2 className="font-display text-[17px] font-bold text-[#071E46]">
          Frequently Asked Questions
        </h2>
        <div className="divide-y divide-[#E8EEF6]">
          {VISA_FAQS.map((faq, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={faq.question} className="py-2.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? -1 : idx)}
                  className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
                >
                  <span className="text-[13px] font-bold text-[#071E46]">{faq.question}</span>
                  {expanded ? (
                    <ChevronUp size={18} className="text-[#1250D8] shrink-0" />
                  ) : (
                    <ChevronDown size={18} className="text-[#1250D8] shrink-0" />
                  )}
                </button>
                {expanded && (
                  <p className="text-[13px] text-[#5B6B84] leading-[19px] mt-1.5">{faq.answer}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      <ContactBrandCard onNotice={onNotice} />
    </div>
  );
}
