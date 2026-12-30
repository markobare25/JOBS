package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import com.example.data.model.EmployerJobListing
import com.example.data.model.EmployerSubmission
import com.example.ui.components.PillTag
import com.example.ui.theme.TerralinkBlush
import com.example.ui.theme.TerralinkBrand
import com.example.ui.theme.TerralinkGreenText
import com.example.ui.theme.TerralinkInk
import com.example.ui.theme.TerralinkLavender
import com.example.ui.theme.TerralinkMuted
import com.example.ui.theme.TerralinkSage
import com.example.ui.theme.TerralinkWarningBg
import com.example.ui.theme.TerralinkWarningText

@Composable
fun AdminSection(
    submissions: List<EmployerSubmission>,
    jobs: List<EmployerJobListing>,
    busy: Boolean,
    onReviewSubmission: (employerId: String, status: String) -> Unit,
    onReviewJob: (jobId: String, status: String) -> Unit
) {
    Column(verticalArrangement = Arrangement.spacedBy(14.dp)) {
        Text(
            text = "Employer Approvals (${submissions.size})",
            style = MaterialTheme.typography.titleLarge,
            color = TerralinkInk
        )

        if (submissions.isEmpty()) {
            Card(
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, TerralinkBlush),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = "No employer registration submissions yet.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = TerralinkMuted,
                    modifier = Modifier.padding(18.dp)
                )
            }
        } else {
            submissions.forEach { sub ->
                Card(
                    shape = RoundedCornerShape(22.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, TerralinkBlush),
                    modifier = Modifier.fillMaxWidth().testTag("admin_submission_${sub.employerId.take(10)}")
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(sub.companyName, style = MaterialTheme.typography.titleMedium, color = TerralinkInk, modifier = Modifier.weight(1f))
                            val (bg, fg) = when (sub.status) {
                                "approved" -> TerralinkSage to TerralinkGreenText
                                "rejected" -> Color(0xFFFDECEC) to Color(0xFFB3261E)
                                else -> TerralinkWarningBg to TerralinkWarningText
                            }
                            PillTag(sub.status.replaceFirstChar { it.uppercase() }, bg, fg)
                        }
                        Text("${sub.country}${if (!sub.city.isNullOrBlank()) ", ${sub.city}" else ""} • ${sub.industry}", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                        Text("Contact: ${sub.contactName} (${sub.contactEmail})", style = MaterialTheme.typography.bodySmall, color = TerralinkInk)
                        if (!sub.registrationNumber.isNullOrBlank()) {
                            Text("Reg #: ${sub.registrationNumber}", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                        }
                        if (!sub.website.isNullOrBlank()) {
                            Text("Website: ${sub.website}", style = MaterialTheme.typography.bodySmall, color = TerralinkBrand)
                        }

                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.fillMaxWidth().padding(top = 6.dp)
                        ) {
                            Button(
                                onClick = { onReviewSubmission(sub.employerId, "approved") },
                                enabled = !busy && sub.status != "approved",
                                colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White),
                                shape = RoundedCornerShape(24.dp),
                                modifier = Modifier.weight(1f).heightIn(min = 48.dp)
                            ) {
                                Text("Approve")
                            }
                            OutlinedButton(
                                onClick = { onReviewSubmission(sub.employerId, "rejected") },
                                enabled = !busy && sub.status != "rejected",
                                shape = RoundedCornerShape(24.dp),
                                modifier = Modifier.weight(1f).heightIn(min = 48.dp)
                            ) {
                                Text("Reject", color = Color(0xFFB3261E))
                            }
                        }
                    }
                }
            }
        }

        Text(
            text = "Job Listing Reviews (${jobs.size})",
            style = MaterialTheme.typography.titleLarge,
            color = TerralinkInk,
            modifier = Modifier.padding(top = 6.dp)
        )
        if (jobs.isEmpty()) {
            Card(
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, TerralinkBlush),
                modifier = Modifier.fillMaxWidth()
            ) {
                Text(
                    text = "No employer-posted vacancies awaiting review.",
                    style = MaterialTheme.typography.bodyMedium,
                    color = TerralinkMuted,
                    modifier = Modifier.padding(18.dp)
                )
            }
        } else {
            jobs.forEach { job ->
                Card(
                    shape = RoundedCornerShape(22.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, TerralinkBlush),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(job.title, style = MaterialTheme.typography.titleMedium, color = TerralinkInk, modifier = Modifier.weight(1f))
                            val (bg, fg) = when (job.approvalStatus) {
                                "approved" -> TerralinkSage to TerralinkGreenText
                                "rejected" -> Color(0xFFFDECEC) to Color(0xFFB3261E)
                                else -> TerralinkLavender to TerralinkBrand
                            }
                            PillTag(job.approvalStatus.replaceFirstChar { it.uppercase() }, bg, fg)
                        }
                        Text("${job.companyName} • ${job.location}", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(8.dp),
                            modifier = Modifier.fillMaxWidth().padding(top = 4.dp)
                        ) {
                            Button(
                                onClick = { onReviewJob(job.id, "approved") },
                                enabled = !busy && job.approvalStatus != "approved",
                                colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White),
                                shape = RoundedCornerShape(24.dp),
                                modifier = Modifier.weight(1f).heightIn(min = 48.dp)
                            ) {
                                Text("Approve")
                            }
                            OutlinedButton(
                                onClick = { onReviewJob(job.id, "rejected") },
                                enabled = !busy && job.approvalStatus != "rejected",
                                shape = RoundedCornerShape(24.dp),
                                modifier = Modifier.weight(1f).heightIn(min = 48.dp)
                            ) {
                                Text("Reject", color = Color(0xFFB3261E))
                            }
                        }
                    }
                }
            }
        }
    }
}
