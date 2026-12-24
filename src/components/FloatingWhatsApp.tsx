import { MessageCircle } from 'lucide-react';
import { getExternalContactLinks } from './ContactTerralinkCard';

export function FloatingWhatsApp() {
  const { whatsappHref } = getExternalContactLinks({
    whatsappText: 'Hello Terralink Careers, I would like assistance with international job opportunities.',
  });
  const href = whatsappHref;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with Terralink Careers on WhatsApp"
      className="fixed bottom-20 md:bottom-6 right-5 z-40 w-13 h-13 rounded-full bg-[#25D366] hover:bg-[#1EBE5B] text-white shadow-lg flex items-center justify-center transition-transform hover:scale-105 active:scale-95"
    >
      <MessageCircle className="w-6 h-6" />
    </a>
  );
}
