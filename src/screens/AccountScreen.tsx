import type { User } from 'firebase/auth';
import { ArrowLeftRight, Loader2, LogOut, Share2, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  APP_CONSTANTS,
  EXPERIENCE_LEVELS,
  FEE_EXEMPT_COUNTRIES,
  formatApplicationStatus,
  getFirstName,
  INTERNATIONAL_COUNTRIES,
  JOB_CATEGORIES,
} from '../data/constants';
import {
  convertUsdAmount,
  formatAmountWithCode,
  getPaymentCountryConfig,
  PAYMENT_COUNTRIES,
} from '../data/exchangeRates';
import { shareApp } from '../lib/externalActions';
import {
  FilterChipButton,
  PillTag,
  SimpleSelectField,
  TextField,
} from '../components/Common';
import { AdminSection } from './AdminSection';
import { AuthScreen } from './AuthScreen';
import { EmployerSection } from './EmployerSection';
import type {
  AccountSectionIndex,
  ApplicationRecord,
  EmployerJobListing,
  EmployerProfile,
  EmployerSubmission,
  JobAlertRecord,
  SavedOpportunity,
  SeekerProfile,
  UserAccount,
} from '../types/models';

export function AccountScreen({
  user,
  authReady = true,
  userAccount,
  isAdmin,
  accountInitialSection,
  authMode = 'signin',
  busyAction,
  seekerProfile,
  employerProfile,
  employerJobs,
  savedOpportunities,
  applications,
  jobAlerts,
  adminSubmissions,
  adminJobs,
  employerSubmittedBanner,
  onNotice,
  onSaveSeekerProfile,
  onSubmitEmployer,
  onPostEmployerJob,
  onCloseEmployerJob,
  onDeleteAlert,
  onReviewSubmission,
  onReviewJob,
  onSelectSection,
  onBackToJobs,
  onSignOut,
}: {
  user: User | null;
  authReady?: boolean;
  userAccount?: UserAccount | null;
  isAdmin: boolean;
  accountInitialSection: AccountSectionIndex;
  authMode?: 'signin' | 'register';
  busyAction: boolean;
  seekerProfile: SeekerProfile | null;
  employerProfile: EmployerProfile | null;
  employerJobs: EmployerJobListing[];
  savedOpportunities: SavedOpportunity[];
  applications: ApplicationRecord[];
  jobAlerts: JobAlertRecord[];
  adminSubmissions: EmployerSubmission[];
  adminJobs: EmployerJobListing[];
  employerSubmittedBanner: string | null;
  onNotice: (msg: string) => void;
  onSaveSeekerProfile: (profile: SeekerProfile) => void;
  onSubmitEmployer: (profile: EmployerProfile) => void;
  onPostEmployerJob: (job: EmployerJobListing, onDone: () => void) => void;
  onCloseEmployerJob: (jobId: string) => void;
  onDeleteAlert: (alertId: string) => void;
  onReviewSubmission: (employerId: string, status: 'approved' | 'rejected') => void;
  onReviewJob: (jobId: string, status: 'approved' | 'rejected') => void;
  onSelectSection: (section: AccountSectionIndex) => void;
  onBackToJobs: () => void;
  onSignOut: () => void;
}) {
  const [activeSection, setActiveSection] = useState<AccountSectionIndex>(accountInitialSection);

  useEffect(() => {
    setActiveSection(accountInitialSection);
  }, [accountInitialSection]);

  if (!authReady) {
    return (
      <div className="py-12 flex flex-col items-center justify-center gap-3 text-[#5B6B84]">
        <Loader2 size={24} className="animate-spin text-[#1250D8]" />
        <p className="text-[14px] font-medium">Checking your session…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <AuthScreen
        initialMode={authMode}
        onBackToJobs={onBackToJobs}
        isEmbedded={false}
      />
    );
  }

  const tabs: Array<{ index: AccountSectionIndex; label: string }> = [
    { index: 0, label: 'Apps' },
    { index: 1, label: 'Saved' },
    { index: 2, label: 'Profile' },
    { index: 3, label: 'FX Calc' },
    { index: 4, label: 'Employer' },
    ...(isAdmin ? [{ index: 5 as AccountSectionIndex, label: 'Admin' }] : []),
  ];

  const safeSection: AccountSectionIndex =
    activeSection === 5 && !isAdmin ? 0 : activeSection;

  const displayName =
    userAccount?.fullName ||
    seekerProfile?.fullName ||
    user.displayName ||
    getFirstName(user.email, 'Member');

  return (
    <div className="space-y-4 pb-8">
      {/* Navy-tinted Header Card */}
      <section className="rounded-[22px] bg-[#071E46] text-white p-4.5 flex items-center justify-between gap-3 shadow-[0_6px_22px_rgba(7,30,70,0.12)]">
        <div className="min-w-0">
          <h1 className="font-display text-[20px] font-bold truncate">{displayName}</h1>
          <p className="text-[12.5px] text-[#CBD5E1] truncate">{user.email}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => void shareApp(onNotice)}
            aria-label={`Share ${APP_CONSTANTS.APP_NAME}`}
            className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <Share2 size={18} />
          </button>
          <button
            type="button"
            onClick={onSignOut}
            aria-label="Sign out"
            data-testid="sign_out_button"
            className="w-10 h-10 rounded-full hover:bg-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
          >
            <LogOut size={18} />
          </button>
        </div>
      </section>

      {/* Section Chips */}
      <div className="flex gap-2 overflow-x-auto no-scrollbar pb-0.5">
        {tabs.map((tab) => (
          <FilterChipButton
            key={tab.index}
            label={tab.label}
            selected={safeSection === tab.index}
            onClick={() => {
              setActiveSection(tab.index);
              onSelectSection(tab.index);
            }}
          />
        ))}
      </div>

      {/* Section Body */}
      {safeSection === 0 && <ApplicationsSection applications={applications} />}
      {safeSection === 1 && (
        <SavedAndAlertsSection
          savedOpportunities={savedOpportunities}
          jobAlerts={jobAlerts}
          onDeleteAlert={onDeleteAlert}
        />
      )}
      {safeSection === 2 && (
        <SeekerProfileSection
          uid={user.uid}
          defaultName={userAccount?.fullName || user.displayName || ''}
          defaultEmail={user.email || ''}
          defaultPhone={userAccount?.phone || ''}
          defaultCountry={userAccount?.country || 'Kenya'}
          profile={seekerProfile}
          busy={busyAction}
          onSave={onSaveSeekerProfile}
        />
      )}
      {safeSection === 3 && <CurrencyCalculatorSection />}
      {safeSection === 4 && (
        <EmployerSection
          uid={user.uid}
          defaultEmail={user.email || ''}
          defaultName={user.displayName || ''}
          profile={employerProfile}
          jobs={employerJobs}
          submittedBanner={employerSubmittedBanner}
          busy={busyAction}
          onSubmitProfile={onSubmitEmployer}
          onPostJob={onPostEmployerJob}
          onCloseJob={onCloseEmployerJob}
        />
      )}
      {safeSection === 5 && isAdmin && (
        <AdminSection
          submissions={adminSubmissions}
          jobs={adminJobs}
          busy={busyAction}
          onReviewSubmission={onReviewSubmission}
          onReviewJob={onReviewJob}
        />
      )}
    </div>
  );
}

function ApplicationsSection({ applications }: { applications: ApplicationRecord[] }) {
  return (
    <div className="space-y-3">
      <h2 className="font-display text-[18px] font-bold text-[#071E46]">
        Submitted Applications ({applications.length})
      </h2>
      {applications.length === 0 ? (
        <EmptyAccountCard message="No applications submitted yet. Browse jobs to apply." />
      ) : (
        applications.map((app) => (
          <div
            key={app.id}
            className="rounded-[20px] bg-white border border-[#E1E8F2] p-4 space-y-1"
          >
            <p className="font-display text-[15px] font-bold text-[#071E46]">{app.title}</p>
            <p className="text-[12px] text-[#5B6B84]">
              {app.companyName} • {app.destinationCountry}
            </p>
            <div className="pt-1">
              <PillTag
                text={formatApplicationStatus(app.status)}
                bgClass="bg-[#EEF4FF]"
                textClass="text-[#1250D8]"
              />
            </div>
          </div>
        ))
      )}
    </div>
  );
}

function SavedAndAlertsSection({
  savedOpportunities,
  jobAlerts,
  onDeleteAlert,
}: {
  savedOpportunities: SavedOpportunity[];
  jobAlerts: JobAlertRecord[];
  onDeleteAlert: (alertId: string) => void;
}) {
  return (
    <div className="space-y-4">
      <div className="space-y-2.5">
        <h2 className="font-display text-[18px] font-bold text-[#071E46]">
          Saved Opportunities ({savedOpportunities.length})
        </h2>
        {savedOpportunities.length === 0 ? (
          <EmptyAccountCard message="Tap the bookmark icon on any job or scholarship to save it here." />
        ) : (
          savedOpportunities.map((saved) => (
            <div
              key={saved.id}
              className="rounded-[20px] bg-white border border-[#E1E8F2] p-3.5 space-y-0.5"
            >
              <p className="text-[14px] font-bold text-[#071E46]">{saved.title}</p>
              <p className="text-[12px] text-[#5B6B84]">
                {saved.organization} • {saved.country}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="space-y-2.5">
        <h2 className="font-display text-[18px] font-bold text-[#071E46]">
          Saved Job Alerts ({jobAlerts.length})
        </h2>
        {jobAlerts.length === 0 ? (
          <EmptyAccountCard message="Save a search on the Jobs tab to track alerts here." />
        ) : (
          jobAlerts.map((alert) => {
            const summary =
              [alert.country, alert.category, alert.query].filter(Boolean).join(' • ') ||
              'All listings';
            return (
              <div
                key={alert.id}
                className="rounded-[20px] bg-white border border-[#E1E8F2] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-bold text-[#071E46] truncate">{alert.label}</p>
                  <p className="text-[12px] text-[#5B6B84] truncate">{summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteAlert(alert.id)}
                  aria-label="Delete alert"
                  className="w-10 h-10 rounded-full hover:bg-[#FEF2F2] flex items-center justify-center text-[#5B6B84] hover:text-[#B91C1C] shrink-0 transition-colors cursor-pointer"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

function SeekerProfileSection({
  uid,
  defaultName,
  defaultEmail,
  defaultPhone,
  defaultCountry,
  profile,
  busy,
  onSave,
}: {
  uid: string;
  defaultName: string;
  defaultEmail: string;
  defaultPhone: string;
  defaultCountry: string;
  profile: SeekerProfile | null;
  busy: boolean;
  onSave: (profile: SeekerProfile) => void;
}) {
  const [fullName, setFullName] = useState(profile?.fullName || defaultName);
  const [residence, setResidence] = useState(profile?.countryOfResidence || defaultCountry || 'Kenya');
  const [phone, setPhone] = useState(profile?.phone || defaultPhone || '');
  const [category, setCategory] = useState(profile?.jobCategory || JOB_CATEGORIES[0]);
  const [preferredRole, setPreferredRole] = useState(profile?.preferredJobTitle || '');
  const [experience, setExperience] = useState(profile?.yearsExperience || EXPERIENCE_LEVELS[0]);
  const [destination, setDestination] = useState(profile?.preferredDestination || 'United Kingdom');
  const [skills, setSkills] = useState(profile?.skills || '');
  const [passportAccepted, setPassportAccepted] = useState(profile?.passportNoticeAccepted || false);

  useEffect(() => {
    setFullName(profile?.fullName || defaultName);
    setResidence(profile?.countryOfResidence || defaultCountry || 'Kenya');
    setPhone(profile?.phone || defaultPhone || '');
    setCategory(profile?.jobCategory || JOB_CATEGORIES[0]);
    setPreferredRole(profile?.preferredJobTitle || '');
    setExperience(profile?.yearsExperience || EXPERIENCE_LEVELS[0]);
    setDestination(profile?.preferredDestination || 'United Kingdom');
    setSkills(profile?.skills || '');
    setPassportAccepted(profile?.passportNoticeAccepted || false);
  }, [profile, defaultName, defaultCountry, defaultPhone]);

  return (
    <section className="rounded-[24px] bg-white border border-[#E1E8F2] p-5 space-y-2.5">
      <h2 className="font-display text-[18px] font-bold text-[#071E46]">Candidate Profile</h2>
      <TextField label="Full name" value={fullName} onChange={setFullName} />
      <SimpleSelectField label="Country of Residence" value={residence} options={INTERNATIONAL_COUNTRIES} onChange={setResidence} />
      <TextField label="Phone number" type="tel" value={phone} onChange={setPhone} />
      <SimpleSelectField label="Job Category" value={category} options={JOB_CATEGORIES} onChange={setCategory} />
      <TextField label="Preferred job title" value={preferredRole} onChange={setPreferredRole} />
      <SimpleSelectField label="Experience" value={experience} options={EXPERIENCE_LEVELS} onChange={setExperience} />
      <SimpleSelectField label="Preferred Destination" value={destination} options={INTERNATIONAL_COUNTRIES} onChange={setDestination} />
      <TextField label="Skills & qualifications" multiline rows={3} value={skills} onChange={setSkills} />
      <label className="flex items-start gap-2.5 text-[12px] text-[#5B6B84] leading-[17px] cursor-pointer py-1">
        <input
          type="checkbox"
          checked={passportAccepted}
          onChange={(e) => setPassportAccepted(e.target.checked)}
          className="w-4 h-4 mt-0.5 accent-[#071E46] rounded shrink-0"
        />
        <span>I understand passport &amp; visa approvals are issued by governments.</span>
      </label>
      <div className="pt-1">
        <button
          type="button"
          disabled={busy || !fullName.trim()}
          onClick={() =>
            onSave({
              uid,
              fullName: fullName.trim() || defaultName,
              email: defaultEmail,
              countryOfResidence: residence,
              phone: phone.trim() || null,
              jobCategory: category,
              preferredJobTitle: preferredRole.trim() || null,
              yearsExperience: experience,
              preferredDestination: destination,
              skills: skills.trim() || null,
              passportNoticeAccepted: passportAccepted,
            })
          }
          className="w-full min-h-[48px] rounded-full bg-[#071E46] hover:bg-[#0D2F6B] text-white text-[14px] font-bold px-5 py-3 transition-colors disabled:opacity-50 cursor-pointer"
        >
          Save Profile
        </button>
      </div>
    </section>
  );
}

function CurrencyCalculatorSection() {
  const [selectedCountry, setSelectedCountry] = useState(PAYMENT_COUNTRIES[0].name);
  const config = useMemo(() => getPaymentCountryConfig(selectedCountry), [selectedCountry]);
  const converted = useMemo(
    () => convertUsdAmount(APP_CONSTANTS.AGENCY_FEE_USD, config.currency),
    [config.currency]
  );
  const formatted = useMemo(
    () => formatAmountWithCode(converted, config.currency),
    [converted, config.currency]
  );
  const exempt = FEE_EXEMPT_COUNTRIES.has(config.name);

  return (
    <section className="rounded-[24px] bg-white border border-[#E1E8F2] p-5 space-y-3">
      <div className="flex items-center gap-2">
        <ArrowLeftRight size={20} className="text-[#1250D8] shrink-0" aria-hidden="true" />
        <h2 className="font-display text-[18px] font-bold text-[#071E46]">
          USD 10 Registration Fee Estimate
        </h2>
      </div>
      <SimpleSelectField
        label="Select Country"
        value={selectedCountry}
        options={PAYMENT_COUNTRIES.map((c) => c.name)}
        onChange={setSelectedCountry}
      />
      <div className={`rounded-[18px] p-4 space-y-1 ${exempt ? 'bg-[#E8F5EE]' : 'bg-[#EEF4FF]'}`}>
        <p className={`font-display text-[22px] font-extrabold ${exempt ? 'text-[#146C43]' : 'text-[#071E46]'}`}>
          {exempt ? 'Fee Exempt Region' : `${config.flag} ${formatted}`}
        </p>
        <p className="text-[12px] text-[#334666] leading-[17px]">
          {exempt
            ? `No registration fee is charged in ${config.name}.`
            : `Approx. equivalent of USD 10.00 in ${config.currency} (reference fallback rate).`}
        </p>
      </div>
      <div className="space-y-1">
        <h3 className="font-display text-[14px] font-bold text-[#071E46]">
          Supported Local Channels
        </h3>
        {config.methods.map((method) => (
          <p key={method} className="text-[13px] text-[#5B6B84]">
            • {method}
          </p>
        ))}
      </div>
      <div className="rounded-[16px] bg-[#F4F7FC] border border-[#DCE6F5] p-3">
        <p className="text-[12px] text-[#475B7A] leading-[17px]">
          Payment gateway integration note: Live M-Pesa STK Push and Flutterwave checkout require
          backend merchant credentials. Contact {APP_CONSTANTS.CONTACT_EMAIL} for manual
          verification instructions.
        </p>
      </div>
    </section>
  );
}

function EmptyAccountCard({ message }: { message: string }) {
  return (
    <div className="rounded-[20px] bg-white border border-[#E1E8F2] p-4.5">
      <p className="text-[13px] text-[#5B6B84]">{message}</p>
    </div>
  );
}
