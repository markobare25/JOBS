import { Mail, MessageCircle, Send } from 'lucide-react';
import { APP_CONSTANTS } from '../data/constants';
import { buildEmailUrl, buildTelegramUrl, buildWhatsAppUrl } from '../lib/externalActions';

export function ContactBrandCard({
  onNotice,
}: {
  onNotice?: (msg: string) => void;
}) {
  return (
    <section className="rounded-[24px] bg-white border border-[#E1E8F2] shadow-[0_4px_18px_rgba(7,30,70,0.05)] p-5 space-y-3.5">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-[#071E46] text-white font-display font-extrabold text-[14px] flex items-center justify-center shrink-0">
          TS
        </div>
        <div>
          <h3 className="font-display text-[16px] font-bold text-[#071E46] leading-tight">
            {APP_CONSTANTS.APP_NAME} Support
          </h3>
          <p className="text-[12px] text-[#5B6B84]">
            Direct assistance with applications, visas, and employer onboarding.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white text-[13px] font-bold px-4 py-2 inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <MessageCircle size={16} />
          <span>WhatsApp</span>
        </a>
        <a
          href={buildEmailUrl()}
          onClick={() => onNotice?.(`Opening email to ${APP_CONSTANTS.CONTACT_EMAIL}`)}
          className="min-h-[44px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[13px] font-bold px-4 py-2 inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Mail size={16} />
          <span>Email</span>
        </a>
        <a
          href={buildTelegramUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[44px] rounded-full bg-[#EEF4FF] hover:bg-[#DDE9FF] text-[#1250D8] text-[13px] font-bold px-4 py-2 inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Send size={15} />
          <span>Telegram</span>
        </a>
      </div>
    </section>
  );
}
