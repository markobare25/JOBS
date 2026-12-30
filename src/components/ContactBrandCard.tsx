import { Mail, MessageCircle, Send } from 'lucide-react';
import { APP_CONSTANTS } from '../data/constants';
import { buildEmailUrl, buildTelegramUrl, buildWhatsAppUrl } from '../lib/externalActions';

export function ContactBrandCard({
  onNotice,
}: {
  onNotice?: (msg: string) => void;
}) {
  return (
    <section className="rounded-xl bg-white border border-[#E6EAF0] shadow-[0_1px_3px_rgba(15,23,42,0.04)] p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div className="space-y-1">
        <h3 className="font-display text-[15.5px] font-bold text-[#0F172A]">
          Need assistance from {APP_CONSTANTS.APP_NAME}?
        </h3>
        <p className="text-[13px] text-[#64748B]">
          Reach our support team directly for application guidance, visa queries, or employer enquiries.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2 shrink-0">
        <a
          href={buildWhatsAppUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[38px] rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-[13px] font-semibold px-4 py-2 inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <MessageCircle size={15} />
          <span>WhatsApp</span>
        </a>
        <a
          href={buildEmailUrl()}
          onClick={() => onNotice?.(`Opening email to ${APP_CONSTANTS.CONTACT_EMAIL}`)}
          className="min-h-[38px] rounded-lg border border-[#D5DCE6] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-[13px] font-semibold px-4 py-2 inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Mail size={15} className="text-[#475569]" />
          <span>Email</span>
        </a>
        <a
          href={buildTelegramUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[38px] rounded-lg border border-[#D5DCE6] bg-white hover:bg-[#F8FAFC] text-[#0F172A] text-[13px] font-semibold px-4 py-2 inline-flex items-center justify-center gap-1.5 transition-colors"
        >
          <Send size={14} className="text-[#475569]" />
          <span>Telegram</span>
        </a>
      </div>
    </section>
  );
}
