import React, { useEffect, useState } from 'react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  AlertCircle,
  Briefcase,
  Building2,
  Calendar,
  ExternalLink,
  Home,
  Loader2,
  LogOut,
  MessageSquare,
  PlusCircle,
  Send,
  Users,
} from 'lucide-react';
import {
  ApplicationRecord,
  ApplicationStatus,
  DESTINATION_COUNTRIES,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  EmployerProfile,
  formatApplicationStatus,
  JOB_CATEGORIES,
  JobRecord,
  MessageRecord,
} from '../types';
import { useAuth } from '../context/AuthContext';
import { db, extractSafeErrorMessage, handleFirestoreError, OperationType } from '../lib/firebase';
import { clampString, makeUniqueId } from '../lib/validation';

type EmployerTab = 'overview' | 'post' | 'jobs' | 'applications' | 'messages' | 'profile';

interface EmployerDashboardProps {
  onRefreshPublicJobs: () => Promise<void>;
}

export function EmployerDashboard({ onRefreshPublicJobs }: EmployerDashboardProps) {
  const {
    firebaseUser,
    userRecord,
    employerProfile,
    emailVerified,
    logout,
    resendVerification,
    refreshUserState,
    setLocalEmployerProfile,
  } = useAuth();

  const [tab, setTab] = useState<EmployerTab>('overview');
  const [myJobs, setMyJobs] = useState<JobRecord[]>([]);
  const [applications, setApplications] = useState<ApplicationRecord[]>([]);
  const [messages, setMessages] = useState<MessageRecord[]>([]);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Company profile state
  const [companyName, setCompanyName] = useState(employerProfile?.companyName || '');
  const [companyCountry, setCompanyCountry] = useState(employerProfile?.country || 'United Kingdom');
  const [companyCity, setCompanyCity] = useState(employerProfile?.city || '');
  const [industry, setIndustry] = useState(employerProfile?.industry || 'Healthcare and Nursing');
  const [website, setWebsite] = useState(employerProfile?.website || '');
  const [companyDesc, setCompanyDesc] = useState(employerProfile?.description || '');
  const [regNumber, setRegNumber] = useState(employerProfile?.registrationNumber || '');
  const [savingProfile, setSavingProfile] = useState(false);

  // Post a Job state
  const [title, setTitle] = useState('');
  const [destCountry, setDestCountry] = useState('United Kingdom');
  const [location, setLocation] = useState('');
  const [category, setCategory] = useState(JOB_CATEGORIES[0]);
  const [salaryMin, setSalaryMin] = useState('');
  const [salaryMax, setSalaryMax] = useState('');
  const [currency, setCurrency] = useState('GBP');
  const [employmentType, setEmploymentType] = useState(EMPLOYMENT_TYPES[0]);
  const [vacancies, setVacancies] = useState('1');
  const [experienceLevel, setExperienceLevel] = useState(EXPERIENCE_LEVELS[1]);
  const [qualifications, setQualifications] = useState('');
  const [description, setDescription] = useState('');
  const [responsibilities, setResponsibilities] = useState('');
  const [benefits, setBenefits] = useState('');
  const [deadline, setDeadline] = useState('2027-06-30');
  const [visaSponsorship, setVisaSponsorship] = useState(true);
  const [relocationAssistance, setRelocationAssistance] = useState(false);
  const [postingJob, setPostingJob] = useState(false);

  // Interview scheduling state
  const [interviewDrafts, setInterviewDrafts] = useState<Record<string, { date: string; notes: string }>>({});

  // Messaging state
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  const loadEmployerData = async () => {
    if (!firebaseUser) return;
    try {
      const [jobsSnap, appsSnap, msgSnap] = await Promise.all([
        getDocs(query(collection(db, 'jobs'), where('employerId', '==', firebaseUser.uid), limit(50))),
        getDocs(query(collection(db, 'applications'), where('employerId', '==', firebaseUser.uid), limit(100))),
        getDocs(query(collection(db, 'messages'), where('senderId', '==', firebaseUser.uid), limit(50))),
      ]);
      setMyJobs(jobsSnap.docs.map((d) => d.data() as JobRecord));
      setApplications(appsSnap.docs.map((d) => d.data() as ApplicationRecord));
      setMessages(msgSnap.docs.map((d) => d.data() as MessageRecord));
    } catch (err) {
      console.error('Error loading employer data:', err);
    }
  };

  useEffect(() => {
    void loadEmployerData();
  }, [firebaseUser?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (employerProfile) {
      setCompanyName(employerProfile.companyName);
      setCompanyCountry(employerProfile.country);
      setCompanyCity(employerProfile.city || '');
      setIndustry(employerProfile.industry);
      setWebsite(employerProfile.website || '');
      setCompanyDesc(employerProfile.description || '');
      setRegNumber(employerProfile.registrationNumber || '');
    }
  }, [employerProfile]);

  const handleSaveCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !userRecord) return;
    setError('');
    setFeedback('');
    setSavingProfile(true);
    const payload = {
      uid: firebaseUser.uid,
      companyName: clampString(companyName, 140),
      country: clampString(companyCountry, 80),
      city: clampString(companyCity, 80),
      industry: clampString(industry, 80),
      website: clampString(website, 240),
      description: clampString(companyDesc, 1500),
      contactName: clampString(userRecord.fullName, 120),
      contactEmail: clampString(userRecord.email, 160),
      contactPhone: clampString(`${userRecord.callingCode || ''} ${userRecord.phone || ''}`.trim(), 30),
      registrationNumber: clampString(regNumber, 80),
      verified: employerProfile?.verified ?? false,
      approvalStatus: employerProfile?.approvalStatus ?? 'pending',
      createdAt: employerProfile?.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    try {
      await setDoc(doc(db, 'employers', firebaseUser.uid), payload);
      setLocalEmployerProfile(payload as unknown as EmployerProfile);
      setFeedback('Company profile saved and queued for administrator verification.');
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !userRecord) return;
    setError('');
    setFeedback('');
    if (!emailVerified) {
      setError('Please verify your email address before submitting job listings.');
      return;
    }
    if (!title.trim() || !location.trim() || !description.trim()) {
      setError('Please fill in job title, location, and description.');
      return;
    }

    setPostingJob(true);
    const jobId = makeUniqueId('job');
    const minN = Number(salaryMin) || 0;
    const maxN = Number(salaryMax) || minN;
    const salaryLabel =
      minN > 0 && maxN > minN
        ? `${currency} ${minN.toLocaleString()} – ${maxN.toLocaleString()} / yr`
        : minN > 0
        ? `${currency} ${minN.toLocaleString()} / yr`
        : 'Competitive';

    const imageKey =
      category.toLowerCase().includes('health') || category.toLowerCase().includes('care')
        ? 'healthcare'
        : category.toLowerCase().includes('hospitality')
        ? 'hospitality'
        : category.toLowerCase().includes('driv') || category.toLowerCase().includes('warehouse')
        ? 'logistics'
        : category.toLowerCase().includes('it')
        ? 'technology'
        : 'healthcare';

    try {
      await setDoc(doc(db, 'jobs', jobId), {
        id: jobId,
        employerId: firebaseUser.uid,
        title: clampString(title, 140),
        companyName: clampString(companyName || userRecord.fullName, 140),
        companyDescription: clampString(companyDesc, 1200),
        destinationCountry: clampString(destCountry, 80),
        location: clampString(location, 120),
        category: clampString(category, 80),
        salaryMin: minN,
        salaryMax: maxN,
        salaryLabel: clampString(salaryLabel, 80),
        currency: clampString(currency, 10),
        employmentType: clampString(employmentType, 40),
        vacancies: Math.max(1, Math.min(500, Number(vacancies) || 1)),
        experienceLevel: clampString(experienceLevel, 60),
        qualifications: clampString(qualifications, 1200),
        shortDescription: clampString(description.slice(0, 180), 280),
        description: clampString(description, 3000),
        responsibilities: clampString(responsibilities, 2000),
        benefits: clampString(benefits, 1500),
        deadline: clampString(deadline, 30),
        visaSponsorship,
        relocationAssistance,
        verifiedEmployer: false,
        isSample: false,
        featured: false,
        approvalStatus: 'pending',
        tintKey: 'stone',
        imageKey,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setTitle('');
      setLocation('');
      setDescription('');
      setResponsibilities('');
      setQualifications('');
      setBenefits('');
      setSalaryMin('');
      setSalaryMax('');
      setFeedback('Job submitted! It will appear publicly after administrator approval.');
      await loadEmployerData();
      setTab('jobs');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `jobs/${jobId}`);
      } catch (wrapped) {
        setError(extractSafeErrorMessage(wrapped));
      }
    } finally {
      setPostingJob(false);
    }
  };

  const handleUpdateApplication = async (
    app: ApplicationRecord,
    status: ApplicationStatus,
    extra?: { interviewDate?: string; interviewNotes?: string; employerNotes?: string }
  ) => {
    setError('');
    try {
      await updateDoc(doc(db, 'applications', app.id), {
        status,
        ...(extra?.interviewDate !== undefined ? { interviewDate: clampString(extra.interviewDate, 80) } : {}),
        ...(extra?.interviewNotes !== undefined ? { interviewNotes: clampString(extra.interviewNotes, 600) } : {}),
        ...(extra?.employerNotes !== undefined ? { employerNotes: clampString(extra.employerNotes, 1000) } : {}),
        updatedAt: serverTimestamp(),
      });
      setFeedback(`Updated ${app.seekerName} to ${formatApplicationStatus(status)}.`);
      await loadEmployerData();
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const handleCloseJob = async (job: JobRecord) => {
    try {
      await updateDoc(doc(db, 'jobs', job.id), {
        approvalStatus: 'closed',
        updatedAt: serverTimestamp(),
      });
      await loadEmployerData();
      await onRefreshPublicJobs();
      setFeedback(`Closed listing "${job.title}".`);
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !userRecord || !msgSubject.trim() || !msgBody.trim()) return;
    setSendingMsg(true);
    const msgId = makeUniqueId('msg');
    try {
      await setDoc(doc(db, 'messages', msgId), {
        id: msgId,
        senderId: firebaseUser.uid,
        senderName: clampString(companyName || userRecord.fullName, 120),
        senderEmail: clampString(userRecord.email, 160),
        senderPhone: clampString(`${userRecord.callingCode || ''} ${userRecord.phone || ''}`.trim(), 30),
        senderRole: 'employer',
        recipientId: 'admin',
        subject: clampString(msgSubject, 180),
        body: clampString(msgBody, 3000),
        read: false,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setMsgSubject('');
      setMsgBody('');
      setFeedback('Message sent to Terralink Careers administrators.');
      await loadEmployerData();
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    } finally {
      setSendingMsg(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5F5] pb-24 md:pb-12">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className="font-display text-lg font-bold text-[#242124] whitespace-nowrap cursor-pointer"
          >
            Terralink Hiring
          </button>

          <nav className="hidden md:flex items-center gap-5 text-sm font-medium text-[#777078]">
            {(
              [
                ['overview', 'Overview'],
                ['post', 'Post a Job'],
                ['jobs', 'My Jobs'],
                ['applications', 'Candidates'],
                ['messages', 'Messages'],
                ['profile', 'Company Profile'],
              ] as [EmployerTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={`whitespace-nowrap cursor-pointer ${
                  tab === key ? 'text-[#A94F68] font-semibold' : 'hover:text-[#242124]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          <button
            type="button"
            onClick={() => void logout()}
            className="inline-flex items-center gap-2 rounded-full border border-[#EBE2E2] px-4 py-2 text-xs font-semibold text-[#554F56] hover:bg-[#FCF9FA] cursor-pointer whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {!emailVerified && (
          <div className="bg-[#FDF2F4] border border-[#F0CCD6] rounded-[22px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#8D3E54]">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <span>Verify your email address before publishing job postings.</span>
            </div>
            <div className="flex items-center gap-2">
              <button type="button" onClick={() => void resendVerification()} className="rounded-full bg-white border border-[#D9BFC2] px-4 py-2 text-xs font-semibold cursor-pointer">
                Resend
              </button>
              <button type="button" onClick={() => void refreshUserState()} className="rounded-full bg-[#A94F68] text-white px-4 py-2 text-xs font-semibold cursor-pointer">
                Refresh
              </button>
            </div>
          </div>
        )}

        {feedback && <div className="bg-[#E9EED8] rounded-2xl px-4 py-3 text-sm text-[#354624]">{feedback}</div>}
        {error && <div className="bg-[#FDF2F4] border border-[#F0CCD6] rounded-2xl px-4 py-3 text-sm text-[#8D3E54]">{error}</div>}

        {tab === 'overview' && (
          <div className="space-y-6">
            <section className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-[#A94F68]">Employer Dashboard</p>
                <h1 className="font-display text-3xl font-bold text-[#242124] mt-1">
                  {employerProfile?.companyName || userRecord?.fullName}
                </h1>
                <p className="text-sm text-[#5E575D] mt-1">
                  Verification status: <strong className="capitalize">{employerProfile?.verified ? 'Verified' : employerProfile?.approvalStatus || 'Pending review'}</strong>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTab('post')}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-6 py-3 cursor-pointer whitespace-nowrap"
              >
                <PlusCircle className="w-4 h-4" />
                Post a Job
              </button>
            </section>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="My Job Listings" value={myJobs.length} tint="bg-[#F1DCE8]" />
              <StatCard label="Approved Jobs" value={myJobs.filter((j) => j.approvalStatus === 'approved').length} tint="bg-[#E9EED8]" />
              <StatCard label="Applications Received" value={applications.length} tint="bg-[#DDE0F2]" />
              <StatCard label="Shortlisted" value={applications.filter((a) => a.status === 'shortlisted' || a.status === 'interview_scheduled').length} tint="bg-[#ECE3DF]" />
            </div>
          </div>
        )}

        {tab === 'post' && (
          <form onSubmit={handlePostJob} className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 sm:p-8 space-y-5">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#242124]">Post a Job Opportunity</h2>
              <p className="text-sm text-[#777078] mt-1">New listings are reviewed by an administrator before appearing publicly.</p>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Job title *" value={title} onChange={setTitle} placeholder="e.g., Senior Registered Nurse" required />
              <Input label="Company name *" value={companyName} onChange={setCompanyName} placeholder="Your company name" required />
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124]">Destination country *</label>
                <select value={destCountry} onChange={(e) => setDestCountry(e.target.value)} className={inputCls}>
                  {DESTINATION_COUNTRIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <Input label="Job location (City) *" value={location} onChange={setLocation} placeholder="e.g., Manchester, UK" required />
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124]">Job category *</label>
                <select value={category} onChange={(e) => setCategory(e.target.value)} className={inputCls}>
                  {JOB_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124]">Employment type *</label>
                <select value={employmentType} onChange={(e) => setEmploymentType(e.target.value)} className={inputCls}>
                  {EMPLOYMENT_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <Input label="Currency" value={currency} onChange={setCurrency} placeholder="GBP" />
                <Input label="Min salary" type="number" value={salaryMin} onChange={setSalaryMin} placeholder="30000" />
                <Input label="Max salary" type="number" value={salaryMax} onChange={setSalaryMax} placeholder="42000" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <Input label="Vacancies *" type="number" value={vacancies} onChange={setVacancies} required />
                <Input label="Deadline *" type="date" value={deadline} onChange={setDeadline} required />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124]">Experience level *</label>
                <select value={experienceLevel} onChange={(e) => setExperienceLevel(e.target.value)} className={inputCls}>
                  {EXPERIENCE_LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div className="flex flex-col justify-end gap-2 pb-1">
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#242124] cursor-pointer">
                  <input type="checkbox" checked={visaSponsorship} onChange={(e) => setVisaSponsorship(e.target.checked)} className="accent-[#A94F68]" />
                  Visa sponsorship available
                </label>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-[#242124] cursor-pointer">
                  <input type="checkbox" checked={relocationAssistance} onChange={(e) => setRelocationAssistance(e.target.checked)} className="accent-[#A94F68]" />
                  Relocation assistance available
                </label>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#242124]">Job description *</label>
              <textarea rows={4} required maxLength={3000} value={description} onChange={(e) => setDescription(e.target.value)} className={textareaCls} />
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124]">Responsibilities</label>
                <textarea rows={3} maxLength={2000} value={responsibilities} onChange={(e) => setResponsibilities(e.target.value)} className={textareaCls} />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-[#242124]">Required qualifications</label>
                <textarea rows={3} maxLength={1200} value={qualifications} onChange={(e) => setQualifications(e.target.value)} className={textareaCls} />
              </div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#242124]">Benefits</label>
              <textarea rows={2} maxLength={1500} value={benefits} onChange={(e) => setBenefits(e.target.value)} className={textareaCls} />
            </div>

            <button
              type="submit"
              disabled={postingJob}
              className="inline-flex items-center gap-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm px-8 py-3.5 cursor-pointer disabled:opacity-60"
            >
              {postingJob && <Loader2 className="w-4 h-4 animate-spin" />}
              Publish Job
            </button>
          </form>
        )}

        {tab === 'jobs' && (
          <section className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-[#242124]">My Jobs</h2>
              <button type="button" onClick={() => setTab('post')} className="text-sm font-semibold text-[#A94F68] cursor-pointer">
                + New Job
              </button>
            </div>
            {myJobs.length === 0 ? (
              <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center text-sm text-[#777078]">
                No jobs submitted yet.
              </div>
            ) : (
              <div className="grid gap-4">
                {myJobs.map((job) => (
                  <article key={job.id} className="bg-white rounded-[22px] border border-[#EBE2E2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <p className="text-xs text-[#777078]">
                        {job.destinationCountry}
                        <span aria-hidden="true"> · </span>
                        {job.category}
                        <span aria-hidden="true"> · </span>
                        <span className="capitalize font-semibold text-[#A94F68]">{job.approvalStatus}</span>
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#242124]">{job.title}</h3>
                      <p className="text-xs text-[#554F56] tabular-nums">{job.salaryLabel} · Deadline {job.deadline}</p>
                    </div>
                    {job.approvalStatus !== 'closed' && (
                      <button
                        type="button"
                        onClick={() => void handleCloseJob(job)}
                        className="rounded-full border border-[#DDD4D4] px-4 py-2 text-xs font-semibold text-[#554F56] hover:bg-[#F7F5F5] cursor-pointer"
                      >
                        Close Listing
                      </button>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {tab === 'applications' && (
          <section className="space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#242124]">Applications &amp; Candidates</h2>
            {applications.length === 0 ? (
              <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center text-sm text-[#777078]">
                Applications submitted to your approved job listings will appear here.
              </div>
            ) : (
              <div className="grid gap-4">
                {applications.map((app) => {
                  const draft = interviewDrafts[app.id] || { date: app.interviewDate || '', notes: app.interviewNotes || '' };
                  return (
                    <article key={app.id} className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 space-y-4">
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-xs text-[#777078]">
                            For: <strong className="text-[#242124]">{app.jobTitle}</strong>
                            <span aria-hidden="true"> · </span>
                            {app.seekerCountry}
                          </p>
                          <h3 className="font-display text-lg font-semibold text-[#242124]">{app.seekerName}</h3>
                          <p className="text-xs text-[#554F56]">
                            {app.seekerJobTitle || 'Candidate'} {app.yearsExperience ? `· ${app.yearsExperience}` : ''} · {app.seekerEmail}
                          </p>
                          {app.coverNote && <p className="text-sm text-[#4A454B] pt-1">{app.coverNote}</p>}
                          {app.cvUrl && (
                            <a
                              href={app.cvUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[#A94F68] hover:underline pt-1"
                            >
                              Download CV ({app.cvFileName || 'file'})
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                        <span className="text-xs font-semibold text-[#A94F68] bg-[#F1DCE8] px-3.5 py-1.5 rounded-full whitespace-nowrap">
                          {formatApplicationStatus(app.status)}
                        </span>
                      </div>

                      {app.status !== 'rejected' && (
                        <div className="pt-3 border-t border-[#F2ECEB] grid sm:grid-cols-12 gap-3 items-end">
                          <div className="sm:col-span-4 space-y-1">
                            <label className="text-[11px] font-semibold text-[#777078] inline-flex items-center gap-1">
                              <Calendar className="w-3 h-3" /> Interview date/time
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., 2027-02-10 14:00 GMT"
                              value={draft.date}
                              onChange={(e) =>
                                setInterviewDrafts((prev) => ({
                                  ...prev,
                                  [app.id]: { ...draft, date: e.target.value },
                                }))
                              }
                              className="w-full h-9 rounded-xl bg-[#F7F5F5] px-3 text-xs outline-none"
                            />
                          </div>
                          <div className="sm:col-span-8 flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => void handleUpdateApplication(app, 'shortlisted')}
                              className="rounded-full bg-[#E9EED8] text-[#354624] text-xs font-semibold px-4 py-2 cursor-pointer"
                            >
                              Shortlist
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                void handleUpdateApplication(app, 'interview_scheduled', {
                                  interviewDate: draft.date,
                                  interviewNotes: draft.notes,
                                })
                              }
                              className="rounded-full bg-[#DDE0F2] text-[#2F365B] text-xs font-semibold px-4 py-2 cursor-pointer"
                            >
                              Schedule Interview
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleUpdateApplication(app, 'offer_extended')}
                              className="rounded-full bg-[#A94F68] text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                            >
                              Extend Offer
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleUpdateApplication(app, 'rejected')}
                              className="rounded-full border border-[#DDD4D4] text-[#777078] text-xs font-semibold px-4 py-2 cursor-pointer"
                            >
                              Reject
                            </button>
                          </div>
                        </div>
                      )}
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {tab === 'profile' && (
          <form onSubmit={handleSaveCompany} className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 sm:p-8 space-y-4">
            <h2 className="font-display text-2xl font-bold text-[#242124]">Company Profile</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <Input label="Company name *" value={companyName} onChange={setCompanyName} required />
              <Input label="Country *" value={companyCountry} onChange={setCompanyCountry} required />
              <Input label="City" value={companyCity} onChange={setCompanyCity} />
              <Input label="Industry *" value={industry} onChange={setIndustry} required />
              <Input label="Website" value={website} onChange={setWebsite} placeholder="https://..." />
              <Input label="Registration / license number" value={regNumber} onChange={setRegNumber} />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-[#242124]">Company description</label>
              <textarea rows={4} maxLength={1500} value={companyDesc} onChange={(e) => setCompanyDesc(e.target.value)} className={textareaCls} />
            </div>
            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-7 py-3 cursor-pointer"
            >
              {savingProfile ? 'Saving...' : 'Save Company Profile'}
            </button>
          </form>
        )}

        {tab === 'messages' && (
          <div className="grid lg:grid-cols-12 gap-6 items-start">
            <form onSubmit={handleSendMessage} className="lg:col-span-5 bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#242124]">Message Administrators</h2>
              <Input label="Subject" value={msgSubject} onChange={setMsgSubject} required />
              <textarea rows={4} required maxLength={3000} value={msgBody} onChange={(e) => setMsgBody(e.target.value)} placeholder="Write your message..." className={textareaCls} />
              <button type="submit" disabled={sendingMsg} className="w-full h-11 rounded-full bg-[#A94F68] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer">
                <Send className="w-4 h-4" />
                {sendingMsg ? 'Sending...' : 'Send Message'}
              </button>
            </form>
            <div className="lg:col-span-7 bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-3">
              <h3 className="font-display text-lg font-semibold text-[#242124]">Sent Messages</h3>
              {messages.length === 0 ? (
                <p className="text-sm text-[#777078]">No messages yet.</p>
              ) : (
                messages.map((m) => (
                  <div key={m.id} className="rounded-2xl bg-[#F7F5F5] p-4 space-y-1.5">
                    <p className="font-semibold text-sm text-[#242124]">{m.subject}</p>
                    <p className="text-sm text-[#554F56]">{m.body}</p>
                    {m.adminReply && (
                      <p className="text-xs bg-white rounded-xl p-3 border border-[#EBE2E2] text-[#242124]">
                        <strong className="text-[#A94F68]">Admin reply:</strong> {m.adminReply}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#EBE2E2] grid grid-cols-5 h-16 pb-safe">
        {(
          [
            ['overview', 'Home', Home],
            ['jobs', 'My Jobs', Briefcase],
            ['applications', 'Candidates', Users],
            ['messages', 'Messages', MessageSquare],
            ['profile', 'Profile', Building2],
          ] as [EmployerTab, string, React.ElementType][]
        ).map(([key, label, Icon]) => (
          <button
            key={key}
            type="button"
            onClick={() => setTab(key)}
            className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
              tab === key ? 'text-[#A94F68]' : 'text-[#242124]'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[10px] font-semibold tracking-tight">{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}

const inputCls =
  'w-full h-11 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm text-[#242124] outline-none';
const textareaCls =
  'w-full rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white p-3.5 text-sm text-[#242124] outline-none';

function Input({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
  required = false,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-xs font-semibold text-[#242124]">{label}</label>
      <input
        type={type}
        required={required}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />
    </div>
  );
}

function StatCard({ label, value, tint }: { label: string; value: number; tint: string }) {
  return (
    <div className={`${tint} rounded-[22px] p-5 space-y-1`}>
      <p className="text-xs font-semibold text-[#5E575D]">{label}</p>
      <p className="font-display text-3xl font-bold text-[#242124] tabular-nums">{value}</p>
    </div>
  );
}
