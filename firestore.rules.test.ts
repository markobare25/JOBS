/**
 * Firestore Security Rules Test Specification (Dirty Dozen Verification).
 * Run with Firebase Emulator Suite (`@firebase/rules-unit-testing`) before production rollout.
 */
export const DIRTY_DOZEN_CASES = [
  { name: 'Self-assigned admin on create', collection: 'users', op: 'create', payload: { role: 'admin' }, expected: 'PERMISSION_DENIED' },
  { name: 'Role switch on update', collection: 'users', op: 'update', payload: { role: 'employer' }, expected: 'PERMISSION_DENIED' },
  { name: 'Client paymentStatus override', collection: 'users', op: 'update', payload: { paymentStatus: 'paid' }, expected: 'PERMISSION_DENIED' },
  { name: 'Fake confirmed payment create', collection: 'payments', op: 'create', payload: { status: 'confirmed' }, expected: 'PERMISSION_DENIED' },
  { name: 'Unpaid job application while fee active', collection: 'applications', op: 'create', payload: { status: 'submitted' }, expected: 'PERMISSION_DENIED' },
  { name: 'Employer self-approved job', collection: 'jobs', op: 'create', payload: { approvalStatus: 'approved', verifiedEmployer: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Cross-employer application read', collection: 'applications', op: 'get', payload: { employerId: 'other-uid' }, expected: 'PERMISSION_DENIED' },
  { name: 'Cross-user job seeker profile read', collection: 'job_seekers', op: 'get', payload: { uid: 'other-uid' }, expected: 'PERMISSION_DENIED' },
  { name: 'Shadow ghost field update', collection: 'users', op: 'update', payload: { isVerified: true }, expected: 'PERMISSION_DENIED' },
  { name: 'Unverified admin email spoof', collection: 'platform_settings', op: 'update', payload: { feeEnabled: false }, expected: 'PERMISSION_DENIED' },
  { name: 'Oversized document ID poisoning', collection: 'jobs', op: 'create', payload: { id: 'a'.repeat(200) }, expected: 'PERMISSION_DENIED' },
  { name: 'Audit log tampering', collection: 'audit_logs', op: 'delete', payload: {}, expected: 'PERMISSION_DENIED' },
] as const;
