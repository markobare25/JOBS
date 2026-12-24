import { Mail, MessageCircle, Send } from 'lucide-react';
import { CONTACT_CONFIG } from '../types';

interface ContactTerralinkCardProps {
  title?: string;
  subtitle?: string;
  whatsappText?: string;
  emailSubject?: string;
}

export function getExternalContactLinks(options?: {
  whatsappText?: string;
  emailSubject?: string;
}) {
  const rawWhatsapp = (import.meta.env.VITE_CONTACT_WHATSAPP || CONTACT_CONFIG.whatsappNumber || '')
    .toString()
    .replace(/[^\d]/g, '');
  const email = (import.meta.env.VITE_CONTACT_EMAIL || CONTACT_CONFIG.email || '').toString().trim();
  const telegramUrlRaw = (
    import.meta.env.VITE_CONTACT_TELEGRAM_URL ||
    CONTACT_CONFIG.telegramUrl ||
    ''
  )
    .toString()
    .trim();
  const telegramUrl =
    telegramUrlRaw.startsWith('https://') || telegramUrlRaw.startsWith('http://')
      ? telegramUrlRaw
      : `https://t.me/${CONTACT_CONFIG.telegramHandle}`;

  const waMessage =
    options?.whatsappText ||
    'Hello Terralink Careers, I would like assistance with my account and international opportunities.';
  const mailSubject = options?.emailSubject || 'Terralink Careers Support Request';

  return {
    whatsappHref: rawWhatsapp ? `https://wa.me/${rawWhatsapp}?text=${encodeURIComponent(waMessage)}` : '#',
    emailHref: email ? `mailto:${email}?subject=${encodeURIComponent(mailSubject)}` : '#',
    telegramHref: telegramUrl,
    whatsappConfigured: Boolean(rawWhatsapp),
    emailDisplay: email,
    telegramHandle: (import.meta.env.VITE_CONTACT_TELEGRAM_HANDLE || CONTACT_CONFIG.telegramHandle || '').toString(),
  };
}

export function ContactTerralinkCard({
  title = 'CONTACT TERRALINK',
  subtitle = 'Reach our team directly through our official external support channels.',
  whatsappText,
  emailSubject,
}: ContactTerralinkCardProps) {
  const links = getExternalContactLinks({ whatsappText, emailSubject });

  return (
    <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
      <div className="space-y-1">
        <h3 className="font-display text-lg font-bold text-[#242124] tracking-tight">{title}</h3>
        <p className="text-sm text-[#777078]">{subtitle}</p>
      </div>

      <div className="grid sm:grid-cols-3 gap-3">
        <a
          href={links.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-2xl bg-[#E9F8EE] hover:bg-[#D7F1DF] border border-[#BFE7CC] p-4 flex items-center gap-3 transition-colors"
        >
          <span className="w-11 h-11 rounded-2xl bg-[#25D366] text-white flex items-center justify-center shrink-0">
            <MessageCircle className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className="block font-display text-sm font-bold text-[#144327]">WhatsApp</span>
            <span className="block text-xs text-[#2D6242] truncate">Chat with Us</span>
          </span>
        </a>

        <a
          href={links.emailHref}
          className="rounded-2xl bg-[#FDF2F4] hover:bg-[#F9E3E9] border border-[#EBCAD3] p-4 flex items-center gap-3 transition-colors"
        >
          <span className="w-11 h-11 rounded-2xl bg-[#A94F68] text-white flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className="block font-display text-sm font-bold text-[#5F2536]">Email</span>
            <span className="block text-xs text-[#8D3E54] truncate">Send Us an Email</span>
          </span>
        </a>

        <a
          href={links.telegramHref}
          target="_blank"
          rel="noopener noreferrer"
          className="rounded-2xl bg-[#EDF5FD] hover:bg-[#DCEBFA] border border-[#C6DDF5] p-4 flex items-center gap-3 transition-colors"
        >
          <span className="w-11 h-11 rounded-2xl bg-[#229ED9] text-white flex items-center justify-center shrink-0">
            <Send className="w-5 h-5" />
          </span>
          <span className="min-w-0">
            <span className="block font-display text-sm font-bold text-[#123E5C]">Telegram</span>
            <span className="block text-xs text-[#206694] truncate">Contact Us</span>
          </span>
        </a>
      </div>

      <p className="text-[11px] text-[#8E868C]">
        Support email: <span className="font-medium text-[#554F56]">{links.emailDisplay}</span>
        {links.telegramHandle && (
          <>
            {' · '}Telegram: <span className="font-medium text-[#554F56]">@{links.telegramHandle}</span>
          </>
        )}
      </p>
    </section>
  );
}
