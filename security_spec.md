# Terralink Careers — Security Specification

## 1. Data Invariants
1. **Role Integrity**: A user signing up can only create a `/users/{uid}` document with `role` in `['job_seeker', 'employer']` and `paymentStatus` in `['unpaid']`. Users cannot self-assign `admin` or change their own `role`, `paymentStatus`, or `accountStatus`.
2. **Payment Verification Gate**: Job seekers cannot submit `/applications/{appId}` unless their `/users/{uid}` document has `paymentStatus` in `['paid', 'exempt']` OR `/platform_settings/global.feeEnabled == false`. Client writes cannot set `/payments/{id}.status` to `'confirmed'`.
3. **Employer Isolation**: Employers can only read/update `/applications/{appId}` where `resource.data.employerId == request.auth.uid`, and can only create `/jobs/{jobId}` with `approvalStatus == 'pending'`, `verifiedEmployer == false`, and `featured == false`.
4. **PII Isolation**: `/users/{uid}`, `/job_seekers/{uid}`, `/documents/{docId}`, and `/payments/{paymentId}` are strictly restricted to owner or admin.
5. **Immutable Audit Logs**: `/audit_logs/{logId}` and `/admin_audit_logs/{logId}` can only be created and read by verified admins; updates and deletes are forbidden.
6. **Active Account Gate**: Suspended users (`accountStatus == 'suspended'`) cannot create applications, payments, messages, jobs, or update profiles.
7. **Admin Role Protection**: Only verified bootstrapped admins or active `/admin_roles/{uid}` holders can access admin reads/writes, approve/reject payments, suspend/reactivate/delete users, or grant admin roles.

## 2. The "Dirty Dozen" Attack Payloads
1. **Self-Assigned Admin**: `POST /users/{uid}` with `{ "role": "admin" }` → DENIED.
2. **Role Switch on Update**: `PATCH /users/{uid}` changing `role` from `"job_seeker"` to `"employer"` → DENIED.
3. **Free Payment Bypass**: `PATCH /users/{uid}` setting `paymentStatus: "paid"` → DENIED.
4. **Fake Confirmed Payment**: `POST /payments/{id}` with `{ "status": "confirmed" }` or `{ "adminNote": "ok" }` → DENIED.
5. **Unpaid Application**: `POST /applications/{id}` by seeker with `paymentStatus: "unpaid"` while fee enabled → DENIED.
6. **Employer Self-Approval**: `POST /jobs/{id}` with `{ "approvalStatus": "approved", "verifiedEmployer": true }` → DENIED.
7. **Cross-Employer Application Read**: `GET /applications/{appId}` where `employerId != request.auth.uid` → DENIED.
8. **Cross-User PII Read**: `GET /job_seekers/{otherUid}` → DENIED.
9. **Ghost Field Shadow Update**: `PATCH /users/{uid}` adding `{ "isVerified": true }` → DENIED.
10. **Email Spoof Admin**: Token with `email: "lebronderick58@gmail.com"` or `"willymorison28@gmail.com"` and `email_verified: false` → DENIED.
11. **Oversized ID Poisoning**: Document ID > 128 chars or containing invalid characters → DENIED.
12. **Timestamp Forgery**: `POST /applications/{id}` with client-supplied past `createdAt` instead of `request.time` → DENIED.
13. **Suspended Account Action**: `POST /applications/{id}` or `POST /payments/{id}` when `users/{uid}.accountStatus == "suspended"` → DENIED.
14. **Self-Granted Admin Role**: `POST /admin_roles/{uid}` by non-admin → DENIED.
