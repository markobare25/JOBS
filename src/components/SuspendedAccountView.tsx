import { LogOut, Mail, Phone, ShieldBan } from 'lucide-react';
import { CONTACT_CONFIG } from '../types';

interface SuspendedAccountViewProps {
  reason?: string;
  onSignOut: () => void;
}

export function SuspendedAccountView({ reason, onSignOut }: SuspendedAccountViewProps) {
  const email = (import.meta.env.VITE_CONTACT_EMAIL || CONTACT_CONFIG.email || '').toString().trim();
  const phone = (import.meta.env.VITE_CONTACT_WHATSAPP || CONTACT_CONFIG.whatsappNumber || '').toString().trim();

  return (
    <div className="min-h-screen bg-[#F7F5F5] flex items-center justify-center p-4 sm:p-6">
      <div className="max-w-md w-full bg-white rounded-[28px] border border-[#EBE2E2] shadow-sm p-7 sm:p-8 text-center space-y-5">
        <div className="w-14 h-14 mx-auto rounded-2xl bg-[#FDF2F4] text-[#8D3E54] flex items-center justify-center">
          <ShieldBan className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h1 className="font-display text-2xl font-bold text-[#242124]">Account Suspended</h1>
          <p className="text-sm text-[#5E575D] leading-relaxed">
            Your Terralink Careers account is currently suspended. Access to protected application features has been paused.
          </p>
        </div>

        {reason && (
          <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-4 text-left text-xs text-[#8D3E54] space-y-1">
            <p className="font-semibold uppercase tracking-wide text-[10px]">Reason</p>
            <p className="leading-relaxed">{reason}</p>
          </div>
        )}

        <div className="rounded-2xl bg-[#F7F5F5] p-4 text-xs text-[#4A454B] space-y-2 text-left">
          <p className="font-semibold text-[#242124]">Need help restoring your account?</p>
          {email && (
            <a
              href={`mailto:${email}`}
              className="flex items-center gap-2 text-[#A94F68] font-medium hover:underline"
            >
              <Mail className="w-3.5 h-3.5 shrink-0" />
              <span>{email}</span>
            </a>
          )}
          {phone && (
            <a
              href={`tel:${phone.replace(/[^+0-9]/g, '')}`}
              className="flex items-center gap-2 text-[#242124] font-medium hover:underline"
            >
              <Phone className="w-3.5 h-3.5 shrink-0" />
              <span>{phone}</span>
            </a>
          )}
        </div>

        <button
          type="button"
          onClick={onSignOut}
          className="w-full h-12 rounded-full bg-[#242124] hover:bg-[#3A353A] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
