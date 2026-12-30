package com.example

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.widthIn
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Chat
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.Public
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Work
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationRail
import androidx.compose.material3.NavigationRailItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.lifecycle.compose.collectAsStateWithLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.lifecycle.viewmodel.viewModelFactory
import com.example.data.auth.attemptAutoSignIn
import com.example.data.repo.SeedJobRepository
import com.example.data.repo.TimestampFirestoreRepository
import com.example.data.util.TerralinkConstants
import com.example.ui.AppTab
import com.example.ui.AppViewModel
import com.example.ui.components.ExternalActions
import com.example.ui.screens.AccountScreen
import com.example.ui.screens.AuthPromptSheet
import com.example.ui.screens.HiringEnquirySheet
import com.example.ui.screens.JobDetailSheet
import com.example.ui.screens.OpportunityHubScreen
import com.example.ui.screens.ReportListingDialog
import com.example.ui.screens.ScholarshipDetailSheet
import com.example.ui.screens.ScholarshipsScreen
import com.example.ui.screens.VisaServicesScreen
import com.example.ui.screens.WelcomeHomeScreen
import com.example.ui.theme.TerralinkBrand
import com.example.ui.theme.TerralinkCanvas
import com.example.ui.theme.TerralinkInk
import com.example.ui.theme.TerralinkLavender
import com.example.ui.theme.TerralinkMuted
import com.example.ui.theme.TerralinkTheme
import com.example.ui.theme.TerralinkWhatsApp

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        val appContext = applicationContext
        setContent {
            TerralinkTheme {
                val vm: AppViewModel = viewModel(
                    factory = viewModelFactory {
                        addInitializer(AppViewModel::class) {
                            AppViewModel(
                                seedRepository = SeedJobRepository(appContext),
                                firestoreRepository = TimestampFirestoreRepository(appContext)
                            )
                        }
                    }
                )
                TimeStampEmployersApp(vm)
            }
        }
    }
}

private data class NavItem(
    val tab: AppTab,
    val label: String,
    val icon: ImageVector,
    val tag: String
)

private val NAV_ITEMS = listOf(
    NavItem(AppTab.HOME, "Home", Icons.Filled.Home, "nav_home"),
    NavItem(AppTab.JOBS, "Jobs", Icons.Filled.Work, "nav_jobs"),
    NavItem(AppTab.SCHOLARSHIPS, "Awards", Icons.Filled.School, "nav_scholarships"),
    NavItem(AppTab.VISA, "Visa", Icons.Filled.Public, "nav_visa"),
    NavItem(AppTab.ACCOUNT, "Account", Icons.Filled.Person, "nav_account")
)

@Composable
private fun TimeStampEmployersApp(viewModel: AppViewModel) {
    val context = LocalContext.current
    val state by viewModel.uiState.collectAsStateWithLifecycle()
    val snackbarHostState = remember { SnackbarHostState() }

    LaunchedEffect(Unit) {
        attemptAutoSignIn(context)
    }

    LaunchedEffect(state.noticeMessage, state.errorMessage) {
        val msg = state.errorMessage ?: state.noticeMessage
        if (!msg.isNullOrBlank()) {
            snackbarHostState.showSnackbar(msg)
            viewModel.clearNotice()
        }
    }

    // Back button returns secondary tabs to Home
    BackHandler(enabled = state.currentTab != AppTab.HOME) {
        viewModel.selectTab(AppTab.HOME)
    }

    BoxWithConstraints(modifier = Modifier.fillMaxSize()) {
        val useRail = maxWidth >= 600.dp

        Scaffold(
            containerColor = TerralinkCanvas,
            contentWindowInsets = WindowInsets.safeDrawing,
            snackbarHost = { SnackbarHost(snackbarHostState) },
            floatingActionButton = {
                FloatingActionButton(
                    onClick = { ExternalActions.openWhatsApp(context) },
                    containerColor = TerralinkWhatsApp,
                    contentColor = Color.White,
                    modifier = Modifier.testTag("whatsapp_fab")
                ) {
                    Icon(
                        imageVector = Icons.Filled.Chat,
                        contentDescription = "Chat with ${TerralinkConstants.APP_NAME} on WhatsApp"
                    )
                }
            },
            bottomBar = {
                if (!useRail) {
                    NavigationBar(containerColor = Color.White) {
                        NAV_ITEMS.forEach { item ->
                            NavigationBarItem(
                                selected = state.currentTab == item.tab,
                                onClick = { viewModel.selectTab(item.tab) },
                                icon = { Icon(item.icon, contentDescription = item.label) },
                                label = { Text(item.label) },
                                colors = NavigationBarItemDefaults.colors(
                                    selectedIconColor = TerralinkBrand,
                                    selectedTextColor = TerralinkBrand,
                                    indicatorColor = TerralinkLavender,
                                    unselectedIconColor = TerralinkMuted,
                                    unselectedTextColor = TerralinkMuted
                                ),
                                modifier = Modifier.testTag(item.tag)
                            )
                        }
                    }
                }
            }
        ) { innerPadding ->
            Row(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(innerPadding)
            ) {
                if (useRail) {
                    NavigationRail(containerColor = Color.White) {
                        NAV_ITEMS.forEach { item ->
                            NavigationRailItem(
                                selected = state.currentTab == item.tab,
                                onClick = { viewModel.selectTab(item.tab) },
                                icon = { Icon(item.icon, contentDescription = item.label) },
                                label = { Text(item.label) },
                                modifier = Modifier.testTag(item.tag)
                            )
                        }
                    }
                }

                Box(
                    contentAlignment = Alignment.TopCenter,
                    modifier = Modifier.weight(1f).fillMaxSize()
                ) {
                    val contentModifier = Modifier.widthIn(max = 720.dp)
                    when (state.currentTab) {
                        AppTab.HOME -> WelcomeHomeScreen(
                            state = state,
                            onNavigateTab = { tab, section -> viewModel.selectTab(tab, section) },
                            onOpenJobsPreset = { q, c, cat, visa, intern ->
                                viewModel.openJobsWithPreset(q, c, cat, visa, intern)
                            },
                            onOpenJobDetail = viewModel::openJobDetail,
                            onToggleSaveJob = viewModel::toggleSaveJob,
                            onOpenScholarship = viewModel::openScholarshipDetail,
                            onOpenHiringEnquiry = viewModel::openHiringEnquiry,
                            modifier = contentModifier
                        )
                        AppTab.JOBS -> OpportunityHubScreen(
                            state = state,
                            onUpdateQuery = { q -> viewModel.updateFilters { it.copy(query = q) } },
                            onUpdateCountry = { c -> viewModel.updateFilters { it.copy(country = c) } },
                            onUpdateCategory = { cat -> viewModel.updateFilters { it.copy(category = cat) } },
                            onUpdateEmploymentType = { t -> viewModel.updateFilters { it.copy(employmentType = t) } },
                            onUpdateExperience = { exp -> viewModel.updateFilters { it.copy(experience = exp) } },
                            onUpdateVisaFilter = { vf -> viewModel.updateFilters { it.copy(visaFilter = vf) } },
                            onToggleInternships = { viewModel.updateFilters { it.copy(internshipsOnly = !it.internshipsOnly) } },
                            onToggleSavedOnly = { viewModel.updateFilters { it.copy(savedOnly = !it.savedOnly) } },
                            onUpdateSort = { s -> viewModel.updateFilters { it.copy(sort = s) } },
                            onClearFilters = viewModel::clearFilters,
                            onLoadMore = viewModel::loadMoreJobs,
                            onOpenJobDetail = viewModel::openJobDetail,
                            onToggleSaveJob = viewModel::toggleSaveJob,
                            onSaveAlert = viewModel::saveCurrentSearchAsAlert,
                            modifier = contentModifier
                        )
                        AppTab.SCHOLARSHIPS -> ScholarshipsScreen(
                            savedIds = state.savedOpportunityIds,
                            onToggleSave = viewModel::toggleSaveScholarship,
                            onOpenDetail = viewModel::openScholarshipDetail,
                            modifier = contentModifier
                        )
                        AppTab.VISA -> VisaServicesScreen(modifier = contentModifier)
                        AppTab.ACCOUNT -> AccountScreen(
                            state = state,
                            onSetAuthLoading = viewModel::setAuthLoading,
                            onError = viewModel::showError,
                            onSaveSeekerProfile = viewModel::saveSeekerProfile,
                            onSubmitEmployer = viewModel::submitEmployerForReview,
                            onPostEmployerJob = viewModel::postEmployerJob,
                            onCloseEmployerJob = viewModel::closeEmployerJob,
                            onDeleteAlert = viewModel::deleteJobAlert,
                            onReviewSubmission = viewModel::reviewEmployerSubmission,
                            onReviewJob = viewModel::reviewEmployerJob,
                            modifier = contentModifier
                        )
                    }
                }
            }
        }
    }

    // Active Modals & Dialogs
    state.selectedJob?.let { job ->
        JobDetailSheet(
            job = job,
            isSaved = job.id in state.savedOpportunityIds,
            isApplied = job.id in state.appliedOpportunityIds,
            busy = state.busyAction,
            onDismiss = viewModel::closeJobDetail,
            onToggleSave = { viewModel.toggleSaveJob(job) },
            onApply = { note ->
                viewModel.submitApplication(
                    opportunityId = job.id,
                    opportunityType = "job",
                    title = job.title,
                    companyName = job.companyName,
                    destinationCountry = job.destinationCountry,
                    coverNote = note,
                    sourceName = job.sourceName,
                    onDone = viewModel::closeJobDetail
                )
            },
            onReport = {
                viewModel.closeJobDetail()
                viewModel.openReportDialog(job.id, job.title)
            }
        )
    }

    state.selectedScholarship?.let { scholarship ->
        ScholarshipDetailSheet(
            scholarship = scholarship,
            isSaved = scholarship.id in state.savedOpportunityIds,
            onDismiss = viewModel::closeScholarshipDetail,
            onToggleSave = { viewModel.toggleSaveScholarship(scholarship) }
        )
    }

    state.reportTarget?.let { (id, title) ->
        ReportListingDialog(
            title = title,
            busy = state.busyAction,
            onDismiss = viewModel::closeReportDialog,
            onSubmit = { reason, details -> viewModel.submitListingReport(id, title, reason, details) }
        )
    }

    if (state.showHiringEnquiry) {
        HiringEnquirySheet(
            defaultEmail = state.currentUser?.email.orEmpty(),
            defaultName = state.currentUser?.displayName.orEmpty(),
            busy = state.busyAction,
            onDismiss = viewModel::closeHiringEnquiry,
            onSubmit = { enquiry ->
                viewModel.submitHiringEnquiry(enquiry) { viewModel.closeHiringEnquiry() }
            }
        )
    }

    if (state.showAuthSheet) {
        AuthPromptSheet(
            isLoading = state.authLoading,
            onSetLoading = viewModel::setAuthLoading,
            onError = viewModel::showError,
            onDismiss = viewModel::closeAuthSheet
        )
    }
}
