package com.example.ui.screens

import androidx.compose.foundation.BorderStroke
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
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.Bookmark
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.outlined.BookmarkBorder
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import com.example.data.model.ScholarshipRecord
import com.example.data.util.TerralinkConstants
import com.example.ui.components.PillTag
import com.example.ui.theme.TerralinkBlush
import com.example.ui.theme.TerralinkBrand
import com.example.ui.theme.TerralinkGreenText
import com.example.ui.theme.TerralinkInk
import com.example.ui.theme.TerralinkLavender
import com.example.ui.theme.TerralinkMuted
import com.example.ui.theme.TerralinkPeriwinkle
import com.example.ui.theme.TerralinkPeriwinkleText
import com.example.ui.theme.TerralinkSage

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun ScholarshipsScreen(
    savedIds: Set<String>,
    onToggleSave: (ScholarshipRecord) -> Unit,
    onOpenDetail: (ScholarshipRecord) -> Unit,
    modifier: Modifier = Modifier
) {
    var query by remember { mutableStateOf("") }
    var fundingFilter by remember { mutableStateOf("All") }

    val filtered = remember(query, fundingFilter) {
        TerralinkConstants.OFFICIAL_SCHOLARSHIP_PORTALS.filter { s ->
            val matchesFunding = fundingFilter == "All" || s.fundingType.equals(fundingFilter, ignoreCase = true)
            val q = query.trim().lowercase()
            val matchesQuery = q.isEmpty() ||
                "${s.title} ${s.provider} ${s.country} ${s.qualificationLevel}".lowercase().contains(q)
            matchesFunding && matchesQuery
        }
    }

    LazyColumn(
        modifier = modifier.fillMaxWidth(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        item {
            Card(
                shape = RoundedCornerShape(26.dp),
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
                        Text("Official Scholarships", style = MaterialTheme.typography.headlineMedium, color = TerralinkInk)
                    }
                    Text(
                        text = "Direct links to ${TerralinkConstants.OFFICIAL_SCHOLARSHIP_PORTALS.size} verified government, foundation, and university scholarship portals.",
                        style = MaterialTheme.typography.bodyMedium,
                        color = TerralinkPeriwinkleText
                    )
                    OutlinedTextField(
                        value = query,
                        onValueChange = { query = it },
                        placeholder = { Text("Search country, degree, Chevening…") },
                        leadingIcon = { Icon(Icons.Filled.Search, null, tint = TerralinkBrand) },
                        singleLine = true,
                        shape = RoundedCornerShape(24.dp),
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = TerralinkBrand,
                            unfocusedBorderColor = Color.Transparent,
                            focusedContainerColor = Color.White,
                            unfocusedContainerColor = Color.White
                        ),
                        modifier = Modifier.fillMaxWidth().testTag("scholarships_search_input")
                    )
                }
            }
        }

        item {
            LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                items(listOf("All", "Fully Funded", "Partially Funded", "Varies by Programme")) { option ->
                    FilterChip(
                        selected = fundingFilter == option,
                        onClick = { fundingFilter = option },
                        label = { Text(option) },
                        colors = FilterChipDefaults.filterChipColors(
                            selectedContainerColor = TerralinkBrand,
                            selectedLabelColor = Color.White
                        ),
                        modifier = Modifier.heightIn(min = 48.dp)
                    )
                }
            }
        }

        items(filtered, key = { it.id }) { item ->
            val saved = item.id in savedIds
            Card(
                onClick = { onOpenDetail(item) },
                shape = RoundedCornerShape(22.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, TerralinkBlush),
                modifier = Modifier.fillMaxWidth().testTag("scholarship_card_${item.id}")
            ) {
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
                            Text(item.title, style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
                            Spacer(Modifier.height(2.dp))
                            Text(item.provider, style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                        }
                        IconButton(onClick = { onToggleSave(item) }) {
                            Icon(
                                imageVector = if (saved) Icons.Filled.Bookmark else Icons.Outlined.BookmarkBorder,
                                contentDescription = if (saved) "Remove bookmark" else "Save scholarship",
                                tint = if (saved) TerralinkBrand else TerralinkMuted
                            )
                        }
                    }

                    FlowRow(
                        horizontalArrangement = Arrangement.spacedBy(6.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        PillTag(item.country, TerralinkBlush, TerralinkInk)
                        PillTag(
                            item.fundingType,
                            if (item.fundingType == "Fully Funded") TerralinkSage else TerralinkLavender,
                            if (item.fundingType == "Fully Funded") TerralinkGreenText else TerralinkBrand
                        )
                        PillTag(item.qualificationLevel, Color(0xFFF7F5F5), TerralinkInk)
                    }

                    Text(
                        text = item.coverage,
                        style = MaterialTheme.typography.bodyMedium,
                        color = TerralinkMuted,
                        maxLines = 2,
                        overflow = TextOverflow.Ellipsis
                    )

                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Text(item.sourceName, style = MaterialTheme.typography.labelSmall, color = TerralinkBrand)
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Text("View portal", style = MaterialTheme.typography.labelMedium, color = TerralinkInk)
                            Spacer(Modifier.width(4.dp))
                            Icon(Icons.AutoMirrored.Filled.OpenInNew, null, tint = TerralinkInk, modifier = Modifier.size(14.dp))
                        }
                    }
                }
            }
        }
    }
}
