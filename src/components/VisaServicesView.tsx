import { useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  ChevronDown,
  Compass,
  ExternalLink,
  FileCheck2,
  Globe2,
  Home,
  ShieldCheck,
} from 'lucide-react';
import { APP_IMAGES, DEFAULT_VISA_SERVICES, VisaServiceRecord } from '../types';
import { SafeImage } from './ImageCard';
import { ContactTerralinkCard } from './ContactTerralinkCard';

interface VisaServicesViewProps {
  services?: VisaServiceRecord[];
  onOpenSupport?: () => void;
}

const VISA_TYPES = [
  {
    title: 'Work Visas',
    text: 'Authorization issued by a destination government allowing foreign nationals to legally work for a fixed period.',
    tint: 'bg-[#F1DCE8]',
  },
  {
    title: 'Skilled Worker Visas',
    text: 'Points-based or occupation-list routes for qualified professionals such as nurses, engineers, IT specialists, and tradespeople.',
    tint: 'bg-[#DDE0F2]',
  },
  {
    title: 'Employer-Sponsored Visas',
    text: 'Requires a formal job offer from a licensed employer who sponsors your work authorization or Certificate of Sponsorship.',
    tint: 'bg-[#ECE3DF]',
  },
  {
    title: 'Work Permits',
    text: 'Country-specific residence and employment permits linked to an approved contract, labor test, or quota.',
    tint: 'bg-[#E9EED8]',
  },
];

const COUNTRY_GUIDES = [
  {
    name: 'UK',
    fullName: 'United Kingdom',
    pathway: 'Skilled Worker Visa / Health and Care Worker Visa',
    highlights: [
      'Valid job offer and Certificate of Sponsorship (CoS) from a licensed UK sponsor.',
      'Approved English language proof (IELTS/OET or equivalent) where required.',
      'Meets applicable salary threshold and tuberculosis test (for listed countries).',
    ],
    officialUrl: 'https://www.gov.uk/skilled-worker-visa',
  },
  {
    name: 'USA',
    fullName: 'United States',
    pathway: 'H-1B / H-2B / EB-3 / O-1 Employment Pathways',
    highlights: [
      'Employer petition filed with USCIS before embassy interview.',
      'Degree/credential equivalency or verified work experience for the role.',
      'Annual caps and lotteries apply to categories such as H-1B.',
    ],
    officialUrl: 'https://travel.state.gov/content/travel/en/us-visas/employment.html',
  },
  {
    name: 'Canada',
    fullName: 'Canada',
    pathway: 'Express Entry / Provincial Nominee Program (PNP) / Work Permit',
    highlights: [
      'Language test results (IELTS/CELPIP/TEF) and Educational Credential Assessment (ECA).',
      'Employer-specific permits typically require a Labour Market Impact Assessment (LMIA).',
      'Proof of settlement funds and clean police clearance.',
    ],
    officialUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html',
  },
  {
    name: 'Australia',
    fullName: 'Australia',
    pathway: 'Skills in Demand (Subclass 482) / Skilled Independent (189/190)',
    highlights: [
      'Role must be on an eligible skilled occupation list.',
      'Relevant skills assessment, English test, and employer nomination where applicable.',
      'Mandatory health checks and character clearances.',
    ],
    officialUrl: 'https://immi.homeaffairs.gov.au/visas/working-in-australia',
  },
  {
    name: 'Germany',
    fullName: 'Germany',
    pathway: 'EU Blue Card / Skilled Worker Visa / Opportunity Card',
    highlights: [
      'Recognized academic degree or vocational qualification comparable to German standards.',
      'Formal employment contract meeting salary criteria (or points for Opportunity Card).',
      'Proof of health insurance and basic German language skills for many regulated roles.',
    ],
    officialUrl: 'https://www.make-it-in-germany.com/en/visa-residence',
  },
  {
    name: 'UAE',
    fullName: 'United Arab Emirates',
    pathway: 'Employer Residence Work Visa / Green Visa',
    highlights: [
      'Employer initiates entry permit, work permit, and Emirates ID registration.',
      'Medical fitness screening and attested educational certificates are standard.',
      'Signed MOHRE or free-zone employment contract required.',
    ],
    officialUrl: 'https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas',
  },
  {
    name: 'Saudi Arabia',
    fullName: 'Saudi Arabia',
    pathway: 'Employer-Sponsored Work Visa / Iqama',
    highlights: [
      'Licensed Saudi employer sponsors your work visa via official platforms.',
      'Attested qualifications, medical clearance, and police report required.',
      'Residence permit (Iqama) is issued after arrival.',
    ],
    officialUrl: 'https://visa.mofa.gov.sa/',
  },
  {
    name: 'Ireland',
    fullName: 'Ireland',
    pathway: 'Critical Skills / General Employment Permit',
    highlights: [
      'Job offer from an eligible Irish-registered employer meeting permit salary rules.',
      'Employment permit approved before applying for an entry visa (if required).',
      'Professional registration required for regulated healthcare and teaching roles.',
    ],
    officialUrl: 'https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/',
  },
];

const REQUIRED_DOCUMENTS = [
  'Valid passport (typically 6+ months validity beyond planned travel date)',
  'Formal signed job offer and employer sponsorship/permit documents',
  'Updated CV / resume matching your verified work history',
  'Academic degrees, diplomas, transcripts, and professional licenses',
  'Language proficiency test results (e.g., IELTS, OET, CELPIP, Goethe) if required',
  'Police clearance certificate from countries of recent residence',
  'Medical fitness / tuberculosis screening results (where required)',
  'Passport-sized photographs and completed official visa application forms',
];

const RELOCATION_TIPS = [
  {
    title: 'Housing & Local Address',
    text: 'Research temporary accommodation near your workplace before signing long-term leases.',
  },
  {
    title: 'Banking & Tax Setup',
    text: 'Bring your employment letter and ID to open a local bank account and register for tax/national insurance.',
  },
  {
    title: 'Health Insurance',
    text: 'Confirm employer-provided coverage or enroll in mandatory destination health insurance immediately.',
  },
  {
    title: 'Pre-Departure Checklist',
    text: 'Carry printed and digital copies of contracts, attested certificates, and emergency contacts.',
  },
];

const FAQS = [
  {
    q: 'Can Terralink Careers guarantee my visa approval?',
    a: 'No. Visa approvals and immigration decisions are determined strictly by the relevant government immigration authorities. Terralink Careers provides job discovery and guidance only.',
  },
  {
    q: 'Does every job listing include visa sponsorship?',
    a: 'No. Only roles labeled "Confirmed sponsorship" or "Sponsorship available subject to eligibility" mention sponsorship support. Always verify sponsorship directly with the employer.',
  },
  {
    q: 'How long does a work visa application take?',
    a: 'Processing times vary by country, visa category, security checks, and season — ranging from a few weeks to several months. Check the destination government website for current estimates.',
  },
  {
    q: 'Do I need to pay government visa fees separately?',
    a: 'Yes. Official embassy/immigration fees, medical exams, biometrics, and document attestation fees are paid directly to the authorized authorities or clinics unless your employer covers them.',
  },
];

const JOURNEY_STEPS = [
  'Discover an international job matching your skills.',
  'Submit your application once your profile and access are active.',
  'The employer reviews your qualifications and experience.',
  'Attend a scheduled interview with the hiring team.',
  'Receive a formal employment offer if selected.',
  'Complete the appropriate immigration and visa process with authorized professionals.',
  'Receive approved visa and travel documentation from government authorities.',
  'Arrange travel and pre-departure orientation.',
];

export function VisaServicesView({ services }: VisaServicesViewProps) {
  const list = services && services.length > 0 ? services : DEFAULT_VISA_SERVICES;
  const [selectedCountry, setSelectedCountry] = useState(COUNTRY_GUIDES[0].name);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeGuide =
    COUNTRY_GUIDES.find((g) => g.name === selectedCountry) || COUNTRY_GUIDES[0];

  return (
    <div className="space-y-8">
      <section className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-10 grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-sm font-semibold text-[#A94F68]">
            Work Visas &amp; Immigration Guidance
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#242124] leading-tight text-balance">
            Your Guide to International Work Visas
          </h1>
          <p className="text-sm sm:text-base text-[#554F56] max-w-2xl leading-relaxed">
            Explore work visa categories, country-specific requirements, travel documents, and relocation essentials for major international hiring destinations.
          </p>
        </div>
        <div className="lg:col-span-5">
          <SafeImage
            imageKey="visa"
            src={APP_IMAGES.visa}
            alt="Organized passport holder and travel document folder"
            className="w-full h-52 sm:h-60 rounded-[22px]"
          />
        </div>
      </section>

      <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 sm:p-6 flex items-start gap-4">
        <div className="w-10 h-10 rounded-2xl bg-[#F1DCE8] text-[#A94F68] flex items-center justify-center shrink-0">
          <AlertCircle className="w-5 h-5" />
        </div>
        <div className="space-y-1 text-sm text-[#4A454B] leading-relaxed">
          <h2 className="font-display font-semibold text-[#242124]">Important Visa Disclaimer</h2>
          <p>
            Visa approval is determined solely by the relevant government immigration authorities and <strong>cannot be guaranteed by Terralink Careers</strong>. Any registration fee covers platform profile access only and does not guarantee employment or a visa.
          </p>
        </div>
      </section>

      {/* Visa Types */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#242124]">Work Visa Pathways</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {VISA_TYPES.map((vt) => (
            <div key={vt.title} className={`${vt.tint} rounded-[22px] p-5 space-y-2`}>
              <div className="w-9 h-9 rounded-2xl bg-white text-[#A94F68] flex items-center justify-center">
                <Briefcase className="w-4 h-4" />
              </div>
              <h3 className="font-display text-base font-bold text-[#242124]">{vt.title}</h3>
              <p className="text-xs text-[#4F4A50] leading-relaxed">{vt.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Country-Specific Guidance */}
      <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-[#242124] flex items-center gap-2">
            <Globe2 className="w-5 h-5 text-[#A94F68]" />
            Country-Specific Visa Guidance
          </h2>
          <p className="text-sm text-[#777078]">
            Select a destination country to review primary work visa requirements and official government links.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {COUNTRY_GUIDES.map((g) => (
            <button
              key={g.name}
              type="button"
              onClick={() => setSelectedCountry(g.name)}
              className={`rounded-full px-4 py-2 text-xs font-semibold cursor-pointer transition-colors ${
                selectedCountry === g.name
                  ? 'bg-[#A94F68] text-white'
                  : 'bg-[#F7F5F5] text-[#554F56] hover:bg-[#EBE2E2]'
              }`}
            >
              {g.name}
            </button>
          ))}
        </div>

        <div className="rounded-[20px] bg-[#FCF9FA] border border-[#EBE2E2] p-5 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-display text-xl font-bold text-[#242124]">{activeGuide.fullName}</h3>
              <p className="text-xs font-semibold text-[#A94F68]">{activeGuide.pathway}</p>
            </div>
            <a
              href={activeGuide.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#242124] text-white text-xs font-semibold px-4 py-2 whitespace-nowrap self-start sm:self-auto"
            >
              Official Government Site <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>
          <ul className="space-y-2 text-sm text-[#4A454B]">
            {activeGuide.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#A94F68] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Required Documents & Relocation */}
      <section className="grid lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#242124] flex items-center gap-2">
            <FileCheck2 className="w-5 h-5 text-[#A94F68]" />
            Requirements &amp; Travel Documents
          </h2>
          <ul className="space-y-2.5 text-sm text-[#4A454B]">
            {REQUIRED_DOCUMENTS.map((doc) => (
              <li key={doc} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-[#354624] shrink-0 mt-0.5" />
                <span>{doc}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-5 bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-[#242124] flex items-center gap-2">
            <Home className="w-5 h-5 text-[#A94F68]" />
            Relocation Information
          </h2>
          <div className="space-y-3">
            {RELOCATION_TIPS.map((tip) => (
              <div key={tip.title} className="rounded-2xl bg-[#F7F5F5] p-3.5 space-y-1">
                <p className="font-display text-sm font-semibold text-[#242124]">{tip.title}</p>
                <p className="text-xs text-[#554F56] leading-relaxed">{tip.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8-Step Employment Journey */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#242124]">8-Step Employment Journey</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {JOURNEY_STEPS.map((step, index) => (
            <div key={step} className="bg-white rounded-[22px] border border-[#EBE2E2] p-5 space-y-2.5">
              <span className="font-display text-sm font-bold text-[#A94F68] tabular-nums">
                0{index + 1}.
              </span>
              <p className="text-sm text-[#242124] font-medium leading-relaxed">{step}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Available Services & Fee Disclosures */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#242124]">Support &amp; Fee Disclosures</h2>
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {list.map((svc, idx) => {
            const bgColors = ['bg-[#F1DCE8]', 'bg-[#DDE0F2]', 'bg-[#ECE3DF]', 'bg-[#E9EED8]'];
            return (
              <article
                key={svc.id}
                className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className={`w-11 h-11 rounded-2xl ${bgColors[idx % bgColors.length]} text-[#242124] flex items-center justify-center`}>
                    {idx % 3 === 0 ? (
                      <Compass className="w-5 h-5" />
                    ) : idx % 3 === 1 ? (
                      <FileCheck2 className="w-5 h-5" />
                    ) : (
                      <ShieldCheck className="w-5 h-5" />
                    )}
                  </div>
                  <h3 className="font-display text-lg font-semibold text-[#242124]">{svc.title}</h3>
                  <p className="text-sm text-[#554F56] leading-relaxed">{svc.summary}</p>
                </div>
                <div className="pt-3 border-t border-[#F0EAE9] space-y-1.5 text-xs text-[#777078]">
                  <p>
                    <span className="font-semibold text-[#242124]">Provider:</span> {svc.provider}
                  </p>
                  <p>
                    <span className="font-semibold text-[#242124]">Charges:</span> {svc.feeDisclosure}
                  </p>
                  <p>
                    <span className="font-semibold text-[#242124]">Refund terms:</span> {svc.refundPolicy}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* FAQs */}
      <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#242124]">Frequently Asked Questions</h2>
        <div className="divide-y divide-[#F0EAE9]">
          {FAQS.map((faq, idx) => {
            const isOpen = openFaq === idx;
            return (
              <div key={faq.q} className="py-3.5">
                <button
                  type="button"
                  onClick={() => setOpenFaq(isOpen ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-display text-sm sm:text-base font-semibold text-[#242124]">
                    {faq.q}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#A94F68] shrink-0 transition-transform ${
                      isOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {isOpen && (
                  <p className="text-sm text-[#554F56] leading-relaxed mt-2">{faq.a}</p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Contact Us for Visa Assistance (External Channels Only) */}
      <ContactTerralinkCard
        title="NEED VISA ASSISTANCE?"
        subtitle="Contact our team via WhatsApp, Email, or Telegram for transparent guidance on work visas and required documents."
        whatsappText="Hello Terralink Careers, I would like visa guidance for international employment."
        emailSubject="Visa Assistance Enquiry – Terralink Careers"
      />
    </div>
  );
}
