package com.example.ui.components

import androidx.annotation.DrawableRes
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.automirrored.filled.Send
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Email
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.DropdownMenuItem
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.ExposedDropdownMenuBox
import androidx.compose.material3.ExposedDropdownMenuDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.MenuAnchorType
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
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.model.JobRecord
import com.example.data.model.SponsorshipTone
import com.example.data.util.JobFormatting
import com.example.data.util.TerralinkConstants
import com.example.ui.theme.TerralinkBlush
import com.example.ui.theme.TerralinkBlushSoft
import com.example.ui.theme.TerralinkBrand
import com.example.ui.theme.TerralinkBrandSoft
import com.example.ui.theme.TerralinkDivider
import com.example.ui.theme.TerralinkGreenText
import com.example.ui.theme.TerralinkInk
import com.example.ui.theme.TerralinkLavender
import com.example.ui.theme.TerralinkMuted
import com.example.ui.theme.TerralinkPeriwinkle
import com.example.ui.theme.TerralinkPeriwinkleText
import com.example.ui.theme.TerralinkSage
import com.example.ui.theme.TerralinkStone
import com.example.ui.theme.TerralinkTelegram
import com.example.ui.theme.TerralinkWhatsApp

fun tintColor(key: String?): Color = when (key) {
    "periwinkle" -> TerralinkPeriwinkle
    "stone" -> TerralinkStone
    "sage" -> TerralinkSage
    else -> TerralinkLavender
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun JobCard(
    job: JobRecord,
    isSaved: Boolean,
    isApplied: Boolean = false,
    onToggleSave: () -> Unit,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    @DrawableRes featuredImageRes: Int? = null,
    featuredImageAlt: String? = null
) {
    val badge = remember(job.visaSponsorship, job.sponsorshipStatus) {
        JobFormatting.getSponsorshipBadge(job)
    }
    val salary = remember(job.salaryLabel) {
        JobFormatting.getDisplaySalary(job.salaryLabel)
    }

    Card(
        onClick = onClick,
        shape = RoundedCornerShape(22.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        border = BorderStroke(1.dp, TerralinkBlush),
        modifier = modifier
            .fillMaxWidth()
            .testTag("job_card_${job.id.take(16)}")
    ) {
        Column {
            if (featuredImageRes != null) {
                Box {
                    Image(
                        painter = painterResource(featuredImageRes),
                        contentDescription = featuredImageAlt ?: job.title,
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(152.dp)
                            .clip(RoundedCornerShape(topStart = 22.dp, topEnd = 22.dp))
                    )
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color.White.copy(alpha = 0.94f),
                        modifier = Modifier
                            .align(Alignment.TopStart)
                            .padding(10.dp)
                    ) {
                        Text(
                            text = job.destinationCountry.ifBlank { "Global" },
                            style = MaterialTheme.typography.labelSmall,
                            color = TerralinkInk,
                            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                        )
                    }
                }
            }
            Column(
                modifier = Modifier.padding(16.dp),
                verticalArrangement = Arrangement.spacedBy(8.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.Top,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            text = job.title,
                            style = MaterialTheme.typography.titleMedium,
                            color = TerralinkInk,
                            maxLines = 2,
                            overflow = TextOverflow.Ellipsis
                        )
                        Spacer(Modifier.height(2.dp))
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text(
                                text = job.companyName,
                                style = MaterialTheme.typography.bodyMedium,
                                color = TerralinkMuted,
                                maxLines = 1,
                                overflow = TextOverflow.Ellipsis,
                                modifier = Modifier.weight(1f, fill = false)
                            )
                            if (job.verifiedEmployer) {
                                Spacer(Modifier.width(4.dp))
                                Icon(
                                    imageVector = Icons.Filled.Verified,
                                    contentDescription = "Verified employer",
                                    tint = TerralinkBrand,
                                    modifier = Modifier.size(15.dp)
                                )
                            }
                        }
                    }
                    IconButton(
                        onClick = onToggleSave,
                        modifier = Modifier.testTag("bookmark_job_button")
                    ) {
                        Icon(
                            imageVector = if (isSaved) Icons.Filled.Bookmark else Icons.Outlined.BookmarkBorder,
                            contentDescription = if (isSaved) "Remove bookmark" else "Save opportunity",
                            tint = if (isSaved) TerralinkBrand else TerralinkMuted
                        )
                    }
                }

                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(
                        imageVector = Icons.Filled.LocationOn,
                        contentDescription = null,
                        tint = TerralinkBrand,
                        modifier = Modifier.size(15.dp)
                    )
                    Spacer(Modifier.width(4.dp))
                    Text(
                        text = listOfNotNull(job.city?.takeIf { it.isNotBlank() }, job.destinationCountry.takeIf { it.isNotBlank() })
                            .joinToString(", ").ifBlank { job.location },
                        style = MaterialTheme.typography.bodySmall,
                        color = TerralinkInk,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis
                    )
                }

                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalArrangement = Arrangement.spacedBy(6.dp)
                ) {
                    if (job.employmentType.isNotBlank()) {
                        PillTag(job.employmentType, TerralinkCanvasChipBg, TerralinkInk)
                    }
                    val (badgeBg, badgeFg) = when (badge.tone) {
                        SponsorshipTone.CONFIRMED -> TerralinkSage to TerralinkGreenText
                        SponsorshipTone.ELIGIBLE -> TerralinkPeriwinkle to TerralinkPeriwinkleText
                        SponsorshipTone.UNCONFIRMED -> TerralinkBlushSoft to TerralinkMuted
                    }
                    if (badge.tone != SponsorshipTone.UNCONFIRMED) {
                        PillTag(badge.label, badgeBg, badgeFg)
                    }
                    if (isApplied) {
                        PillTag("Applied", TerralinkLavender, TerralinkBrand)
                    }
                }

                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 4.dp)
                ) {
                    Text(
                        text = salary ?: job.category.ifBlank { "On-site role" },
                        style = MaterialTheme.typography.labelLarge,
                        color = if (salary != null) TerralinkBrand else TerralinkMuted,
                        maxLines = 1,
                        overflow = TextOverflow.Ellipsis,
                        modifier = Modifier.weight(1f)
                    )
                    Spacer(Modifier.width(8.dp))
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text(
                            text = "More Details",
                            style = MaterialTheme.typography.labelMedium,
                            color = TerralinkInk
                        )
                        Spacer(Modifier.width(2.dp))
                        Icon(
                            imageVector = Icons.AutoMirrored.Filled.ArrowForward,
                            contentDescription = null,
                            tint = TerralinkInk,
                            modifier = Modifier.size(14.dp)
                        )
                    }
                }
            }
        }
    }
}

private val TerralinkCanvasChipBg = Color(0xFFF7F5F5)

@Composable
fun PillTag(
    text: String,
    backgroundColor: Color,
    contentColor: Color,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(50),
        color = backgroundColor,
        modifier = modifier
    ) {
        Text(
            text = text,
            style = MaterialTheme.typography.labelSmall,
            color = contentColor,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
        )
    }
}

@Composable
fun ContactBrandCard(
    title: String = "NEED ASSISTANCE?",
    subtitle: String = "Connect directly with ${TerralinkConstants.APP_NAME} via WhatsApp, Email, or Telegram.",
    whatsappText: String = "Hello ${TerralinkConstants.APP_NAME}, I would like help with international job opportunities.",
    emailSubject: String = "${TerralinkConstants.APP_NAME} – Support Enquiry",
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    Card(
        shape = RoundedCornerShape(24.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White),
        border = BorderStroke(1.dp, TerralinkBlush),
        modifier = modifier.fillMaxWidth()
    ) {
        Column(
            modifier = Modifier.padding(20.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = title,
                        style = MaterialTheme.typography.labelLarge,
                        color = TerralinkBrand
                    )
                    Spacer(Modifier.height(4.dp))
                    Text(
                        text = subtitle,
                        style = MaterialTheme.typography.bodyMedium,
                        color = TerralinkMuted
                    )
                }
                IconButton(
                    onClick = { ExternalActions.shareApp(context) },
                    modifier = Modifier.testTag("share_app_button")
                ) {
                    Icon(
                        imageVector = Icons.Filled.Share,
                        contentDescription = "Share ${TerralinkConstants.APP_NAME}",
                        tint = TerralinkBrand
                    )
                }
            }

            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                Button(
                    onClick = { ExternalActions.openWhatsApp(context, whatsappText) },
                    colors = ButtonDefaults.buttonColors(containerColor = TerralinkWhatsApp, contentColor = Color.White),
                    shape = RoundedCornerShape(24.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 12.dp),
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                        .testTag("contact_whatsapp_button")
                ) {
                    Text("WhatsApp", style = MaterialTheme.typography.labelMedium, maxLines = 1)
                }
                Button(
                    onClick = { ExternalActions.openTelegram(context) },
                    colors = ButtonDefaults.buttonColors(containerColor = TerralinkTelegram, contentColor = Color.White),
                    shape = RoundedCornerShape(24.dp),
                    contentPadding = PaddingValues(horizontal = 12.dp, vertical = 12.dp),
                    modifier = Modifier
                        .weight(1f)
                        .heightIn(min = 48.dp)
                        .testTag("contact_telegram_button")
                ) {
                    Icon(Icons.AutoMirrored.Filled.Send, null, modifier = Modifier.size(14.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Telegram", style = MaterialTheme.typography.labelMedium, maxLines = 1)
                }
            }

            OutlinedButton(
                onClick = { ExternalActions.openEmail(context, subject = emailSubject) },
                border = BorderStroke(1.dp, TerralinkBrandSoft),
                shape = RoundedCornerShape(24.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .heightIn(min = 48.dp)
                    .testTag("contact_email_button")
            ) {
                Icon(Icons.Filled.Email, null, tint = TerralinkBrand, modifier = Modifier.size(18.dp))
                Spacer(Modifier.width(8.dp))
                Text(TerralinkConstants.CONTACT_EMAIL, color = TerralinkInk, style = MaterialTheme.typography.labelMedium)
            }
        }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun SimpleDropdownField(
    label: String,
    selectedValue: String,
    options: List<String>,
    modifier: Modifier = Modifier,
    onSelected: (String) -> Unit
) {
    var expanded by remember { mutableStateOf(false) }
    ExposedDropdownMenuBox(
        expanded = expanded,
        onExpandedChange = { expanded = !expanded },
        modifier = modifier
    ) {
        OutlinedTextField(
            value = selectedValue,
            onValueChange = {},
            readOnly = true,
            label = { Text(label) },
            trailingIcon = { ExposedDropdownMenuDefaults.TrailingIcon(expanded = expanded) },
            shape = RoundedCornerShape(16.dp),
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = TerralinkBrand,
                unfocusedBorderColor = TerralinkBlush,
                focusedContainerColor = Color.White,
                unfocusedContainerColor = Color.White
            ),
            modifier = Modifier
                .menuAnchor(MenuAnchorType.PrimaryNotEditable)
                .fillMaxWidth()
        )
        ExposedDropdownMenu(
            expanded = expanded,
            onDismissRequest = { expanded = false }
        ) {
            options.forEach { option ->
                DropdownMenuItem(
                    text = { Text(option, maxLines = 1, overflow = TextOverflow.Ellipsis) },
                    onClick = {
                        onSelected(option)
                        expanded = false
                    }
                )
            }
        }
    }
}

@Composable
fun StatusBanner(
    text: String,
    isError: Boolean = false,
    modifier: Modifier = Modifier
) {
    Surface(
        shape = RoundedCornerShape(16.dp),
        color = if (isError) Color(0xFFFDECEC) else TerralinkSage,
        border = BorderStroke(1.dp, if (isError) Color(0xFFF2B8B5) else Color(0xFFCCD9A4)),
        modifier = modifier.fillMaxWidth()
    ) {
        Row(
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp)
        ) {
            Icon(
                imageVector = Icons.Filled.CheckCircle,
                contentDescription = null,
                tint = if (isError) Color(0xFFB3261E) else TerralinkGreenText,
                modifier = Modifier.size(18.dp)
            )
            Spacer(Modifier.width(10.dp))
            Text(
                text = text,
                style = MaterialTheme.typography.bodyMedium,
                color = if (isError) Color(0xFFB3261E) else TerralinkGreenText
            )
        }
    }
}
