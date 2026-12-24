import React, { useEffect, useState } from 'react';
import { doc, serverTimestamp, setDoc, updateDoc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { CheckCircle2, FileUp, Loader2, Lock, ShieldCheck } from 'lucide-react';
import {
  AFRICAN_COUNTRIES,
  DESTINATION_COUNTRIES,
  JOB_CATEGORIES,
  JobSeekerProfile,
} from '../types';
import { useAuth } from '../context/AuthContext';
import { db, extractSafeErrorMessage, handleFirestoreError, OperationType, storage } from '../lib/firebase';
import { clampString, makeUniqueId } from '../lib/validation';
import { notifyTelegramApplicant } from '../lib/api';

interface SeekerProfileFormProps {
  onSubmitted: () => void;
  pendingJobTitle?: string;
}

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = [
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/msword',
  'image/jpeg',
  'image/png',
];

export function SeekerProfileForm({ onSubmitted, pendingJobTitle }: SeekerProfileFormProps) {
  const { firebaseUser, isDemoMode, userRecord, seekerProfile, setLocalSeekerProfile, updateDemoUserRecord, refreshUserState } = useAuth();

  const [fullName, setFullName] = useState(seekerProfile?.fullName || '');
  const [dateOfBirth, setDateOfBirth] = useState(seekerProfile?.dateOfBirth || '');
  const [gender, setGender] = useState(seekerProfile?.gender || '');
  const [nationality, setNationality] = useState(seekerProfile?.nationality || '');
  const [countryOfResidence, setCountryOfResidence] = useState(seekerProfile?.countryOfResidence || '');
  const [phone, setPhone] = useState(seekerProfile?.phone || '');
  const [email, setEmail] = useState(seekerProfile?.email || '');
  const [currentLocation, setCurrentLocation] = useState(seekerProfile?.currentLocation || '');

  const [jobCategory, setJobCategory] = useState(seekerProfile?.jobCategory || '');
  const [preferredJobTitle, setPreferredJobTitle] = useState(seekerProfile?.preferredJobTitle || '');
  const [yearsExperience, setYearsExperience] = useState(seekerProfile?.yearsExperience || '');
  const [employmentStatus, setEmploymentStatus] = useState(seekerProfile?.employmentStatus || '');
  const [educationLevel, setEducationLevel] = useState(seekerProfile?.educationLevel || '');
  const [fieldOfStudy, setFieldOfStudy] = useState(seekerProfile?.fieldOfStudy || '');
  const [qualifications, setQualifications] = useState(seekerProfile?.qualifications || '');
  const [skills, setSkills] = useState(seekerProfile?.skills || '');
  const [languages, setLanguages] = useState(seekerProfile?.languages || '');
  const [employmentPreferences, setEmploymentPreferences] = useState(seekerProfile?.employmentPreferences || '');
  const [preferredCountries, setPreferredCountries] = useState(seekerProfile?.preferredCountries || '');
  const [previousEmployment, setPreviousEmployment] = useState(seekerProfile?.previousEmployment || '');
  const [preferredDestination, setPreferredDestination] = useState(seekerProfile?.preferredDestination || '');
  const [expectedSalary, setExpectedSalary] = useState(seekerProfile?.expectedSalary || '');
  const [availability, setAvailability] = useState(seekerProfile?.availability || '');

  const [cvFileName, setCvFileName] = useState(seekerProfile?.cvFileName || '');
  const [cvUrl, setCvUrl] = useState(seekerProfile?.cvUrl || '');
  const [academicCertName, setAcademicCertName] = useState(seekerProfile?.academicCertificatesFileName || '');
  const [professionalCertName, setProfessionalCertName] = useState(seekerProfile?.professionalCertificatesFileName || '');
  const [passportNoticeAccepted, setPassportNoticeAccepted] = useState(
    Boolean(seekerProfile?.passportNoticeAccepted)
  );

  const [uploadingDoc, setUploadingDoc] = useState<string | null>(null);
  const [uploadedStatus, setUploadedStatus] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (seekerProfile) {
      setFullName(seekerProfile.fullName);
      setDateOfBirth(seekerProfile.dateOfBirth);
      setGender(seekerProfile.gender || '');
      setNationality(seekerProfile.nationality);
      setCountryOfResidence(seekerProfile.countryOfResidence);
      setPhone(seekerProfile.phone);
      setEmail(seekerProfile.email);
      setCurrentLocation(seekerProfile.currentLocation);
      setJobCategory(seekerProfile.jobCategory);
      setPreferredJobTitle(seekerProfile.preferredJobTitle);
      setYearsExperience(seekerProfile.yearsExperience);
      setEmploymentStatus(seekerProfile.employmentStatus);
      setEducationLevel(seekerProfile.educationLevel);
      setFieldOfStudy(seekerProfile.fieldOfStudy || '');
      setQualifications(seekerProfile.qualifications || '');
      setSkills(seekerProfile.skills);
      setLanguages(seekerProfile.languages || '');
      setEmploymentPreferences(seekerProfile.employmentPreferences || '');
      setPreferredCountries(seekerProfile.preferredCountries || '');
      setPreviousEmployment(seekerProfile.previousEmployment || '');
      setPreferredDestination(seekerProfile.preferredDestination);
      setExpectedSalary(seekerProfile.expectedSalary || '');
      setAvailability(seekerProfile.availability);
      setCvFileName(seekerProfile.cvFileName || '');
      setCvUrl(seekerProfile.cvUrl || '');
      setAcademicCertName(seekerProfile.academicCertificatesFileName || '');
      setProfessionalCertName(seekerProfile.professionalCertificatesFileName || '');
      setPassportNoticeAccepted(Boolean(seekerProfile.passportNoticeAccepted));
    }
  }, [seekerProfile]);

  const handleDocumentUpload = async (
    file: File | undefined,
    docType: 'cv' | 'certificate' | 'license' | 'passport'
  ) => {
    if (!file || (!firebaseUser && !isDemoMode)) return;
    setError('');

    if (file.size > MAX_UPLOAD_BYTES) {
      setError('File is too large. Maximum allowed file size is 5 MB.');
      return;
    }
    if (file.type && !ALLOWED_MIME_TYPES.includes(file.type)) {
      setError('Unsupported file format. Please upload PDF, DOCX, DOC, JPG, or PNG.');
      return;
    }

    if (isDemoMode) {
      if (docType === 'cv') {
        setCvFileName(file.name);
        setCvUrl('');
      }
      setUploadedStatus((prev) => ({
        ...prev,
        [docType]: `Demo reference saved: ${file.name}`,
      }));
      return;
    }
    if (!firebaseUser) return;

    setUploadingDoc(docType);
    const docId = makeUniqueId(docType);
    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(0, 140);
    const storagePath = `users/${firebaseUser.uid}/documents/${docId}_${safeName}`;
    let downloadUrl = '';

    try {
      const storageRef = ref(storage, storagePath);
      await uploadBytes(storageRef, file, { contentType: file.type || 'application/octet-stream' });
      downloadUrl = await getDownloadURL(storageRef);
    } catch {
      // Storage bucket may require manual setup; still record document metadata securely
      downloadUrl = '';
    }

    try {
      await setDoc(doc(db, 'documents', docId), {
        id: docId,
        ownerId: firebaseUser.uid,
        ownerName: clampString(fullName || userRecord?.fullName || 'Candidate', 120),
        docType,
        fileName: clampString(file.name, 200),
        mimeType: clampString(file.type || 'application/octet-stream', 100),
        sizeBytes: file.size,
        storagePath: downloadUrl ? storagePath : '',
        downloadUrl,
        status: 'uploaded',
        createdAt: serverTimestamp(),
      });

      if (docType === 'certificate') {
        setAcademicCertName(file.name);
      }
      if (docType === 'license') {
        setProfessionalCertName(file.name);
      }
      if (docType === 'cv') {
        setCvFileName(file.name);
        setCvUrl(downloadUrl);
        void notifyTelegramApplicant({
          eventType: 'cv_uploaded',
          applicantId: firebaseUser.uid,
          fullName: clampString(fullName || userRecord?.fullName || 'Candidate', 120),
          country: clampString(countryOfResidence || '', 80),
          phone: clampString(phone, 30),
          email: clampString(email || userRecord?.email || '', 160),
          preferredJob: clampString(preferredJobTitle, 120),
          cvUpdated: true,
          privacyConsent: true,
          dedupeKey: `cv_uploaded:${firebaseUser.uid}:${Date.now().toString(36)}`,
        });
      }

      setUploadedStatus((prev) => ({
        ...prev,
        [docType]: downloadUrl
          ? `Uploaded: ${file.name}`
          : `Saved reference: ${file.name} (enable Firebase Storage to store binary file)`,
      }));
    } catch (err) {
      setError(extractSafeErrorMessage(err));
    } finally {
      setUploadingDoc(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser && !isDemoMode) return;
    setError('');
    setSuccess('');

    if (
      !fullName.trim() ||
      !dateOfBirth.trim() ||
      !nationality.trim() ||
      !countryOfResidence.trim() ||
      !phone.trim() ||
      !email.trim() ||
      !currentLocation.trim() ||
      !jobCategory.trim() ||
      !preferredJobTitle.trim() ||
      !yearsExperience.trim() ||
      !employmentStatus.trim() ||
      !educationLevel.trim() ||
      !preferredDestination.trim() ||
      !availability.trim() ||
      !skills.trim()
    ) {
      setError('Please complete all required personal and employment fields before submitting.');
      return;
    }

    setSaving(true);
    const activeUid = firebaseUser?.uid || userRecord?.uid || 'demo-seeker-001';
    const payload = {
      uid: activeUid,
      fullName: clampString(fullName, 120),
      dateOfBirth: clampString(dateOfBirth, 20),
      gender: clampString(gender, 32),
      nationality: clampString(nationality, 80),
      countryOfResidence: clampString(countryOfResidence, 80),
      phone: clampString(phone, 30),
      email: clampString(email.toLowerCase(), 160),
      currentLocation: clampString(currentLocation, 120),
      jobCategory: clampString(jobCategory, 80),
      preferredJobTitle: clampString(preferredJobTitle, 120),
      yearsExperience: clampString(yearsExperience, 30),
      employmentStatus: clampString(employmentStatus, 60),
      educationLevel: clampString(educationLevel, 80),
      fieldOfStudy: clampString(fieldOfStudy, 120),
      qualifications: clampString(qualifications, 1000),
      skills: clampString(skills, 800),
      languages: clampString(languages, 240),
      employmentPreferences: clampString(employmentPreferences, 240),
      preferredCountries: clampString(preferredCountries, 300),
      previousEmployment: clampString(previousEmployment, 1500),
      preferredDestination: clampString(preferredDestination, 80),
      expectedSalary: clampString(expectedSalary, 60),
      availability: clampString(availability, 60),
      cvFileName: clampString(cvFileName, 200),
      cvUrl: clampString(cvUrl, 600),
      academicCertificatesFileName: clampString(academicCertName, 200),
      professionalCertificatesFileName: clampString(professionalCertName, 200),
      passportNoticeAccepted,
      createdAt: seekerProfile?.createdAt || serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    if (isDemoMode) {
      setLocalSeekerProfile(payload as unknown as JobSeekerProfile);
      updateDemoUserRecord({
        fullName: clampString(fullName, 120),
        country: clampString(countryOfResidence, 80),
        profileCompleted: true,
      });
      setSaving(false);
      setSuccess('Profile saved in Demo Mode! Redirecting to fee preview...');
      setTimeout(() => onSubmitted(), 600);
      return;
    }
    if (!firebaseUser) {
      setSaving(false);
      return;
    }

    try {
      await setDoc(doc(db, 'job_seekers', firebaseUser.uid), payload);
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        fullName: clampString(fullName, 120),
        country: clampString(countryOfResidence, 80),
        profileCompleted: true,
        updatedAt: serverTimestamp(),
      });

      const notifId = makeUniqueId('notif');
      await setDoc(doc(db, 'notifications', notifId), {
        id: notifId,
        userId: firebaseUser.uid,
        title: 'Employment profile submitted',
        body: 'Your profile is saved. Complete your registration fee step (where applicable) to unlock job applications.',
        type: 'profile',
        read: false,
        createdAt: serverTimestamp(),
      });

      setLocalSeekerProfile(payload as unknown as JobSeekerProfile);

      // Notify recruitment owner via server-side Telegram bot (never sends passwords or passport files)
      const isUpdate = Boolean(seekerProfile);
      void notifyTelegramApplicant({
        eventType: isUpdate ? 'profile_updated' : 'profile_completed',
        applicantId: firebaseUser.uid,
        fullName: payload.fullName,
        country: payload.countryOfResidence,
        phone: payload.phone,
        email: payload.email,
        preferredJob: payload.preferredJobTitle,
        education: payload.educationLevel,
        experience: payload.yearsExperience,
        qualifications: payload.qualifications || payload.skills,
        profileStatus: 'Completed',
        cvUpdated: Boolean(cvFileName && cvFileName !== seekerProfile?.cvFileName),
        privacyConsent: true,
        dedupeKey: isUpdate
          ? `profile_updated:${firebaseUser.uid}:${Date.now().toString(36)}`
          : `profile_completed:${firebaseUser.uid}`,
      });

      await refreshUserState();
      setSuccess('Profile saved! Redirecting you to registration fee activation...');
      setTimeout(() => onSubmitted(), 650);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.WRITE, `job_seekers/${firebaseUser.uid}`);
      } catch (wrapped) {
        setError(extractSafeErrorMessage(wrapped));
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="bg-[#EBE2E2] rounded-[28px] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-bold text-[#242124]">My Employment Profile</h2>
          <p className="text-sm text-[#5E575D]">
            {pendingJobTitle
              ? `Complete your profile to continue applying for "${pendingJobTitle}".`
              : 'Complete your details once before activating job application access. Saving your profile returns you to your application.'}
          </p>
        </div>
        {userRecord?.profileCompleted && (
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#354624] bg-[#E9EED8] px-4 py-2 rounded-full whitespace-nowrap shrink-0">
            <CheckCircle2 className="w-4 h-4" />
            Profile saved
          </span>
        )}
      </div>

      {error && (
        <div className="rounded-2xl bg-[#FDF2F4] border border-[#F0CCD6] p-4 text-sm text-[#8D3E54]">
          {error}
        </div>
      )}
      {success && (
        <div className="rounded-2xl bg-[#E9EED8] border border-[#D4DFC5] p-4 text-sm text-[#354624]">
          {success}
        </div>
      )}

      {/* Personal Information */}
      <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#242124]">Personal Information</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Full name *">
            <input type="text" required maxLength={120} value={fullName} onChange={(e) => setFullName(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Date of birth *">
            <input type="date" required value={dateOfBirth} onChange={(e) => setDateOfBirth(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Gender (optional)">
            <select value={gender} onChange={(e) => setGender(e.target.value)} className={inputCls}>
              <option value="">Prefer not to say</option>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </Field>
          <Field label="Nationality *">
            <input type="text" required maxLength={80} value={nationality} onChange={(e) => setNationality(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Country of residence *">
            <select required value={countryOfResidence} onChange={(e) => setCountryOfResidence(e.target.value)} className={inputCls}>
              <option value="">Select country</option>
              {AFRICAN_COUNTRIES.map((c) => (
                <option key={c.name} value={c.name}>{c.name}</option>
              ))}
              <option value="Other">Other</option>
            </select>
          </Field>
          <Field label="Phone number *">
            <input type="tel" autoComplete="off" required maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} className={`${inputCls} tabular-nums`} />
          </Field>
          <Field label="Email address *">
            <input type="email" autoComplete="off" required maxLength={160} value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Current city / location *">
            <input type="text" autoComplete="off" required maxLength={120} value={currentLocation} onChange={(e) => setCurrentLocation(e.target.value)} className={inputCls} />
          </Field>
        </div>
      </section>

      {/* Employment Information */}
      <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
        <h3 className="font-display text-lg font-semibold text-[#242124]">Employment Information</h3>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Job category *">
            <select required value={jobCategory} onChange={(e) => setJobCategory(e.target.value)} className={inputCls}>
              <option value="">Select job category</option>
              {JOB_CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Preferred job title *">
            <input type="text" required maxLength={120} value={preferredJobTitle} onChange={(e) => setPreferredJobTitle(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Years of experience *">
            <select required value={yearsExperience} onChange={(e) => setYearsExperience(e.target.value)} className={inputCls}>
              <option value="">Select experience</option>
              <option value="0–1 year">0–1 year</option>
              <option value="1–3 years">1–3 years</option>
              <option value="3–5 years">3–5 years</option>
              <option value="5–10 years">5–10 years</option>
              <option value="10+ years">10+ years</option>
            </select>
          </Field>
          <Field label="Current employment status *">
            <select required value={employmentStatus} onChange={(e) => setEmploymentStatus(e.target.value)} className={inputCls}>
              <option value="">Select status</option>
              <option value="Employed">Employed</option>
              <option value="Self-employed">Self-employed</option>
              <option value="Seeking employment">Seeking employment</option>
              <option value="Recent graduate">Recent graduate</option>
            </select>
          </Field>
          <Field label="Highest education level *">
            <select required value={educationLevel} onChange={(e) => setEducationLevel(e.target.value)} className={inputCls}>
              <option value="">Select education level</option>
              <option value="High School / Secondary">High School / Secondary</option>
              <option value="Vocational / Technical Certificate">Vocational / Technical Certificate</option>
              <option value="Diploma">Diploma</option>
              <option value="Bachelor's Degree">Bachelor's Degree</option>
              <option value="Master's Degree or higher">Master's Degree or higher</option>
            </select>
          </Field>
          <Field label="Preferred destination country *">
            <select required value={preferredDestination} onChange={(e) => setPreferredDestination(e.target.value)} className={inputCls}>
              <option value="">Select destination</option>
              {DESTINATION_COUNTRIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </Field>
          <Field label="Expected salary (optional)">
            <input type="text" maxLength={60} value={expectedSalary} onChange={(e) => setExpectedSalary(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Availability *">
            <select required value={availability} onChange={(e) => setAvailability(e.target.value)} className={inputCls}>
              <option value="">Select availability</option>
              <option value="Immediately">Immediately</option>
              <option value="Within 30 days">Within 30 days</option>
              <option value="1–3 months">1–3 months</option>
              <option value="3+ months">3+ months</option>
            </select>
          </Field>
          <Field label="Field of study">
            <input type="text" maxLength={120} value={fieldOfStudy} onChange={(e) => setFieldOfStudy(e.target.value)} className={inputCls} />
          </Field>
          <Field label="Languages spoken">
            <input type="text" maxLength={240} value={languages} onChange={(e) => setLanguages(e.target.value)} placeholder="e.g., English, Swahili, German" className={inputCls} />
          </Field>
          <Field label="Employment preferences">
            <input type="text" maxLength={240} value={employmentPreferences} onChange={(e) => setEmploymentPreferences(e.target.value)} placeholder="e.g., Full-time, Shift work, On-site, Contract" className={inputCls} />
          </Field>
          <Field label="Preferred countries">
            <input type="text" maxLength={300} value={preferredCountries} onChange={(e) => setPreferredCountries(e.target.value)} placeholder="e.g., United Kingdom, Germany, Canada, UAE" className={inputCls} />
          </Field>
        </div>

        <Field label="Key skills *">
          <textarea rows={2} required maxLength={800} value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="List relevant technical, clinical, language, or operational skills..." className={textareaCls} />
        </Field>
        <Field label="Professional qualifications">
          <textarea rows={2} maxLength={1000} value={qualifications} onChange={(e) => setQualifications(e.target.value)} placeholder="Certifications, licenses, IELTS/OET scores..." className={textareaCls} />
        </Field>
        <Field label="Previous employment summary">
          <textarea rows={3} maxLength={1500} value={previousEmployment} onChange={(e) => setPreviousEmployment(e.target.value)} placeholder="Briefly describe recent roles, employers, and dates..." className={textareaCls} />
        </Field>
      </section>

      {/* Documents */}
      <section className="bg-white rounded-[24px] border border-[#EBE2E2] p-6 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display text-lg font-semibold text-[#242124]">Supporting Documents</h3>
          <p className="text-xs text-[#777078]">Accepted formats: PDF, DOCX, DOC, JPG, PNG (max 5 MB each). Files are restricted to your account and authorized administrators.</p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <DocUploadCard
            title="CV / Resume"
            hint="PDF or DOCX recommended"
            status={uploadedStatus.cv || (cvFileName ? `Current: ${cvFileName}` : '')}
            loading={uploadingDoc === 'cv'}
            onFile={(file) => handleDocumentUpload(file, 'cv')}
          />
          <DocUploadCard
            title="Academic / Training Certificates"
            hint="Optional supporting proof"
            status={uploadedStatus.certificate || ''}
            loading={uploadingDoc === 'certificate'}
            onFile={(file) => handleDocumentUpload(file, 'certificate')}
          />
          <DocUploadCard
            title="Professional License"
            hint="Nursing, driving, or trade license"
            status={uploadedStatus.license || ''}
            loading={uploadingDoc === 'license'}
            onFile={(file) => handleDocumentUpload(file, 'license')}
          />
          <DocUploadCard
            title="Passport (Only if required)"
            hint="Upload only when requested for immigration"
            status={uploadedStatus.passport || ''}
            loading={uploadingDoc === 'passport'}
            onFile={(file) => handleDocumentUpload(file, 'passport')}
            disabled={!passportNoticeAccepted}
          />
        </div>

        <label className="flex items-start gap-2.5 text-xs text-[#554F56] bg-[#F7F5F5] rounded-2xl p-3.5 cursor-pointer">
          <input
            type="checkbox"
            checked={passportNoticeAccepted}
            onChange={(e) => setPassportNoticeAccepted(e.target.checked)}
            className="mt-0.5 accent-[#A94F68]"
          />
          <span className="inline-flex items-start gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#A94F68] shrink-0 mt-0.5" />
            <span>
              I understand passport uploads are optional and should only be provided for a legitimate recruitment or immigration step under Terralink privacy safeguards.
            </span>
          </span>
        </label>
      </section>

      <div className="bg-white rounded-[24px] border border-[#EBE2E2] p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-[#777078]">
          <ShieldCheck className="w-4 h-4 text-[#A94F68] shrink-0" />
          <span>
            {pendingJobTitle
              ? `Next step: Return to your application for "${pendingJobTitle}".`
              : 'Next step: Continue to application access review (USD 10 fee applies once where legally permitted).'}
          </span>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-full bg-[#A94F68] hover:bg-[#8D3E54] text-white font-bold text-sm px-8 py-3.5 transition-colors cursor-pointer disabled:opacity-60"
        >
          {saving && <Loader2 className="w-4 h-4 animate-spin" />}
          <span>SAVE AND CONTINUE</span>
        </button>
      </div>
    </form>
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

function DocUploadCard({
  title,
  hint,
  status,
  loading,
  onFile,
  disabled = false,
}: {
  title: string;
  hint: string;
  status: string;
  loading: boolean;
  onFile: (file: File | undefined) => void;
  disabled?: boolean;
}) {
  return (
    <label
      className={`rounded-2xl border border-dashed border-[#D9BFC2] p-4 flex flex-col gap-2 transition-colors ${
        disabled ? 'bg-[#F7F5F5] opacity-60 cursor-not-allowed' : 'bg-[#FCF9FA] hover:bg-[#F7EEF1] cursor-pointer'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-[#242124]">{title}</span>
        {loading ? <Loader2 className="w-4 h-4 animate-spin text-[#A94F68]" /> : <FileUp className="w-4 h-4 text-[#A94F68]" />}
      </div>
      <span className="text-xs text-[#777078]">{hint}</span>
      {status && <span className="text-xs font-medium text-[#354624] break-all">{status}</span>}
      <input
        type="file"
        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
        disabled={disabled || loading}
        className="hidden"
        onChange={(e) => onFile(e.target.files?.[0])}
      />
    </label>
  );
}
