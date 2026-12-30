package com.example.ui.screens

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
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.LazyRow
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.BusinessCenter
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Public
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.filled.Work
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.model.JobRecord
import com.example.data.model.ScholarshipRecord
import com.example.data.util.JobFormatting
import com.example.data.util.TerralinkConstants
import com.example.ui.AppTab
import com.example.ui.AppUiState
import com.example.ui.components.ContactBrandCard
import com.example.ui.components.ExternalActions
import com.example.ui.components.JobCard
import com.example.ui.components.PillTag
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
import com.example.ui.theme.TerralinkStone

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun WelcomeHomeScreen(
    state: AppUiState,
    onNavigateTab: (AppTab, Int?) -> Unit,
    onOpenJobsPreset: (query: String?, country: String?, category: String?, visaFilter: String?, internshipsOnly: Boolean) -> Unit,
    onOpenJobDetail: (JobRecord) -> Unit,
    onToggleSaveJob: (JobRecord) -> Unit,
    onOpenScholarship: (ScholarshipRecord) -> Unit,
    onOpenHiringEnquiry: () -> Unit,
    modifier: Modifier = Modifier
) {
    val context = LocalContext.current
    var searchText by remember { mutableStateOf("") }
    val featuredJobs = remember(state.homeSections.popular) {
        JobFormatting.assignUniqueFeaturedImages(state.homeSections.popular)
    }

    LazyColumn(
        modifier = modifier.fillMaxWidth(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(22.dp)
    ) {
        // Brand Header Row
        item {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.weight(1f)) {
                    Text(
                        text = TerralinkConstants.APP_NAME,
                        style = MaterialTheme.typography.headlineSmall,
                        color = TerralinkInk
                    )
                    Text(
                        text = "International Jobs & Verified Hiring",
                        style = MaterialTheme.typography.bodySmall,
                        color = TerralinkMuted
                    )
                }
                IconButton(
                    onClick = { ExternalActions.shareApp(context) },
                    modifier = Modifier.testTag("home_share_button")
                ) {
                    Icon(
                        imageVector = Icons.Filled.Share,
                        contentDescription = "Share ${TerralinkConstants.APP_NAME}",
                        tint = TerralinkBrand
                    )
                }
            }
        }

        // Hero Banner Card
        item {
            Card(
                shape = RoundedCornerShape(28.dp),
                colors = CardDefaults.cardColors(containerColor = TerralinkBlush),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column {
                    Box(modifier = Modifier.fillMaxWidth().height(190.dp)) {
                        Image(
                            painter = painterResource(R.drawable.hero_global_careers),
                            contentDescription = "Global professionals at ${TerralinkConstants.APP_NAME}",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.fillMaxWidth().height(190.dp)
                        )
                        Box(
                            modifier = Modifier
                                .matchParentSize()
                                .background(
                                    Brush.verticalGradient(
                                        colors = listOf(Color.Transparent, Color(0xCC242124))
                                    )
                                )
                        )
                        Column(
                            modifier = Modifier
                                .align(Alignment.BottomStart)
                                .padding(18.dp),
                            verticalArrangement = Arrangement.spacedBy(4.dp)
                        ) {
                            Surface(
                                shape = RoundedCornerShape(50),
                                color = TerralinkBrand
                            ) {
                                Text(
                                    text = "GLOBAL RECRUITMENT",
                                    style = MaterialTheme.typography.labelSmall,
                                    color = Color.White,
                                    modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
                                )
                            }
                            Text(
                                text = "Your Career. Your Future.",
                                style = MaterialTheme.typography.displaySmall,
                                color = Color.White
                            )
                        }
                    }

                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Text(
                            text = "Discover international jobs, scholarships, and verified global employers with transparent visa guidance.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = TerralinkInk
                        )

                        // Search Bar
                        OutlinedTextField(
                            value = searchText,
                            onValueChange = { searchText = it },
                            placeholder = { Text("Search nurse, driver, cleaner, UK…") },
                            leadingIcon = { Icon(Icons.Filled.Search, null, tint = TerralinkBrand) },
                            singleLine = true,
                            shape = RoundedCornerShape(24.dp),
                            colors = OutlinedTextFieldDefaults.colors(
                                focusedBorderColor = TerralinkBrand,
                                unfocusedBorderColor = Color.Transparent,
                                focusedContainerColor = Color.White,
                                unfocusedContainerColor = Color.White
                            ),
                            modifier = Modifier
                                .fillMaxWidth()
                                .testTag("home_search_input")
                        )

                        Button(
                            onClick = { onOpenJobsPreset(searchText.trim().ifEmpty { null }, null, null, null, false) },
                            shape = RoundedCornerShape(24.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White),
                            modifier = Modifier
                                .fillMaxWidth()
                                .heightIn(min = 50.dp)
                                .testTag("home_search_button")
                        ) {
                            Text("Explore International Jobs", style = MaterialTheme.typography.labelLarge)
                            Spacer(Modifier.width(6.dp))
                            Icon(Icons.AutoMirrored.Filled.ArrowForward, null, modifier = Modifier.size(18.dp))
                        }

                        // Dual CTA Cards: Job Seeker / Hirer
                        Row(
                            horizontalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Surface(
                                onClick = { onNavigateTab(AppTab.ACCOUNT, 2) },
                                shape = RoundedCornerShape(20.dp),
                                color = Color.White,
                                border = BorderStroke(1.dp, TerralinkBrandSoft),
                                modifier = Modifier
                                    .weight(1f)
                                    .heightIn(min = 82.dp)
                                    .testTag("cta_job_seeker")
                            ) {
                                Column(
                                    modifier = Modifier.padding(12.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Icon(Icons.Filled.Work, null, tint = TerralinkBrand, modifier = Modifier.size(20.dp))
                                    Text("Job Seeker", style = MaterialTheme.typography.titleSmall, color = TerralinkInk)
                                    Text("Browse & apply", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                                }
                            }
                            Surface(
                                onClick = { onNavigateTab(AppTab.ACCOUNT, 4) },
                                shape = RoundedCornerShape(20.dp),
                                color = TerralinkInk,
                                modifier = Modifier
                                    .weight(1f)
                                    .heightIn(min = 82.dp)
                                    .testTag("cta_continue_as_hirer")
                            ) {
                                Column(
                                    modifier = Modifier.padding(12.dp),
                                    verticalArrangement = Arrangement.spacedBy(4.dp)
                                ) {
                                    Icon(Icons.Filled.BusinessCenter, null, tint = TerralinkLavender, modifier = Modifier.size(20.dp))
                                    Text("Continue as a Hirer", style = MaterialTheme.typography.titleSmall, color = Color.White)
                                    Text("Post vacancies", style = MaterialTheme.typography.bodySmall, color = Color.White.copy(alpha = 0.78f))
                                }
                            }
                        }
                    }
                }
            }
        }

        // Stats Strip
        item {
            if (state.isLoadingJobs) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.Center,
                    modifier = Modifier.fillMaxWidth().padding(12.dp)
                ) {
                    CircularProgressIndicator(color = TerralinkBrand, modifier = Modifier.size(20.dp), strokeWidth = 2.dp)
                    Spacer(Modifier.width(10.dp))
                    Text("Loading verified vacancies…", style = MaterialTheme.typography.bodyMedium, color = TerralinkMuted)
                }
            } else {
                LazyRow(
                    horizontalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    val statItems = listOf(
                        Triple("${state.stats.totalJobs}", "Open Vacancies", TerralinkLavender to TerralinkBrand),
                        Triple("${state.stats.totalCountries}", "Countries", TerralinkPeriwinkle to TerralinkPeriwinkleText),
                        Triple("${state.stats.totalCompanies}", "Employers", TerralinkStone to TerralinkInk),
                        Triple("${state.stats.totalVisaSponsored}", "Visa Sponsored", TerralinkSage to TerralinkGreenText),
                        Triple("${state.stats.totalCasualJobs}", "Entry & Trades", TerralinkBlush to TerralinkInk)
                    )
                    items(statItems) { (value, label, palette) ->
                        Surface(
                            shape = RoundedCornerShape(20.dp),
                            color = palette.first,
                            modifier = Modifier.width(126.dp)
                        ) {
                            Column(
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp),
                                verticalArrangement = Arrangement.spacedBy(2.dp)
                            ) {
                                Text(value, style = MaterialTheme.typography.headlineSmall, color = palette.second)
                                Text(label, style = MaterialTheme.typography.bodySmall, color = TerralinkInk)
                            }
                        }
                    }
                }
            }
        }

        // Popular Job Opportunities (8 unique featured drawables)
        if (featuredJobs.isNotEmpty()) {
            item {
                SectionHeader(
                    title = "Popular Job Opportunities",
                    subtitle = "Hand-picked high-demand roles across top hiring corridors",
                    actionLabel = "View all",
                    onAction = { onOpenJobsPreset(null, null, null, null, false) }
                )
            }
            item {
                LazyRow(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                    items(featuredJobs, key = { it.job.id }) { featured ->
                        JobCard(
                            job = featured.job,
                            isSaved = featured.job.id in state.savedOpportunityIds,
                            isApplied = featured.job.id in state.appliedOpportunityIds,
                            onToggleSave = { onToggleSaveJob(featured.job) },
                            onClick = { onOpenJobDetail(featured.job) },
                            featuredImageRes = featured.imageResId,
                            featuredImageAlt = featured.imageAlt,
                            modifier = Modifier.width(288.dp)
                        )
                    }
                }
            }
        }

        // Popular Categories
        item {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                SectionHeader(
                    title = "Popular Categories",
                    subtitle = "Jump directly into the sectors hiring internationally",
                    actionLabel = "All jobs",
                    onAction = { onOpenJobsPreset(null, null, null, null, false) }
                )
                FlowRow(
                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    TerralinkConstants.POPULAR_CATEGORIES_HOME.forEachIndexed { idx, category ->
                        val bg = when (idx % 4) {
                            0 -> TerralinkLavender
                            1 -> TerralinkPeriwinkle
                            2 -> TerralinkStone
                            else -> TerralinkSage
                        }
                        Surface(
                            onClick = { onOpenJobsPreset(null, null, category, null, false) },
                            shape = RoundedCornerShape(18.dp),
                            color = bg,
                            modifier = Modifier.heightIn(min = 48.dp)
                        ) {
                            Text(
                                text = category,
                                style = MaterialTheme.typography.labelMedium,
                                color = TerralinkInk,
                                modifier = Modifier.padding(horizontal = 14.dp, vertical = 12.dp)
                            )
                        }
                    }
                }
            }
        }

        // Visa Sponsored Strip
        if (state.homeSections.visaSponsorship.isNotEmpty()) {
            item {
                SectionHeader(
                    title = "Visa Sponsorship Roles",
                    subtitle = "Roles noting confirmed or eligibility-based sponsorship",
                    actionLabel = "Filter",
                    onAction = { onOpenJobsPreset(null, null, null, "any_sponsored", false) }
                )
            }
            items(state.homeSections.visaSponsorship.take(3), key = { "visa_${it.id}" }) { job ->
                JobCard(
                    job = job,
                    isSaved = job.id in state.savedOpportunityIds,
                    isApplied = job.id in state.appliedOpportunityIds,
                    onToggleSave = { onToggleSaveJob(job) },
                    onClick = { onOpenJobDetail(job) }
                )
            }
        }

        // Healthcare & Nursing Strip
        if (state.homeSections.healthcare.isNotEmpty()) {
            item {
                SectionHeader(
                    title = "Healthcare & Nursing",
                    subtitle = "Nurses, caregivers, and clinical support roles abroad",
                    actionLabel = "See all",
                    onAction = { onOpenJobsPreset(null, null, "Nursing and Caregiving", null, false) }
                )
            }
            items(state.homeSections.healthcare.take(2), key = { "hc_${it.id}" }) { job ->
                JobCard(
                    job = job,
                    isSaved = job.id in state.savedOpportunityIds,
                    isApplied = job.id in state.appliedOpportunityIds,
                    onToggleSave = { onToggleSaveJob(job) },
                    onClick = { onOpenJobDetail(job) }
                )
            }
        }

        // Scholarships Preview
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = TerralinkPeriwinkle),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.School, null, tint = TerralinkPeriwinkleText)
                        Spacer(Modifier.width(8.dp))
                        Text(
                            text = "Official Global Scholarships",
                            style = MaterialTheme.typography.titleLarge,
                            color = TerralinkInk
                        )
                    }
                    Text(
                        text = "Explore ${TerralinkConstants.OFFICIAL_SCHOLARSHIP_PORTALS.size} verified government and foundation funding portals including Chevening, Commonwealth, DAAD, Fulbright & Erasmus Mundus.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = TerralinkPeriwinkleText
                    )
                    val previewPortals = TerralinkConstants.OFFICIAL_SCHOLARSHIP_PORTALS.take(2)
                    previewPortals.forEach { portal ->
                        Surface(
                            onClick = { onOpenScholarship(portal) },
                            shape = RoundedCornerShape(16.dp),
                            color = Color.White,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier.padding(12.dp)
                            ) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(portal.title, style = MaterialTheme.typography.titleSmall, color = TerralinkInk)
                                    Text("${portal.country} • ${portal.fundingType}", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                                }
                                Icon(Icons.AutoMirrored.Filled.ArrowForward, null, tint = TerralinkBrand, modifier = Modifier.size(18.dp))
                            }
                        }
                    }
                    TextButton(onClick = { onNavigateTab(AppTab.SCHOLARSHIPS, null) }) {
                        Text("Browse all scholarships", color = TerralinkInk, fontWeight = FontWeight.Bold)
                    }
                }
            }
        }

        // Top Hiring Destinations
        item {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                SectionHeader(
                    title = "Top Hiring Destinations",
                    subtitle = "Tap a country to browse open vacancies"
                )
                LazyRow(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    items(TerralinkConstants.DESTINATION_INFO) { dest ->
                        Surface(
                            onClick = { onOpenJobsPreset(null, dest.name, null, null, false) },
                            shape = RoundedCornerShape(20.dp),
                            color = Color.White,
                            border = BorderStroke(1.dp, TerralinkBlush),
                            modifier = Modifier.width(174.dp)
                        ) {
                            Column(
                                modifier = Modifier.padding(14.dp),
                                verticalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                Text(dest.flag, style = MaterialTheme.typography.headlineMedium)
                                Text(dest.name, style = MaterialTheme.typography.titleSmall, color = TerralinkInk, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                Text(dest.note, style = MaterialTheme.typography.bodySmall, color = TerralinkMuted, maxLines = 2, overflow = TextOverflow.Ellipsis)
                            }
                        }
                    }
                }
            }
        }

        // Visa Guide Teaser
        item {
            Card(
                onClick = { onNavigateTab(AppTab.VISA, null) },
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, TerralinkBlush),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column {
                    Image(
                        painter = painterResource(R.drawable.visa_journey),
                        contentDescription = "Passport and international travel documents",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(148.dp)
                            .clip(RoundedCornerShape(topStart = 24.dp, topEnd = 24.dp))
                    )
                    Column(
                        modifier = Modifier.padding(16.dp),
                        verticalArrangement = Arrangement.spacedBy(8.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Public, null, tint = TerralinkBrand, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Work Visas & Relocation Guide", style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
                        }
                        Text(
                            text = "Country-specific pathways, required documents checklist, and official government links for 8 major destinations.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = TerralinkMuted
                        )
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("Open visa guide", style = MaterialTheme.typography.labelLarge, color = TerralinkBrand)
                            Spacer(Modifier.width(4.dp))
                            Icon(Icons.AutoMirrored.Filled.ArrowForward, null, tint = TerralinkBrand, modifier = Modifier.size(16.dp))
                        }
                    }
                }
            }
        }

        // How It Works (4 Steps)
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = TerralinkBlushSoft),
                border = BorderStroke(1.dp, TerralinkBlush),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text("How It Works", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
                    listOf(
                        "01" to "Explore verified international jobs & filter by destination or sponsorship.",
                        "02" to "Sign in with Google to save opportunities, set job alerts, and complete your profile.",
                        "03" to "Apply directly to vacancies and track submission statuses in your account.",
                        "04" to "Review official embassy links and prepare your documents with our visa guide."
                    ).forEach { (step, desc) ->
                        Row(
                            verticalAlignment = Alignment.Top,
                            horizontalArrangement = Arrangement.spacedBy(10.dp)
                        ) {
                            Surface(shape = RoundedCornerShape(10.dp), color = TerralinkLavender) {
                                Text(
                                    step,
                                    style = MaterialTheme.typography.labelMedium,
                                    color = TerralinkBrand,
                                    modifier = Modifier.padding(horizontal = 8.dp, vertical = 4.dp)
                                )
                            }
                            Text(desc, style = MaterialTheme.typography.bodyMedium, color = TerralinkInk, modifier = Modifier.weight(1f))
                        }
                    }
                }
            }
        }

        // Hiring Team Callout
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = TerralinkInk),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.Verified, null, tint = TerralinkLavender, modifier = Modifier.size(20.dp))
                        Spacer(Modifier.width(8.dp))
                        Text("Hiring Global Talent?", style = MaterialTheme.typography.titleLarge, color = Color.White)
                    }
                    Text(
                        text = "Register your organization on ${TerralinkConstants.APP_NAME} or send our recruitment desk a hiring enquiry.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = Color.White.copy(alpha = 0.85f)
                    )
                    Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                        Button(
                            onClick = { onNavigateTab(AppTab.ACCOUNT, 4) },
                            colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White),
                            shape = RoundedCornerShape(24.dp),
                            modifier = Modifier.weight(1f).heightIn(min = 48.dp)
                        ) {
                            Text("Employer Portal", maxLines = 1)
                        }
                        OutlinedButton(
                            onClick = onOpenHiringEnquiry,
                            border = BorderStroke(1.dp, Color.White.copy(alpha = 0.5f)),
                            shape = RoundedCornerShape(24.dp),
                            modifier = Modifier.weight(1f).heightIn(min = 48.dp)
                        ) {
                            Text("Send Enquiry", color = Color.White, maxLines = 1)
                        }
                    }
                }
            }
        }

        // Contact & Share Card
        item {
            ContactBrandCard()
        }
    }
}

@Composable
private fun SectionHeader(
    title: String,
    subtitle: String? = null,
    actionLabel: String? = null,
    onAction: (() -> Unit)? = null
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween,
        modifier = Modifier.fillMaxWidth()
    ) {
        Column(modifier = Modifier.weight(1f)) {
            Text(title, style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
            if (!subtitle.isNullOrBlank()) {
                Text(subtitle, style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
            }
        }
        if (actionLabel != null && onAction != null) {
            TextButton(onClick = onAction) {
                Text(actionLabel, color = TerralinkBrand, fontWeight = FontWeight.Bold)
            }
        }
    }
}
