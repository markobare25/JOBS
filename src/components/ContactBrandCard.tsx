import { Mail, Send, Share2 } from 'lucide-react';
import { APP_CONSTANTS } from '../data/constants';
import { buildEmailUrl, buildTelegramUrl, buildWhatsAppUrl, shareApp } from '../lib/externalActions';

export function ContactBrandCard({
  title = 'NEED ASSISTANCE?',
  subtitle = `Connect directly with ${APP_CONSTANTS.APP_NAME} via WhatsApp, Email, or Telegram.`,
  whatsappText = `Hello ${APP_CONSTANTS.APP_NAME}, I would like help with international job opportunities.`,
  emailSubject = `${APP_CONSTANTS.APP_NAME} – Support Enquiry`,
  onNotice,
}: {
  title?: string;
  subtitle?: string;
  whatsappText?: string;
  emailSubject?: string;
  onNotice?: (msg: string) => void;
}) {
  return (
    <section className="rounded-[24px] bg-white border border-[#EBE2E2] p-5 space-y-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[12px] font-bold tracking-wide text-[#A94F68]">{title}</p>
          <p className="text-[13px] text-[#777078] leading-[19px] mt-1">{subtitle}</p>
        </div>
        <button
          type="button"
          data-testid="share_app_button"
          aria-label={`Share ${APP_CONSTANTS.APP_NAME}`}
          onClick={() => void shareApp(onNotice)}
          className="w-10 h-10 rounded-full flex items-center justify-center text-[#A94F68] hover:bg-[#FCF9FA] transition-colors shrink-0 cursor-pointer"
        >
          <Share2 size={18} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={buildWhatsAppUrl(whatsappText)}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="contact_whatsapp_button"
          className="min-h-[46px] rounded-full bg-[#25D366] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity px-3"
        >
          WhatsApp
        </a>
        <a
          href={buildTelegramUrl()}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="contact_telegram_button"
          className="min-h-[46px] rounded-full bg-[#229ED9] text-white text-[13px] font-semibold flex items-center justify-center gap-1.5 hover:opacity-95 transition-opacity px-3"
        >
          <Send size={14} />
          <span>Telegram</span>
        </a>
      </div>

      <a
        href={buildEmailUrl(emailSubject)}
        data-testid="contact_email_button"
        className="w-full min-h-[46px] rounded-full border border-[#D9BFC2] bg-white text-[#242124] text-[13px] font-semibold flex items-center justify-center gap-2 hover:bg-[#FCF9FA] transition-colors px-4"
      >
        <Mail size={16} className="text-[#A94F68] shrink-0" />
        <span className="truncate">{APP_CONSTANTS.CONTACT_EMAIL}</span>
      </a>
    </section>
  );
}
