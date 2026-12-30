package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.CurrencyExchange
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Share
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.key
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.auth.GoogleSignInButton
import com.example.data.auth.onGoogleSignInClicked
import com.example.data.auth.signOutUser
import com.example.data.model.EmployerJobListing
import com.example.data.model.EmployerProfile
import com.example.data.model.SeekerProfile
import com.example.data.util.ExchangeRates
import com.example.data.util.TerralinkConstants
import com.example.ui.AppUiState
import com.example.ui.components.ExternalActions
import com.example.ui.components.PillTag
import com.example.ui.components.SimpleDropdownField
import com.example.ui.theme.TerralinkBlush
import com.example.ui.theme.TerralinkBlushSoft
import com.example.ui.theme.TerralinkBrand
import com.example.ui.theme.TerralinkInk
import com.example.ui.theme.TerralinkLavender
import com.example.ui.theme.TerralinkMuted
import com.example.ui.theme.TerralinkPeriwinkle
import com.example.ui.theme.TerralinkPeriwinkleText
import com.example.ui.theme.TerralinkSage
import com.example.ui.theme.TerralinkGreenText
import kotlinx.coroutines.launch

@Composable
fun AccountScreen(
    state: AppUiState,
    onSetAuthLoading: (Boolean) -> Unit,
    onError: (String) -> Unit,
    onSaveSeekerProfile: (SeekerProfile) -> Unit,
    onSubmitEmployer: (EmployerProfile) -> Unit,
    onPostEmployerJob: (EmployerJobListing, () -> Unit) -> Unit,
    onCloseEmployerJob: (String) -> Unit,
    onDeleteAlert: (String) -> Unit,
    onReviewSubmission: (String, String) -> Unit,
    onReviewJob: (String, String) -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    val user = state.currentUser

    if (user == null) {
        val isHirerEntry = state.accountInitialSection == 4
        LazyColumn(
            modifier = modifier.fillMaxWidth(),
            contentPadding = PaddingValues(horizontal = 20.dp, vertical = 28.dp),
            verticalArrangement = Arrangement.spacedBy(18.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            item {
                Card(
                    shape = RoundedCornerShape(28.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, TerralinkBlush),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(14.dp),
                        modifier = Modifier.padding(24.dp)
                    ) {
                        Icon(
                            imageVector = Icons.Filled.AccountCircle,
                            contentDescription = null,
                            tint = TerralinkBrand,
                            modifier = Modifier.size(56.dp)
                        )
                        Text(
                            text = if (isHirerEntry) "Employer Portal" else TerralinkConstants.APP_NAME,
                            style = MaterialTheme.typography.headlineMedium,
                            color = TerralinkInk
                        )
                        Text(
                            text = if (isHirerEntry) {
                                "Sign in to submit your company details."
                            } else {
                                "Sign in to save jobs, track applications, and manage your profile."
                            },
                            style = MaterialTheme.typography.bodyMedium,
                            color = TerralinkMuted
                        )
                        Spacer(Modifier.height(4.dp))
                        GoogleSignInButton(
                            isLoading = state.authLoading,
                            onClick = {
                                scope.launch {
                                    onGoogleSignInClicked(
                                        context = context,
                                        onLoading = onSetAuthLoading,
                                        onError = onError
                                    )
                                }
                            }
                        )
                    }
                }
            }
        }
        return
    }

    key(user.uid) {
        var activeSection by remember { mutableIntStateOf(state.accountInitialSection) }
        LaunchedEffect(state.accountInitialSection) {
            activeSection = state.accountInitialSection
        }

        val tabs = remember(state.isAdmin) {
            buildList {
                add("Apps")
                add("Saved")
                add("Profile")
                add("FX Calc")
                add("Employer")
                if (state.isAdmin) add("Admin")
            }
        }

        LazyColumn(
            modifier = modifier.fillMaxWidth(),
            contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp)
        ) {
            // Header
            item {
                Card(
                    shape = RoundedCornerShape(24.dp),
                    colors = CardDefaults.cardColors(containerColor = TerralinkBlush),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier.padding(16.dp).fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(
                                text = user.displayName ?: TerralinkConstants.getFirstName(user.email),
                                style = MaterialTheme.typography.titleLarge,
                                color = TerralinkInk
                            )
                            Text(
                                text = user.email.orEmpty(),
                                style = MaterialTheme.typography.bodySmall,
                                color = TerralinkMuted
                            )
                        }
                        Row {
                            IconButton(onClick = { ExternalActions.shareApp(context) }) {
                                Icon(Icons.Filled.Share, "Share ${TerralinkConstants.APP_NAME}", tint = TerralinkBrand)
                            }
                            IconButton(
                                onClick = { scope.launch { signOutUser(context) } },
                                modifier = Modifier.testTag("sign_out_button")
                            ) {
                                Icon(Icons.AutoMirrored.Filled.Logout, "Sign out", tint = TerralinkInk)
                            }
                        }
                    }
                }
            }

            // Section Chips
            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    itemsIndexed(tabs) { idx, label ->
                        FilterChip(
                            selected = activeSection == idx,
                            onClick = { activeSection = idx },
                            label = { Text(label) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = TerralinkBrand,
                                selectedLabelColor = Color.White
                            ),
                            modifier = Modifier.heightIn(min = 48.dp)
                        )
                    }
                }
            }

            item {
                when (activeSection) {
                    0 -> ApplicationsSection(state)
                    1 -> SavedAndAlertsSection(state, onDeleteAlert)
                    2 -> SeekerProfileSection(
                        uid = user.uid,
                        defaultName = user.displayName.orEmpty(),
                        defaultEmail = user.email.orEmpty(),
                        profile = state.seekerProfile,
                        busy = state.busyAction,
                        onSave = onSaveSeekerProfile
                    )
                    3 -> CurrencyCalculatorSection()
                    4 -> EmployerSection(
                        uid = user.uid,
                        defaultEmail = user.email.orEmpty(),
                        defaultName = user.displayName.orEmpty(),
                        profile = state.employerProfile,
                        jobs = state.employerJobs,
                        submittedBanner = state.employerSubmittedBanner,
                        busy = state.busyAction,
                        onSubmitProfile = onSubmitEmployer,
                        onPostJob = onPostEmployerJob,
                        onCloseJob = onCloseEmployerJob
                    )
                    5 -> if (state.isAdmin) {
                        AdminSection(
                            submissions = state.adminSubmissions,
                            jobs = state.adminJobs,
                            busy = state.busyAction,
                            onReviewSubmission = onReviewSubmission,
                            onReviewJob = onReviewJob
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun ApplicationsSection(state: AppUiState) {
    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
        Text("Submitted Applications (${state.applications.size})", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
        if (state.applications.isEmpty()) {
            EmptyAccountCard("No applications submitted yet. Browse jobs to apply.")
        } else {
            state.applications.forEach { app ->
                Card(
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, TerralinkBlush),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(app.title, style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
                        Text("${app.companyName} • ${app.destinationCountry}", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                        Spacer(Modifier.height(2.dp))
                        PillTag(
                            TerralinkConstants.formatApplicationStatus(app.status),
                            TerralinkLavender,
                            TerralinkBrand
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun SavedAndAlertsSection(state: AppUiState, onDeleteAlert: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text("Saved Opportunities (${state.savedOpportunities.size})", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
        if (state.savedOpportunities.isEmpty()) {
            EmptyAccountCard("Tap the bookmark icon on any job or scholarship to save it here.")
        } else {
            state.savedOpportunities.forEach { saved ->
                Card(
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, TerralinkBlush),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(14.dp), verticalArrangement = Arrangement.spacedBy(2.dp)) {
                        Text(saved.title, style = MaterialTheme.typography.titleSmall, color = TerralinkInk)
                        Text("${saved.organization} • ${saved.country}", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                    }
                }
            }
        }

        Text("Saved Job Alerts (${state.jobAlerts.size})", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
        if (state.jobAlerts.isEmpty()) {
            EmptyAccountCard("Save a search on the Jobs tab to track alerts here.")
        } else {
            state.jobAlerts.forEach { alert ->
                Card(
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, TerralinkBlush),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier.padding(14.dp).fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.weight(1f)) {
                            Text(alert.label, style = MaterialTheme.typography.titleSmall, color = TerralinkInk)
                            Text(
                                listOfNotNull(alert.country, alert.category, alert.query).joinToString(" • ").ifBlank { "All listings" },
                                style = MaterialTheme.typography.bodySmall,
                                color = TerralinkMuted
                            )
                        }
                        IconButton(onClick = { onDeleteAlert(alert.id) }) {
                            Icon(Icons.Filled.Delete, "Delete alert", tint = TerralinkMuted)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun SeekerProfileSection(
    uid: String,
    defaultName: String,
    defaultEmail: String,
    profile: SeekerProfile?,
    busy: Boolean,
    onSave: (SeekerProfile) -> Unit
) {
    var fullName by remember(profile) { mutableStateOf(profile?.fullName?.ifBlank { defaultName } ?: defaultName) }
    var residence by remember(profile) { mutableStateOf(profile?.countryOfResidence?.ifBlank { "Kenya" } ?: "Kenya") }
    var phone by remember(profile) { mutableStateOf(profile?.phone.orEmpty()) }
    var category by remember(profile) { mutableStateOf(profile?.jobCategory?.ifBlank { TerralinkConstants.JOB_CATEGORIES.first() } ?: TerralinkConstants.JOB_CATEGORIES.first()) }
    var preferredRole by remember(profile) { mutableStateOf(profile?.preferredJobTitle.orEmpty()) }
    var experience by remember(profile) { mutableStateOf(profile?.yearsExperience?.ifBlank { TerralinkConstants.EXPERIENCE_LEVELS.first() } ?: TerralinkConstants.EXPERIENCE_LEVELS.first()) }
    var destination by remember(profile) { mutableStateOf(profile?.preferredDestination?.ifBlank { "United Kingdom" } ?: "United Kingdom") }
    var skills by remember(profile) { mutableStateOf(profile?.skills.orEmpty()) }
    var passportAccepted by remember(profile) { mutableStateOf(profile?.passportNoticeAccepted ?: false) }

    val tfColors = OutlinedTextFieldDefaults.colors(
        focusedBorderColor = TerralinkBrand,
        unfocusedBorderColor = TerralinkBlush,
        focusedContainerColor = Color.White,
        unfocusedContainerColor = Color.White
    )

    Card(
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        border = BorderStroke(1.dp, TerralinkBlush),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
            Text("Candidate Profile", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
            OutlinedTextField(value = fullName, onValueChange = { fullName = it }, label = { Text("Full name") }, singleLine = true, colors = tfColors, modifier = Modifier.fillMaxWidth())
            SimpleDropdownField("Country of Residence", residence, TerralinkConstants.INTERNATIONAL_COUNTRIES) { residence = it }
            OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("Phone number") }, singleLine = true, colors = tfColors, modifier = Modifier.fillMaxWidth())
            SimpleDropdownField("Job Category", category, TerralinkConstants.JOB_CATEGORIES) { category = it }
            OutlinedTextField(value = preferredRole, onValueChange = { preferredRole = it }, label = { Text("Preferred job title") }, singleLine = true, colors = tfColors, modifier = Modifier.fillMaxWidth())
            SimpleDropdownField("Experience", experience, TerralinkConstants.EXPERIENCE_LEVELS) { experience = it }
            SimpleDropdownField("Preferred Destination", destination, TerralinkConstants.INTERNATIONAL_COUNTRIES) { destination = it }
            OutlinedTextField(value = skills, onValueChange = { skills = it }, label = { Text("Skills & qualifications") }, minLines = 2, colors = tfColors, modifier = Modifier.fillMaxWidth())
            Row(verticalAlignment = Alignment.CenterVertically) {
                Checkbox(checked = passportAccepted, onCheckedChange = { passportAccepted = it })
                Text("I understand passport & visa approvals are issued by governments.", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
            }
            Button(
                onClick = {
                    onSave(
                        SeekerProfile(
                            uid = uid,
                            fullName = fullName.ifBlank { defaultName },
                            email = defaultEmail,
                            countryOfResidence = residence,
                            phone = phone.ifBlank { null },
                            jobCategory = category,
                            preferredJobTitle = preferredRole.ifBlank { null },
                            yearsExperience = experience,
                            preferredDestination = destination,
                            skills = skills.ifBlank { null },
                            passportNoticeAccepted = passportAccepted
                        )
                    )
                },
                enabled = !busy && fullName.isNotBlank(),
                colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White),
                shape = RoundedCornerShape(24.dp),
                modifier = Modifier.fillMaxWidth().heightIn(min = 50.dp)
            ) {
                Text("Save Profile")
            }
        }
    }
}

@Composable
private fun CurrencyCalculatorSection() {
    var selectedCountry by remember { mutableStateOf(ExchangeRates.PAYMENT_COUNTRIES.first().name) }
    val config = remember(selectedCountry) { ExchangeRates.getPaymentCountryConfig(selectedCountry) }
    val converted = remember(config) {
        ExchangeRates.convertUsdAmount(TerralinkConstants.AGENCY_FEE_USD, config.currency)
    }
    val formatted = remember(converted, config) {
        ExchangeRates.formatAmountWithCode(converted, config.currency)
    }
    val exempt = config.name in TerralinkConstants.FEE_EXEMPT_COUNTRIES

    Card(
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        border = BorderStroke(1.dp, TerralinkBlush),
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Filled.CurrencyExchange, null, tint = TerralinkBrand)
                Spacer(Modifier.width(8.dp))
                Text("USD 10 Registration Fee Estimate", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
            }
            SimpleDropdownField(
                label = "Select Country",
                selectedValue = selectedCountry,
                options = ExchangeRates.PAYMENT_COUNTRIES.map { it.name },
                onSelected = { selectedCountry = it }
            )
            Surface(
                shape = RoundedCornerShape(18.dp),
                color = if (exempt) TerralinkSage else TerralinkLavender,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                    Text(
                        text = if (exempt) "Fee Exempt Region" else "${config.flag} $formatted",
                        style = MaterialTheme.typography.headlineSmall,
                        color = if (exempt) TerralinkGreenText else TerralinkBrand
                    )
                    Text(
                        text = if (exempt) {
                            "No registration fee is charged in ${config.name}."
                        } else {
                            "Approx. equivalent of USD 10.00 in ${config.currency} (reference fallback rate)."
                        },
                        style = MaterialTheme.typography.bodySmall,
                        color = TerralinkInk
                    )
                }
            }
            Text("Supported Local Channels", style = MaterialTheme.typography.titleSmall, color = TerralinkInk)
            config.methods.forEach { m ->
                Text("• $m", style = MaterialTheme.typography.bodyMedium, color = TerralinkMuted)
            }
            Surface(
                shape = RoundedCornerShape(16.dp),
                color = TerralinkPeriwinkle,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = "Payment gateway integration note: Live M-Pesa STK Push and Flutterwave checkout require backend merchant credentials. Contact ${TerralinkConstants.CONTACT_EMAIL} for manual verification instructions.",
                    style = MaterialTheme.typography.bodySmall,
                    color = TerralinkPeriwinkleText,
                    modifier = Modifier.padding(12.dp)
                )
            }
        }
    }
}

@Composable
private fun EmptyAccountCard(message: String) {
    Card(
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        border = BorderStroke(1.dp, TerralinkBlush),
        modifier = Modifier.fillMaxWidth()
    ) {
        Text(message, style = MaterialTheme.typography.bodyMedium, color = TerralinkMuted, modifier = Modifier.padding(18.dp))
    }
}
