package com.example.ui

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.example.data.model.ApplicationRecord
import com.example.data.model.EmployerJobListing
import com.example.data.model.EmployerProfile
import com.example.data.model.EmployerSubmission
import com.example.data.model.HiringEnquiryRecord
import com.example.data.model.JobAlertRecord
import com.example.data.model.JobDatabaseSections
import com.example.data.model.JobFilterState
import com.example.data.model.JobRecord
import com.example.data.model.SavedOpportunity
import com.example.data.model.ScholarshipRecord
import com.example.data.model.SeedDatasetStats
import com.example.data.model.SeekerProfile
import com.example.data.model.UserAccount
import com.example.data.repo.SeedJobRepository
import com.example.data.repo.TimestampFirestoreRepository
import com.example.data.util.JobFormatting
import com.example.data.util.TerralinkConstants
import com.google.firebase.Firebase
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.auth.FirebaseUser
import com.google.firebase.auth.auth
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Job
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.catch
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

enum class AppTab { HOME, JOBS, SCHOLARSHIPS, VISA, ACCOUNT }

data class AppUiState(
    val currentTab: AppTab = AppTab.HOME,
    val accountInitialSection: Int = 0, // 0=Apps, 1=Saved, 2=Profile, 3=FX, 4=Employer, 5=Admin
    val isLoadingJobs: Boolean = true,
    val seededJobs: List<JobRecord> = emptyList(),
    val firestoreApprovedJobs: List<JobRecord> = emptyList(),
    val allJobs: List<JobRecord> = emptyList(),
    val stats: SeedDatasetStats = SeedDatasetStats(),
    val homeSections: JobDatabaseSections = JobDatabaseSections(),
    val filters: JobFilterState = JobFilterState(),
    val filteredJobs: List<JobRecord> = emptyList(),
    val visiblePageCount: Int = 1,
    val recentlyViewedJobs: List<JobRecord> = emptyList(),
    val currentUser: FirebaseUser? = null,
    val isAdmin: Boolean = false,
    val userAccount: UserAccount? = null,
    val seekerProfile: SeekerProfile? = null,
    val employerProfile: EmployerProfile? = null,
    val employerJobs: List<EmployerJobListing> = emptyList(),
    val savedOpportunities: List<SavedOpportunity> = emptyList(),
    val applications: List<ApplicationRecord> = emptyList(),
    val jobAlerts: List<JobAlertRecord> = emptyList(),
    val adminSubmissions: List<EmployerSubmission> = emptyList(),
    val adminJobs: List<EmployerJobListing> = emptyList(),
    val employerSubmittedBanner: String? = null,
    val selectedJob: JobRecord? = null,
    val selectedScholarship: ScholarshipRecord? = null,
    val reportTarget: Pair<String, String>? = null, // id to title
    val showAuthSheet: Boolean = false,
    val showHiringEnquiry: Boolean = false,
    val authLoading: Boolean = false,
    val busyAction: Boolean = false,
    val noticeMessage: String? = null,
    val errorMessage: String? = null
) {
    val savedOpportunityIds: Set<String>
        get() = savedOpportunities.map { it.opportunityId }.toSet()

    val appliedOpportunityIds: Set<String>
        get() = applications.map { it.opportunityId }.toSet()
}

class AppViewModel(
    private val seedRepository: SeedJobRepository,
    private val firestoreRepository: TimestampFirestoreRepository
) : ViewModel() {

    private val _uiState = MutableStateFlow(AppUiState())
    val uiState: StateFlow<AppUiState> = _uiState.asStateFlow()

    private val userListenerJobs = mutableListOf<Job>()
    private val adminListenerJobs = mutableListOf<Job>()

    private val authListener = FirebaseAuth.AuthStateListener { auth ->
        val user = auth.currentUser
        onAuthUserChanged(user)
    }

    init {
        loadSeedJobs()
        observeApprovedPublicJobs()
        Firebase.auth.addAuthStateListener(authListener)
        onAuthUserChanged(Firebase.auth.currentUser)
    }

    override fun onCleared() {
        Firebase.auth.removeAuthStateListener(authListener)
        cancelUserListeners()
        cancelAdminListeners()
        super.onCleared()
    }

    private fun loadSeedJobs() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoadingJobs = true) }
            val dataset = seedRepository.loadSeedDataset()
            _uiState.update { state ->
                val merged = JobFormatting.mergeJobDatabases(state.firestoreApprovedJobs, dataset.jobs)
                recomputeJobs(state.copy(isLoadingJobs = false, seededJobs = dataset.jobs), merged)
            }
        }
    }

    private fun observeApprovedPublicJobs() {
        viewModelScope.launch {
            firestoreRepository.observeApprovedJobs()
                .catch { e ->
                    if (e is CancellationException) throw e
                    // Keep seeded jobs gracefully if Firestore rules/network temporarily unavailable
                }
                .collect { approved ->
                    _uiState.update { state ->
                        val merged = JobFormatting.mergeJobDatabases(approved, state.seededJobs)
                        recomputeJobs(state.copy(firestoreApprovedJobs = approved), merged)
                    }
                }
        }
    }

    private fun recomputeJobs(state: AppUiState, merged: List<JobRecord>): AppUiState {
        val savedIds = state.savedOpportunityIds
        val filtered = JobFormatting.filterAndSortJobs(
            jobs = merged,
            filters = state.filters,
            savedIds = savedIds,
            recommendedCategory = state.seekerProfile?.jobCategory,
            recommendedCountry = state.seekerProfile?.preferredDestination
        )
        return state.copy(
            allJobs = merged,
            stats = JobFormatting.computeDatabaseStats(merged),
            homeSections = JobFormatting.buildHomepageSections(merged),
            filteredJobs = filtered
        )
    }

    private fun cancelUserListeners() {
        userListenerJobs.forEach { it.cancel() }
        userListenerJobs.clear()
    }

    private fun cancelAdminListeners() {
        adminListenerJobs.forEach { it.cancel() }
        adminListenerJobs.clear()
    }

    private fun onAuthUserChanged(user: FirebaseUser?) {
        cancelUserListeners()
        cancelAdminListeners()
        val isAdmin = user?.email?.lowercase() in TerralinkConstants.ADMIN_EMAILS &&
            (user?.isEmailVerified != false)

        if (user == null) {
            _uiState.update {
                recomputeJobs(
                    it.copy(
                        currentUser = null,
                        isAdmin = false,
                        userAccount = null,
                        seekerProfile = null,
                        employerProfile = null,
                        employerJobs = emptyList(),
                        savedOpportunities = emptyList(),
                        applications = emptyList(),
                        jobAlerts = emptyList(),
                        adminSubmissions = emptyList(),
                        adminJobs = emptyList()
                    ),
                    it.allJobs
                )
            }
            return
        }

        _uiState.update { it.copy(currentUser = user, isAdmin = isAdmin, showAuthSheet = false) }
        val uid = user.uid

        viewModelScope.launch {
            firestoreRepository.ensureUserAccount(
                uid = uid,
                fullName = user.displayName ?: user.email?.substringBefore("@") ?: "Member",
                email = user.email.orEmpty()
            )
        }

        userListenerJobs += viewModelScope.launch {
            firestoreRepository.observeUserAccount(uid)
                .catch { e -> if (e is CancellationException) throw e }
                .collect { acc -> _uiState.update { it.copy(userAccount = acc) } }
        }
        userListenerJobs += viewModelScope.launch {
            firestoreRepository.observeSeekerProfile(uid)
                .catch { e -> if (e is CancellationException) throw e }
                .collect { profile ->
                    _uiState.update { state ->
                        recomputeJobs(state.copy(seekerProfile = profile), state.allJobs)
                    }
                }
        }
        userListenerJobs += viewModelScope.launch {
            firestoreRepository.observeEmployerProfile(uid)
                .catch { e -> if (e is CancellationException) throw e }
                .collect { profile ->
                    _uiState.update { it.copy(employerProfile = profile) }
                }
        }
        userListenerJobs += viewModelScope.launch {
            firestoreRepository.observeEmployerJobs(uid)
                .catch { e -> if (e is CancellationException) throw e }
                .collect { jobs -> _uiState.update { it.copy(employerJobs = jobs) } }
        }
        userListenerJobs += viewModelScope.launch {
            firestoreRepository.observeSavedOpportunities(uid)
                .catch { e -> if (e is CancellationException) throw e }
                .collect { saved ->
                    _uiState.update { state ->
                        recomputeJobs(state.copy(savedOpportunities = saved), state.allJobs)
                    }
                }
        }
        userListenerJobs += viewModelScope.launch {
            firestoreRepository.observeApplications(uid)
                .catch { e -> if (e is CancellationException) throw e }
                .collect { apps -> _uiState.update { it.copy(applications = apps) } }
        }
        userListenerJobs += viewModelScope.launch {
            firestoreRepository.observeJobAlerts(uid)
                .catch { e -> if (e is CancellationException) throw e }
                .collect { alerts -> _uiState.update { it.copy(jobAlerts = alerts) } }
        }

        if (isAdmin) {
            adminListenerJobs += viewModelScope.launch {
                firestoreRepository.observeAllEmployerSubmissions()
                    .catch { e ->
                        if (e is CancellationException) throw e
                        _uiState.update { it.copy(errorMessage = "Could not load admin submissions: ${e.message}") }
                    }
                    .collect { subs -> _uiState.update { it.copy(adminSubmissions = subs) } }
            }
            adminListenerJobs += viewModelScope.launch {
                firestoreRepository.observeAllEmployerJobsForAdmin()
                    .catch { e -> if (e is CancellationException) throw e }
                    .collect { list -> _uiState.update { it.copy(adminJobs = list) } }
            }
        }
    }

    // --- Navigation & Modals ---
    fun selectTab(tab: AppTab, accountSection: Int? = null) {
        _uiState.update {
            it.copy(
                currentTab = tab,
                accountInitialSection = accountSection ?: it.accountInitialSection
            )
        }
    }

    fun openJobsWithPreset(
        query: String? = null,
        country: String? = null,
        category: String? = null,
        visaFilter: String? = null,
        internshipsOnly: Boolean = false
    ) {
        _uiState.update { state ->
            val nextFilters = JobFilterState(
                query = query ?: "",
                country = country ?: "All",
                category = category ?: "All",
                visaFilter = visaFilter ?: "all",
                internshipsOnly = internshipsOnly
            )
            recomputeJobs(
                state.copy(
                    currentTab = AppTab.JOBS,
                    filters = nextFilters,
                    visiblePageCount = 1
                ),
                state.allJobs
            )
        }
    }

    fun updateFilters(transform: (JobFilterState) -> JobFilterState) {
        _uiState.update { state ->
            val next = transform(state.filters)
            recomputeJobs(
                state.copy(filters = next, visiblePageCount = 1),
                state.allJobs
            )
        }
    }

    fun clearFilters() {
        _uiState.update { state ->
            recomputeJobs(
                state.copy(filters = JobFilterState(), visiblePageCount = 1),
                state.allJobs
            )
        }
    }

    fun loadMoreJobs() {
        _uiState.update { it.copy(visiblePageCount = it.visiblePageCount + 1) }
    }

    fun openJobDetail(job: JobRecord) {
        _uiState.update { state ->
            val recent = (listOf(job) + state.recentlyViewedJobs.filterNot { it.id == job.id }).take(6)
            state.copy(selectedJob = job, recentlyViewedJobs = recent)
        }
    }

    fun closeJobDetail() = _uiState.update { it.copy(selectedJob = null) }

    fun openScholarshipDetail(scholarship: ScholarshipRecord) =
        _uiState.update { it.copy(selectedScholarship = scholarship) }

    fun closeScholarshipDetail() = _uiState.update { it.copy(selectedScholarship = null) }

    fun openReportDialog(opportunityId: String, title: String) {
        if (_uiState.value.currentUser == null) {
            _uiState.update { it.copy(showAuthSheet = true, noticeMessage = "Sign in to report a listing.") }
            return
        }
        _uiState.update { it.copy(reportTarget = opportunityId to title) }
    }

    fun closeReportDialog() = _uiState.update { it.copy(reportTarget = null) }

    fun openAuthSheet() = _uiState.update { it.copy(showAuthSheet = true) }
    fun closeAuthSheet() = _uiState.update { it.copy(showAuthSheet = false) }
    fun setAuthLoading(loading: Boolean) = _uiState.update { it.copy(authLoading = loading) }

    fun openHiringEnquiry() = _uiState.update { it.copy(showHiringEnquiry = true) }
    fun closeHiringEnquiry() = _uiState.update { it.copy(showHiringEnquiry = false) }

    fun clearNotice() = _uiState.update { it.copy(noticeMessage = null, errorMessage = null) }
    fun clearEmployerSubmittedBanner() = _uiState.update { it.copy(employerSubmittedBanner = null) }
    fun showError(msg: String) = _uiState.update { it.copy(errorMessage = msg) }
    fun showNotice(msg: String) = _uiState.update { it.copy(noticeMessage = msg) }

    // --- Firestore Actions ---
    fun toggleSaveJob(job: JobRecord) {
        val state = _uiState.value
        if (state.currentUser == null) {
            _uiState.update { it.copy(showAuthSheet = true, noticeMessage = "Sign in with Google to save opportunities.") }
            return
        }
        val currentlySaved = job.id in state.savedOpportunityIds
        viewModelScope.launch {
            val res = firestoreRepository.toggleSavedOpportunity(
                opportunityId = job.id,
                opportunityType = "job",
                title = job.title,
                organization = job.companyName,
                country = job.destinationCountry,
                sourceName = job.sourceName,
                currentlySaved = currentlySaved
            )
            res.onSuccess { saved ->
                showNotice(if (saved) "Saved to your bookmarks." else "Removed from saved listings.")
            }.onFailure {
                showError("Could not update bookmark: ${it.localizedMessage}")
            }
        }
    }

    fun toggleSaveScholarship(scholarship: ScholarshipRecord) {
        val state = _uiState.value
        if (state.currentUser == null) {
            _uiState.update { it.copy(showAuthSheet = true, noticeMessage = "Sign in with Google to save scholarships.") }
            return
        }
        val currentlySaved = scholarship.id in state.savedOpportunityIds
        viewModelScope.launch {
            val res = firestoreRepository.toggleSavedOpportunity(
                opportunityId = scholarship.id,
                opportunityType = "scholarship",
                title = scholarship.title,
                organization = scholarship.provider,
                country = scholarship.country,
                sourceName = scholarship.sourceName,
                currentlySaved = currentlySaved
            )
            res.onSuccess { saved ->
                showNotice(if (saved) "Scholarship saved." else "Scholarship removed.")
            }.onFailure {
                showError("Could not update bookmark: ${it.localizedMessage}")
            }
        }
    }

    fun submitApplication(
        opportunityId: String,
        opportunityType: String,
        title: String,
        companyName: String,
        destinationCountry: String,
        coverNote: String,
        sourceName: String?,
        onDone: () -> Unit = {}
    ) {
        if (_uiState.value.currentUser == null) {
            _uiState.update { it.copy(showAuthSheet = true, noticeMessage = "Sign in with Google to apply.") }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(busyAction = true) }
            val res = firestoreRepository.submitApplication(
                opportunityId = opportunityId,
                opportunityType = opportunityType,
                title = title,
                companyName = companyName,
                destinationCountry = destinationCountry,
                coverNote = coverNote,
                sourceName = sourceName
            )
            _uiState.update { it.copy(busyAction = false) }
            res.onSuccess {
                showNotice("Application submitted successfully.")
                onDone()
            }.onFailure {
                showError(it.localizedMessage ?: "Failed to submit application.")
            }
        }
    }

    fun saveSeekerProfile(profile: SeekerProfile) {
        if (_uiState.value.currentUser == null) {
            _uiState.update { it.copy(showAuthSheet = true) }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(busyAction = true) }
            val res = firestoreRepository.saveSeekerProfile(profile)
            _uiState.update { it.copy(busyAction = false) }
            res.onSuccess {
                showNotice("Profile saved.")
            }.onFailure {
                showError("Failed to save profile: ${it.localizedMessage}")
            }
        }
    }

    fun submitEmployerForReview(profile: EmployerProfile) {
        if (_uiState.value.currentUser == null) {
            _uiState.update { it.copy(showAuthSheet = true) }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(busyAction = true) }
            val res = firestoreRepository.submitEmployerForReview(profile)
            _uiState.update { it.copy(busyAction = false) }
            res.onSuccess {
                _uiState.update {
                    it.copy(
                        employerSubmittedBanner = "Your details have been submitted and are under review. Our admin team will review and approve your employer account shortly.",
                        noticeMessage = "Your details have been submitted and are under review."
                    )
                }
            }.onFailure {
                showError("Could not submit details: ${it.localizedMessage}")
            }
        }
    }

    fun reviewEmployerSubmission(employerId: String, status: String, notes: String? = null) {
        viewModelScope.launch {
            _uiState.update { it.copy(busyAction = true) }
            val res = firestoreRepository.reviewEmployerSubmission(employerId, status, notes)
            _uiState.update { it.copy(busyAction = false) }
            res.onSuccess {
                showNotice(if (status == "approved") "Employer approved." else "Employer rejected.")
            }.onFailure {
                showError("Review update failed: ${it.localizedMessage}")
            }
        }
    }

    fun reviewEmployerJob(jobId: String, status: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(busyAction = true) }
            val res = firestoreRepository.reviewEmployerJobListing(jobId, status)
            _uiState.update { it.copy(busyAction = false) }
            res.onSuccess {
                showNotice("Listing marked as $status.")
            }.onFailure {
                showError("Update failed: ${it.localizedMessage}")
            }
        }
    }

    fun postEmployerJob(job: EmployerJobListing, onDone: () -> Unit = {}) {
        viewModelScope.launch {
            _uiState.update { it.copy(busyAction = true) }
            val res = firestoreRepository.createEmployerJob(job)
            _uiState.update { it.copy(busyAction = false) }
            res.onSuccess {
                showNotice("Job listing submitted and is under admin review.")
                onDone()
            }.onFailure {
                showError("Could not post job: ${it.localizedMessage}")
            }
        }
    }

    fun closeEmployerJob(jobId: String) {
        viewModelScope.launch {
            val res = firestoreRepository.closeEmployerJob(jobId)
            res.onSuccess { showNotice("Listing closed.") }
                .onFailure { showError("Failed to close listing: ${it.localizedMessage}") }
        }
    }

    fun saveCurrentSearchAsAlert(label: String) {
        val state = _uiState.value
        if (state.currentUser == null) {
            _uiState.update { it.copy(showAuthSheet = true, noticeMessage = "Sign in to save job alerts.") }
            return
        }
        viewModelScope.launch {
            val res = firestoreRepository.saveJobAlert(
                label = label,
                query = state.filters.query,
                country = state.filters.country,
                category = state.filters.category,
                visaFilter = state.filters.visaFilter
            )
            res.onSuccess { showNotice("Job alert saved.") }
                .onFailure { showError("Failed to save alert: ${it.localizedMessage}") }
        }
    }

    fun deleteJobAlert(alertId: String) {
        viewModelScope.launch {
            val res = firestoreRepository.deleteJobAlert(alertId)
            res.onSuccess { showNotice("Alert removed.") }
                .onFailure { showError("Failed to remove alert: ${it.localizedMessage}") }
        }
    }

    fun submitHiringEnquiry(enquiry: HiringEnquiryRecord, onDone: (String) -> Unit = {}) {
        if (_uiState.value.currentUser == null) {
            _uiState.update { it.copy(showAuthSheet = true, noticeMessage = "Sign in to submit an enquiry.") }
            return
        }
        viewModelScope.launch {
            _uiState.update { it.copy(busyAction = true) }
            val res = firestoreRepository.submitHiringEnquiry(enquiry)
            _uiState.update { it.copy(busyAction = false) }
            res.onSuccess { ref ->
                showNotice("Enquiry submitted ($ref).")
                onDone(ref)
            }.onFailure {
                showError("Enquiry failed: ${it.localizedMessage}")
            }
        }
    }

    fun submitListingReport(opportunityId: String, title: String, reason: String, details: String) {
        viewModelScope.launch {
            _uiState.update { it.copy(busyAction = true) }
            val res = firestoreRepository.submitListingReport(
                opportunityId = opportunityId,
                opportunityTitle = title,
                sourceName = null,
                reason = reason,
                details = details
            )
            _uiState.update { it.copy(busyAction = false, reportTarget = null) }
            res.onSuccess {
                showNotice("Thank you. Our team will review this report.")
            }.onFailure {
                showError("Report failed: ${it.localizedMessage}")
            }
        }
    }
}
