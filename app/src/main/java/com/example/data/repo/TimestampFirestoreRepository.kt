package com.example.data.repo

import android.content.Context
import com.example.R
import com.example.data.model.ApplicationRecord
import com.example.data.model.EmployerJobListing
import com.example.data.model.EmployerProfile
import com.example.data.model.EmployerSubmission
import com.example.data.model.HiringEnquiryRecord
import com.example.data.model.JobAlertRecord
import com.example.data.model.JobRecord
import com.example.data.model.ListingReportRecord
import com.example.data.model.SavedOpportunity
import com.example.data.model.SeekerProfile
import com.example.data.model.UserAccount
import com.example.data.util.JobFormatting
import com.google.firebase.Firebase
import com.google.firebase.auth.auth
import com.google.firebase.firestore.DocumentSnapshot
import com.google.firebase.firestore.FieldValue
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.firestore.Query
import com.google.firebase.firestore.snapshots
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map
import kotlinx.coroutines.tasks.await
import java.util.UUID

class TimestampFirestoreRepository(context: Context) {
    private val firestore: FirebaseFirestore = FirebaseFirestore.getInstance(
        context.getString(R.string.firestore_database_id)
    )

    private fun requireUserId(): String {
        val uid = Firebase.auth.currentUser?.uid
        check(!uid.isNullOrBlank()) { "Please sign in with Google to continue." }
        return uid
    }

    private fun usersCol() = firestore.collection("users")
    private fun jobsCol() = firestore.collection("jobs")
    private fun employerSubmissionsCol() = firestore.collection("employer_submissions")

    private fun cleanMap(raw: Map<String, Any?>): Map<String, Any> =
        buildMap {
            raw.forEach { (k, v) -> if (v != null) put(k, v) }
        }

    // --- Public approved jobs ---
    fun observeApprovedJobs(): Flow<List<JobRecord>> =
        jobsCol()
            .whereEqualTo("approvalStatus", "approved")
            .snapshots()
            .map { snapshot ->
                snapshot.documents.mapNotNull { doc ->
                    doc.toObject(EmployerJobListing::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                        ?.toJobRecord()
                }
            }

    // --- Admin queues ---
    fun observeAllEmployerSubmissions(): Flow<List<EmployerSubmission>> =
        employerSubmissionsCol()
            .orderBy("updatedAt", Query.Direction.DESCENDING)
            .snapshots()
            .map { snapshot ->
                snapshot.documents.mapNotNull { doc ->
                    doc.toObject(EmployerSubmission::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                }
            }

    fun observeAllEmployerJobsForAdmin(): Flow<List<EmployerJobListing>> =
        jobsCol()
            .orderBy("updatedAt", Query.Direction.DESCENDING)
            .snapshots()
            .map { snapshot ->
                snapshot.documents.mapNotNull { doc ->
                    doc.toObject(EmployerJobListing::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                }
            }

    // --- User Account ---
    fun observeUserAccount(uid: String): Flow<UserAccount?> =
        usersCol().document(uid)
            .snapshots()
            .map { doc ->
                if (!doc.exists()) null
                else doc.toObject(UserAccount::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
            }

    suspend fun ensureUserAccount(
        uid: String,
        fullName: String,
        email: String,
        role: String = "job_seeker"
    ): Result<Unit> {
        val path = "users/$uid"
        return try {
            val docRef = usersCol().document(uid)
            val snap = docRef.get().await()
            if (!snap.exists()) {
                val safeRole = if (role == "employer") "employer" else "job_seeker"
                val paymentStatus = if (safeRole == "employer") "exempt" else "unpaid"
                val payload = cleanMap(
                    mapOf(
                        "uid" to uid,
                        "fullName" to fullName.trim().ifEmpty { email.substringBefore("@").ifEmpty { "Member" } }.take(120),
                        "email" to email.trim().take(160),
                        "role" to safeRole,
                        "paymentStatus" to paymentStatus,
                        "profileCompleted" to false,
                        "createdAt" to FieldValue.serverTimestamp(),
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                )
                docRef.set(payload).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "write", path)
            Result.failure(e)
        }
    }

    suspend fun updateUserRole(
        fullName: String,
        role: String,
        country: String? = null,
        phone: String? = null,
        profileCompleted: Boolean? = null
    ): Result<Unit> {
        val uid = try { requireUserId() } catch (e: Exception) { return Result.failure(e) }
        val path = "users/$uid"
        return try {
            val updates = mutableMapOf<String, Any>(
                "fullName" to fullName.trim().ifEmpty { "Member" }.take(120),
                "role" to if (role == "employer") "employer" else "job_seeker",
                "updatedAt" to FieldValue.serverTimestamp()
            )
            country?.takeIf { it.isNotBlank() }?.let { updates["country"] = it.take(80) }
            phone?.takeIf { it.isNotBlank() }?.let { updates["phone"] = it.take(30) }
            if (profileCompleted != null) updates["profileCompleted"] = profileCompleted
            usersCol().document(uid).update(updates).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "update", path)
            Result.failure(e)
        }
    }

    // --- Seeker Profile ---
    fun observeSeekerProfile(uid: String): Flow<SeekerProfile?> =
        usersCol().document(uid).collection("seeker_profile").document("current")
            .snapshots()
            .map { doc ->
                if (!doc.exists()) null
                else doc.toObject(SeekerProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
            }

    suspend fun saveSeekerProfile(profile: SeekerProfile): Result<Unit> {
        val uid = try { requireUserId() } catch (e: Exception) { return Result.failure(e) }
        val path = "users/$uid/seeker_profile/current"
        return try {
            val ref = usersCol().document(uid).collection("seeker_profile").document("current")
            val existing = ref.get().await()
            val payload = cleanMap(
                mapOf(
                    "uid" to uid,
                    "fullName" to profile.fullName.trim().take(120),
                    "dateOfBirth" to profile.dateOfBirth?.trim()?.takeIf { it.isNotEmpty() }?.take(24),
                    "nationality" to profile.nationality?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "countryOfResidence" to profile.countryOfResidence?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "phone" to profile.phone?.trim()?.takeIf { it.isNotEmpty() }?.take(30),
                    "email" to profile.email.trim().take(160),
                    "currentLocation" to profile.currentLocation?.trim()?.takeIf { it.isNotEmpty() }?.take(120),
                    "jobCategory" to profile.jobCategory?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "preferredJobTitle" to profile.preferredJobTitle?.trim()?.takeIf { it.isNotEmpty() }?.take(120),
                    "yearsExperience" to profile.yearsExperience?.trim()?.takeIf { it.isNotEmpty() }?.take(40),
                    "employmentStatus" to profile.employmentStatus?.trim()?.takeIf { it.isNotEmpty() }?.take(60),
                    "educationLevel" to profile.educationLevel?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "skills" to profile.skills?.trim()?.takeIf { it.isNotEmpty() }?.take(800),
                    "languages" to profile.languages?.trim()?.takeIf { it.isNotEmpty() }?.take(240),
                    "preferredDestination" to profile.preferredDestination?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "expectedSalary" to profile.expectedSalary?.trim()?.takeIf { it.isNotEmpty() }?.take(60),
                    "availability" to profile.availability?.trim()?.takeIf { it.isNotEmpty() }?.take(60),
                    "cvFileName" to profile.cvFileName?.trim()?.takeIf { it.isNotEmpty() }?.take(200),
                    "passportNoticeAccepted" to profile.passportNoticeAccepted,
                    "createdAt" to (if (existing.exists()) existing.getTimestamp("createdAt") ?: FieldValue.serverTimestamp() else FieldValue.serverTimestamp()),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
            ref.set(payload).await()
            usersCol().document(uid).update(
                mapOf(
                    "fullName" to profile.fullName.trim().take(120),
                    "country" to (profile.countryOfResidence?.trim()?.take(80) ?: ""),
                    "profileCompleted" to true,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "write", path)
            Result.failure(e)
        }
    }

    // --- Employer Profile & Admin Submission Queue ---
    fun observeEmployerProfile(uid: String): Flow<EmployerProfile?> =
        usersCol().document(uid).collection("employer_profile").document("current")
            .snapshots()
            .map { doc ->
                if (!doc.exists()) null
                else doc.toObject(EmployerProfile::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
            }

    suspend fun submitEmployerForReview(profile: EmployerProfile): Result<Unit> {
        val uid = try { requireUserId() } catch (e: Exception) { return Result.failure(e) }
        val profilePath = "users/$uid/employer_profile/current"
        val submissionPath = "employer_submissions/$uid"
        if (profile.companyName.trim().length < 2) {
            return Result.failure(IllegalArgumentException("Please enter your company name."))
        }
        return try {
            val profileRef = usersCol().document(uid).collection("employer_profile").document("current")
            val subRef = employerSubmissionsCol().document(uid)
            val existingProfile = profileRef.get().await()
            val existingSub = subRef.get().await()

            val profilePayload = cleanMap(
                mapOf(
                    "uid" to uid,
                    "companyName" to profile.companyName.trim().take(140),
                    "country" to profile.country.trim().take(80),
                    "city" to profile.city?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "industry" to profile.industry.trim().take(80),
                    "website" to profile.website?.trim()?.takeIf { it.isNotEmpty() }?.take(240),
                    "description" to profile.description?.trim()?.takeIf { it.isNotEmpty() }?.take(1500),
                    "contactName" to profile.contactName.trim().take(120),
                    "contactEmail" to profile.contactEmail.trim().take(160),
                    "contactPhone" to profile.contactPhone?.trim()?.takeIf { it.isNotEmpty() }?.take(30),
                    "registrationNumber" to profile.registrationNumber?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "approvalStatus" to "pending",
                    "createdAt" to (if (existingProfile.exists()) existingProfile.getTimestamp("createdAt") ?: FieldValue.serverTimestamp() else FieldValue.serverTimestamp()),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
            profileRef.set(profilePayload).await()

            val subPayload = cleanMap(
                mapOf(
                    "employerId" to uid,
                    "companyName" to profile.companyName.trim().take(140),
                    "country" to profile.country.trim().take(80),
                    "city" to profile.city?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "industry" to profile.industry.trim().take(80),
                    "website" to profile.website?.trim()?.takeIf { it.isNotEmpty() }?.take(240),
                    "description" to profile.description?.trim()?.takeIf { it.isNotEmpty() }?.take(1500),
                    "contactName" to profile.contactName.trim().take(120),
                    "contactEmail" to profile.contactEmail.trim().take(160),
                    "contactPhone" to profile.contactPhone?.trim()?.takeIf { it.isNotEmpty() }?.take(30),
                    "registrationNumber" to profile.registrationNumber?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "status" to "pending",
                    "createdAt" to (if (existingSub.exists()) existingSub.getTimestamp("createdAt") ?: FieldValue.serverTimestamp() else FieldValue.serverTimestamp()),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
            subRef.set(subPayload).await()

            usersCol().document(uid).update(
                mapOf(
                    "role" to "employer",
                    "fullName" to profile.contactName.trim().ifEmpty { profile.companyName.trim() }.take(120),
                    "profileCompleted" to true,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()

            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "write", "$profilePath | $submissionPath")
            Result.failure(e)
        }
    }

    suspend fun reviewEmployerSubmission(
        employerId: String,
        newStatus: String,
        reviewerNotes: String? = null
    ): Result<Unit> {
        val safeStatus = if (newStatus == "approved") "approved" else "rejected"
        val path = "employer_submissions/$employerId"
        return try {
            val subRef = employerSubmissionsCol().document(employerId)
            val subUpdates = mutableMapOf<String, Any>(
                "status" to safeStatus,
                "updatedAt" to FieldValue.serverTimestamp()
            )
            reviewerNotes?.trim()?.takeIf { it.isNotEmpty() }?.let {
                subUpdates["reviewerNotes"] = it.take(600)
            }
            subRef.update(subUpdates).await()

            val profileRef = usersCol().document(employerId).collection("employer_profile").document("current")
            val profileSnap = profileRef.get().await()
            if (profileSnap.exists()) {
                profileRef.update(
                    mapOf(
                        "approvalStatus" to safeStatus,
                        "updatedAt" to FieldValue.serverTimestamp()
                    )
                ).await()
            }
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "update", path)
            Result.failure(e)
        }
    }

    suspend fun reviewEmployerJobListing(jobId: String, newStatus: String): Result<Unit> {
        val safeStatus = when (newStatus) {
            "approved", "rejected", "closed" -> newStatus
            else -> "pending"
        }
        val path = "jobs/$jobId"
        return try {
            jobsCol().document(jobId).update(
                mapOf(
                    "approvalStatus" to safeStatus,
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "update", path)
            Result.failure(e)
        }
    }

    // --- Employer Job Listings ---
    fun observeEmployerJobs(uid: String): Flow<List<EmployerJobListing>> =
        jobsCol()
            .whereEqualTo("employerId", uid)
            .snapshots()
            .map { snapshot ->
                snapshot.documents.mapNotNull { doc ->
                    doc.toObject(EmployerJobListing::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                }
            }

    suspend fun createEmployerJob(job: EmployerJobListing): Result<String> {
        val uid = try { requireUserId() } catch (e: Exception) { return Result.failure(e) }
        val docId = JobFormatting.sanitizeFirestoreId("job_${UUID.randomUUID().toString().replace("-", "")}")
        val path = "jobs/$docId"
        return try {
            val payload = cleanMap(
                mapOf(
                    "employerId" to uid,
                    "title" to job.title.trim().take(140),
                    "companyName" to job.companyName.trim().take(140),
                    "destinationCountry" to job.destinationCountry.trim().take(80),
                    "location" to job.location.trim().take(120),
                    "category" to job.category.trim().take(80),
                    "salaryLabel" to job.salaryLabel?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "currency" to (job.currency?.trim()?.take(10) ?: "USD"),
                    "employmentType" to job.employmentType.trim().take(40),
                    "vacancies" to job.vacancies.coerceIn(1, 500),
                    "experienceLevel" to job.experienceLevel?.trim()?.takeIf { it.isNotEmpty() }?.take(60),
                    "shortDescription" to job.shortDescription?.trim()?.takeIf { it.isNotEmpty() }?.take(280),
                    "description" to job.description?.trim()?.takeIf { it.isNotEmpty() }?.take(3000),
                    "deadline" to job.deadline?.trim()?.takeIf { it.isNotEmpty() }?.take(30),
                    "visaSponsorship" to job.visaSponsorship,
                    "relocationAssistance" to job.relocationAssistance,
                    "approvalStatus" to "pending",
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
            jobsCol().document(docId).set(payload).await()
            Result.success(docId)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "write", path)
            Result.failure(e)
        }
    }

    suspend fun closeEmployerJob(jobId: String): Result<Unit> {
        val path = "jobs/$jobId"
        return try {
            jobsCol().document(jobId).update(
                mapOf(
                    "approvalStatus" to "closed",
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            ).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "update", path)
            Result.failure(e)
        }
    }

    // --- Saved Opportunities ---
    fun observeSavedOpportunities(uid: String): Flow<List<SavedOpportunity>> =
        usersCol().document(uid).collection("saved_opportunities")
            .orderBy("createdAt", Query.Direction.DESCENDING)
            .snapshots()
            .map { snapshot ->
                snapshot.documents.mapNotNull { doc ->
                    doc.toObject(SavedOpportunity::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                }
            }

    suspend fun toggleSavedOpportunity(
        opportunityId: String,
        opportunityType: String,
        title: String,
        organization: String,
        country: String,
        sourceName: String?,
        currentlySaved: Boolean
    ): Result<Boolean> {
        val uid = try { requireUserId() } catch (e: Exception) { return Result.failure(e) }
        val docId = JobFormatting.sanitizeFirestoreId("saved_${opportunityType}_$opportunityId")
        val path = "users/$uid/saved_opportunities/$docId"
        return try {
            val ref = usersCol().document(uid).collection("saved_opportunities").document(docId)
            if (currentlySaved) {
                ref.delete().await()
                Result.success(false)
            } else {
                val payload = cleanMap(
                    mapOf(
                        "userId" to uid,
                        "opportunityId" to opportunityId.take(160),
                        "opportunityType" to opportunityType,
                        "title" to title.take(180),
                        "organization" to organization.take(140),
                        "country" to country.take(80),
                        "sourceName" to sourceName?.takeIf { it.isNotBlank() }?.take(80),
                        "createdAt" to FieldValue.serverTimestamp()
                    )
                )
                ref.set(payload).await()
                Result.success(true)
            }
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "write", path)
            Result.failure(e)
        }
    }

    // --- Applications ---
    fun observeApplications(uid: String): Flow<List<ApplicationRecord>> =
        usersCol().document(uid).collection("applications")
            .orderBy("createdAt", Query.Direction.DESCENDING)
            .snapshots()
            .map { snapshot ->
                snapshot.documents.mapNotNull { doc ->
                    doc.toObject(ApplicationRecord::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                }
            }

    suspend fun submitApplication(
        opportunityId: String,
        opportunityType: String,
        title: String,
        companyName: String,
        destinationCountry: String,
        coverNote: String?,
        sourceName: String?
    ): Result<Unit> {
        val uid = try { requireUserId() } catch (e: Exception) { return Result.failure(e) }
        val docId = JobFormatting.sanitizeFirestoreId("app_${opportunityType}_$opportunityId")
        val path = "users/$uid/applications/$docId"
        return try {
            val ref = usersCol().document(uid).collection("applications").document(docId)
            if (ref.get().await().exists()) {
                return Result.failure(IllegalStateException("You have already submitted an application for this listing."))
            }
            val payload = cleanMap(
                mapOf(
                    "userId" to uid,
                    "opportunityId" to opportunityId.take(160),
                    "opportunityType" to opportunityType,
                    "title" to title.take(180),
                    "companyName" to companyName.take(140),
                    "destinationCountry" to destinationCountry.take(80),
                    "coverNote" to coverNote?.trim()?.takeIf { it.isNotEmpty() }?.take(1500),
                    "sourceName" to sourceName?.trim()?.takeIf { it.isNotEmpty() }?.take(100),
                    "status" to "submitted",
                    "createdAt" to FieldValue.serverTimestamp(),
                    "updatedAt" to FieldValue.serverTimestamp()
                )
            )
            ref.set(payload).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "write", path)
            Result.failure(e)
        }
    }

    // --- Job Alerts ---
    fun observeJobAlerts(uid: String): Flow<List<JobAlertRecord>> =
        usersCol().document(uid).collection("job_alerts")
            .orderBy("createdAt", Query.Direction.DESCENDING)
            .snapshots()
            .map { snapshot ->
                snapshot.documents.mapNotNull { doc ->
                    doc.toObject(JobAlertRecord::class.java, DocumentSnapshot.ServerTimestampBehavior.ESTIMATE)
                }
            }

    suspend fun saveJobAlert(
        label: String,
        query: String?,
        country: String?,
        category: String?,
        visaFilter: String?
    ): Result<Unit> {
        val uid = try { requireUserId() } catch (e: Exception) { return Result.failure(e) }
        val docId = JobFormatting.sanitizeFirestoreId("alert_${UUID.randomUUID().toString().replace("-", "")}")
        val path = "users/$uid/job_alerts/$docId"
        return try {
            val payload = cleanMap(
                mapOf(
                    "userId" to uid,
                    "label" to label.trim().take(180),
                    "query" to query?.trim()?.takeIf { it.isNotEmpty() }?.take(120),
                    "country" to country?.trim()?.takeIf { it.isNotEmpty() && it != "All" }?.take(80),
                    "category" to category?.trim()?.takeIf { it.isNotEmpty() && it != "All" }?.take(80),
                    "visaFilter" to visaFilter?.trim()?.takeIf { it.isNotEmpty() && it != "all" }?.take(40),
                    "createdAt" to FieldValue.serverTimestamp()
                )
            )
            usersCol().document(uid).collection("job_alerts").document(docId).set(payload).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "write", path)
            Result.failure(e)
        }
    }

    suspend fun deleteJobAlert(alertId: String): Result<Unit> {
        val uid = try { requireUserId() } catch (e: Exception) { return Result.failure(e) }
        val path = "users/$uid/job_alerts/$alertId"
        return try {
            usersCol().document(uid).collection("job_alerts").document(alertId).delete().await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "delete", path)
            Result.failure(e)
        }
    }

    // --- Enquiries & Reports ---
    suspend fun submitHiringEnquiry(enquiry: HiringEnquiryRecord): Result<String> {
        val uid = try { requireUserId() } catch (e: Exception) { return Result.failure(e) }
        val reference = "TSE-${UUID.randomUUID().toString().take(8).uppercase()}"
        val docId = JobFormatting.sanitizeFirestoreId("enq_${UUID.randomUUID().toString().replace("-", "")}")
        val path = "users/$uid/enquiries/$docId"
        return try {
            val payload = cleanMap(
                mapOf(
                    "userId" to uid,
                    "reference" to reference,
                    "companyName" to enquiry.companyName.trim().take(140),
                    "contactName" to enquiry.contactName.trim().take(120),
                    "email" to enquiry.email.trim().take(160),
                    "phone" to enquiry.phone?.trim()?.takeIf { it.isNotEmpty() }?.take(40),
                    "destinationCountry" to enquiry.destinationCountry?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "roleTitle" to enquiry.roleTitle.trim().take(140),
                    "vacancies" to enquiry.vacancies.coerceIn(1, 500),
                    "notes" to enquiry.notes?.trim()?.takeIf { it.isNotEmpty() }?.take(600),
                    "createdAt" to FieldValue.serverTimestamp()
                )
            )
            usersCol().document(uid).collection("enquiries").document(docId).set(payload).await()
            Result.success(reference)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "write", path)
            Result.failure(e)
        }
    }

    suspend fun submitListingReport(
        opportunityId: String,
        opportunityTitle: String,
        sourceName: String?,
        reason: String,
        details: String?
    ): Result<Unit> {
        val uid = try { requireUserId() } catch (e: Exception) { return Result.failure(e) }
        val docId = JobFormatting.sanitizeFirestoreId("rep_${UUID.randomUUID().toString().replace("-", "")}")
        val path = "users/$uid/reports/$docId"
        return try {
            val payload = cleanMap(
                mapOf(
                    "userId" to uid,
                    "opportunityId" to opportunityId.take(160),
                    "opportunityTitle" to opportunityTitle.take(180),
                    "sourceName" to sourceName?.trim()?.takeIf { it.isNotEmpty() }?.take(80),
                    "reason" to reason.take(120),
                    "details" to details?.trim()?.takeIf { it.isNotEmpty() }?.take(1000),
                    "status" to "open",
                    "createdAt" to FieldValue.serverTimestamp()
                )
            )
            usersCol().document(uid).collection("reports").document(docId).set(payload).await()
            Result.success(Unit)
        } catch (e: CancellationException) {
            throw e
        } catch (e: Exception) {
            FirestoreErrorHandler.handleFirestoreError(e, "write", path)
            Result.failure(e)
        }
    }
}
