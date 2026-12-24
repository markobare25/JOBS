import React, { useCallback, useEffect, useState } from 'react';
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
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import {
  AlertCircle,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  FileUp,
  LayoutDashboard,
  Loader2,
  LogOut,
  MessageSquare,
  Pencil,
  PlusCircle,
  Send,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  ApplicationRecord,
  ApplicationStatus,
  CompanyVerificationRecord,
  EMPLOYMENT_TYPES,
  EXPERIENCE_LEVELS,
  formatApplicationStatus,
  getFirstName,
  INDUSTRIES,
  INTERNATIONAL_COUNTRIES,
  JOB_CATEGORIES,
  JobRecord,
  MessageRecord,
} from '../types';
import { useAuth } from '../context/AuthContext';
import { db, extractSafeErrorMessage, handleFirestoreError, OperationType, storage } from '../lib/firebase';
import { notifyTelegramApplicant } from '../lib/api';
import { clampString, makeUniqueId } from '../lib/validation';

type EmployerTab =
  | 'overview'
  | 'company'
  | 'verification'
  | 'post_job'
  | 'listings'
  | 'applications'
  | 'messages'
  | 'settings';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_VERIF_MIME = ['application/pdf', 'image/jpeg', 'image/png'];

const NAV_ITEMS: { key: EmployerTab; label: string; icon: React.ElementType }[] = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'company', label: 'My Company', icon: Building2 },
  { key: 'verification', label: 'Verification Status', icon: ShieldCheck },
  { key: 'post_job', label: 'Post a Job', icon: PlusCircle },
  { key: 'listings', label: 'My Job Listings', icon: Briefcase },
  { key: 'applications', label: 'Applications Received', icon: FileText },
  { key: 'messages', label: 'Messages', icon: MessageSquare },
  { key: 'settings', label: 'Settings', icon: Settings },
];

export function EmployerDashboard({ onJobsChanged }: { onJobsChanged?: () => Promise<void> }) {
  const {
    firebaseUser,
    userRecord,
    employerProfile,
    emailVerified,
    logout,
    resendVerification,
    sendResetEmail,
    refreshUserState,
  } = useAuth();

  const [tab, setTab] = useState<EmployerTab>('overview');
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  // Strictly employer-isolated datasets
  const [myJobs, setMyJobs] = useState<JobRecord[]>([]);
  const [myApps, setMyApps] = useState<ApplicationRecord[]>([]);
  const [myMessages, setMyMessages] = useState<MessageRecord[]>([]);
  const [verification, setVerification] = useState<CompanyVerificationRecord | null>(null);
  const [verificationSubmittedScreen, setVerificationSubmittedScreen] = useState(false);

  // Company profile form
  const [compName, setCompName] = useState(employerProfile?.companyName || '');
  const [compCountry, setCompCountry] = useState(employerProfile?.country || '');
  const [compCity, setCompCity] = useState(employerProfile?.city || '');
  const [compAddress, setCompAddress] = useState(employerProfile?.physicalAddress || '');
  const [compIndustry, setCompIndustry] = useState(employerProfile?.industry || INDUSTRIES[0]);
  const [compWebsite, setCompWebsite] = useState(employerProfile?.website || '');
  const [compDescription, setCompDescription] = useState(employerProfile?.description || '');
  const [compContactName, setCompContactName] = useState(employerProfile?.contactName || '');
  const [compContactPosition, setCompContactPosition] = useState(employerProfile?.contactPosition || '');
  const [compContactPhone, setCompContactPhone] = useState(employerProfile?.contactPhone || '');
  const [savingCompany, setSavingCompany] = useState(false);

  // Verification submission form
  const [vCompanyName, setVCompanyName] = useState(employerProfile?.companyName || '');
  const [vCountry, setVCountry] = useState(employerProfile?.country || '');
  const [vRegNumber, setVRegNumber] = useState(employerProfile?.registrationNumber || '');
  const [vLicenseNumber, setVLicenseNumber] = useState(employerProfile?.businessLicenseNumber || '');
  const [vAddress, setVAddress] = useState(employerProfile?.physicalAddress || '');
  const [vWebsite, setVWebsite] = useState(employerProfile?.website || '');
  const [vEmail, setVEmail] = useState(employerProfile?.contactEmail || '');
  const [vContactPerson, setVContactPerson] = useState(employerProfile?.contactName || '');
  const [vContactPosition, setVContactPosition] = useState(employerProfile?.contactPosition || '');
  const [vPhone, setVPhone] = useState(employerProfile?.contactPhone || '');
  const [regCertMeta, setRegCertMeta] = useState<{ name: string; url: string }>({ name: '', url: '' });
  const [licenseMeta, setLicenseMeta] = useState<{ name: string; url: string }>({ name: '', url: '' });
  const [otherDocMeta, setOtherDocMeta] = useState<{ name: string; url: string }>({ name: '', url: '' });
  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);
  const [submittingVerif, setSubmittingVerif] = useState(false);

  // Post a Job form
  const [jTitle, setJTitle] = useState('');
  const [jCategory, setJCategory] = useState(JOB_CATEGORIES[0]);
  const [jIndustry, setJIndustry] = useState(employerProfile?.industry || INDUSTRIES[0]);
  const [jCountry, setJCountry] = useState(employerProfile?.country || '');
  const [jCity, setJCity] = useState('');
  const [jVacancies, setJVacancies] = useState(1);
  const [jSalaryLabel, setJSalaryLabel] = useState('');
  const [jCurrency, setJCurrency] = useState('USD');
  const [jEmpType, setJEmpType] = useState('Full-time');
  const [jExpLevel, setJExpLevel] = useState(EXPERIENCE_LEVELS[2]);
  const [jWorkMode, setJWorkMode] = useState<'on-site' | 'remote' | 'hybrid'>('on-site');
  const [jDeadline, setJDeadline] = useState('');
  const [jQuals, setJQuals] = useState('');
  const [jReqDocs, setJReqDocs] = useState('');
  const [jDescription, setJDescription] = useState('');
  const [jResponsibilities, setJResponsibilities] = useState('');
  const [jBenefits, setJBenefits] = useState('');
  const [jVisa, setJVisa] = useState(false);
  const [jRelocation, setJRelocation] = useState(false);
  const [postingJob, setPostingJob] = useState(false);

  // Messages
  const [msgSubject, setMsgSubject] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [sendingMsg, setSendingMsg] = useState(false);

  // Edit Job modal state
  const [editingJob, setEditingJob] = useState<JobRecord | null>(null);
  const [eTitle, setETitle] = useState('');
  const [eCategory, setECategory] = useState(JOB_CATEGORIES[0]);
  const [eIndustry, setEIndustry] = useState(INDUSTRIES[0]);
  const [eCountry, setECountry] = useState('');
  const [eCity, setECity] = useState('');
  const [eVacancies, setEVacancies] = useState(1);
  const [eSalaryLabel, setESalaryLabel] = useState('');
  const [eCurrency, setECurrency] = useState('USD');
  const [eEmpType, setEEmpType] = useState('Full-time');
  const [eExpLevel, setEExpLevel] = useState(EXPERIENCE_LEVELS[2]);
  const [eWorkMode, setEWorkMode] = useState<'on-site' | 'remote' | 'hybrid'>('on-site');
  const [eDeadline, setEDeadline] = useState('');
  const [eQuals, setEQuals] = useState('');
  const [eReqDocs, setEReqDocs] = useState('');
  const [eDescription, setEDescription] = useState('');
  const [eResponsibilities, setEResponsibilities] = useState('');
  const [eBenefits, setEBenefits] = useState('');
  const [eVisa, setEVisa] = useState(false);
  const [eRelocation, setERelocation] = useState(false);
  const [savingEditJob, setSavingEditJob] = useState(false);

  // Interview scheduling / notes editor state
  const [editingAppId, setEditingAppId] = useState<string | null>(null);
  const [draftInterviewDate, setDraftInterviewDate] = useState('');
  const [draftInterviewNotes, setDraftInterviewNotes] = useState('');
  const [draftEmployerNotes, setDraftEmployerNotes] = useState('');
  const [savingAppDetails, setSavingAppDetails] = useState(false);

  // Direct message to applicant modal state
  const [msgTargetApp, setMsgTargetApp] = useState<ApplicationRecord | null>(null);
  const [appMsgSubject, setAppMsgSubject] = useState('');
  const [appMsgBody, setAppMsgBody] = useState('');
  const [sendingAppMsg, setSendingAppMsg] = useState(false);

  const isApproved = employerProfile?.approvalStatus === 'approved';
  const approvalStatus = employerProfile?.approvalStatus || 'not_submitted';
  const firstName = getFirstName(userRecord?.fullName, 'Employer');

  const loadEmployerData = useCallback(async () => {
    if (!firebaseUser) return;
    const uid = firebaseUser.uid;
    try {
      const [jobsSnap, appsSnap, sentSnap, recvSnap, verSnap] = await Promise.all([
        getDocs(query(collection(db, 'jobs'), where('employerId', '==', uid), limit(50))),
        getDocs(query(collection(db, 'applications'), where('employerId', '==', uid), limit(100))),
        getDocs(query(collection(db, 'messages'), where('senderId', '==', uid), limit(40))),
        getDocs(query(collection(db, 'messages'), where('recipientId', '==', uid), limit(40))),
        getDocs(query(collection(db, 'company_verifications'), where('employerId', '==', uid), limit(5))),
      ]);
      setMyJobs(jobsSnap.docs.map((d) => d.data() as JobRecord));
      setMyApps(appsSnap.docs.map((d) => d.data() as ApplicationRecord));

      const combinedMsgs = [
        ...sentSnap.docs.map((d) => d.data() as MessageRecord),
        ...recvSnap.docs.map((d) => d.data() as MessageRecord),
      ];
      const uniqueMsgs = Array.from(new Map(combinedMsgs.map((m) => [m.id, m])).values());
      setMyMessages(uniqueMsgs);

      if (!verSnap.empty) {
        const latestVer = verSnap.docs[0].data() as CompanyVerificationRecord;
        setVerification(latestVer);
        setVCompanyName(latestVer.registeredCompanyName);
        setVCountry(latestVer.countryOfRegistration);
        setVRegNumber(latestVer.registrationNumber);
        setVLicenseNumber(latestVer.businessLicenseNumber);
        setVAddress(latestVer.physicalAddress);
        setVWebsite(latestVer.website || '');
        setVEmail(latestVer.officialBusinessEmail);
        setVContactPerson(latestVer.contactPerson);
        setVContactPosition(latestVer.contactPosition);
        setVPhone(latestVer.businessPhone);
        setRegCertMeta({ name: latestVer.registrationCertFileName || '', url: latestVer.registrationCertUrl || '' });
        setLicenseMeta({ name: latestVer.businessLicenseFileName || '', url: latestVer.businessLicenseUrl || '' });
        setOtherDocMeta({ name: latestVer.otherDocFileName || '', url: latestVer.otherDocUrl || '' });
      }
    } catch (err) {
      console.error('Error loading employer workspace:', err);
    }
  }, [firebaseUser]);

  useEffect(() => {
    void loadEmployerData();
  }, [loadEmployerData]);

  useEffect(() => {
    if (!employerProfile) return;
    setCompName(employerProfile.companyName);
    setCompCountry(employerProfile.country);
    setCompCity(employerProfile.city || '');
    setCompAddress(employerProfile.physicalAddress || '');
    setCompIndustry(employerProfile.industry || INDUSTRIES[0]);
    setCompWebsite(employerProfile.website || '');
    setCompDescription(employerProfile.description || '');
    setCompContactName(employerProfile.contactName);
    setCompContactPosition(employerProfile.contactPosition || '');
    setCompContactPhone(employerProfile.contactPhone || '');
  }, [employerProfile]);

  const handleSaveCompanyProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setError('');
    setFeedback('');
    setSavingCompany(true);
    try {
      await updateDoc(doc(db, 'employers', firebaseUser.uid), {
        companyName: clampString(compName, 140),
        country: clampString(compCountry, 80),
        city: clampString(compCity, 80),
        physicalAddress: clampString(compAddress, 280),
        industry: clampString(compIndustry, 80),
        website: clampString(compWebsite, 240),
        description: clampString(compDescription, 1500),
        contactName: clampString(compContactName, 120),
        contactPosition: clampString(compContactPosition, 100),
        contactPhone: clampString(compContactPhone, 30),
        updatedAt: serverTimestamp(),
      });
      await refreshUserState();
      setFeedback('Company profile saved.');
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    } finally {
      setSavingCompany(false);
    }
  };

  const handleUploadVerificationDoc = async (
    file: File | undefined,
    docType: 'company_registration' | 'business_license' | 'business_other'
  ) => {
    if (!file || !firebaseUser) return;
    setError('');
    if (file.size > MAX_UPLOAD_BYTES) {
      setError('File exceeds 5 MB limit.');
      return;
    }
    if (file.type && !ALLOWED_VERIF_MIME.includes(file.type)) {
      setError('Only PDF, JPG, and PNG files are allowed for verification documents.');
      return;
    }

    setUploadingDoc(docType);
    const docId = makeUniqueId('vdoc');
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 140);
    const storagePath = `employers/${firebaseUser.uid}/verification/${docId}_${safeName}`;
    let downloadUrl = '';
    try {
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, file, { contentType: file.type || 'application/octet-stream' });
      downloadUrl = await getDownloadURL(storageRef);
    } catch {
      downloadUrl = '';
    }

    try {
      await setDoc(doc(db, 'documents', docId), {
        id: docId,
        ownerId: firebaseUser.uid,
        ownerName: clampString(vCompanyName || employerProfile?.companyName || 'Employer', 120),
        docType,
        fileName: clampString(file.name, 200),
        mimeType: clampString(file.type || 'application/octet-stream', 100),
        sizeBytes: file.size,
        storagePath: downloadUrl ? storagePath : '',
        downloadUrl,
        status: 'uploaded',
        createdAt: serverTimestamp(),
      });

      if (docType === 'company_registration') setRegCertMeta({ name: file.name, url: downloadUrl });
      if (docType === 'business_license') setLicenseMeta({ name: file.name, url: downloadUrl });
      if (docType === 'business_other') setOtherDocMeta({ name: file.name, url: downloadUrl });
      setFeedback(
        downloadUrl
          ? `Uploaded verification file: ${file.name}`
          : `Saved document reference: ${file.name} (enable Firebase Storage to retain binary file).`
      );
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    } finally {
      setUploadingDoc(null);
    }
  };

  const handleSubmitVerification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    setError('');
    setFeedback('');

    if (
      !vCompanyName.trim() ||
      !vCountry.trim() ||
      !vRegNumber.trim() ||
      !vLicenseNumber.trim() ||
      !vAddress.trim() ||
      !vEmail.trim() ||
      !vContactPerson.trim() ||
      !vContactPosition.trim() ||
      !vPhone.trim()
    ) {
      setError('Please complete all required company verification fields.');
      return;
    }

    setSubmittingVerif(true);
    const verId = verification?.id || `ver_${firebaseUser.uid}`;
    const verPayload = {
      id: verId,
      employerId: firebaseUser.uid,
      registeredCompanyName: clampString(vCompanyName, 140),
      countryOfRegistration: clampString(vCountry, 80),
      registrationNumber: clampString(vRegNumber, 80),
      businessLicenseNumber: clampString(vLicenseNumber, 80),
      physicalAddress: clampString(vAddress, 280),
      website: clampString(vWebsite, 240),
      officialBusinessEmail: clampString(vEmail.toLowerCase(), 160),
      contactPerson: clampString(vContactPerson, 120),
      contactPosition: clampString(vContactPosition, 100),
      businessPhone: clampString(vPhone, 30),
      registrationCertFileName: clampString(regCertMeta.name, 200),
      registrationCertUrl: clampString(regCertMeta.url, 600),
      businessLicenseFileName: clampString(licenseMeta.name, 200),
      businessLicenseUrl: clampString(licenseMeta.url, 600),
      otherDocFileName: clampString(otherDocMeta.name, 200),
      otherDocUrl: clampString(otherDocMeta.url, 600),
      status: 'pending' as const,
      updatedAt: serverTimestamp(),
    };

    try {
      if (verification) {
        await updateDoc(doc(db, 'company_verifications', verId), {
          registeredCompanyName: verPayload.registeredCompanyName,
          countryOfRegistration: verPayload.countryOfRegistration,
          registrationNumber: verPayload.registrationNumber,
          businessLicenseNumber: verPayload.businessLicenseNumber,
          physicalAddress: verPayload.physicalAddress,
          website: verPayload.website,
          officialBusinessEmail: verPayload.officialBusinessEmail,
          contactPerson: verPayload.contactPerson,
          contactPosition: verPayload.contactPosition,
          businessPhone: verPayload.businessPhone,
          registrationCertFileName: verPayload.registrationCertFileName,
          registrationCertUrl: verPayload.registrationCertUrl,
          businessLicenseFileName: verPayload.businessLicenseFileName,
          businessLicenseUrl: verPayload.businessLicenseUrl,
          otherDocFileName: verPayload.otherDocFileName,
          otherDocUrl: verPayload.otherDocUrl,
          status: 'pending',
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'company_verifications', verId), {
          ...verPayload,
          createdAt: serverTimestamp(),
        });
      }

      await updateDoc(doc(db, 'employers', firebaseUser.uid), {
        companyName: verPayload.registeredCompanyName,
        country: verPayload.countryOfRegistration,
        physicalAddress: verPayload.physicalAddress,
        website: verPayload.website,
        contactName: verPayload.contactPerson,
        contactPosition: verPayload.contactPosition,
        contactEmail: verPayload.officialBusinessEmail,
        contactPhone: verPayload.businessPhone,
        registrationNumber: verPayload.registrationNumber,
        businessLicenseNumber: verPayload.businessLicenseNumber,
        approvalStatus: 'pending',
        updatedAt: serverTimestamp(),
      });

      void notifyTelegramApplicant({
        eventType: 'company_verification_submitted',
        applicantId: firebaseUser.uid,
        fullName: verPayload.contactPerson,
        companyName: verPayload.registeredCompanyName,
        country: verPayload.countryOfRegistration,
        registrationNumber: verPayload.registrationNumber,
        businessLicenseNumber: verPayload.businessLicenseNumber,
        phone: verPayload.businessPhone,
        email: verPayload.officialBusinessEmail,
        website: verPayload.website,
        privacyConsent: true,
        dedupeKey: `company_verification_submitted:${firebaseUser.uid}:${Date.now().toString(36)}`,
      });

      await refreshUserState();
      await loadEmployerData();
      setVerificationSubmittedScreen(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `company_verifications/${verId}`);
      } catch (wrapped) {
        setError(extractSafeErrorMessage(wrapped));
      }
    } finally {
      setSubmittingVerif(false);
    }
  };

  const handlePostJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !isApproved) return;
    setError('');
    setFeedback('');
    setPostingJob(true);
    const jobId = makeUniqueId('job');
    try {
      const locationStr = jCity.trim() ? `${jCity.trim()}, ${jCountry}` : jCountry;
      await setDoc(doc(db, 'jobs', jobId), {
        id: jobId,
        employerId: firebaseUser.uid,
        title: clampString(jTitle, 140),
        companyName: clampString(employerProfile?.companyName || compName, 140),
        companyDescription: clampString(employerProfile?.description || '', 1200),
        destinationCountry: clampString(jCountry, 80),
        location: clampString(locationStr, 120),
        city: clampString(jCity, 80),
        category: clampString(jCategory, 80),
        industry: clampString(jIndustry, 80),
        workMode: jWorkMode,
        salaryLabel: clampString(jSalaryLabel || '', 80),
        currency: clampString(jCurrency || 'USD', 10),
        employmentType: clampString(jEmpType, 40),
        vacancies: Math.max(1, Math.min(500, Number(jVacancies) || 1)),
        experienceLevel: clampString(jExpLevel, 60),
        qualifications: clampString(jQuals, 1200),
        requiredDocuments: clampString(jReqDocs, 600),
        shortDescription: clampString(jDescription.slice(0, 220), 280),
        description: clampString(jDescription, 3000),
        responsibilities: clampString(jResponsibilities, 2000),
        benefits: clampString(jBenefits, 1500),
        deadline: clampString(jDeadline || 'Open until filled', 30),
        visaSponsorship: jVisa,
        relocationAssistance: jRelocation,
        verifiedEmployer: true,
        isSample: false,
        isExternal: false,
        sourceName: 'Verified Employer',
        featured: false,
        approvalStatus: 'pending',
        tintKey: 'sage',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      void notifyTelegramApplicant({
        eventType: 'job_submitted',
        applicantId: firebaseUser.uid,
        fullName: employerProfile?.contactName || userRecord?.fullName || 'Employer',
        companyName: employerProfile?.companyName || compName,
        country: jCountry,
        email: employerProfile?.contactEmail || userRecord?.email || '',
        jobId,
        jobTitle: clampString(jTitle, 140),
        privacyConsent: true,
        dedupeKey: `job_submitted:${jobId}`,
      });

      setJTitle('');
      setJCity('');
      setJSalaryLabel('');
      setJQuals('');
      setJDescription('');
      setJResponsibilities('');
      setJBenefits('');
      setJDeadline('');
      await loadEmployerData();
      if (onJobsChanged) await onJobsChanged();
      setFeedback('Vacancy submitted for review! It will be published publicly after owner approval.');
      setTab('listings');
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

  const handleStartEditJob = (job: JobRecord) => {
    setError('');
    setFeedback('');
    setEditingJob(job);
    setETitle(job.title || '');
    setECategory(job.category || JOB_CATEGORIES[0]);
    setEIndustry(job.industry || INDUSTRIES[0]);
    setECountry(job.destinationCountry || '');
    setECity(job.city || '');
    setEVacancies(job.vacancies || 1);
    setESalaryLabel(job.salaryLabel || '');
    setECurrency(job.currency || 'USD');
    setEEmpType(job.employmentType || 'Full-time');
    setEExpLevel(job.experienceLevel || EXPERIENCE_LEVELS[2]);
    setEWorkMode(job.workMode || 'on-site');
    setEDeadline(job.deadline || '');
    setEQuals(job.qualifications || '');
    setEReqDocs(job.requiredDocuments || '');
    setEDescription(job.description || '');
    setEResponsibilities(job.responsibilities || '');
    setEBenefits(job.benefits || '');
    setEVisa(Boolean(job.visaSponsorship));
    setERelocation(Boolean(job.relocationAssistance));
  };

  const handleSaveEditedJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !isApproved || !editingJob) return;
    if (eTitle.trim().length < 3) {
      setError('Job title must be at least 3 characters.');
      return;
    }
    setSavingEditJob(true);
    setError('');
    try {
      const locationStr = eCity.trim() ? `${eCity.trim()}, ${eCountry}` : eCountry;
      await updateDoc(doc(db, 'jobs', editingJob.id), {
        title: clampString(eTitle, 140),
        destinationCountry: clampString(eCountry, 80),
        location: clampString(locationStr, 120),
        city: clampString(eCity, 80),
        category: clampString(eCategory, 80),
        industry: clampString(eIndustry, 80),
        workMode: eWorkMode,
        salaryLabel: clampString(eSalaryLabel || '', 80),
        currency: clampString(eCurrency || 'USD', 10),
        employmentType: clampString(eEmpType, 40),
        vacancies: Math.max(1, Math.min(500, Number(eVacancies) || 1)),
        experienceLevel: clampString(eExpLevel, 60),
        qualifications: clampString(eQuals, 1200),
        requiredDocuments: clampString(eReqDocs, 600),
        shortDescription: clampString(eDescription.slice(0, 220), 280),
        description: clampString(eDescription, 3000),
        responsibilities: clampString(eResponsibilities, 2000),
        benefits: clampString(eBenefits, 1500),
        deadline: clampString(eDeadline || 'Open until filled', 30),
        visaSponsorship: eVisa,
        relocationAssistance: eRelocation,
        updatedAt: serverTimestamp(),
      });
      setEditingJob(null);
      await loadEmployerData();
      if (onJobsChanged) await onJobsChanged();
      setFeedback('Job listing updated.');
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.UPDATE, `jobs/${editingJob.id}`);
      } catch (wrapped) {
        setError(extractSafeErrorMessage(wrapped));
      }
    } finally {
      setSavingEditJob(false);
    }
  };

  const handleCloseJob = async (jobId: string) => {
    setError('');
    try {
      await updateDoc(doc(db, 'jobs', jobId), {
        approvalStatus: 'closed',
        updatedAt: serverTimestamp(),
      });
      await loadEmployerData();
      if (onJobsChanged) await onJobsChanged();
      setFeedback('Job listing closed.');
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const handleUpdateApplicationStatus = async (app: ApplicationRecord, status: ApplicationStatus, note?: string) => {
    setError('');
    try {
      await updateDoc(doc(db, 'applications', app.id), {
        status,
        employerNotes: clampString(note !== undefined ? note : app.employerNotes || '', 1000),
        updatedAt: serverTimestamp(),
      });
      await loadEmployerData();
      setFeedback(`Updated ${app.seekerName}'s status to ${formatApplicationStatus(status)}.`);
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    }
  };

  const handleOpenInterviewEditor = (app: ApplicationRecord) => {
    if (editingAppId === app.id) {
      setEditingAppId(null);
      return;
    }
    setEditingAppId(app.id);
    setDraftInterviewDate(app.interviewDate || '');
    setDraftInterviewNotes(app.interviewNotes || '');
    setDraftEmployerNotes(app.employerNotes || '');
  };

  const handleSaveInterviewDetails = async (app: ApplicationRecord) => {
    setSavingAppDetails(true);
    setError('');
    try {
      const nextStatus: ApplicationStatus =
        draftInterviewDate.trim() && (app.status === 'submitted' || app.status === 'under_review' || app.status === 'shortlisted')
          ? 'interview_scheduled'
          : app.status;
      await updateDoc(doc(db, 'applications', app.id), {
        status: nextStatus,
        interviewDate: clampString(draftInterviewDate, 80),
        interviewNotes: clampString(draftInterviewNotes, 600),
        employerNotes: clampString(draftEmployerNotes, 1000),
        updatedAt: serverTimestamp(),
      });
      setEditingAppId(null);
      await loadEmployerData();
      setFeedback(
        draftInterviewDate.trim()
          ? `Interview details and notes saved for ${app.seekerName}.`
          : `Notes saved for ${app.seekerName}.`
      );
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    } finally {
      setSavingAppDetails(false);
    }
  };

  const handleOpenMessageApplicant = (app: ApplicationRecord) => {
    setMsgTargetApp(app);
    setAppMsgSubject(`Regarding your application for ${app.jobTitle}`);
    setAppMsgBody('');
    setError('');
  };

  const handleSendApplicantMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !userRecord || !msgTargetApp) return;
    if (appMsgSubject.trim().length < 2 || appMsgBody.trim().length < 2) {
      setError('Please enter a subject and message.');
      return;
    }
    setSendingAppMsg(true);
    setError('');
    const msgId = makeUniqueId('msg');
    try {
      await setDoc(doc(db, 'messages', msgId), {
        id: msgId,
        senderId: firebaseUser.uid,
        senderName: clampString(employerProfile?.companyName || userRecord.fullName, 120),
        senderEmail: clampString(userRecord.email, 160),
        senderPhone: clampString(employerProfile?.contactPhone || '', 30),
        senderRole: 'employer',
        recipientId: msgTargetApp.seekerId,
        subject: clampString(appMsgSubject, 180),
        body: clampString(appMsgBody, 3000),
        read: false,
        status: 'open',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      const targetName = msgTargetApp.seekerName;
      setMsgTargetApp(null);
      setAppMsgSubject('');
      setAppMsgBody('');
      await loadEmployerData();
      setFeedback(`Message sent to ${targetName}.`);
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    } finally {
      setSendingAppMsg(false);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !userRecord || !msgSubject.trim() || !msgBody.trim()) return;
    setSendingMsg(true);
    setError('');
    const msgId = makeUniqueId('msg');
    try {
      await setDoc(doc(db, 'messages', msgId), {
        id: msgId,
        senderId: firebaseUser.uid,
        senderName: clampString(employerProfile?.companyName || userRecord.fullName, 120),
        senderEmail: clampString(userRecord.email, 160),
        senderPhone: clampString(employerProfile?.contactPhone || '', 30),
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
      await loadEmployerData();
      setFeedback('Message sent to the Terralink Careers verification desk.');
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    } finally {
      setSendingMsg(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F5F5] pb-16">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#EBE2E2]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <span className="font-display text-lg font-bold text-[#242124] truncate">Terralink Careers</span>
            <span className="hidden sm:inline-flex items-center rounded-full bg-[#DDE0F2] text-[#3E456B] text-xs font-semibold px-3 py-1">
              Employer Portal · Free
            </span>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <StatusBadge status={approvalStatus} />
            <button
              type="button"
              onClick={() => void logout()}
              aria-label="Log out"
              className="w-10 h-10 rounded-full border border-[#EBE2E2] hover:bg-[#FCF9FA] flex items-center justify-center text-[#777078] hover:text-[#242124] cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid lg:grid-cols-12 gap-6 items-start">
        {/* Sidebar Nav */}
        <aside className="lg:col-span-3 bg-white rounded-[24px] border border-[#EBE2E2] p-3 flex lg:flex-col gap-1 overflow-x-auto no-scrollbar">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setTab(key);
                setError('');
                if (key !== 'verification') setVerificationSubmittedScreen(false);
              }}
              className={`flex items-center gap-2.5 px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                tab === key
                  ? 'bg-[#A94F68] text-white'
                  : 'text-[#554F56] hover:bg-[#F7F5F5] hover:text-[#242124]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{label}</span>
            </button>
          ))}
        </aside>

        {/* Main Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {!emailVerified && (
            <div className="bg-[#FDF2F4] border border-[#F0CCD6] rounded-[22px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#8D3E54]">
              <div className="flex items-start gap-2.5">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <p>Please verify your business email address to keep your account active and receive updates.</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => void resendVerification().then(() => setFeedback('Verification link resent.'))}
                  className="rounded-full bg-white border border-[#D9BFC2] px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Resend
                </button>
                <button
                  type="button"
                  onClick={() => void refreshUserState()}
                  className="rounded-full bg-[#A94F68] text-white px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  Refresh
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-4 text-sm text-[#8D3E54]">
              {error}
            </div>
          )}
          {feedback && (
            <div className="rounded-2xl bg-[#E9EED8] border border-[#D4DFC5] p-4 text-sm text-[#354624] flex items-center justify-between gap-3">
              <span>{feedback}</span>
              <button type="button" onClick={() => setFeedback('')} className="text-xs font-bold cursor-pointer">
                Dismiss
              </button>
            </div>
          )}

          {/* OVERVIEW */}
          {tab === 'overview' && (
            <div className="space-y-6">
              <section className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-[#A94F68]">
                    {employerProfile?.companyName || 'Employer Workspace'} · Free Account
                  </p>
                  <h1 className="font-display text-3xl font-bold text-[#242124]">Hello, {firstName}</h1>
                  <p className="text-sm text-[#5E575D]">
                    Manage your company verification, post approved vacancies, and review applicants privately.
                  </p>
                </div>
                {!isApproved ? (
                  <button
                    type="button"
                    onClick={() => setTab('verification')}
                    className="rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-6 py-3 whitespace-nowrap cursor-pointer"
                  >
                    {approvalStatus === 'pending' ? 'View Verification Status' : 'Verify My Company'}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setTab('post_job')}
                    className="rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-6 py-3 whitespace-nowrap cursor-pointer"
                  >
                    Post a Job (Free)
                  </button>
                )}
              </section>

              <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <MetricCard label="Verification" value={approvalStatus.replace('_', ' ').toUpperCase()} tint="bg-[#F1DCE8]" />
                <MetricCard label="My Listings" value={String(myJobs.length)} tint="bg-[#E9EED8]" />
                <MetricCard label="Applications" value={String(myApps.length)} tint="bg-[#DDE0F2]" />
                <MetricCard label="Employer Fee" value="FREE" tint="bg-[#ECE3DF]" />
              </section>

              {!isApproved && (
                <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 flex items-start gap-4">
                  <Clock className="w-6 h-6 text-[#A94F68] shrink-0 mt-0.5" />
                  <div className="space-y-1.5 text-sm text-[#554F56]">
                    <p className="font-display font-semibold text-[#242124]">
                      {approvalStatus === 'pending'
                        ? 'Your company verification is under review'
                        : 'Complete company verification to publish jobs'}
                    </p>
                    <p>
                      To protect job seekers, unverified employers cannot publish public vacancies. Once your company registration certificate and business licence are approved, job posting unlocks immediately at zero cost.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* MY COMPANY */}
          {tab === 'company' && (
            <form onSubmit={handleSaveCompanyProfile} className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-xl font-bold text-[#242124]">My Company Profile</h2>
                <p className="text-xs text-[#777078]">Keep your employer details up to date for candidates and verification.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Field label="Company name *">
                  <input type="text" required value={compName} onChange={(e) => setCompName(e.target.value)} className={inputCls} />
                </Field>
                <Field label="Industry *">
                  <select value={compIndustry} onChange={(e) => setCompIndustry(e.target.value)} className={inputCls}>
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </Field>
                <Field label="Country *">
                  <select required value={compCountry} onChange={(e) => setCompCountry(e.target.value)} className={inputCls}>
                    <option value="">Select country</option>
                    {INTERNATIONAL_COUNTRIES.filter((c) => c !== 'Remote / Worldwide').map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </Field>
                <Field label="City">
                  <input type="text" value={compCity} onChange={(e) => setCompCity(e.target.value)} className={inputCls} />
                </Field>
                <Field label="Contact person *">
                  <input type="text" required value={compContactName} onChange={(e) => setCompContactName(e.target.value)} className={inputCls} />
                </Field>
                <Field label="Contact position">
                  <input type="text" value={compContactPosition} onChange={(e) => setCompContactPosition(e.target.value)} className={inputCls} />
                </Field>
                <Field label="Business phone">
                  <input type="tel" value={compContactPhone} onChange={(e) => setCompContactPhone(e.target.value)} className={inputCls} />
                </Field>
                <Field label="Website">
                  <input type="text" value={compWebsite} onChange={(e) => setCompWebsite(e.target.value)} placeholder="https://..." className={inputCls} />
                </Field>
              </div>
              <Field label="Physical address">
                <input type="text" value={compAddress} onChange={(e) => setCompAddress(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Company description">
                <textarea rows={3} value={compDescription} onChange={(e) => setCompDescription(e.target.value)} className={textareaCls} />
              </Field>
              <button
                type="submit"
                disabled={savingCompany}
                className="rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-semibold text-sm px-7 py-3 inline-flex items-center gap-2 cursor-pointer"
              >
                {savingCompany && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Company Profile
              </button>
            </form>
          )}

          {/* VERIFICATION STATUS & FORM */}
          {tab === 'verification' && (
            verificationSubmittedScreen ? (
              <section className="bg-white rounded-[28px] border border-[#EBE2E2] p-8 sm:p-10 text-center space-y-5">
                <div className="w-16 h-16 rounded-full bg-[#E9EED8] text-[#354624] flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <div className="space-y-2 max-w-xl mx-auto">
                  <span className="inline-flex items-center rounded-full bg-[#F1DCE8] text-[#A94F68] text-xs font-bold px-4 py-1.5">
                    PENDING VERIFICATION
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#242124]">
                    Verification Submitted!
                  </h2>
                  <p className="text-sm text-[#554F56] leading-relaxed">
                    Thank you for registering with Terralink Careers. Your company details and documents have been received. Our verification team will review your information. You will be notified once your account has been approved.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setVerificationSubmittedScreen(false);
                    setTab('overview');
                  }}
                  className="rounded-full bg-[#242124] text-white font-semibold text-sm px-7 py-3 cursor-pointer"
                >
                  Back to Overview
                </button>
              </section>
            ) : (
              <form onSubmit={handleSubmitVerification} className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#242124]">Company Verification</h2>
                    <p className="text-xs text-[#777078]">
                      Submit your official business registration details and documents to unlock free job posting.
                    </p>
                  </div>
                  <StatusBadge status={approvalStatus} />
                </div>

                {approvalStatus === 'approved' && (
                  <div className="rounded-2xl bg-[#E9EED8] p-4 text-sm text-[#354624] flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 shrink-0" />
                    Your company is verified! You can now submit job vacancies for publishing under &ldquo;Post a Job&rdquo;.
                  </div>
                )}

                {approvalStatus === 'pending' && (
                  <div className="rounded-2xl bg-[#FCF4F6] border border-[#E8C8D2] p-4 text-sm text-[#8D3E54]">
                    <strong>PENDING VERIFICATION:</strong> Our verification team is currently reviewing your details and documents. You will be notified once approved.
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Registered company name *">
                    <input type="text" required value={vCompanyName} onChange={(e) => setVCompanyName(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Country of registration *">
                    <select required value={vCountry} onChange={(e) => setVCountry(e.target.value)} className={inputCls}>
                      <option value="">Select country</option>
                      {INTERNATIONAL_COUNTRIES.filter((c) => c !== 'Remote / Worldwide').map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Company registration number *">
                    <input type="text" required value={vRegNumber} onChange={(e) => setVRegNumber(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Business licence number *">
                    <input type="text" required value={vLicenseNumber} onChange={(e) => setVLicenseNumber(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Official business email *">
                    <input type="email" required value={vEmail} onChange={(e) => setVEmail(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Business phone number *">
                    <input type="tel" required value={vPhone} onChange={(e) => setVPhone(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Contact person *">
                    <input type="text" required value={vContactPerson} onChange={(e) => setVContactPerson(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Contact person's position *">
                    <input type="text" required value={vContactPosition} onChange={(e) => setVContactPosition(e.target.value)} className={inputCls} />
                  </Field>
                </div>

                <Field label="Physical address *">
                  <input type="text" required value={vAddress} onChange={(e) => setVAddress(e.target.value)} className={inputCls} />
                </Field>
                <Field label="Company website (optional)">
                  <input type="text" value={vWebsite} onChange={(e) => setVWebsite(e.target.value)} placeholder="https://..." className={inputCls} />
                </Field>

                <div className="space-y-2 pt-2 border-t border-[#F0EAE9]">
                  <p className="text-xs font-semibold text-[#242124]">Supporting Verification Documents (PDF, JPG, PNG — max 5 MB)</p>
                  <div className="grid sm:grid-cols-3 gap-3">
                    <DocUpload
                      label="Company Registration Certificate"
                      fileName={regCertMeta.name}
                      loading={uploadingDoc === 'company_registration'}
                      onFile={(f) => void handleUploadVerificationDoc(f, 'company_registration')}
                    />
                    <DocUpload
                      label="Valid Business Licence"
                      fileName={licenseMeta.name}
                      loading={uploadingDoc === 'business_license'}
                      onFile={(f) => void handleUploadVerificationDoc(f, 'business_license')}
                    />
                    <DocUpload
                      label="Other Business Document"
                      fileName={otherDocMeta.name}
                      loading={uploadingDoc === 'business_other'}
                      onFile={(f) => void handleUploadVerificationDoc(f, 'business_other')}
                    />
                  </div>
                </div>

                {approvalStatus !== 'approved' && (
                  <button
                    type="submit"
                    disabled={submittingVerif}
                    className="rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm px-8 py-3.5 inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                  >
                    {submittingVerif && <Loader2 className="w-4 h-4 animate-spin" />}
                    Submit Verification for Review
                  </button>
                )}
              </form>
            )
          )}

          {/* POST A JOB */}
          {tab === 'post_job' && (
            !isApproved ? (
              <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-8 text-center space-y-4">
                <ShieldCheck className="w-10 h-10 text-[#A94F68] mx-auto" />
                <h2 className="font-display text-xl font-bold text-[#242124]">Company Verification Required</h2>
                <p className="text-sm text-[#777078] max-w-md mx-auto">
                  Only verified employers can submit job listings. Submit your business documents first — verification and job posting are completely free.
                </p>
                <button
                  type="button"
                  onClick={() => setTab('verification')}
                  className="rounded-full bg-[#A94F68] text-white font-semibold text-sm px-6 py-3 cursor-pointer"
                >
                  Go to Verification Status
                </button>
              </div>
            ) : (
              <form onSubmit={handlePostJob} className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-5">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#242124]">Post a New Vacancy (Free)</h2>
                  <p className="text-xs text-[#777078]">All submitted vacancies are reviewed before becoming publicly searchable.</p>
                </div>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Field label="Job title *">
                    <input type="text" required value={jTitle} onChange={(e) => setJTitle(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Job category *">
                    <select value={jCategory} onChange={(e) => setJCategory(e.target.value)} className={inputCls}>
                      {JOB_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Industry">
                    <select value={jIndustry} onChange={(e) => setJIndustry(e.target.value)} className={inputCls}>
                      {INDUSTRIES.map((ind) => (
                        <option key={ind} value={ind}>{ind}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Country *">
                    <select required value={jCountry} onChange={(e) => setJCountry(e.target.value)} className={inputCls}>
                      <option value="">Select country</option>
                      {INTERNATIONAL_COUNTRIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="City / Town">
                    <input type="text" value={jCity} onChange={(e) => setJCity(e.target.value)} className={inputCls} />
                  </Field>
                  <Field label="Number of vacancies *">
                    <input type="number" min={1} max={500} value={jVacancies} onChange={(e) => setJVacancies(Number(e.target.value))} className={inputCls} />
                  </Field>
                  <Field label="Salary range / label *">
                    <input type="text" required value={jSalaryLabel} onChange={(e) => setJSalaryLabel(e.target.value)} placeholder="e.g., USD 2,500 / month" className={inputCls} />
                  </Field>
                  <Field label="Currency">
                    <input type="text" maxLength={10} value={jCurrency} onChange={(e) => setJCurrency(e.target.value.toUpperCase())} className={inputCls} />
                  </Field>
                  <Field label="Employment type *">
                    <select value={jEmpType} onChange={(e) => setJEmpType(e.target.value)} className={inputCls}>
                      {EMPLOYMENT_TYPES.map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Experience level *">
                    <select value={jExpLevel} onChange={(e) => setJExpLevel(e.target.value)} className={inputCls}>
                      {EXPERIENCE_LEVELS.map((l) => (
                        <option key={l} value={l}>{l}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Work mode">
                    <select value={jWorkMode} onChange={(e) => setJWorkMode(e.target.value as 'on-site' | 'remote' | 'hybrid')} className={inputCls}>
                      <option value="on-site">On-site</option>
                      <option value="remote">Remote</option>
                      <option value="hybrid">Hybrid</option>
                    </select>
                  </Field>
                  <Field label="Application deadline *">
                    <input type="date" required value={jDeadline} onChange={(e) => setJDeadline(e.target.value)} className={inputCls} />
                  </Field>
                </div>
                <Field label="Role description *">
                  <textarea rows={4} required value={jDescription} onChange={(e) => setJDescription(e.target.value)} className={textareaCls} />
                </Field>
                <Field label="Key responsibilities">
                  <textarea rows={3} value={jResponsibilities} onChange={(e) => setJResponsibilities(e.target.value)} className={textareaCls} />
                </Field>
                <Field label="Qualifications">
                  <textarea rows={2} value={jQuals} onChange={(e) => setJQuals(e.target.value)} className={textareaCls} />
                </Field>
                <Field label="Required documents">
                  <input type="text" value={jReqDocs} onChange={(e) => setJReqDocs(e.target.value)} className={inputCls} />
                </Field>
                <Field label="Benefits">
                  <textarea rows={2} value={jBenefits} onChange={(e) => setJBenefits(e.target.value)} className={textareaCls} />
                </Field>
                <div className="flex flex-wrap gap-6 text-xs font-medium text-[#554F56]">
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={jVisa} onChange={(e) => setJVisa(e.target.checked)} className="accent-[#A94F68]" />
                    Visa sponsorship available
                  </label>
                  <label className="inline-flex items-center gap-2 cursor-pointer">
                    <input type="checkbox" checked={jRelocation} onChange={(e) => setJRelocation(e.target.checked)} className="accent-[#A94F68]" />
                    Relocation assistance available
                  </label>
                </div>
                <button
                  type="submit"
                  disabled={postingJob}
                  className="rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm px-8 py-3.5 inline-flex items-center gap-2 cursor-pointer"
                >
                  {postingJob && <Loader2 className="w-4 h-4 animate-spin" />}
                  Submit Vacancy for Approval
                </button>
              </form>
            )
          )}

          {/* MY JOB LISTINGS */}
          {tab === 'listings' && (
            <section className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-2xl font-bold text-[#242124]">My Job Listings</h2>
                {isApproved && (
                  <button
                    type="button"
                    onClick={() => setTab('post_job')}
                    className="rounded-full bg-[#A94F68] text-white text-xs font-semibold px-4 py-2 cursor-pointer"
                  >
                    + Post Job
                  </button>
                )}
              </div>
              {myJobs.length === 0 ? (
                <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center text-sm text-[#777078]">
                  You have not posted any vacancies yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {myJobs.map((job) => (
                    <article
                      key={job.id}
                      className="bg-white rounded-[22px] border border-[#EBE2E2] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="space-y-1">
                        <h3 className="font-display text-base font-bold text-[#242124]">{job.title}</h3>
                        <p className="text-xs text-[#777078]">
                          {job.location} · {job.employmentType} · {job.salaryLabel} · Deadline: {job.deadline}
                        </p>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <StatusBadge status={job.approvalStatus} />
                        {isApproved && job.approvalStatus !== 'closed' && (
                          <button
                            type="button"
                            onClick={() => handleStartEditJob(job)}
                            className="rounded-full border border-[#EBE2E2] hover:border-[#A94F68] text-xs font-semibold px-3 py-1.5 text-[#242124] inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            Edit
                          </button>
                        )}
                        {job.approvalStatus !== 'closed' && (
                          <button
                            type="button"
                            onClick={() => void handleCloseJob(job.id)}
                            className="rounded-full border border-[#EBE2E2] hover:bg-[#FDF2F4] text-xs font-semibold px-3 py-1.5 text-[#554F56] cursor-pointer"
                          >
                            Close
                          </button>
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* APPLICATIONS RECEIVED (strictly scoped to own jobs) */}
          {tab === 'applications' && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#242124]">Applications Received</h2>
              {myApps.length === 0 ? (
                <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-10 text-center text-sm text-[#777078]">
                  No applications received for your listings yet.
                </div>
              ) : (
                <div className="space-y-3">
                  {myApps.map((app) => (
                    <article
                      key={app.id}
                      className="bg-white rounded-[22px] border border-[#EBE2E2] p-5 space-y-3"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div>
                          <h3 className="font-display text-base font-bold text-[#242124]">{app.seekerName}</h3>
                          <p className="text-xs text-[#777078]">
                            Applied for <strong>{app.jobTitle}</strong> · {app.seekerCountry} · {app.seekerEmail}
                          </p>
                        </div>
                        <span className="rounded-full bg-[#F7F5F5] text-xs font-semibold px-3 py-1.5 text-[#242124] w-fit">
                          {formatApplicationStatus(app.status)}
                        </span>
                      </div>
                      {app.coverNote && (
                        <p className="text-xs text-[#554F56] bg-[#F7F5F5] rounded-xl p-3">{app.coverNote}</p>
                      )}
                      {(app.interviewDate || app.interviewNotes || app.employerNotes) && (
                        <div className="rounded-xl bg-[#FCF9FA] border border-[#EBE2E2] p-3 text-xs text-[#554F56] space-y-1">
                          {app.interviewDate && (
                            <p className="text-[#242124]">
                              <strong>Interview:</strong> {app.interviewDate}
                            </p>
                          )}
                          {app.interviewNotes && (
                            <p>
                              <strong>Interview Notes:</strong> {app.interviewNotes}
                            </p>
                          )}
                          {app.employerNotes && (
                            <p>
                              <strong>Employer Notes:</strong> {app.employerNotes}
                            </p>
                          )}
                        </div>
                      )}
                      <div className="flex flex-wrap items-center gap-3">
                        {app.cvUrl && (
                          <a
                            href={app.cvUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex text-xs font-semibold text-[#A94F68] hover:underline"
                          >
                            View Uploaded CV ({app.cvFileName || 'CV'})
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => handleOpenMessageApplicant(app)}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[#DDE0F2] text-[#3E456B] text-xs font-semibold px-3.5 py-1.5 hover:opacity-90 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" />
                          Message Applicant
                        </button>
                        {app.status !== 'rejected' && (
                          <button
                            type="button"
                            onClick={() => handleOpenInterviewEditor(app)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-[#D9BFC2] text-[#A94F68] text-xs font-semibold px-3.5 py-1.5 hover:bg-[#FCF9FA] cursor-pointer"
                          >
                            <CalendarDays className="w-3.5 h-3.5" />
                            {editingAppId === app.id ? 'Hide Schedule / Notes' : 'Schedule / Notes'}
                          </button>
                        )}
                      </div>

                      {editingAppId === app.id && (
                        <div className="rounded-2xl bg-[#F7F5F5] border border-[#EBE2E2] p-4 space-y-3">
                          <div className="grid sm:grid-cols-2 gap-3">
                            <Field label="Interview Date & Time (e.g. 2027-01-15 10:00 UTC)">
                              <input
                                type="text"
                                value={draftInterviewDate}
                                onChange={(e) => setDraftInterviewDate(e.target.value)}
                                placeholder="Date, time & timezone"
                                className={inputCls}
                              />
                            </Field>
                            <Field label="Interview Instructions / Link">
                              <input
                                type="text"
                                value={draftInterviewNotes}
                                onChange={(e) => setDraftInterviewNotes(e.target.value)}
                                placeholder="Meeting link or venue details"
                                className={inputCls}
                              />
                            </Field>
                          </div>
                          <Field label="Notes (visible to applicant & hiring team)">
                            <textarea
                              rows={2}
                              value={draftEmployerNotes}
                              onChange={(e) => setDraftEmployerNotes(e.target.value)}
                              placeholder="Feedback, next steps, or preparation tips..."
                              className={textareaCls}
                            />
                          </Field>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={savingAppDetails}
                              onClick={() => void handleSaveInterviewDetails(app)}
                              className="rounded-full bg-[#A94F68] text-white text-xs font-semibold px-4 py-2 disabled:opacity-60 cursor-pointer"
                            >
                              {savingAppDetails ? 'Saving...' : 'Save Schedule & Notes'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingAppId(null)}
                              className="rounded-full border border-[#EBE2E2] bg-white text-xs font-semibold px-4 py-2 text-[#554F56] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}

                      <div className="flex flex-wrap gap-2 pt-1">
                        {(['under_review', 'shortlisted', 'interview_scheduled', 'offer_extended', 'rejected'] as ApplicationStatus[]).map(
                          (st) => (
                            <button
                              key={st}
                              type="button"
                              disabled={app.status === 'rejected' || app.status === st}
                              onClick={() => void handleUpdateApplicationStatus(app, st)}
                              className="rounded-full border border-[#EBE2E2] hover:border-[#A94F68] px-3 py-1 text-xs font-semibold text-[#242124] disabled:opacity-40 cursor-pointer"
                            >
                              {formatApplicationStatus(st)}
                            </button>
                          )
                        )}
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {/* MESSAGES */}
          {tab === 'messages' && (
            <section className="grid lg:grid-cols-12 gap-6 items-start">
              <form onSubmit={handleSendMessage} className="lg:col-span-5 bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
                <h2 className="font-display text-lg font-bold text-[#242124]">Message Verification Desk</h2>
                <input
                  type="text"
                  required
                  value={msgSubject}
                  onChange={(e) => setMsgSubject(e.target.value)}
                  placeholder="Subject"
                  className={inputCls}
                />
                <textarea
                  rows={4}
                  required
                  value={msgBody}
                  onChange={(e) => setMsgBody(e.target.value)}
                  placeholder="Ask about verification or your submitted vacancies..."
                  className={textareaCls}
                />
                <button
                  type="submit"
                  disabled={sendingMsg}
                  className="w-full h-11 rounded-full bg-[#A94F68] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  {sendingMsg ? 'Sending...' : 'Send Message'}
                </button>
              </form>
              <div className="lg:col-span-7 bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-3">
                <h3 className="font-display text-lg font-semibold text-[#242124]">My Conversations</h3>
                {myMessages.length === 0 ? (
                  <p className="text-sm text-[#777078]">No messages yet.</p>
                ) : (
                  myMessages.map((m) => {
                    const isIncoming = m.recipientId === firebaseUser?.uid;
                    return (
                      <div
                        key={m.id}
                        className={`rounded-2xl p-4 space-y-1.5 border ${
                          isIncoming ? 'bg-[#FCF9FA] border-[#E7D0D6]' : 'bg-[#F7F5F5] border-transparent'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-[#242124] truncate">{m.subject}</p>
                            <p className="text-[11px] text-[#777078]">
                              {isIncoming ? `From ${m.senderName}` : 'Sent message'}
                            </p>
                          </div>
                          <span className="text-xs font-medium text-[#A94F68] capitalize shrink-0">{m.status}</span>
                        </div>
                        <p className="text-xs text-[#554F56]">{m.body}</p>
                        {m.adminReply && (
                          <div className="rounded-xl bg-white border border-[#EBE2E2] p-3 text-xs text-[#242124]">
                            <strong>Reply:</strong> {m.adminReply}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </section>
          )}

          {/* SETTINGS */}
          {tab === 'settings' && (
            <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
              <h2 className="font-display text-xl font-bold text-[#242124]">Account Settings</h2>
              <div className="rounded-2xl bg-[#F7F5F5] p-4 text-sm space-y-1">
                <p><strong>Signed in as:</strong> {userRecord?.email}</p>
                <p><strong>Account type:</strong> Employer (Free — exempt from registration fees)</p>
                <p><strong>Verification status:</strong> {approvalStatus.replace('_', ' ').toUpperCase()}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => {
                    if (userRecord?.email) {
                      void sendResetEmail(userRecord.email).then(() =>
                        setFeedback('Password reset email sent to your inbox.')
                      );
                    }
                  }}
                  className="rounded-full border border-[#D9BFC2] text-[#A94F68] font-semibold text-xs px-5 py-2.5 cursor-pointer"
                >
                  Send Password Reset Email
                </button>
                <button
                  type="button"
                  onClick={() => void logout()}
                  className="rounded-full bg-[#242124] text-white font-semibold text-xs px-5 py-2.5 cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            </section>
          )}
        </main>
      </div>

      {/* Edit Job Modal */}
      {editingJob && (
        <div className="fixed inset-0 z-50 bg-[#242124]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveEditedJob}
            className="bg-white rounded-[28px] border border-[#EBE2E2] w-full max-w-2xl max-h-[90vh] overflow-y-auto p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-[#242124]">Edit Job Listing</h2>
                <p className="text-xs text-[#777078]">Updates apply immediately to your own listing.</p>
              </div>
              <button
                type="button"
                aria-label="Close edit modal"
                onClick={() => setEditingJob(null)}
                className="w-9 h-9 rounded-full border border-[#EBE2E2] flex items-center justify-center text-[#554F56] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Job Title *">
                <input required value={eTitle} onChange={(e) => setETitle(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Category *">
                <select value={eCategory} onChange={(e) => setECategory(e.target.value)} className={inputCls}>
                  {JOB_CATEGORIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="Industry">
                <select value={eIndustry} onChange={(e) => setEIndustry(e.target.value)} className={inputCls}>
                  {INDUSTRIES.map((ind) => (
                    <option key={ind}>{ind}</option>
                  ))}
                </select>
              </Field>
              <Field label="Country *">
                <select required value={eCountry} onChange={(e) => setECountry(e.target.value)} className={inputCls}>
                  <option value="">Select country</option>
                  {INTERNATIONAL_COUNTRIES.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </Field>
              <Field label="City">
                <input value={eCity} onChange={(e) => setECity(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Employment Type">
                <select value={eEmpType} onChange={(e) => setEEmpType(e.target.value)} className={inputCls}>
                  {EMPLOYMENT_TYPES.filter((t) => t !== 'All').map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
              <Field label="Work Mode">
                <select
                  value={eWorkMode}
                  onChange={(e) => setEWorkMode(e.target.value as 'on-site' | 'remote' | 'hybrid')}
                  className={inputCls}
                >
                  <option value="on-site">On-site</option>
                  <option value="hybrid">Hybrid</option>
                  <option value="remote">Remote</option>
                </select>
              </Field>
              <Field label="Experience Level">
                <select value={eExpLevel} onChange={(e) => setEExpLevel(e.target.value)} className={inputCls}>
                  {EXPERIENCE_LEVELS.map((l) => (
                    <option key={l}>{l}</option>
                  ))}
                </select>
              </Field>
              <Field label="Vacancies">
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={eVacancies}
                  onChange={(e) => setEVacancies(Number(e.target.value))}
                  className={inputCls}
                />
              </Field>
              <Field label="Salary Range / Label">
                <input value={eSalaryLabel} onChange={(e) => setESalaryLabel(e.target.value)} className={inputCls} />
              </Field>
              <Field label="Currency">
                <input value={eCurrency} onChange={(e) => setECurrency(e.target.value.toUpperCase())} className={inputCls} />
              </Field>
              <Field label="Application Deadline">
                <input value={eDeadline} onChange={(e) => setEDeadline(e.target.value)} className={inputCls} />
              </Field>
            </div>
            <Field label="Description *">
              <textarea required rows={3} value={eDescription} onChange={(e) => setEDescription(e.target.value)} className={textareaCls} />
            </Field>
            <Field label="Responsibilities">
              <textarea rows={2} value={eResponsibilities} onChange={(e) => setEResponsibilities(e.target.value)} className={textareaCls} />
            </Field>
            <div className="grid sm:grid-cols-2 gap-4">
              <Field label="Qualifications">
                <textarea rows={2} value={eQuals} onChange={(e) => setEQuals(e.target.value)} className={textareaCls} />
              </Field>
              <Field label="Required Documents">
                <textarea rows={2} value={eReqDocs} onChange={(e) => setEReqDocs(e.target.value)} className={textareaCls} />
              </Field>
            </div>
            <Field label="Benefits">
              <textarea rows={2} value={eBenefits} onChange={(e) => setEBenefits(e.target.value)} className={textareaCls} />
            </Field>
            <div className="flex flex-wrap gap-5 text-xs font-medium text-[#242124]">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={eVisa} onChange={(e) => setEVisa(e.target.checked)} />
                Visa sponsorship available
              </label>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input type="checkbox" checked={eRelocation} onChange={(e) => setERelocation(e.target.checked)} />
                Relocation assistance offered
              </label>
            </div>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditingJob(null)}
                className="rounded-full border border-[#EBE2E2] px-5 py-2.5 text-xs font-semibold text-[#554F56] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEditJob}
                className="rounded-full bg-[#A94F68] text-white px-6 py-2.5 text-xs font-semibold disabled:opacity-60 cursor-pointer"
              >
                {savingEditJob ? 'Saving...' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Direct Message to Applicant Modal */}
      {msgTargetApp && (
        <div className="fixed inset-0 z-50 bg-[#242124]/45 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSendApplicantMessage}
            className="bg-white rounded-[28px] border border-[#EBE2E2] w-full max-w-lg p-6 space-y-4 shadow-xl"
          >
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#242124]">Message {msgTargetApp.seekerName}</h2>
                <p className="text-xs text-[#777078]">{msgTargetApp.jobTitle}</p>
              </div>
              <button
                type="button"
                aria-label="Close message modal"
                onClick={() => setMsgTargetApp(null)}
                className="w-9 h-9 rounded-full border border-[#EBE2E2] flex items-center justify-center text-[#554F56] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <Field label="Subject *">
              <input
                required
                value={appMsgSubject}
                onChange={(e) => setAppMsgSubject(e.target.value)}
                className={inputCls}
              />
            </Field>
            <Field label="Message *">
              <textarea
                required
                rows={4}
                value={appMsgBody}
                onChange={(e) => setAppMsgBody(e.target.value)}
                placeholder="Share next steps, interview confirmation, or questions about their application..."
                className={textareaCls}
              />
            </Field>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setMsgTargetApp(null)}
                className="rounded-full border border-[#EBE2E2] px-5 py-2.5 text-xs font-semibold text-[#554F56] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={sendingAppMsg}
                className="rounded-full bg-[#A94F68] text-white px-6 py-2.5 text-xs font-semibold inline-flex items-center gap-2 disabled:opacity-60 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {sendingAppMsg ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

const inputCls =
  'w-full h-11 rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white px-4 text-sm text-[#242124] outline-none transition-colors';
const textareaCls =
  'w-full rounded-2xl bg-[#F7F5F5] border border-transparent focus:border-[#A94F68] focus:bg-white p-3.5 text-sm text-[#242124] outline-none transition-colors';

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold text-[#242124]">{label}</label>
      {children}
    </div>
  );
}

function MetricCard({ label, value, tint }: { label: string; value: string; tint: string }) {
  return (
    <div className={`${tint} rounded-[22px] p-5`}>
      <p className="text-xs font-semibold text-[#5E575D]">{label}</p>
      <p className="font-display text-xl font-bold text-[#242124] mt-1">{value}</p>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles =
    status === 'approved'
      ? 'bg-[#E9EED8] text-[#354624]'
      : status === 'pending'
      ? 'bg-[#F1DCE8] text-[#A94F68]'
      : status === 'rejected'
      ? 'bg-[#FDF2F4] text-[#8D3E54]'
      : 'bg-[#ECE3DF] text-[#5E575D]';
  const label = status === 'pending' ? 'PENDING VERIFICATION' : status.replace('_', ' ').toUpperCase();
  return <span className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold ${styles}`}>{label}</span>;
}

function DocUpload({
  label,
  fileName,
  loading,
  onFile,
}: {
  label: string;
  fileName: string;
  loading: boolean;
  onFile: (file: File | undefined) => void;
}) {
  return (
    <label className="rounded-2xl border border-dashed border-[#D9BFC2] bg-[#FCF9FA] hover:bg-[#F7EEF1] p-4 flex flex-col gap-2 cursor-pointer transition-colors">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#242124]">{label}</span>
        {loading ? <Loader2 className="w-4 h-4 animate-spin text-[#A94F68]" /> : <FileUp className="w-4 h-4 text-[#A94F68]" />}
      </div>
      <span className="text-[11px] text-[#777078] break-all">{fileName || 'Upload PDF, JPG, or PNG'}</span>
      <input
        type="file"
        accept=".pdf,.jpg,.jpeg,.png"
        disabled={loading}
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </label>
  );
}
