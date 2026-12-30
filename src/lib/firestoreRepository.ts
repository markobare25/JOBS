import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';
import { auth, db } from './firebase';
import { logFirestoreError, OperationType } from './firestoreError';
import { sanitizeFirestoreId } from '../data/jobFormatting';
import {
  employerJobToJobRecord,
  type ApplicationRecord,
  type EmployerJobListing,
  type EmployerProfile,
  type EmployerSubmission,
  type HiringEnquiryRecord,
  type JobAlertRecord,
  type JobRecord,
  type SavedOpportunity,
  type SeekerProfile,
  type UserAccount,
} from '../types/models';

function requireUserId(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('Please sign in to continue.');
  }
  return uid;
}

function cleanObject<T extends Record<string, unknown>>(raw: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(raw)) {
    if (v !== undefined && v !== null) {
      out[k] = v;
    }
  }
  return out;
}

function makeShortId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
  return sanitizeFirestoreId(`${prefix}_${rand}`);
}

export function observeApprovedJobs(
  onData: (jobs: JobRecord[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'jobs';
  const q = query(collection(db, path), where('approvalStatus', '==', 'approved'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => {
        const data = d.data() as EmployerJobListing;
        return employerJobToJobRecord({ ...data, id: d.id });
      });
      onData(list);
    },
    (err) => {
      logFirestoreError(err, OperationType.LIST, path);
      onError?.(err);
    }
  );
}

export function observeAllEmployerSubmissions(
  onData: (subs: EmployerSubmission[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'employer_submissions';
  const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as Omit<EmployerSubmission, 'id'>),
        id: d.id,
      }));
      onData(list);
    },
    (err) => {
      logFirestoreError(err, OperationType.LIST, path);
      onError?.(err);
    }
  );
}

export function observeAllEmployerJobsForAdmin(
  onData: (jobs: EmployerJobListing[]) => void,
  onError?: (err: unknown) => void
): Unsubscribe {
  const path = 'jobs';
  const q = query(collection(db, path), orderBy('updatedAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as EmployerJobListing),
        id: d.id,
      }));
      onData(list);
    },
    (err) => {
      logFirestoreError(err, OperationType.LIST, path);
      onError?.(err);
    }
  );
}

export function observeUserAccount(uid: string, onData: (acc: UserAccount | null) => void): Unsubscribe {
  const path = `users/${uid}`;
  return onSnapshot(
    doc(db, 'users', uid),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData({ ...(snap.data() as Omit<UserAccount, 'id'>), id: snap.id });
    },
    (err) => {
      logFirestoreError(err, OperationType.GET, path);
    }
  );
}

export async function ensureUserAccount(
  uid: string,
  fullName: string,
  email: string,
  role: 'job_seeker' | 'employer' = 'job_seeker',
  extra?: { country?: string; callingCode?: string; phone?: string },
  options?: { throwOnError?: boolean }
): Promise<void> {
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    const normalizedEmail = email.trim().toLowerCase().slice(0, 160);
    const safeName = (fullName.trim() || normalizedEmail.split('@')[0] || 'Member').slice(0, 120);
    const safeCountry = extra?.country?.trim().slice(0, 80) || '';
    const safeCallingCode = extra?.callingCode?.trim().slice(0, 12) || '';
    const safePhone = extra?.phone?.trim().slice(0, 30) || '';

    if (!snap.exists()) {
      const safeRole = role === 'employer' ? 'employer' : 'job_seeker';
      const paymentStatus = safeRole === 'employer' ? 'exempt' : 'unpaid';
      await setDoc(
        ref,
        cleanObject({
          uid,
          fullName: safeName,
          email: normalizedEmail,
          country: safeCountry || null,
          callingCode: safeCallingCode || null,
          phone: safePhone || null,
          role: safeRole,
          paymentStatus,
          profileCompleted: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
      return;
    }

    // If an existing doc is missing registration metadata (e.g., from an earlier race),
    // backfill only the allowed profile keys defined in firestore.rules.
    const existing = snap.data() as Record<string, unknown>;
    const patch: Record<string, unknown> = {};
    if (extra) {
      if (safeName && (!existing.fullName || String(existing.fullName).trim() === '')) {
        patch.fullName = safeName;
      }
      if (safeCountry && !existing.country) {
        patch.country = safeCountry;
      }
      if (safeCallingCode && !existing.callingCode) {
        patch.callingCode = safeCallingCode;
      }
      if (safePhone && !existing.phone) {
        patch.phone = safePhone;
      }
    }
    if (Object.keys(patch).length > 0) {
      patch.updatedAt = serverTimestamp();
      await updateDoc(ref, patch);
    }
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
    if (options?.throwOnError) {
      throw err;
    }
  }
}

export function observeSeekerProfile(uid: string, onData: (profile: SeekerProfile | null) => void): Unsubscribe {
  const path = `users/${uid}/seeker_profile/current`;
  return onSnapshot(
    doc(db, 'users', uid, 'seeker_profile', 'current'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData({ ...(snap.data() as SeekerProfile), id: snap.id });
    },
    (err) => {
      logFirestoreError(err, OperationType.GET, path);
    }
  );
}

export async function saveSeekerProfile(profile: SeekerProfile): Promise<void> {
  const uid = requireUserId();
  const path = `users/${uid}/seeker_profile/current`;
  try {
    const ref = doc(db, 'users', uid, 'seeker_profile', 'current');
    const existing = await getDoc(ref);
    const payload = cleanObject({
      uid,
      fullName: profile.fullName.trim().slice(0, 120),
      dateOfBirth: profile.dateOfBirth?.trim().slice(0, 24) || null,
      nationality: profile.nationality?.trim().slice(0, 80) || null,
      countryOfResidence: profile.countryOfResidence?.trim().slice(0, 80) || null,
      phone: profile.phone?.trim().slice(0, 30) || null,
      email: profile.email.trim().slice(0, 160),
      currentLocation: profile.currentLocation?.trim().slice(0, 120) || null,
      jobCategory: profile.jobCategory?.trim().slice(0, 80) || null,
      preferredJobTitle: profile.preferredJobTitle?.trim().slice(0, 120) || null,
      yearsExperience: profile.yearsExperience?.trim().slice(0, 40) || null,
      employmentStatus: profile.employmentStatus?.trim().slice(0, 60) || null,
      educationLevel: profile.educationLevel?.trim().slice(0, 80) || null,
      skills: profile.skills?.trim().slice(0, 800) || null,
      languages: profile.languages?.trim().slice(0, 240) || null,
      preferredDestination: profile.preferredDestination?.trim().slice(0, 80) || null,
      expectedSalary: profile.expectedSalary?.trim().slice(0, 60) || null,
      availability: profile.availability?.trim().slice(0, 60) || null,
      cvFileName: profile.cvFileName?.trim().slice(0, 200) || null,
      passportNoticeAccepted: Boolean(profile.passportNoticeAccepted),
      createdAt: existing.exists() ? existing.data().createdAt || serverTimestamp() : serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(ref, payload);
    await updateDoc(doc(db, 'users', uid), {
      fullName: profile.fullName.trim().slice(0, 120),
      country: (profile.countryOfResidence || '').trim().slice(0, 80),
      profileCompleted: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
    throw err;
  }
}

export function observeEmployerProfile(uid: string, onData: (profile: EmployerProfile | null) => void): Unsubscribe {
  const path = `users/${uid}/employer_profile/current`;
  return onSnapshot(
    doc(db, 'users', uid, 'employer_profile', 'current'),
    (snap) => {
      if (!snap.exists()) {
        onData(null);
        return;
      }
      onData({ ...(snap.data() as EmployerProfile), id: snap.id });
    },
    (err) => {
      logFirestoreError(err, OperationType.GET, path);
    }
  );
}

export async function submitEmployerForReview(profile: EmployerProfile): Promise<void> {
  const uid = requireUserId();
  if (profile.companyName.trim().length < 2) {
    throw new Error('Please enter your company name.');
  }
  const profilePath = `users/${uid}/employer_profile/current`;
  const subPath = `employer_submissions/${uid}`;
  try {
    const profileRef = doc(db, 'users', uid, 'employer_profile', 'current');
    const subRef = doc(db, 'employer_submissions', uid);
    const [existingProfile, existingSub] = await Promise.all([getDoc(profileRef), getDoc(subRef)]);

    const sharedFields = {
      companyName: profile.companyName.trim().slice(0, 140),
      country: profile.country.trim().slice(0, 80),
      city: profile.city?.trim().slice(0, 80) || null,
      industry: profile.industry.trim().slice(0, 80),
      website: profile.website?.trim().slice(0, 240) || null,
      description: profile.description?.trim().slice(0, 1500) || null,
      contactName: profile.contactName.trim().slice(0, 120),
      contactEmail: profile.contactEmail.trim().slice(0, 160),
      contactPhone: profile.contactPhone?.trim().slice(0, 30) || null,
      registrationNumber: profile.registrationNumber?.trim().slice(0, 80) || null,
    };

    await setDoc(
      profileRef,
      cleanObject({
        uid,
        ...sharedFields,
        approvalStatus: 'pending',
        createdAt: existingProfile.exists() ? existingProfile.data().createdAt || serverTimestamp() : serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    await setDoc(
      subRef,
      cleanObject({
        employerId: uid,
        ...sharedFields,
        status: 'pending',
        createdAt: existingSub.exists() ? existingSub.data().createdAt || serverTimestamp() : serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    await updateDoc(doc(db, 'users', uid), {
      role: 'employer',
      fullName: (profile.contactName.trim() || profile.companyName.trim()).slice(0, 120),
      profileCompleted: true,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, `${profilePath} | ${subPath}`);
    throw err;
  }
}

export async function reviewEmployerSubmission(
  employerId: string,
  newStatus: 'approved' | 'rejected',
  reviewerNotes?: string
): Promise<void> {
  const path = `employer_submissions/${employerId}`;
  try {
    const updates: Record<string, unknown> = {
      status: newStatus,
      updatedAt: serverTimestamp(),
    };
    if (reviewerNotes && reviewerNotes.trim()) {
      updates.reviewerNotes = reviewerNotes.trim().slice(0, 600);
    }
    await updateDoc(doc(db, 'employer_submissions', employerId), updates);

    const profileRef = doc(db, 'users', employerId, 'employer_profile', 'current');
    const profileSnap = await getDoc(profileRef);
    if (profileSnap.exists()) {
      await updateDoc(profileRef, {
        approvalStatus: newStatus,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    logFirestoreError(err, OperationType.UPDATE, path);
    throw err;
  }
}

export async function reviewEmployerJobListing(
  jobId: string,
  newStatus: 'pending' | 'approved' | 'rejected' | 'closed'
): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    await updateDoc(doc(db, 'jobs', jobId), {
      approvalStatus: newStatus,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    logFirestoreError(err, OperationType.UPDATE, path);
    throw err;
  }
}

export function observeEmployerJobs(uid: string, onData: (jobs: EmployerJobListing[]) => void): Unsubscribe {
  const path = 'jobs';
  const q = query(collection(db, path), where('employerId', '==', uid), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      const list = snapshot.docs.map((d) => ({
        ...(d.data() as EmployerJobListing),
        id: d.id,
      }));
      onData(list);
    },
    (err) => {
      logFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function createEmployerJob(job: EmployerJobListing): Promise<string> {
  const uid = requireUserId();
  const docId = makeShortId('job');
  const path = `jobs/${docId}`;
  try {
    await setDoc(
      doc(db, 'jobs', docId),
      cleanObject({
        employerId: uid,
        title: job.title.trim().slice(0, 140),
        companyName: job.companyName.trim().slice(0, 140),
        destinationCountry: job.destinationCountry.trim().slice(0, 80),
        location: job.location.trim().slice(0, 120),
        category: job.category.trim().slice(0, 80),
        salaryLabel: job.salaryLabel?.trim().slice(0, 80) || null,
        currency: job.currency?.trim().slice(0, 10) || 'USD',
        employmentType: job.employmentType.trim().slice(0, 40),
        vacancies: Math.max(1, Math.min(500, job.vacancies || 1)),
        experienceLevel: job.experienceLevel?.trim().slice(0, 60) || null,
        shortDescription: job.shortDescription?.trim().slice(0, 280) || null,
        description: job.description?.trim().slice(0, 3000) || null,
        deadline: job.deadline?.trim().slice(0, 30) || null,
        visaSponsorship: Boolean(job.visaSponsorship),
        relocationAssistance: Boolean(job.relocationAssistance),
        approvalStatus: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
    return docId;
  } catch (err) {
    logFirestoreError(err, OperationType.CREATE, path);
    throw err;
  }
}

export async function closeEmployerJob(jobId: string): Promise<void> {
  const path = `jobs/${jobId}`;
  try {
    await updateDoc(doc(db, 'jobs', jobId), {
      approvalStatus: 'closed',
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    logFirestoreError(err, OperationType.UPDATE, path);
    throw err;
  }
}

export function observeSavedOpportunities(uid: string, onData: (items: SavedOpportunity[]) => void): Unsubscribe {
  const path = `users/${uid}/saved_opportunities`;
  const q = query(collection(db, 'users', uid, 'saved_opportunities'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => ({
          ...(d.data() as Omit<SavedOpportunity, 'id'>),
          id: d.id,
        }))
      );
    },
    (err) => {
      logFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function toggleSavedOpportunity(params: {
  opportunityId: string;
  opportunityType: 'job' | 'scholarship';
  title: string;
  organization: string;
  country: string;
  sourceName?: string | null;
  currentlySaved: boolean;
}): Promise<boolean> {
  const uid = requireUserId();
  const docId = sanitizeFirestoreId(`saved_${params.opportunityType}_${params.opportunityId}`);
  const path = `users/${uid}/saved_opportunities/${docId}`;
  try {
    const ref = doc(db, 'users', uid, 'saved_opportunities', docId);
    if (params.currentlySaved) {
      await deleteDoc(ref);
      return false;
    }
    await setDoc(
      ref,
      cleanObject({
        userId: uid,
        opportunityId: params.opportunityId.slice(0, 160),
        opportunityType: params.opportunityType,
        title: params.title.slice(0, 180),
        organization: params.organization.slice(0, 140),
        country: params.country.slice(0, 80),
        sourceName: params.sourceName?.trim().slice(0, 80) || null,
        createdAt: serverTimestamp(),
      })
    );
    return true;
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
    throw err;
  }
}

export function observeApplications(uid: string, onData: (items: ApplicationRecord[]) => void): Unsubscribe {
  const path = `users/${uid}/applications`;
  const q = query(collection(db, 'users', uid, 'applications'), orderBy('createdAt', 'desc'), limit(100));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => ({
          ...(d.data() as Omit<ApplicationRecord, 'id'>),
          id: d.id,
        }))
      );
    },
    (err) => {
      logFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function submitApplication(params: {
  opportunityId: string;
  opportunityType: 'job' | 'scholarship';
  title: string;
  companyName: string;
  destinationCountry: string;
  coverNote?: string;
  sourceName?: string | null;
}): Promise<void> {
  const uid = requireUserId();
  const docId = sanitizeFirestoreId(`app_${params.opportunityType}_${params.opportunityId}`);
  const path = `users/${uid}/applications/${docId}`;
  try {
    const ref = doc(db, 'users', uid, 'applications', docId);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      throw new Error('You have already submitted an application for this listing.');
    }
    await setDoc(
      ref,
      cleanObject({
        userId: uid,
        opportunityId: params.opportunityId.slice(0, 160),
        opportunityType: params.opportunityType,
        title: params.title.slice(0, 180),
        companyName: params.companyName.slice(0, 140),
        destinationCountry: params.destinationCountry.slice(0, 80),
        coverNote: params.coverNote?.trim().slice(0, 1500) || null,
        sourceName: params.sourceName?.trim().slice(0, 100) || null,
        status: 'submitted',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );
  } catch (err) {
    logFirestoreError(err, OperationType.WRITE, path);
    throw err;
  }
}

export function observeJobAlerts(uid: string, onData: (items: JobAlertRecord[]) => void): Unsubscribe {
  const path = `users/${uid}/job_alerts`;
  const q = query(collection(db, 'users', uid, 'job_alerts'), orderBy('createdAt', 'desc'), limit(50));
  return onSnapshot(
    q,
    (snapshot) => {
      onData(
        snapshot.docs.map((d) => ({
          ...(d.data() as Omit<JobAlertRecord, 'id'>),
          id: d.id,
        }))
      );
    },
    (err) => {
      logFirestoreError(err, OperationType.LIST, path);
    }
  );
}

export async function saveJobAlert(params: {
  label: string;
  query?: string;
  country?: string;
  category?: string;
  visaFilter?: string;
}): Promise<void> {
  const uid = requireUserId();
  const docId = makeShortId('alert');
  const path = `users/${uid}/job_alerts/${docId}`;
  try {
    await setDoc(
      doc(db, 'users', uid, 'job_alerts', docId),
      cleanObject({
        userId: uid,
        label: params.label.trim().slice(0, 180),
        query: params.query?.trim().slice(0, 120) || null,
        country: params.country && params.country !== 'All' ? params.country.trim().slice(0, 80) : null,
        category: params.category && params.category !== 'All' ? params.category.trim().slice(0, 80) : null,
        visaFilter: params.visaFilter && params.visaFilter !== 'all' ? params.visaFilter.trim().slice(0, 40) : null,
        createdAt: serverTimestamp(),
      })
    );
  } catch (err) {
    logFirestoreError(err, OperationType.CREATE, path);
    throw err;
  }
}

export async function deleteJobAlert(alertId: string): Promise<void> {
  const uid = requireUserId();
  const path = `users/${uid}/job_alerts/${alertId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'job_alerts', alertId));
  } catch (err) {
    logFirestoreError(err, OperationType.DELETE, path);
    throw err;
  }
}

export async function submitHiringEnquiry(enquiry: HiringEnquiryRecord): Promise<string> {
  const uid = requireUserId();
  const reference = `TSE-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
  const docId = makeShortId('enq');
  const path = `users/${uid}/enquiries/${docId}`;
  try {
    await setDoc(
      doc(db, 'users', uid, 'enquiries', docId),
      cleanObject({
        userId: uid,
        reference,
        companyName: enquiry.companyName.trim().slice(0, 140),
        contactName: enquiry.contactName.trim().slice(0, 120),
        email: enquiry.email.trim().slice(0, 160),
        phone: enquiry.phone?.trim().slice(0, 40) || null,
        destinationCountry: enquiry.destinationCountry?.trim().slice(0, 80) || null,
        roleTitle: enquiry.roleTitle.trim().slice(0, 140),
        vacancies: Math.max(1, Math.min(500, enquiry.vacancies || 1)),
        notes: enquiry.notes?.trim().slice(0, 600) || null,
        createdAt: serverTimestamp(),
      })
    );
    return reference;
  } catch (err) {
    logFirestoreError(err, OperationType.CREATE, path);
    throw err;
  }
}

export async function submitListingReport(params: {
  opportunityId: string;
  opportunityTitle: string;
  sourceName?: string | null;
  reason: string;
  details?: string;
}): Promise<void> {
  const uid = requireUserId();
  const docId = makeShortId('rep');
  const path = `users/${uid}/reports/${docId}`;
  try {
    await setDoc(
      doc(db, 'users', uid, 'reports', docId),
      cleanObject({
        userId: uid,
        opportunityId: params.opportunityId.slice(0, 160),
        opportunityTitle: params.opportunityTitle.slice(0, 180),
        sourceName: params.sourceName?.trim().slice(0, 80) || null,
        reason: params.reason.slice(0, 120),
        details: params.details?.trim().slice(0, 1000) || null,
        status: 'open',
        createdAt: serverTimestamp(),
      })
    );
  } catch (err) {
    logFirestoreError(err, OperationType.CREATE, path);
    throw err;
  }
}
