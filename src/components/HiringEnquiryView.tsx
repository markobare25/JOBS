import React, { useState } from 'react';
import { CheckCircle2, Loader2, Mail, MessageCircle, Phone, Send } from 'lucide-react';
import { CONTACT_CONFIG, DESTINATION_COUNTRIES } from '../types';
import { submitVacancyEnquiry } from '../lib/api';

export function HiringEnquiryView() {
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [destinationCountry, setDestinationCountry] = useState('');
  const [roleTitle, setRoleTitle] = useState('');
  const [vacancies, setVacancies] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [successRef, setSuccessRef] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessRef('');
    setSubmitting(true);
    try {
      const res = await submitVacancyEnquiry({
        companyName,
        contactName,
        email,
        phone,
        destinationCountry,
        roleTitle,
        vacancies,
        notes,
      });
      setSuccessRef(res.reference);
      setCompanyName('');
      setContactName('');
      setEmail('');
      setPhone('');
      setDestinationCountry('');
      setRoleTitle('');
      setVacancies('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send vacancy enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8">
      <section className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-10 space-y-5">
        <div className="space-y-2 max-w-2xl">
          <p className="text-sm font-semibold text-[#A94F68]">For Hiring Teams</p>
          <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#242124]">
            Looking for Qualified Talent?
          </h1>
          <p className="text-base text-[#5E575D]">
            Connect with skilled professionals from Africa and beyond. Reach our recruitment desk directly — no account setup required.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={`tel:${CONTACT_CONFIG.phoneHref}`}
            className="inline-flex items-center gap-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-6 py-3 transition-colors"
          >
            <Phone className="w-4 h-4" />
            Call Now ({CONTACT_CONFIG.phoneDisplay})
          </a>
          <a
            href={`https://wa.me/${CONTACT_CONFIG.whatsappNumber}?text=${encodeURIComponent(
              'Hello Terralink Careers, I would like to discuss hiring international candidates.'
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-full bg-[#242124] hover:bg-[#3A353A] text-white font-semibold text-sm px-6 py-3 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            WhatsApp Us
          </a>
          <a
            href={`mailto:${CONTACT_CONFIG.email}`}
            className="inline-flex items-center gap-2 rounded-full bg-white border border-[#D9BFC2] hover:border-[#A94F68] text-[#242124] font-semibold text-sm px-6 py-3 transition-colors"
          >
            <Mail className="w-4 h-4 text-[#A94F68]" />
            Email Desk
          </a>
        </div>
      </section>

      <section className="bg-white rounded-[28px] border border-[#EBE2E2] p-6 sm:p-8 space-y-5">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#242124]">Submit a Job Vacancy Enquiry</h2>
          <p className="text-sm text-[#777078] mt-1">
            Share your hiring needs and our recruitment team will respond directly.
          </p>
        </div>

        {successRef && (
          <div className="rounded-2xl bg-[#E9EED8] p-4 flex items-start gap-3 text-sm text-[#354624]">
            <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            <span>
              Vacancy enquiry received (Ref: <strong>{successRef}</strong>). Our recruitment team will reach out to confirm details and candidate availability.
            </span>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-4 text-sm text-[#8D3E54]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="grid sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#242124]">Company name *</label>
            <input
              type="text"
              required
              maxLength={140}
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#242124]">Contact person *</label>
            <input
              type="text"
              required
              maxLength={120}
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#242124]">Work email *</label>
            <input
              type="email"
              required
              maxLength={160}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#242124]">Phone / WhatsApp</label>
            <input
              type="tel"
              maxLength={40}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className={`${inputCls} tabular-nums`}
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-[#242124]">Role title *</label>
            <input
              type="text"
              required
              maxLength={140}
              value={roleTitle}
              onChange={(e) => setRoleTitle(e.target.value)}
              placeholder="e.g., Registered General Nurse"
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#242124]">Destination</label>
              <select
                value={destinationCountry}
                onChange={(e) => setDestinationCountry(e.target.value)}
                className={inputCls}
              >
                <option value="">Select destination</option>
                {DESTINATION_COUNTRIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#242124]">Vacancies</label>
              <input
                type="number"
                min={1}
                max={500}
                value={vacancies}
                onChange={(e) => setVacancies(e.target.value)}
                className={`${inputCls} tabular-nums`}
              />
            </div>
          </div>
          <div className="sm:col-span-2 space-y-1.5">
            <label className="text-xs font-semibold text-[#242124]">Key requirements &amp; notes</label>
            <textarea
              rows={3}
              maxLength={600}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Salary band, sponsorship availability, start timeline..."
              className="w-full rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white p-4 text-sm outline-none"
            />
          </div>
          <div className="sm:col-span-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-8 py-3.5 transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              Submit Vacancy Enquiry
            </button>
          </div>
        </form>
      </section>
    </div>
  );
}

const inputCls =
  'w-full h-11 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm text-[#242124] outline-none';
