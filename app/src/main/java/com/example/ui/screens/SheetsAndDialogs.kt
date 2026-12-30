package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Flag
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.ModalBottomSheet
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.rememberModalBottomSheetState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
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
import com.example.data.model.HiringEnquiryRecord
import com.example.data.model.JobRecord
import com.example.data.model.ScholarshipRecord
import com.example.data.model.SponsorshipTone
import com.example.data.util.JobFormatting
import com.example.data.util.TerralinkConstants
import com.example.ui.components.ExternalActions
import com.example.ui.components.PillTag
import com.example.ui.components.SimpleDropdownField
import com.example.ui.theme.TerralinkBlush
import com.example.ui.theme.TerralinkBrand
import com.example.ui.theme.TerralinkBrandSoft
import com.example.ui.theme.TerralinkGreenText
import com.example.ui.theme.TerralinkInk
import com.example.ui.theme.TerralinkLavender
import com.example.ui.theme.TerralinkMuted
import com.example.ui.theme.TerralinkPeriwinkle
import com.example.ui.theme.TerralinkPeriwinkleText
import com.example.ui.theme.TerralinkSage
import kotlinx.coroutines.launch

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun JobDetailSheet(
    job: JobRecord,
    isSaved: Boolean,
    isApplied: Boolean,
    busy: Boolean,
    onDismiss: () -> Unit,
    onToggleSave: () -> Unit,
    onApply: (coverNote: String) -> Unit,
    onReport: () -> Unit
) {
    val context = LocalContext.current
    val details = remember(job.id) { JobFormatting.getBriefJobDetails(job) }
    val badge = remember(job.id) { JobFormatting.getSponsorshipBadge(job) }
    val salary = remember(job.id) { JobFormatting.getDisplaySalary(job.salaryLabel) }
    var coverNote by remember { mutableStateOf("") }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = Color.White
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 8.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                verticalAlignment = Alignment.Top,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(job.title, style = MaterialTheme.typography.headlineSmall, color = TerralinkInk)
                    Spacer(Modifier.height(2.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(job.companyName, style = MaterialTheme.typography.bodyMedium, color = TerralinkMuted)
                        if (job.verifiedEmployer) {
                            Spacer(Modifier.width(4.dp))
                            Icon(Icons.Filled.Verified, "Verified", tint = TerralinkBrand, modifier = Modifier.size(16.dp))
                        }
                    }
                }
                Row {
                    IconButton(onClick = { ExternalActions.shareJob(context, job.title, job.companyName, job.destinationCountry) }) {
                        Icon(Icons.Filled.Share, "Share job", tint = TerralinkBrand)
                    }
                    IconButton(onClick = onToggleSave) {
                        Icon(
                            if (isSaved) Icons.Filled.Bookmark else Icons.Outlined.BookmarkBorder,
                            if (isSaved) "Remove bookmark" else "Save",
                            tint = if (isSaved) TerralinkBrand else TerralinkMuted
                        )
                    }
                }
            }

            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Filled.LocationOn, null, tint = TerralinkBrand, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(4.dp))
                Text(job.location.ifBlank { job.destinationCountry }, style = MaterialTheme.typography.bodyMedium, color = TerralinkInk)
            }

            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                if (salary != null) PillTag(salary, TerralinkLavender, TerralinkBrand)
                PillTag(job.employmentType, Color(0xFFF7F5F5), TerralinkInk)
                val (bg, fg) = when (badge.tone) {
                    SponsorshipTone.CONFIRMED -> TerralinkSage to TerralinkGreenText
                    SponsorshipTone.ELIGIBLE -> TerralinkPeriwinkle to TerralinkPeriwinkleText
                    SponsorshipTone.UNCONFIRMED -> Color(0xFFF7F5F5) to TerralinkMuted
                }
                PillTag(badge.label, bg, fg)
            }

            Text("About the Role", style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
            Text(details.description, style = MaterialTheme.typography.bodyMedium, color = TerralinkMuted)

            Text("Key Qualifications", style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
            details.qualifications.forEach { q ->
                Text("• $q", style = MaterialTheme.typography.bodyMedium, color = TerralinkInk)
            }

            Text("Skills", style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                details.keySkills.forEach { skill ->
                    PillTag(skill, TerralinkBlush, TerralinkInk)
                }
            }

            Text("Responsibilities", style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
            details.responsibilities.forEach { r ->
                Text("• $r", style = MaterialTheme.typography.bodyMedium, color = TerralinkInk)
            }

            if (!isApplied) {
                OutlinedTextField(
                    value = coverNote,
                    onValueChange = { coverNote = it },
                    label = { Text("Optional cover note") },
                    minLines = 2,
                    maxLines = 4,
                    shape = RoundedCornerShape(16.dp),
                    modifier = Modifier.fillMaxWidth()
                )
            }

            Button(
                onClick = { onApply(coverNote) },
                enabled = !busy && !isApplied,
                colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White),
                shape = RoundedCornerShape(24.dp),
                modifier = Modifier.fillMaxWidth().heightIn(min = 52.dp).testTag("apply_job_button")
            ) {
                Text(if (isApplied) "Application Submitted" else "Apply Now")
            }

            if (!job.sourceUrl.isNullOrBlank()) {
                OutlinedButton(
                    onClick = { ExternalActions.openUrl(context, job.sourceUrl) },
                    border = BorderStroke(1.dp, TerralinkBrandSoft),
                    shape = RoundedCornerShape(24.dp),
                    modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp)
                ) {
                    Text("Open Official Source", color = TerralinkInk)
                    Spacer(Modifier.width(6.dp))
                    Icon(Icons.AutoMirrored.Filled.OpenInNew, null, modifier = Modifier.size(16.dp))
                }
            }

            TextButton(
                onClick = onReport,
                modifier = Modifier.align(Alignment.CenterHorizontally)
            ) {
                Icon(Icons.Filled.Flag, null, tint = TerralinkMuted, modifier = Modifier.size(16.dp))
                Spacer(Modifier.width(4.dp))
                Text("Report this listing", color = TerralinkMuted)
            }
            Spacer(Modifier.height(18.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class, ExperimentalLayoutApi::class)
@Composable
fun ScholarshipDetailSheet(
    scholarship: ScholarshipRecord,
    isSaved: Boolean,
    onDismiss: () -> Unit,
    onToggleSave: () -> Unit
) {
    val context = LocalContext.current
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = Color.White
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                verticalAlignment = Alignment.Top,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(scholarship.title, style = MaterialTheme.typography.headlineSmall, color = TerralinkInk)
                    Text(scholarship.provider, style = MaterialTheme.typography.bodyMedium, color = TerralinkMuted)
                }
                IconButton(onClick = onToggleSave) {
                    Icon(
                        if (isSaved) Icons.Filled.Bookmark else Icons.Outlined.BookmarkBorder,
                        "Bookmark",
                        tint = if (isSaved) TerralinkBrand else TerralinkMuted
                    )
                }
            }

            FlowRow(horizontalArrangement = Arrangement.spacedBy(6.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                PillTag(scholarship.country, TerralinkBlush, TerralinkInk)
                PillTag(scholarship.fundingType, TerralinkSage, TerralinkGreenText)
                PillTag(scholarship.qualificationLevel, TerralinkPeriwinkle, TerralinkPeriwinkleText)
            }

            Text("Coverage", style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
            Text(scholarship.coverage, style = MaterialTheme.typography.bodyMedium, color = TerralinkMuted)
            Text("Eligibility", style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
            Text(scholarship.eligibility, style = MaterialTheme.typography.bodyMedium, color = TerralinkMuted)
            Text("Deadline: ${scholarship.deadline}", style = MaterialTheme.typography.labelLarge, color = TerralinkBrand)

            Button(
                onClick = { ExternalActions.openUrl(context, scholarship.officialUrl) },
                colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White),
                shape = RoundedCornerShape(24.dp),
                modifier = Modifier.fillMaxWidth().heightIn(min = 52.dp)
            ) {
                Text("Visit Official Portal")
                Spacer(Modifier.width(6.dp))
                Icon(Icons.AutoMirrored.Filled.OpenInNew, null, modifier = Modifier.size(16.dp))
            }
            Spacer(Modifier.height(18.dp))
        }
    }
}

@Composable
fun ReportListingDialog(
    title: String,
    busy: Boolean,
    onDismiss: () -> Unit,
    onSubmit: (reason: String, details: String) -> Unit
) {
    var reason by remember { mutableStateOf(TerralinkConstants.REPORT_REASONS.first()) }
    var details by remember { mutableStateOf("") }
    AlertDialog(
        onDismissRequest = onDismiss,
        title = { Text("Report Listing") },
        text = {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text(title, style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                SimpleDropdownField("Reason", reason, TerralinkConstants.REPORT_REASONS) { reason = it }
                OutlinedTextField(
                    value = details,
                    onValueChange = { details = it },
                    label = { Text("Details (optional)") },
                    minLines = 2,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        },
        confirmButton = {
            Button(
                onClick = { onSubmit(reason, details) },
                enabled = !busy,
                colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White)
            ) {
                Text("Submit Report")
            }
        },
        dismissButton = { TextButton(onClick = onDismiss) { Text("Cancel") } }
    )
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HiringEnquirySheet(
    defaultEmail: String,
    defaultName: String,
    busy: Boolean,
    onDismiss: () -> Unit,
    onSubmit: (HiringEnquiryRecord) -> Unit
) {
    var company by remember { mutableStateOf("") }
    var contact by remember { mutableStateOf(defaultName) }
    var email by remember { mutableStateOf(defaultEmail) }
    var phone by remember { mutableStateOf("") }
    var country by remember { mutableStateOf("United Kingdom") }
    var roleTitle by remember { mutableStateOf("") }
    var vacancies by remember { mutableStateOf("1") }
    var notes by remember { mutableStateOf("") }

    ModalBottomSheet(
        onDismissRequest = onDismiss,
        sheetState = rememberModalBottomSheetState(skipPartiallyExpanded = true),
        containerColor = Color.White
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .verticalScroll(rememberScrollState())
                .padding(horizontal = 20.dp, vertical = 10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text("Hiring Enquiry", style = MaterialTheme.typography.headlineSmall, color = TerralinkInk)
            OutlinedTextField(value = company, onValueChange = { company = it }, label = { Text("Company name *") }, singleLine = true, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = contact, onValueChange = { contact = it }, label = { Text("Contact name *") }, singleLine = true, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text("Email *") }, singleLine = true, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = phone, onValueChange = { phone = it }, label = { Text("Phone") }, singleLine = true, modifier = Modifier.fillMaxWidth())
            SimpleDropdownField("Destination Country", country, TerralinkConstants.INTERNATIONAL_COUNTRIES) { country = it }
            OutlinedTextField(value = roleTitle, onValueChange = { roleTitle = it }, label = { Text("Role title *") }, singleLine = true, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = vacancies, onValueChange = { vacancies = it.filter { ch -> ch.isDigit() } }, label = { Text("Vacancies") }, singleLine = true, modifier = Modifier.fillMaxWidth())
            OutlinedTextField(value = notes, onValueChange = { notes = it }, label = { Text("Notes") }, minLines = 2, modifier = Modifier.fillMaxWidth())
            Button(
                onClick = {
                    onSubmit(
                        HiringEnquiryRecord(
                            companyName = company,
                            contactName = contact,
                            email = email,
                            phone = phone.ifBlank { null },
                            destinationCountry = country,
                            roleTitle = roleTitle,
                            vacancies = vacancies.toIntOrNull() ?: 1,
                            notes = notes.ifBlank { null }
                        )
                    )
                },
                enabled = !busy && company.length >= 2 && contact.length >= 2 && roleTitle.length >= 2,
                colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White),
                shape = RoundedCornerShape(24.dp),
                modifier = Modifier.fillMaxWidth().heightIn(min = 50.dp)
            ) {
                Text("Send Enquiry")
            }
            Spacer(Modifier.height(18.dp))
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AuthPromptSheet(
    isLoading: Boolean,
    onSetLoading: (Boolean) -> Unit,
    onError: (String) -> Unit,
    onDismiss: () -> Unit
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    ModalBottomSheet(
        onDismissRequest = onDismiss,
        containerColor = Color.White
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 24.dp, vertical = 16.dp),
            verticalArrangement = Arrangement.spacedBy(14.dp),
            horizontalAlignment = Alignment.CenterHorizontally
        ) {
            Text(TerralinkConstants.APP_NAME, style = MaterialTheme.typography.headlineSmall, color = TerralinkInk)
            Text(
                "Sign in with Google to save opportunities, apply to jobs, or manage your employer account.",
                style = MaterialTheme.typography.bodyMedium,
                color = TerralinkMuted
            )
            GoogleSignInButton(
                isLoading = isLoading,
                onClick = {
                    scope.launch {
                        onGoogleSignInClicked(
                            context = context,
                            onLoading = onSetLoading,
                            onError = onError,
                            onSuccess = onDismiss
                        )
                    }
                }
            )
            Spacer(Modifier.height(14.dp))
        }
    }
}
