package com.example.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.FilterList
import androidx.compose.material.icons.filled.NotificationsActive
import androidx.compose.material.icons.filled.Search
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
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
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.model.JobRecord
import com.example.data.util.TerralinkConstants
import com.example.ui.AppUiState
import com.example.ui.components.JobCard
import com.example.ui.components.SimpleDropdownField
import com.example.ui.theme.TerralinkBlush
import com.example.ui.theme.TerralinkBrand
import com.example.ui.theme.TerralinkBrandSoft
import com.example.ui.theme.TerralinkInk
import com.example.ui.theme.TerralinkLavender
import com.example.ui.theme.TerralinkMuted

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun OpportunityHubScreen(
    state: AppUiState,
    onUpdateQuery: (String) -> Unit,
    onUpdateCountry: (String) -> Unit,
    onUpdateCategory: (String) -> Unit,
    onUpdateEmploymentType: (String) -> Unit,
    onUpdateExperience: (String) -> Unit,
    onUpdateVisaFilter: (String) -> Unit,
    onToggleInternships: () -> Unit,
    onToggleSavedOnly: () -> Unit,
    onUpdateSort: (String) -> Unit,
    onClearFilters: () -> Unit,
    onLoadMore: () -> Unit,
    onOpenJobDetail: (JobRecord) -> Unit,
    onToggleSaveJob: (JobRecord) -> Unit,
    onSaveAlert: (String) -> Unit,
    modifier: Modifier = Modifier
) {
    var filtersExpanded by remember { mutableStateOf(false) }
    var showAlertDialog by remember { mutableStateOf(false) }
    var alertLabel by remember { mutableStateOf("") }

    val pageLimit = state.visiblePageCount * TerralinkConstants.JOBS_PER_PAGE
    val visibleJobs = remember(state.filteredJobs, pageLimit) {
        state.filteredJobs.take(pageLimit)
    }

    LazyColumn(
        modifier = modifier.fillMaxWidth(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Blush Search Hero
        item {
            Card(
                shape = RoundedCornerShape(26.dp),
                colors = CardDefaults.cardColors(containerColor = TerralinkBlush),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp)
                ) {
                    Text(
                        text = "International Jobs",
                        style = MaterialTheme.typography.headlineMedium,
                        color = TerralinkInk
                    )
                    Text(
                        text = "${state.filteredJobs.size} matching roles from ${state.stats.totalCountries} countries",
                        style = MaterialTheme.typography.bodySmall,
                        color = TerralinkMuted
                    )
                    OutlinedTextField(
                        value = state.filters.query,
                        onValueChange = onUpdateQuery,
                        placeholder = { Text("Title, company, country, skill…") },
                        leadingIcon = { Icon(Icons.Filled.Search, null, tint = TerralinkBrand) },
                        trailingIcon = {
                            if (state.filters.query.isNotEmpty()) {
                                IconButton(onClick = { onUpdateQuery("") }) {
                                    Icon(Icons.Filled.Close, "Clear search", tint = TerralinkMuted)
                                }
                            }
                        },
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
                            .testTag("jobs_search_input")
                    )

                    Row(
                        horizontalArrangement = Arrangement.spacedBy(8.dp),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        OutlinedButton(
                            onClick = { filtersExpanded = !filtersExpanded },
                            shape = RoundedCornerShape(24.dp),
                            border = BorderStroke(1.dp, TerralinkBrandSoft),
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                                .testTag("toggle_filters_button")
                        ) {
                            Icon(Icons.Filled.FilterList, null, tint = TerralinkBrand, modifier = Modifier.size(18.dp))
                            Spacer(Modifier.width(6.dp))
                            Text(if (filtersExpanded) "Hide Filters" else "Filters", color = TerralinkInk)
                        }
                        Button(
                            onClick = {
                                val defaultLabel = buildString {
                                    if (state.filters.query.isNotBlank()) append(state.filters.query)
                                    if (state.filters.category != "All") {
                                        if (isNotEmpty()) append(" • ")
                                        append(state.filters.category)
                                    }
                                    if (state.filters.country != "All") {
                                        if (isNotEmpty()) append(" in ")
                                        append(state.filters.country)
                                    }
                                }.ifBlank { "New international jobs" }
                                alertLabel = defaultLabel
                                showAlertDialog = true
                            },
                            colors = ButtonDefaults.buttonColors(containerColor = TerralinkInk, contentColor = Color.White),
                            shape = RoundedCornerShape(24.dp),
                            modifier = Modifier
                                .weight(1f)
                                .heightIn(min = 48.dp)
                                .testTag("create_job_alert_button")
                        ) {
                            Icon(Icons.Filled.NotificationsActive, null, modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(6.dp))
                            Text("Save Alert", maxLines = 1)
                        }
                    }

                    AnimatedVisibility(visible = filtersExpanded) {
                        Column(
                            verticalArrangement = Arrangement.spacedBy(10.dp),
                            modifier = Modifier.padding(top = 6.dp)
                        ) {
                            SimpleDropdownField(
                                label = "Destination Country",
                                selectedValue = state.filters.country,
                                options = listOf("All") + TerralinkConstants.INTERNATIONAL_COUNTRIES,
                                onSelected = onUpdateCountry
                            )
                            SimpleDropdownField(
                                label = "Category",
                                selectedValue = state.filters.category,
                                options = listOf("All") + TerralinkConstants.JOB_CATEGORIES,
                                onSelected = onUpdateCategory
                            )
                            SimpleDropdownField(
                                label = "Employment Type",
                                selectedValue = state.filters.employmentType,
                                options = listOf("All") + TerralinkConstants.EMPLOYMENT_TYPES,
                                onSelected = onUpdateEmploymentType
                            )
                            SimpleDropdownField(
                                label = "Experience Level",
                                selectedValue = state.filters.experience,
                                options = listOf("All") + TerralinkConstants.EXPERIENCE_LEVELS,
                                onSelected = onUpdateExperience
                            )
                            SimpleDropdownField(
                                label = "Sort By",
                                selectedValue = when (state.filters.sort) {
                                    "salary_high" -> "Highest Salary"
                                    "salary_low" -> "Lowest Salary"
                                    "recommended" -> "Recommended"
                                    else -> "Newest / Popular"
                                },
                                options = listOf("Newest / Popular", "Recommended", "Highest Salary", "Lowest Salary"),
                                onSelected = { label ->
                                    onUpdateSort(
                                        when (label) {
                                            "Highest Salary" -> "salary_high"
                                            "Lowest Salary" -> "salary_low"
                                            "Recommended" -> "recommended"
                                            else -> "newest"
                                        }
                                    )
                                }
                            )
                            TextButton(onClick = onClearFilters, modifier = Modifier.align(Alignment.End)) {
                                Text("Reset all filters", color = TerralinkBrand)
                            }
                        }
                    }
                }
            }
        }

        // Quick Filter Chips
        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                item {
                    FilterChip(
                        selected = state.filters.visaFilter == "any_sponsored",
                        onClick = {
                            onUpdateVisaFilter(if (state.filters.visaFilter == "any_sponsored") "all" else "any_sponsored")
                        },
                        label = { Text("Visa Sponsored") },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = TerralinkBrand,
                            selectedLabelColor = Color.White
                        ),
                        modifier = Modifier.heightIn(min = 48.dp)
                    )
                }
                item {
                    FilterChip(
                        selected = state.filters.internshipsOnly,
                        onClick = onToggleInternships,
                        label = { Text("Internships & Trainee") },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = TerralinkBrand,
                            selectedLabelColor = Color.White
                        ),
                        modifier = Modifier.heightIn(min = 48.dp)
                    )
                }
                item {
                    FilterChip(
                        selected = state.filters.savedOnly,
                        onClick = onToggleSavedOnly,
                        label = { Text("Saved (${state.savedOpportunities.size})") },
                        leadingIcon = {
                            Icon(Icons.Filled.Bookmark, null, modifier = Modifier.size(16.dp))
                        },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = TerralinkBrand,
                            selectedLabelColor = Color.White
                        ),
                        modifier = Modifier.heightIn(min = 48.dp)
                    )
                }
            }
        }

        // Recently Viewed Strip
        if (state.recentlyViewedJobs.isNotEmpty() && state.filters.query.isBlank() && !state.filters.savedOnly) {
            item {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Recently Viewed", style = MaterialTheme.typography.titleSmall, color = TerralinkMuted)
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(state.recentlyViewedJobs, key = { "recent_${it.id}" }) { job ->
                            Surface(
                                onClick = { onOpenJobDetail(job) },
                                shape = RoundedCornerShape(16.dp),
                                color = TerralinkLavender,
                                modifier = Modifier.width(196.dp)
                            ) {
                                Column(modifier = Modifier.padding(12.dp)) {
                                    Text(job.title, style = MaterialTheme.typography.labelLarge, color = TerralinkInk, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                    Text("${job.companyName} • ${job.destinationCountry}", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted, maxLines = 1, overflow = TextOverflow.Ellipsis)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Job Results List
        if (visibleJobs.isEmpty()) {
            item {
                Card(
                    shape = RoundedCornerShape(22.dp),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    border = BorderStroke(1.dp, TerralinkBlush),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.padding(28.dp).fillMaxWidth()
                    ) {
                        Text("No matching jobs found", style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
                        Text("Try adjusting your search keywords or resetting filters.", style = MaterialTheme.typography.bodyMedium, color = TerralinkMuted)
                        Button(
                            onClick = onClearFilters,
                            colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White),
                            shape = RoundedCornerShape(24.dp),
                            modifier = Modifier.heightIn(min = 48.dp)
                        ) {
                            Text("Reset Filters")
                        }
                    }
                }
            }
        } else {
            items(visibleJobs, key = { it.id }) { job ->
                JobCard(
                    job = job,
                    isSaved = job.id in state.savedOpportunityIds,
                    isApplied = job.id in state.appliedOpportunityIds,
                    onToggleSave = { onToggleSaveJob(job) },
                    onClick = { onOpenJobDetail(job) }
                )
            }

            if (visibleJobs.size < state.filteredJobs.size) {
                item {
                    OutlinedButton(
                        onClick = onLoadMore,
                        shape = RoundedCornerShape(24.dp),
                        border = BorderStroke(1.dp, TerralinkBrandSoft),
                        modifier = Modifier
                            .fillMaxWidth()
                            .heightIn(min = 50.dp)
                            .testTag("load_more_jobs_button")
                    ) {
                        Text(
                            "Load more (${state.filteredJobs.size - visibleJobs.size} remaining)",
                            color = TerralinkBrand,
                            style = MaterialTheme.typography.labelLarge
                        )
                    }
                }
            }
        }
    }

    if (showAlertDialog) {
        AlertDialog(
            onDismissRequest = { showAlertDialog = false },
            title = { Text("Save Job Alert") },
            text = {
                OutlinedTextField(
                    value = alertLabel,
                    onValueChange = { alertLabel = it },
                    label = { Text("Alert name") },
                    singleLine = true,
                    modifier = Modifier.fillMaxWidth()
                )
            },
            confirmButton = {
                Button(
                    onClick = {
                        if (alertLabel.isNotBlank()) {
                            onSaveAlert(alertLabel.trim())
                            showAlertDialog = false
                        }
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = TerralinkBrand, contentColor = Color.White)
                ) {
                    Text("Save")
                }
            },
            dismissButton = {
                TextButton(onClick = { showAlertDialog = false }) { Text("Cancel") }
            }
        )
    }
}
