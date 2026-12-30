package com.example.ui.screens

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.OpenInNew
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.Public
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.FilterChip
import androidx.compose.material3.FilterChipDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.unit.dp
import com.example.R
import com.example.data.util.TerralinkConstants
import com.example.ui.components.ContactBrandCard
import com.example.ui.components.ExternalActions
import com.example.ui.theme.TerralinkBlush
import com.example.ui.theme.TerralinkBlushSoft
import com.example.ui.theme.TerralinkBrand
import com.example.ui.theme.TerralinkGreenText
import com.example.ui.theme.TerralinkInk
import com.example.ui.theme.TerralinkLavender
import com.example.ui.theme.TerralinkMuted
import com.example.ui.theme.TerralinkPeriwinkle
import com.example.ui.theme.TerralinkSage
import com.example.ui.theme.TerralinkStone

@Composable
fun VisaServicesScreen(modifier: Modifier = Modifier) {
    val context = LocalContext.current
    var selectedGuide by remember { mutableStateOf(TerralinkConstants.COUNTRY_GUIDES.first().shortName) }
    var openFaq by remember { mutableIntStateOf(0) }
    val activeGuide = TerralinkConstants.COUNTRY_GUIDES.find { it.shortName == selectedGuide }
        ?: TerralinkConstants.COUNTRY_GUIDES.first()

    LazyColumn(
        modifier = modifier.fillMaxWidth(),
        contentPadding = PaddingValues(horizontal = 16.dp, vertical = 14.dp),
        verticalArrangement = Arrangement.spacedBy(18.dp)
    ) {
        // Hero
        item {
            Card(
                shape = RoundedCornerShape(28.dp),
                colors = CardDefaults.cardColors(containerColor = TerralinkBlush),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column {
                    Image(
                        painter = painterResource(R.drawable.visa_journey),
                        contentDescription = "Organized passport and travel documents",
                        contentScale = ContentScale.Crop,
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(175.dp)
                            .clip(RoundedCornerShape(topStart = 28.dp, topEnd = 28.dp))
                    )
                    Column(
                        modifier = Modifier.padding(18.dp),
                        verticalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Text("Work Visas & Immigration Guidance", style = MaterialTheme.typography.labelLarge, color = TerralinkBrand)
                        Text("Your Guide to International Work Visas", style = MaterialTheme.typography.headlineMedium, color = TerralinkInk)
                        Text(
                            "Explore work visa categories, country-specific requirements, travel documents, and relocation essentials.",
                            style = MaterialTheme.typography.bodyMedium,
                            color = TerralinkMuted
                        )
                    }
                }
            }
        }

        // 4 Pathways
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Work Visa Pathways", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
                val colors = listOf(TerralinkLavender, TerralinkPeriwinkle, TerralinkStone, TerralinkSage)
                TerralinkConstants.VISA_PATHWAYS.forEachIndexed { idx, (title, desc) ->
                    Surface(
                        shape = RoundedCornerShape(20.dp),
                        color = colors[idx % colors.size],
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            Text(title, style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
                            Text(desc, style = MaterialTheme.typography.bodyMedium, color = TerralinkInk.copy(alpha = 0.85f))
                        }
                    }
                }
            }
        }

        // Country-Specific Guidance
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, TerralinkBlush),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier.padding(18.dp),
                    verticalArrangement = Arrangement.spacedBy(12.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.Public, null, tint = TerralinkBrand)
                        Spacer(Modifier.width(8.dp))
                        Text("Country-Specific Guides", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
                    }
                    LazyRow(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        items(TerralinkConstants.COUNTRY_GUIDES) { guide ->
                            FilterChip(
                                selected = selectedGuide == guide.shortName,
                                onClick = { selectedGuide = guide.shortName },
                                label = { Text(guide.shortName) },
                                colors = FilterChipDefaults.filterChipColors(
                                    selectedContainerColor = TerralinkBrand,
                                    selectedLabelColor = Color.White
                                ),
                                modifier = Modifier.heightIn(min = 48.dp)
                            )
                        }
                    }

                    Surface(
                        shape = RoundedCornerShape(18.dp),
                        color = TerralinkBlushSoft,
                        border = BorderStroke(1.dp, TerralinkBlush),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Column(
                            modifier = Modifier.padding(16.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Text(activeGuide.fullName, style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
                            Text(activeGuide.pathway, style = MaterialTheme.typography.labelMedium, color = TerralinkBrand)
                            activeGuide.highlights.forEach { bullet ->
                                Row(verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                    Icon(Icons.Filled.CheckCircle, null, tint = TerralinkBrand, modifier = Modifier.size(16.dp).padding(top = 2.dp))
                                    Text(bullet, style = MaterialTheme.typography.bodyMedium, color = TerralinkInk)
                                }
                            }
                            Spacer(Modifier.height(4.dp))
                            Button(
                                onClick = { ExternalActions.openUrl(context, activeGuide.officialUrl) },
                                colors = ButtonDefaults.buttonColors(containerColor = TerralinkInk, contentColor = Color.White),
                                shape = RoundedCornerShape(24.dp),
                                modifier = Modifier.fillMaxWidth().heightIn(min = 48.dp)
                            ) {
                                Text("Official Government Site")
                                Spacer(Modifier.width(6.dp))
                                Icon(Icons.AutoMirrored.Filled.OpenInNew, null, modifier = Modifier.size(16.dp))
                            }
                        }
                    }
                }
            }
        }

        // Required Documents
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, TerralinkBlush),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Required Travel Documents", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
                    TerralinkConstants.REQUIRED_DOCUMENTS.forEach { doc ->
                        Row(verticalAlignment = Alignment.Top, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            Icon(Icons.Filled.CheckCircle, null, tint = TerralinkGreenText, modifier = Modifier.size(16.dp).padding(top = 2.dp))
                            Text(doc, style = MaterialTheme.typography.bodyMedium, color = TerralinkInk)
                        }
                    }
                }
            }
        }

        // 8-Step Journey
        item {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                Text("8-Step Employment Journey", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
                TerralinkConstants.JOURNEY_STEPS.forEachIndexed { idx, step ->
                    Surface(
                        shape = RoundedCornerShape(16.dp),
                        color = Color.White,
                        border = BorderStroke(1.dp, TerralinkBlush),
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(12.dp),
                            modifier = Modifier.padding(14.dp)
                        ) {
                            Text("0${idx + 1}", style = MaterialTheme.typography.titleMedium, color = TerralinkBrand)
                            Text(step, style = MaterialTheme.typography.bodyMedium, color = TerralinkInk)
                        }
                    }
                }
            }
        }

        // Support & Fee Disclosures
        item {
            Text("Support & Fee Disclosures", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
        }
        items(TerralinkConstants.DEFAULT_VISA_SERVICES, key = { it.id }) { svc ->
            Card(
                shape = RoundedCornerShape(22.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, TerralinkBlush),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                    Text(svc.title, style = MaterialTheme.typography.titleMedium, color = TerralinkInk)
                    Text(svc.summary, style = MaterialTheme.typography.bodyMedium, color = TerralinkMuted)
                    Spacer(Modifier.height(2.dp))
                    Text("Provider: ${svc.provider}", style = MaterialTheme.typography.bodySmall, color = TerralinkInk)
                    Text("Charges: ${svc.feeDisclosure}", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                    Text("Refund terms: ${svc.refundPolicy}", style = MaterialTheme.typography.bodySmall, color = TerralinkMuted)
                }
            }
        }

        // FAQs
        item {
            Card(
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                border = BorderStroke(1.dp, TerralinkBlush),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(modifier = Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text("Frequently Asked Questions", style = MaterialTheme.typography.titleLarge, color = TerralinkInk)
                    TerralinkConstants.VISA_FAQS.forEachIndexed { idx, (q, a) ->
                        val expanded = openFaq == idx
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clickable { openFaq = if (expanded) -1 else idx }
                                .padding(vertical = 8.dp)
                        ) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.SpaceBetween,
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(q, style = MaterialTheme.typography.titleSmall, color = TerralinkInk, modifier = Modifier.weight(1f))
                                Icon(if (expanded) Icons.Filled.ExpandLess else Icons.Filled.ExpandMore, null, tint = TerralinkBrand)
                            }
                            AnimatedVisibility(visible = expanded) {
                                Text(a, style = MaterialTheme.typography.bodyMedium, color = TerralinkMuted, modifier = Modifier.padding(top = 6.dp))
                            }
                        }
                    }
                }
            }
        }

        item {
            ContactBrandCard(
                title = "NEED VISA ASSISTANCE?",
                subtitle = "Contact ${TerralinkConstants.APP_NAME} via WhatsApp, Email, or Telegram for transparent work visa guidance.",
                whatsappText = "Hello ${TerralinkConstants.APP_NAME}, I would like visa guidance for international employment.",
                emailSubject = "Visa Assistance Enquiry – ${TerralinkConstants.APP_NAME}"
            )
        }
    }
}
