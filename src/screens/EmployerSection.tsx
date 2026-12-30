import { BadgeCheck, Hourglass, Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import {
  EMPLOYMENT_TYPES,
  INDUSTRIES,
  INTERNATIONAL_COUNTRIES,
  JOB_CATEGORIES,
} from '../data/constants';
import { PillTag, SimpleSelectField, TextField } from '../components/Common';
import type { EmployerJobListing, EmployerProfile } from '../types/models';

export function EmployerSection({
  uid,
  defaultEmail,
  defaultName,
  profile,
  jobs,
  submittedBanner,
  busy,
  onSubmitProfile,
  onPostJob,
  onCloseJob,
}: {
  uid: string;
  defaultEmail: string;
  defaultName: string;
  profile: EmployerProfile | null;
  jobs: EmployerJobListing[];
  submittedBanner: string | null;
  busy: boolean;
  onSubmitProfile: (profile: EmployerProfile) => void;
  onPostJob: (job: EmployerJobListing, onDone: () => void) => void;
  onCloseJob: (jobId: string) => void;
}) {
  const [companyName, setCompanyName] = useState(profile?.companyName || '');
  const [country, setCountry] = useState(profile?.country || 'United Kingdom');
  const [city, setCity] = useState(profile?.city || '');
  const [industry, setIndustry] = useState(profile?.industry || 'Healthcare');
  const [website, setWebsite] = useState(profile?.website || '');
  const [regNumber, setRegNumber] = useState(profile?.registrationNumber || '');
  const [contactName, setContactName] = useState(profile?.contactName || defaultName);
  const [contactEmail, setContactEmail] = useState(profile?.contactEmail || defaultEmail);
  const [contactPhone, setContactPhone] = useState(profile?.contactPhone || '');
  const [description, setDescription] = useState(profile?.description || '');

  const [showPostForm, setShowPostForm] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [jobCountry, setJobCountry] = useState(profile?.country || 'United Kingdom');
  const [jobLocation, setJobLocation] = useState('');
  const [jobCategory, setJobCategory] = useState(JOB_CATEGORIES[0]);
  const [jobType, setJobType] = useState('Full-time');
  const [jobSalary, setJobSalary] = useState('');
  const [jobVacancies, setJobVacancies] = useState('1');
  const [jobShortDesc, setJobShortDesc] = useState('');
  const [jobVisa, setJobVisa] = useState(false);
  const [jobRelocation, setJobRelocation] = useState(false);

  useEffect(() => {
    setCompanyName(profile?.companyName || '');
    setCountry(profile?.country || 'United Kingdom');
    setCity(profile?.city || '');
    setIndustry(profile?.industry || 'Healthcare');
    setWebsite(profile?.website || '');
    setRegNumber(profile?.registrationNumber || '');
    setContactName(profile?.contactName || defaultName);
    setContactEmail(profile?.contactEmail || defaultEmail);
    setContactPhone(profile?.contactPhone || '');
    setDescription(profile?.description || '');
    if (profile?.country) setJobCountry(profile.country);
  }, [profile, defaultName, defaultEmail]);

  const status = profile?.approvalStatus || 'not_submitted';

  const handleSubmitProfile = () => {
    onSubmitProfile({
      uid,
      companyName,
      country,
      city: city.trim() || null,
      industry,
      website: website.trim() || null,
      description: description.trim() || null,
      contactName: contactName.trim() || defaultName,
      contactEmail: contactEmail.trim() || defaultEmail,
      contactPhone: contactPhone.trim() || null,
      registrationNumber: regNumber.trim() || null,
      approvalStatus: 'pending',
    });
  };

  const handlePostJob = () => {
    if (!profile) return;
    const parsedVacancies = Number.parseInt(jobVacancies, 10);
    onPostJob(
      {
        employerId: uid,
        title: jobTitle,
        companyName: profile.companyName,
        destinationCountry: jobCountry,
        location: jobLocation.trim() || jobCountry,
        category: jobCategory,
        salaryLabel: jobSalary.trim() || null,
        employmentType: jobType,
        vacancies: Number.isFinite(parsedVacancies) && parsedVacancies > 0 ? parsedVacancies : 1,
        shortDescription: jobShortDesc.trim() || null,
        description: jobShortDesc.trim() || null,
        visaSponsorship: jobVisa,
        relocationAssistance: jobRelocation,
        approvalStatus: 'pending',
      },
      () => {
        setJobTitle('');
        setJobLocation('');
        setJobSalary('');
        setJobShortDesc('');
        setJobVacancies('1');
        setJobVisa(false);
        setJobRelocation(false);
        setShowPostForm(false);
      }
    );
  };

  return (
    <div className="space-y-3.5">
      {submittedBanner || status === 'pending' ? (
        <div
          data-testid="employer_under_review_banner"
          className="rounded-[20px] bg-[#FFF4E5] border border-[#F3D19E] p-4 flex items-start gap-2.5"
        >
          <Hourglass size={20} className="text-[#8A4B08] shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <h3 className="font-display text-[15px] font-bold text-[#8A4B08]">Under Review</h3>
            <p className="text-[13px] text-[#8A4B08] leading-[19px]">
              {submittedBanner ||
                'Your details have been submitted and are under review by our admin team.'}
            </p>
          </div>
        </div>
      ) : status === 'approved' ? (
        <div className="rounded-[20px] bg-[#E8F5EE] border border-[#BBF7D0] p-4 flex items-center gap-2.5">
          <BadgeCheck size={22} className="text-[#146C43] shrink-0" aria-hidden="true" />
          <div>
            <h3 className="font-display text-[14px] font-bold text-[#146C43]">Approved Employer</h3>
            <p className="text-[12px] text-[#146C43] leading-[17px]">
              Your company account is verified and ready to publish vacancies.
            </p>
          </div>
        </div>
      ) : status === 'rejected' ? (
        <div className="rounded-[20px] bg-[#FEF2F2] border border-[#FECACA] p-4">
          <p className="text-[13px] text-[#B91C1C] leading-[19px]">
            Your submission needs updates before approval. Please review your company details and resubmit.
          </p>
        </div>
      ) : null}

      <section className="rounded-[24px] bg-white border border-[#E1E8F2] p-5 space-y-2.5">
        <h2 className="font-display text-[18px] font-bold text-[#071E46]">Employer Details</h2>
        <TextField label="Company name" required value={companyName} onChange={setCompanyName} testId="employer_company_input" />
        <SimpleSelectField label="Country" value={country} options={INTERNATIONAL_COUNTRIES} onChange={setCountry} />
        <TextField label="City" value={city} onChange={setCity} />
        <SimpleSelectField label="Industry" value={industry} options={INDUSTRIES} onChange={setIndustry} />
        <TextField label="Business registration number" value={regNumber} onChange={setRegNumber} />
        <TextField label="Company website" type="url" value={website} onChange={setWebsite} placeholder="https://" />
        <TextField label="Contact person" required value={contactName} onChange={setContactName} testId="employer_contact_name_input" />
        <TextField label="Business email" type="email" required value={contactEmail} onChange={setContactEmail} />
        <TextField label="Phone number" type="tel" value={contactPhone} onChange={setContactPhone} />
        <TextField label="About your organization" multiline rows={3} value={description} onChange={setDescription} />
        <div className="pt-1">
          <button
            type="button"
            disabled={busy || companyName.trim().length < 2}
            onClick={handleSubmitProfile}
            data-testid="submit_employer_details_button"
            className="w-full min-h-[48px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[14px] font-bold px-5 py-3 transition-colors disabled:opacity-50 cursor-pointer"
          >
            {status === 'not_submitted' ? 'Submit for Review' : 'Update & Resubmit'}
          </button>
        </div>
      </section>

      {profile && status === 'approved' && (
        <div className="space-y-3 pt-1">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-[18px] font-bold text-[#071E46]">
              Your Vacancies ({jobs.length})
            </h2>
            <button
              type="button"
              onClick={() => setShowPostForm((prev) => !prev)}
              className="min-h-[42px] inline-flex items-center gap-1.5 px-4 py-2 rounded-full border border-[#C7D7EE] bg-white text-[#1250D8] hover:bg-[#EEF4FF] text-[13px] font-bold transition-colors cursor-pointer"
            >
              {!showPostForm && <Plus size={16} />}
              <span>{showPostForm ? 'Cancel' : 'Post Job'}</span>
            </button>
          </div>

          {showPostForm && (
            <section className="rounded-[24px] bg-[#F4F7FC] border border-[#DCE6F5] p-4 space-y-2.5">
              <h3 className="font-display text-[16px] font-bold text-[#071E46]">New Vacancy</h3>
              <TextField label="Job title" required value={jobTitle} onChange={setJobTitle} />
              <SimpleSelectField label="Destination Country" value={jobCountry} options={INTERNATIONAL_COUNTRIES} onChange={setJobCountry} />
              <TextField label="City / location" required value={jobLocation} onChange={setJobLocation} />
              <SimpleSelectField label="Category" value={jobCategory} options={JOB_CATEGORIES} onChange={setJobCategory} />
              <SimpleSelectField label="Employment Type" value={jobType} options={EMPLOYMENT_TYPES} onChange={setJobType} />
              <TextField label="Salary (optional)" value={jobSalary} onChange={setJobSalary} placeholder="e.g. £32,000 / year" />
              <TextField label="Vacancies" value={jobVacancies} onChange={(v) => setJobVacancies(v.replace(/\D/g, ''))} />
              <TextField label="Summary" multiline rows={3} value={jobShortDesc} onChange={setJobShortDesc} />
              <label className="flex items-center gap-2.5 text-[14px] text-[#071E46] cursor-pointer py-1">
                <input type="checkbox" checked={jobVisa} onChange={(e) => setJobVisa(e.target.checked)} className="w-4 h-4 accent-[#071E46] rounded" />
                <span>Visa sponsorship available</span>
              </label>
              <label className="flex items-center gap-2.5 text-[14px] text-[#071E46] cursor-pointer py-1">
                <input type="checkbox" checked={jobRelocation} onChange={(e) => setJobRelocation(e.target.checked)} className="w-4 h-4 accent-[#071E46] rounded" />
                <span>Relocation assistance</span>
              </label>
              <button
                type="button"
                disabled={busy || jobTitle.trim().length < 3}
                onClick={handlePostJob}
                className="w-full min-h-[48px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[14px] font-bold px-5 py-2.5 transition-colors disabled:opacity-50 cursor-pointer"
              >
                Submit Vacancy
              </button>
            </section>
          )}

          {jobs.map((job) => {
            const badgeStyle =
              job.approvalStatus === 'approved'
                ? { bg: 'bg-[#E8F5EE]', text: 'text-[#146C43]' }
                : job.approvalStatus === 'pending'
                  ? { bg: 'bg-[#EEF4FF]', text: 'text-[#1250D8]' }
                  : { bg: 'bg-[#F4F7FC]', text: 'text-[#5B6B84]' };
            const statusLabel = job.approvalStatus.charAt(0).toUpperCase() + job.approvalStatus.slice(1);
            return (
              <div
                key={job.id || job.title}
                className="rounded-[20px] bg-white border border-[#E1E8F2] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-[14px] font-bold text-[#071E46] truncate">{job.title}</p>
                  <p className="text-[12px] text-[#5B6B84] truncate">
                    {job.location} • {job.employmentType}
                  </p>
                  <PillTag text={statusLabel} bgClass={badgeStyle.bg} textClass={badgeStyle.text} />
                </div>
                {job.approvalStatus !== 'closed' && job.id && (
                  <button
                    type="button"
                    onClick={() => onCloseJob(job.id!)}
                    className="min-h-[40px] px-4 py-1.5 rounded-full border border-[#D4DFEE] text-[13px] font-bold text-[#071E46] hover:bg-[#EEF4FF] shrink-0 transition-colors cursor-pointer"
                  >
                    Close
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
