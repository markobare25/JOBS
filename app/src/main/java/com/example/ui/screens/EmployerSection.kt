package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.HourglassTop
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.model.EmployerJobListing
import com.example.data.model.EmployerProfile
import com.example.data.util.TerralinkConstants
import com.example.ui.components.PillTag
import com.example.ui.components.SimpleDropdownField
import com.example.ui.theme.TerralinkBlush
import com.example.ui.theme.TerralinkBlushSoft
import com.example.ui.theme.TerralinkBrand
import com.example.ui.theme.TerralinkBrandSoft
import com.example.ui.theme.TerralinkGreenText
import com.example.ui.theme.TerralinkInk
import com.example.ui.theme.TerralinkLavender
import com.example.ui.theme.TerralinkMuted
import com.example.ui.theme.TerralinkPeriwinkle
import com.example.ui.theme.TerralinkPeriwinkleText
import com.example.ui.theme.TerralinkSage
import com.example.ui.theme.TerralinkWarningBg
import com.example.ui.theme.TerralinkWarningText

@Composable
fun EmployerSection(
    uid: String,
    defaultEmail: String,
    defaultName: String,
    profile: EmployerProfile?,
    jobs: List<EmployerJobListing>,
    submittedBanner: String?,
    busy: Boolean,
    onSubmitProfile: (EmployerProfile) -> Unit,
    onPostJob: (EmployerJobListing, () -> Unit) -> Unit,
    onCloseJob: (String) -> Unit
) {
    var companyName by remember(profile) { mutableStateOf(profile?.companyName.orEmpty()) }
    var country by remember(profile) { mutableStateOf(profile?.country?.ifBlank { "United Kingdom" } ?: "United Kingdom") }
    var city by remember(profile) { mutableStateOf(profile?.city.orEmpty()) }
    var industry by remember(profile) { mutableStateOf(profile?.industry?.ifBlank { "Healthcare" } ?: "Healthcare") }
    var website by remember(profile) { mutableStateOf(profile?.website.orEmpty()) }
    var regNumber by remember(profile) { mutableStateOf(profile?.registrationNumber.orEmpty()) }
    var contactName by remember(profile) { mutableStateOf(profile?.contactName?.ifBlank { defaultName } ?: defaultName) }
    var contactEmail by remember(profile) { mutableStateOf(profile?.contactEmail?.ifBlank { defaultEmail } ?: defaultEmail) }
    var contactPhone by remember(profile) { mutableStateOf(profile?.contactPhone.orEmpty()) }
    var description by remember(profile) { mutableStateOf(profile?.description.orEmpty()) }

    var showPostForm by remember { mutableStateOf(false) }
    var jobTitle by remember { mutableStateOf("") }
    var jobCountry by remember { mutableStateOf(country) }
    var jobLocation by remember { mutableStateOf("") }
    var jobCategory by remember { mutableStateOf(TerralinkConstants.JOB_CATEGORIES.first()) }
    var jobType by remember { mutableStateOf("Full-time") }
    var jobSalary by remember { mutableStateOf("") }
    var jobVacancies by remember { mutableStateOf("1") }
    var jobShortDesc by remember { mutableStateOf("") }
    var jobVisa by remember { mutableStateOf(false) }
    var jobRelocation by remember { mutableStateOf(false) }

    val status = profile?.approvalStatus ?: "not_submitted"

    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        // Under-review / status confirmation card
        if (submittedBanner != null || status == "pending") {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = TerralinkWarningBg,
                border = BorderStroke(1.dp, Color(0xFFF3D19E)),
                modifier = Modifier.fillMaxWidth().testTag("employer_under_review_banner")
            ) {
                Row(
                    verticalAlignment = Alignment.Top,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.padding(16.dp)
                ) {
                    Icon(Icons.Filled.HourglassTop, null, tint = TerralinkWarningText, modifier = Modifier.size(22.dp))
                    Column(verticalArrangement = Arrangement.spacedBy(4.dp)) {
                        Text(
                            text = "Under Review",
                            style = MaterialTheme.typography.titleMedium,
                            color = TerralinkWarningText
                        )
                        Text(
                            text = submittedBanner
                                ?: "Your details have been submitted and are under review by our admin team.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = TerralinkWarningText
                        )
                    }
                }
            }
        } else if (status == "approved") {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = TerralinkSage,
                border = BorderStroke(1.dp, Color(0xFFCCD9A4)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.padding(16.dp)
                ) {
                    Icon(Icons.Filled.Verified, null, tint = TerralinkGreenText)
                    Column {
                        Text("Approved Employer", style = MaterialTheme.typography.titleSmall, color = TerralinkGreenText)
                        Text("Your company account is verified and ready to publish vacancies.", style = MaterialTheme.typography.bodySmall, color = TerralinkGreenText)
                    }
                }
            }
        } else if (status == "rejected") {
            Surface(
                shape = RoundedCornerShape(20.dp),
                color = Color(0xFFFDECEC),
                border = BorderStroke(1.dp, Color(0xFFF2B8B5)),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = "Your submission needs updates before approval. Please review your company details and resubmit.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = Color(0xFFB3261E),
                    modifier = Modifier.padding(16.dp)
                )
            }
        }

        // Clean Employer Registration Form (no promotional filler copy)
        Card(
            shape = RoundedCornerShape(24.dp),
            colors = CardDefaults.cardColors(containerColor = Color.White),
            border = BorderStroke(1.dp, TerralinkBlush),
            modifier = Modifier.fillMaxWidth()
        ) {
            Column(
                modifier = Modifier.padding(18.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp)
            ) {
                Text(
                    text = "Employer Details",
                    style = MaterialTheme.typography.titleLarge,
                    color = TerralinkInk
                )
                val tfColors = OutlinedTextFieldDefaults.colors(
                    focusedBorderColor = TerralinkBrand,
                    unfocusedBorderColor = TerralinkBlush,
                    focusedContainerColor = Color.White,
                    unfocusedContainerColor = Color.White
                )
                OutlinedTextField(
                    value = companyName,
                    onValueChange = { companyName = it },
                    label = { Text("Company name *") },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    colors = tfColors,
                    modifier = Modifier.fillMaxWidth().testTag("employer_company_input")
                )
                SimpleDropdownField(
                    label = "Country",
                    selectedValue = country,
                    options = TerralinkConstants.INTERNATIONAL_COUNTRIES,
                    onSelected = { country = it }
                )
                OutlinedTextField(
                    value = city,
                    onValueChange = { city = it },
                    label = { Text("City") },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    colors = tfColors,
                    modifier = Modifier.fillMaxWidth()
                )
                SimpleDropdownField(
                    label = "Industry",
                    selectedValue = industry,
                    options = TerralinkConstants.INDUSTRIES,
                    onSelected = { industry = it }
                )
                OutlinedTextField(
                    value = regNumber,
                    onValueChange = { regNumber = it },
                    label = { Text("Business registration number") },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    colors = tfColors,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = website,
                    onValueChange = { website = it },
                    label = { Text("Company website") },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    colors = tfColors,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = contactName,
                    onValueChange = { contactName = it },
                    label = { Text("Contact person *") },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    colors = tfColors,
                    modifier = Modifier.fillMaxWidth().testTag("employer_contact_name_input")
                )
                OutlinedTextField(
                    value = contactEmail,
                    onValueChange = { contactEmail = it },
                    label = { Text("Business email *") },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    colors = tfColors,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = contactPhone,
                    onValueChange = { contactPhone = it },
                    label = { Text("Phone number") },
                    singleLine = true,
                    shape = RoundedCornerShape(16.dp),
                    colors = tfColors,
                    modifier = Modifier.fillMaxWidth()
                )
                OutlinedTextField(
                    value = description,
                    onValueChange = { description = it },
                    label = { Text("About your organization") },
                    minLines = 2,
                    maxLines = 4,
                    shape = RoundedCornerShape(16.dp),
                    colors = tfColors,
                    modifier = Modifier.fillMaxWidth()
                )

                Button(
                    onClick = {
                        onSubmitProfile(
                            EmployerProfile(
                                uid = uid,
                                companyName = companyName,
                                country = country,
                                city = city.ifBlank { null },
                                industry = industry,
                                website = website.ifBlank { null },
                                description = description.ifBlank { null },
                                contactName = contactName.ifBlank { defaultName },
                                contactEmail = contactEmail.ifBlank { defaultEmail },
                                contactPhone = contactPhone.ifBlank { null },
                                registrationNumber = regNumber.ifBlank { null },
                                approvalStatus = "pending"
                            )
                        )
                    },
                    enabled = !busy && companyName.trim().length >= 2,
                    colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White),
                    shape = RoundedCornerShape(24.dp),
                    modifier = Modifier
                        .fillMaxWidth()
                        .heightIn(min = 50.dp)
                        .testTag("submit_employer_details_button")
                ) {
                    Text(if (status == "not_submitted") "Submit for Review" else "Update & Resubmit")
                }
            }
        }

        // Post & Manage Vacancies
        if (profile != null && status == "approved") {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Your Vacancies (${jobs.size})", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
                OutlinedButton(
                    onClick = { showPostForm = !showPostForm },
                    border = BorderStroke(1.dp, TerralinkBrandSoft),
                    shape = RoundedCornerShape(24.dp),
                    modifier = Modifier.heightIn(min = 48.dp)
                ) {
                    Icon(Icons.Filled.Add, null, tint = TerralinkBrand, modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text(if (showPostForm) "Cancel" else "Post Job", color = TerralinkBrand)
                }
            }

            if (showPostForm) {
                Card(
                    shape = RoundedCornerShape(24.dp),
                    colors = CardDefaults.cardColors(containerColor = TerralinkBlushSoft),
                    border = BorderStroke(1.dp, TerralinkBlush),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Text("New Vacancy", style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
                        OutlinedTextField(value = jobTitle, onValueChange = { jobTitle = it }, label = { Text("Job title *") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        SimpleDropdownField("Destination Country", jobCountry, TerralinkConstants.INTERNATIONAL_COUNTRIES) { jobCountry = it }
                        OutlinedTextField(value = jobLocation, onValueChange = { jobLocation = it }, label = { Text("City / location *") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        SimpleDropdownField("Category", jobCategory, TerralinkConstants.JOB_CATEGORIES) { jobCategory = it }
                        SimpleDropdownField("Employment Type", jobType, TerralinkConstants.EMPLOYMENT_TYPES) { jobType = it }
                        OutlinedTextField(value = jobSalary, onValueChange = { jobSalary = it }, label = { Text("Salary (optional)") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = jobVacancies, onValueChange = { jobVacancies = it.filter { ch -> ch.isDigit() } }, label = { Text("Vacancies") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = jobShortDesc, onValueChange = { jobShortDesc = it }, label = { Text("Summary") }, minLines = 2, modifier = Modifier.fillMaxWidth())
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(checked = jobVisa, onCheckedChange = { jobVisa = it })
                            Text("Visa sponsorship available", style = MaterialTheme.typography.bodyMedium)
                        }
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Checkbox(checked = jobRelocation, onCheckedChange = { jobRelocation = it })
                            Text("Relocation assistance", style = MaterialTheme.typography.bodyMedium)
                        }
                        Button(
                            onClick = {
                                onPostJob(
                                    EmployerJobListing(
                                        employerId = uid,
                                        title = jobTitle,
                                        companyName = profile.companyName,
                                        destinationCountry = jobCountry,
                                        location = jobLocation.ifBlank { jobCountry },
                                        category = jobCategory,
                                        salaryLabel = jobSalary.ifBlank { null },
                                        employmentType = jobType,
                                        vacancies = jobVacancies.toIntOrNull() ?: 1,
                                        shortDescription = jobShortDesc.ifBlank { null },
                                        description = jobShortDesc.ifBlank { null },
                                        visaSponsorship = jobVisa,
                                        relocationAssistance = jobRelocation,
                                        approvalStatus = "pending"
                                    )
                                ) {
                                    jobTitle = ""
                                    jobLocation = ""
                                    jobSalary = ""
                                    jobShortDesc = ""
                                    showPostForm = false
                                }
                            },
                            enabled = !busy && jobTitle.trim().length >= 3,
                            colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White),
                            shape = RoundedCornerShape(24.dp),
                            modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp)
                        ) {
                            Text("Submit Vacancy")
                        }
                    }
                }
            }

            jobs.forEach { job ->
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
                        Column(modifier = Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(job.title, style = MaterialTheme.typography.titleSmall, color = TerralinkInk)
                            Text("${job.location} • ${job.employmentType}", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                            val (bg, fg) = when (job.approvalStatus) {
                                "approved" -> TerralinkSage to TerralinkGreenText
                                "pending" -> TerralinkPeriwinkle to TerralinkPeriwinkleText
                                else -> TerralinkLavender to TerralinkBrand
                            }
                            PillTag(job.approvalStatus.replaceFirstChar { it.uppercase() }, bg, fg)
                        }
                        if (job.approvalStatus != "closed") {
                            OutlinedButton(
                                onClick = { onCloseJob(job.id) },
                                shape = RoundedCornerShape(20.dp),
                                modifier = Modifier.heightIn(min = 48.dp)
                            ) {
                                Text("Close", color = TerralinkInk)
                            }
                        }
                    }
                }
            }
        }
    }
}
