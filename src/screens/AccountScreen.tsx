import type { User } from 'firebase/auth';
import {
  ArrowLeftRight,
  LogOut,
  Share2,
  Trash2,
  UserCircle2,
} from 'lucide-react';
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
import { signInWithGooglePopup, signOutFirebaseUser } from '../lib/firebase';
import {
  FilterChipButton,
  GoogleSignInButton,
  PillTag,
  SimpleSelectField,
  TextField,
} from '../components/Common';
import { AdminSection } from './AdminSection';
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
} from '../types/models';

export function AccountScreen({
  user,
  isAdmin,
  accountInitialSection,
  authLoading,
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
  onSetAuthLoading,
  onError,
  onNotice,
  onSaveSeekerProfile,
  onSubmitEmployer,
  onPostEmployerJob,
  onCloseEmployerJob,
  onDeleteAlert,
  onReviewSubmission,
  onReviewJob,
  onSelectSection,
}: {
  user: User | null;
  isAdmin: boolean;
  accountInitialSection: AccountSectionIndex;
  authLoading: boolean;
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
  onSetAuthLoading: (loading: boolean) => void;
  onError: (msg: string) => void;
  onNotice: (msg: string) => void;
  onSaveSeekerProfile: (profile: SeekerProfile) => void;
  onSubmitEmployer: (profile: EmployerProfile) => void;
  onPostEmployerJob: (job: EmployerJobListing, onDone: () => void) => void;
  onCloseEmployerJob: (jobId: string) => void;
  onDeleteAlert: (alertId: string) => void;
  onReviewSubmission: (employerId: string, status: 'approved' | 'rejected') => void;
  onReviewJob: (jobId: string, status: 'approved' | 'rejected') => void;
  onSelectSection: (section: AccountSectionIndex) => void;
}) {
  const [activeSection, setActiveSection] = useState<AccountSectionIndex>(accountInitialSection);

  useEffect(() => {
    setActiveSection(accountInitialSection);
  }, [accountInitialSection]);

  const handleGoogleSignIn = async () => {
    onSetAuthLoading(true);
    try {
      await signInWithGooglePopup();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Sign-in failed.');
    } finally {
      onSetAuthLoading(false);
    }
  };

  if (!user) {
    const isHirerEntry = accountInitialSection === 4;
    return (
      <div className="py-6 px-1">
        <section className="rounded-[28px] bg-white border border-[#EBE2E2] p-7 text-center flex flex-col items-center gap-3.5">
          <UserCircle2 size={56} className="text-[#A94F68]" strokeWidth={1.6} aria-hidden="true" />
          <h1 className="font-display text-[24px] font-bold text-[#242124] leading-[30px]">
            {isHirerEntry ? 'Employer Portal' : APP_CONSTANTS.APP_NAME}
          </h1>
          <p className="text-[14px] text-[#777078] leading-[21px] max-w-sm">
            {isHirerEntry
              ? 'Sign in to submit your company details.'
              : 'Sign in to save jobs, track applications, and manage your profile.'}
          </p>
          <div className="w-full pt-2">
            <GoogleSignInButton isLoading={authLoading} onClick={handleGoogleSignIn} />
          </div>
        </section>
      </div>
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

  const displayName = user.displayName || getFirstName(user.email, 'Member');

  return (
    <div className="space-y-3.5 pb-8">
      {/* Header Card */}
      <section className="rounded-[24px] bg-[#EBE2E2] p-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="font-display text-[20px] font-semibold text-[#242124] truncate">
            {displayName}
          </h1>
          <p className="text-[12px] text-[#777078] truncate">{user.email}</p>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => void shareApp(onNotice)}
            aria-label={`Share ${APP_CONSTANTS.APP_NAME}`}
            className="w-10 h-10 rounded-full hover:bg-white/50 flex items-center justify-center text-[#A94F68] transition-colors cursor-pointer"
          >
            <Share2 size={18} />
          </button>
          <button
            type="button"
            onClick={() => void signOutFirebaseUser()}
            aria-label="Sign out"
            data-testid="sign_out_button"
            className="w-10 h-10 rounded-full hover:bg-white/50 flex items-center justify-center text-[#242124] transition-colors cursor-pointer"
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
          defaultName={user.displayName || ''}
          defaultEmail={user.email || ''}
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
      <h2 className="font-display text-[18px] font-semibold text-[#242124]">
        Submitted Applications ({applications.length})
      </h2>
      {applications.length === 0 ? (
        <EmptyAccountCard message="No applications submitted yet. Browse jobs to apply." />
      ) : (
        applications.map((app) => (
          <div
            key={app.id}
            className="rounded-[20px] bg-white border border-[#EBE2E2] p-4 space-y-1"
          >
            <p className="font-display text-[15px] font-semibold text-[#242124]">{app.title}</p>
            <p className="text-[12px] text-[#777078]">
              {app.companyName} • {app.destinationCountry}
            </p>
            <div className="pt-1">
              <PillTag
                text={formatApplicationStatus(app.status)}
                bgClass="bg-[#F1DCE8]"
                textClass="text-[#A94F68]"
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
        <h2 className="font-display text-[18px] font-semibold text-[#242124]">
          Saved Opportunities ({savedOpportunities.length})
        </h2>
        {savedOpportunities.length === 0 ? (
          <EmptyAccountCard message="Tap the bookmark icon on any job or scholarship to save it here." />
        ) : (
          savedOpportunities.map((saved) => (
            <div
              key={saved.id}
              className="rounded-[20px] bg-white border border-[#EBE2E2] p-3.5 space-y-0.5"
            >
              <p className="text-[14px] font-semibold text-[#242124]">{saved.title}</p>
              <p className="text-[12px] text-[#777078]">
                {saved.organization} • {saved.country}
              </p>
            </div>
          ))
        )}
      </div>

      <div className="space-y-2.5">
        <h2 className="font-display text-[18px] font-semibold text-[#242124]">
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
                className="rounded-[20px] bg-white border border-[#EBE2E2] p-3.5 flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <p className="text-[14px] font-semibold text-[#242124] truncate">{alert.label}</p>
                  <p className="text-[12px] text-[#777078] truncate">{summary}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onDeleteAlert(alert.id)}
                  aria-label="Delete alert"
                  className="w-10 h-10 rounded-full hover:bg-[#FCF9FA] flex items-center justify-center text-[#777078] hover:text-[#B3261E] shrink-0 transition-colors cursor-pointer"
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
  profile,
  busy,
  onSave,
}: {
  uid: string;
  defaultName: string;
  defaultEmail: string;
  profile: SeekerProfile | null;
  busy: boolean;
  onSave: (profile: SeekerProfile) => void;
}) {
  const [fullName, setFullName] = useState(profile?.fullName || defaultName);
  const [residence, setResidence] = useState(profile?.countryOfResidence || 'Kenya');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [category, setCategory] = useState(profile?.jobCategory || JOB_CATEGORIES[0]);
  const [preferredRole, setPreferredRole] = useState(profile?.preferredJobTitle || '');
  const [experience, setExperience] = useState(profile?.yearsExperience || EXPERIENCE_LEVELS[0]);
  const [destination, setDestination] = useState(profile?.preferredDestination || 'United Kingdom');
  const [skills, setSkills] = useState(profile?.skills || '');
  const [passportAccepted, setPassportAccepted] = useState(profile?.passportNoticeAccepted || false);

  useEffect(() => {
    setFullName(profile?.fullName || defaultName);
    setResidence(profile?.countryOfResidence || 'Kenya');
    setPhone(profile?.phone || '');
    setCategory(profile?.jobCategory || JOB_CATEGORIES[0]);
    setPreferredRole(profile?.preferredJobTitle || '');
    setExperience(profile?.yearsExperience || EXPERIENCE_LEVELS[0]);
    setDestination(profile?.preferredDestination || 'United Kingdom');
    setSkills(profile?.skills || '');
    setPassportAccepted(profile?.passportNoticeAccepted || false);
  }, [profile, defaultName]);

  return (
    <section className="rounded-[24px] bg-white border border-[#EBE2E2] p-4.5 space-y-2.5">
      <h2 className="font-display text-[18px] font-semibold text-[#242124]">Candidate Profile</h2>
      <TextField label="Full name" value={fullName} onChange={setFullName} />
      <SimpleSelectField
        label="Country of Residence"
        value={residence}
        options={INTERNATIONAL_COUNTRIES}
        onChange={setResidence}
      />
      <TextField label="Phone number" type="tel" value={phone} onChange={setPhone} />
      <SimpleSelectField
        label="Job Category"
        value={category}
        options={JOB_CATEGORIES}
        onChange={setCategory}
      />
      <TextField
        label="Preferred job title"
        value={preferredRole}
        onChange={setPreferredRole}
      />
      <SimpleSelectField
        label="Experience"
        value={experience}
        options={EXPERIENCE_LEVELS}
        onChange={setExperience}
      />
      <SimpleSelectField
        label="Preferred Destination"
        value={destination}
        options={INTERNATIONAL_COUNTRIES}
        onChange={setDestination}
      />
      <TextField
        label="Skills & qualifications"
        multiline
        rows={3}
        value={skills}
        onChange={setSkills}
      />
      <label className="flex items-start gap-2.5 text-[12px] text-[#777078] leading-[17px] cursor-pointer py-1">
        <input
          type="checkbox"
          checked={passportAccepted}
          onChange={(e) => setPassportAccepted(e.target.checked)}
          className="w-4 h-4 mt-0.5 accent-[#A94F68] rounded shrink-0"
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
          className="w-full min-h-[50px] rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white text-[14px] font-bold px-5 py-3 transition-colors disabled:opacity-50 cursor-pointer"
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
    <section className="rounded-[24px] bg-white border border-[#EBE2E2] p-4.5 space-y-3">
      <div className="flex items-center gap-2">
        <ArrowLeftRight size={20} className="text-[#A94F68] shrink-0" aria-hidden="true" />
        <h2 className="font-display text-[18px] font-semibold text-[#242124]">
          USD 10 Registration Fee Estimate
        </h2>
      </div>
      <SimpleSelectField
        label="Select Country"
        value={selectedCountry}
        options={PAYMENT_COUNTRIES.map((c) => c.name)}
        onChange={setSelectedCountry}
      />
      <div
        className={`rounded-[18px] p-4 space-y-1 ${
          exempt ? 'bg-[#E9EED8]' : 'bg-[#F1DCE8]'
        }`}
      >
        <p
          className={`font-display text-[22px] font-bold ${
            exempt ? 'text-[#354624]' : 'text-[#A94F68]'
          }`}
        >
          {exempt ? 'Fee Exempt Region' : `${config.flag} ${formatted}`}
        </p>
        <p className="text-[12px] text-[#242124] leading-[17px]">
          {exempt
            ? `No registration fee is charged in ${config.name}.`
            : `Approx. equivalent of USD 10.00 in ${config.currency} (reference fallback rate).`}
        </p>
      </div>
      <div className="space-y-1">
        <h3 className="font-display text-[14px] font-semibold text-[#242124]">
          Supported Local Channels
        </h3>
        {config.methods.map((method) => (
          <p key={method} className="text-[13px] text-[#777078]">
            • {method}
          </p>
        ))}
      </div>
      <div className="rounded-[16px] bg-[#DDE0F2] p-3">
        <p className="text-[12px] text-[#3E456B] leading-[17px]">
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
    <div className="rounded-[20px] bg-white border border-[#EBE2E2] p-4.5">
      <p className="text-[13px] text-[#777078]">{message}</p>
    </div>
  );
}
