package com.example.data.model

import androidx.annotation.Keep
import com.google.firebase.Timestamp
import com.google.firebase.firestore.DocumentId
import com.google.firebase.firestore.IgnoreExtraProperties
import com.google.firebase.firestore.ServerTimestamp
import kotlinx.serialization.Serializable

// --- Bundled JSON seed dataset models ---

@Serializable
data class SeedDatasetStats(
    val totalJobs: Int = 0,
    val totalCountries: Int = 0,
    val totalCompanies: Int = 0,
    val totalVisaSponsored: Int = 0,
    val totalCasualJobs: Int = 0,
    val totalProfessionalJobs: Int = 0,
    val totalRemoteJobs: Int = 0,
    val connectedSources: Int = 0
)

@Serializable
data class SeedDataset(
    val generatedAt: String = "",
    val stats: SeedDatasetStats = SeedDatasetStats(),
    val companies: List<CompanyRecord> = emptyList(),
    val jobs: List<JobRecord> = emptyList()
)

@Serializable
data class JobRecord(
    val id: String = "",
    val employerId: String = "",
    val title: String = "",
    val companyName: String = "",
    val companyDescription: String? = null,
    val destinationCountry: String = "",
    val location: String = "",
    val city: String? = null,
    val category: String = "",
    val industry: String? = null,
    val workMode: String? = "on-site",
    val salaryMin: Double? = null,
    val salaryMax: Double? = null,
    val salaryLabel: String = "",
    val currency: String = "USD",
    val employmentType: String = "Full-time",
    val vacancies: Int = 1,
    val experienceLevel: String = "",
    val qualifications: String? = null,
    val requiredDocuments: String? = null,
    val shortDescription: String = "",
    val description: String = "",
    val responsibilities: String? = null,
    val benefits: String? = null,
    val deadline: String = "",
    val visaSponsorship: Boolean = false,
    val sponsorshipStatus: String? = null,
    val relocationAssistance: Boolean = false,
    val verifiedEmployer: Boolean = false,
    val isSample: Boolean = false,
    val isExternal: Boolean = false,
    val sourceName: String? = null,
    val sourceUrl: String? = null,
    val publishedAt: String? = null,
    val lastVerifiedAt: String? = null,
    val listingStatus: String? = null,
    val featured: Boolean = false,
    val approvalStatus: String = "approved",
    val tintKey: String? = "lavender",
    val imageKey: String? = null
)

@Serializable
data class CompanyRecord(
    val id: String = "",
    val name: String = "",
    val country: String = "",
    val industry: String = "",
    val description: String? = null,
    val website: String? = null,
    val careersUrl: String? = null,
    val vacancyCount: Int = 0,
    val verified: Boolean = false,
    val isExternal: Boolean = false,
    val sourceName: String? = null
)

data class ScholarshipRecord(
    val id: String,
    val title: String,
    val provider: String,
    val country: String,
    val qualificationLevel: String,
    val coverage: String,
    val eligibility: String,
    val deadline: String,
    val officialUrl: String,
    val sourceName: String,
    val fundingType: String,
    val scholarshipType: String,
    val lastVerifiedAt: String
)

data class VisaServiceItem(
    val id: String,
    val title: String,
    val summary: String,
    val provider: String,
    val feeDisclosure: String,
    val refundPolicy: String
)

data class CountryGuide(
    val shortName: String,
    val fullName: String,
    val pathway: String,
    val highlights: List<String>,
    val officialUrl: String
)

data class CountryInfo(
    val name: String,
    val flag: String,
    val callingCode: String,
    val currency: String,
    val currencySymbol: String,
    val note: String = ""
)

data class PaymentCountryConfig(
    val name: String,
    val flag: String,
    val callingCode: String,
    val currency: String,
    val region: String,
    val methods: List<String>
)

data class JobDatabaseSections(
    val popular: List<JobRecord> = emptyList(),
    val latestInternational: List<JobRecord> = emptyList(),
    val visaSponsorship: List<JobRecord> = emptyList(),
    val healthcare: List<JobRecord> = emptyList(),
    val casual: List<JobRecord> = emptyList(),
    val drivingLogistics: List<JobRecord> = emptyList(),
    val warehouseFactory: List<JobRecord> = emptyList(),
    val hospitality: List<JobRecord> = emptyList(),
    val professional: List<JobRecord> = emptyList()
)

data class AssignedFeaturedJob(
    val job: JobRecord,
    val imageResId: Int,
    val imageAlt: String
)

data class BriefJobDetails(
    val description: String,
    val qualifications: List<String>,
    val keySkills: List<String>,
    val responsibilities: List<String>
)

enum class SponsorshipTone {
    CONFIRMED, ELIGIBLE, UNCONFIRMED
}

data class SponsorshipBadge(
    val label: String,
    val tone: SponsorshipTone
)

data class JobFilterState(
    val query: String = "",
    val country: String = "All",
    val category: String = "All",
    val industry: String = "All",
    val employmentType: String = "All",
    val experience: String = "All",
    val qualification: String = "All",
    val visaFilter: String = "all",
    val internshipsOnly: Boolean = false,
    val savedOnly: Boolean = false,
    val sort: String = "newest"
)

// --- Firestore Models (must keep no-arg constructors and nullable @ServerTimestamp) ---

@Keep
@IgnoreExtraProperties
data class UserAccount(
    @DocumentId val id: String = "",
    val uid: String = "",
    val fullName: String = "",
    val email: String = "",
    val country: String? = null,
    val callingCode: String? = null,
    val phone: String? = null,
    val role: String = "job_seeker",
    val paymentStatus: String = "unpaid",
    val profileCompleted: Boolean = false,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class SeekerProfile(
    @DocumentId val id: String = "",
    val uid: String = "",
    val fullName: String = "",
    val dateOfBirth: String? = null,
    val nationality: String? = null,
    val countryOfResidence: String? = null,
    val phone: String? = null,
    val email: String = "",
    val currentLocation: String? = null,
    val jobCategory: String? = null,
    val preferredJobTitle: String? = null,
    val yearsExperience: String? = null,
    val employmentStatus: String? = null,
    val educationLevel: String? = null,
    val skills: String? = null,
    val languages: String? = null,
    val preferredDestination: String? = null,
    val expectedSalary: String? = null,
    val availability: String? = null,
    val cvFileName: String? = null,
    val passportNoticeAccepted: Boolean = false,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class EmployerProfile(
    @DocumentId val id: String = "",
    val uid: String = "",
    val companyName: String = "",
    val country: String = "",
    val city: String? = null,
    val industry: String = "",
    val website: String? = null,
    val description: String? = null,
    val contactName: String = "",
    val contactEmail: String = "",
    val contactPhone: String? = null,
    val registrationNumber: String? = null,
    val approvalStatus: String = "not_submitted",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class EmployerSubmission(
    @DocumentId val id: String = "",
    val employerId: String = "",
    val companyName: String = "",
    val country: String = "",
    val city: String? = null,
    val industry: String = "",
    val website: String? = null,
    val description: String? = null,
    val contactName: String = "",
    val contactEmail: String = "",
    val contactPhone: String? = null,
    val registrationNumber: String? = null,
    val status: String = "pending",
    val reviewerNotes: String? = null,
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class SavedOpportunity(
    @DocumentId val id: String = "",
    val userId: String = "",
    val opportunityId: String = "",
    val opportunityType: String = "job",
    val title: String = "",
    val organization: String = "",
    val country: String = "",
    val sourceName: String? = null,
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class ApplicationRecord(
    @DocumentId val id: String = "",
    val userId: String = "",
    val opportunityId: String = "",
    val opportunityType: String = "job",
    val title: String = "",
    val companyName: String = "",
    val destinationCountry: String = "",
    val coverNote: String? = null,
    val sourceName: String? = null,
    val status: String = "submitted",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class JobAlertRecord(
    @DocumentId val id: String = "",
    val userId: String = "",
    val label: String = "",
    val query: String? = null,
    val country: String? = null,
    val category: String? = null,
    val visaFilter: String? = null,
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class HiringEnquiryRecord(
    @DocumentId val id: String = "",
    val userId: String = "",
    val reference: String = "",
    val companyName: String = "",
    val contactName: String = "",
    val email: String = "",
    val phone: String? = null,
    val destinationCountry: String? = null,
    val roleTitle: String = "",
    val vacancies: Int = 1,
    val notes: String? = null,
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class ListingReportRecord(
    @DocumentId val id: String = "",
    val userId: String = "",
    val opportunityId: String = "",
    val opportunityTitle: String = "",
    val sourceName: String? = null,
    val reason: String = "",
    val details: String? = null,
    val status: String = "open",
    @ServerTimestamp val createdAt: Timestamp? = null
)

@Keep
@IgnoreExtraProperties
data class EmployerJobListing(
    @DocumentId val id: String = "",
    val employerId: String = "",
    val title: String = "",
    val companyName: String = "",
    val destinationCountry: String = "",
    val location: String = "",
    val category: String = "",
    val salaryLabel: String? = null,
    val currency: String? = "USD",
    val employmentType: String = "Full-time",
    val vacancies: Int = 1,
    val experienceLevel: String? = null,
    val shortDescription: String? = null,
    val description: String? = null,
    val deadline: String? = null,
    val visaSponsorship: Boolean = false,
    val relocationAssistance: Boolean = false,
    val approvalStatus: String = "pending",
    @ServerTimestamp val createdAt: Timestamp? = null,
    @ServerTimestamp val updatedAt: Timestamp? = null
) {
    fun toJobRecord(): JobRecord = JobRecord(
        id = id,
        employerId = employerId,
        title = title,
        companyName = companyName,
        destinationCountry = destinationCountry,
        location = location,
        category = category,
        salaryLabel = salaryLabel.orEmpty(),
        currency = currency ?: "USD",
        employmentType = employmentType,
        vacancies = vacancies,
        experienceLevel = experienceLevel.orEmpty(),
        shortDescription = shortDescription.orEmpty(),
        description = description.orEmpty(),
        deadline = deadline.orEmpty(),
        visaSponsorship = visaSponsorship,
        sponsorshipStatus = if (visaSponsorship) "confirmed" else "unconfirmed",
        relocationAssistance = relocationAssistance,
        verifiedEmployer = approvalStatus == "approved",
        isSample = false,
        isExternal = false,
        sourceName = "Employer Direct",
        approvalStatus = approvalStatus
    )
}
