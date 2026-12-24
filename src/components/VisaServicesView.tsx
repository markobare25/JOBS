import { AlertCircle, CheckCircle2, Compass, FileCheck2, ShieldCheck } from 'lucide-react';
import { APP_IMAGES, DEFAULT_VISA_SERVICES, VisaServiceRecord } from '../types';
import { SafeImage } from './ImageCard';

interface VisaServicesViewProps {
  services?: VisaServiceRecord[];
  onOpenSupport?: () => void;
}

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

export function VisaServicesView({ services, onOpenSupport }: VisaServicesViewProps) {
  const list = services && services.length > 0 ? services : DEFAULT_VISA_SERVICES;

  return (
    <div className="space-y-8">
      <section className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-10 grid lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7 space-y-3">
          <p className="text-sm font-semibold text-[#A94F68]">
            International Recruitment &amp; Visa Assistance
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#242124] leading-tight text-balance">
            Your Journey to International Employment Starts Here.
          </h1>
          <p className="text-sm sm:text-base text-[#554F56] max-w-2xl leading-relaxed">
            Clear guidance across recruitment preparation, documentation, work permit pathways, and relocation planning — handled responsibly alongside authorized destination-country professionals.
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
          <h2 className="font-display font-semibold text-[#242124]">Important Transparency Notice</h2>
          <p>
            Paying the one-time USD 10 agency registration fee (where applicable by country) covers platform profile verification and application access only. It does <strong>not</strong> guarantee an employment offer, visa approval, or immigration outcome. Visa applications and immigration advice are handled through appropriately authorized professionals or representatives in the destination country, and final decisions rest solely with government authorities.
          </p>
        </div>
      </section>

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

      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#242124]">Available Services &amp; Fee Disclosures</h2>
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

      {onOpenSupport && (
        <div className="bg-[#E9EED8] rounded-[24px] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#354624] shrink-0 mt-0.5" />
            <div>
              <h3 className="font-display font-semibold text-[#242124]">Have questions about visa guidance?</h3>
              <p className="text-sm text-[#4A4E44]">
                Message the Terralink Careers support team for transparent guidance on your target country.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenSupport}
            className="rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-6 py-3 whitespace-nowrap cursor-pointer"
          >
            Contact Support
          </button>
        </div>
      )}
    </div>
  );
}
