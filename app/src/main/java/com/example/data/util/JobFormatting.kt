package com.example.data.util

import com.example.R
import com.example.data.model.AssignedFeaturedJob
import com.example.data.model.BriefJobDetails
import com.example.data.model.JobDatabaseSections
import com.example.data.model.JobFilterState
import com.example.data.model.JobRecord
import com.example.data.model.SeedDatasetStats
import com.example.data.model.SponsorshipBadge
import com.example.data.model.SponsorshipTone
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

object JobFormatting {
    private val UNDISCLOSED_SALARY_RE = Regex(
        """^\s*$|competitive|not\s*disclosed|negotiable|see\s+official\s+listing|\btbd\b|\bn/a\b|unspecified""",
        RegexOption.IGNORE_CASE
    )
    private val NOISE_PARENS_RE = Regex(
        """\s*\((?:m/f/[dx]|f/m/[dx]|m/w/d|w/m/d|all\s+genders|gn|remote|hybrid|full[\s-]?time|part[\s-]?time|contract|permanent|temporary|casual|shift|days?|nights?|pmhnp|rn|lpn|german\s+speaking|french\s+speaking|spanish\s+speaking|english\s+speaking|dutch\s+speaking|italian\s+speaking|bilingual|usa|uk|eu|emea|apac|latam|remote\s*-\s*[^)]+)\)""",
        RegexOption.IGNORE_CASE
    )
    private val NOISE_BRACKETS_RE = Regex("""\s*\[[^\]]{1,40}]""")

    private val CASUAL_CATEGORIES = setOf(
        "Cleaning and General Labour", "Hospitality and Tourism", "Hotels and Restaurants",
        "Warehouse and Factory", "Driving", "Security", "Agriculture",
        "Skilled Trades", "Construction", "Domestic and Home Care"
    )
    private val PROFESSIONAL_CATEGORIES = setOf(
        "Information Technology", "Software Development", "Artificial Intelligence",
        "Cybersecurity", "Finance and Accounting", "Engineering", "Education",
        "Administration", "Oil and Gas"
    )
    private val INTERNATIONAL_PRIORITY_COUNTRIES = setOf(
        "United Kingdom", "Canada", "Germany", "Australia", "Ireland", "United States",
        "United Arab Emirates", "Saudi Arabia", "Qatar", "New Zealand", "Netherlands", "Sweden"
    )

    private val NURSING_CARE_RE = Regex(
        """\b(registered nurse|nurse practitioner|psychiatric nurse|staff nurse|nurse|nursing assistant|nursing|caregiver|care worker|care assistant|healthcare assistant|support worker|elderly care|home care|midwife)\b""",
        RegexOption.IGNORE_CASE
    )
    private val CASUAL_POPULAR_RE = Regex(
        """\b(casual|general worker|general assistant|general store|cleaner|cleaning operative|cleaning|welfare cleaner|industrial cleaner|housekeeper|housekeeping|warehouse worker|warehouse operative|warehouse assistant|factory worker|packer|picker|farm worker|fruit picker|construction labourer|labourer|laborer|kitchen assistant|kitchen porter|hotel staff|dishwasher|porter)\b""",
        RegexOption.IGNORE_CASE
    )
    private val DRIVING_POPULAR_RE = Regex(
        """\b(truck driver|heavy goods|hgv|delivery driver|taxi driver|bus driver|driver|forklift|courier)\b""",
        RegexOption.IGNORE_CASE
    )
    private val HOSPITALITY_POPULAR_RE = Regex(
        """\b(waiter|waitress|head chef|relief chef|chef|cook|hotel receptionist|restaurant assistant|barista|bartender|steward)\b""",
        RegexOption.IGNORE_CASE
    )
    private val SECURITY_TRADES_RE = Regex(
        """\b(security guard|security officer|electrician|plumber|welder|mechanic|carpenter|hvac|maintenance)\b""",
        RegexOption.IGNORE_CASE
    )
    private val NICHE_LAB_EXCLUDE_RE = Regex(
        """\b(scientist|lc/?ms|analytical|microbiolog|chromatograph|spectrometr|food quality inspector|team lead|phd|bioinformatic|regulatory affairs)\b""",
        RegexOption.IGNORE_CASE
    )
    private val CYBER_EXCLUDE_RE = Regex(
        """\b(cyber|infosec|product security|application security|software|cloud|ict)\b""",
        RegexOption.IGNORE_CASE
    )

    private data class FeaturedAsset(
        val id: String,
        val resId: Int,
        val alt: String,
        val matcher: Regex
    )

    private val FEATURED_REGISTRY = listOf(
        FeaturedAsset("feat-nurse", R.drawable.featured_nurse, "Registered nurse in a modern hospital", Regex("""\b(nurse|nursing|rn|medical|clinical|doctor|hospital|lab technologist|pharmac)\b""", RegexOption.IGNORE_CASE)),
        FeaturedAsset("feat-caregiver", R.drawable.featured_caregiver, "Caregiver assisting an elderly resident", Regex("""\b(caregiver|care worker|elderly|home care|support worker|healthcare assistant|assisted living)\b""", RegexOption.IGNORE_CASE)),
        FeaturedAsset("feat-driver", R.drawable.featured_driver, "Professional commercial delivery driver", Regex("""\b(driver|hgv|truck|delivery|courier|bus driver|taxi|transport|fleet|forklift)\b""", RegexOption.IGNORE_CASE)),
        FeaturedAsset("feat-cleaner", R.drawable.featured_cleaner, "Commercial cleaner in a modern office building", Regex("""\b(cleaner|cleaning|housekeep|janitor|custodian|sanitation|domestic|laundry)\b""", RegexOption.IGNORE_CASE)),
        FeaturedAsset("feat-warehouse", R.drawable.featured_warehouse, "Warehouse worker scanning inventory", Regex("""\b(warehouse|packer|picker|factory|production|assembly|logistics|general worker|labour|labor|farm|fruit)\b""", RegexOption.IGNORE_CASE)),
        FeaturedAsset("feat-chef", R.drawable.featured_chef, "Professional chef preparing dishes in a restaurant kitchen", Regex("""\b(chef|cook|kitchen|waiter|waitress|restaurant|hospitality|barista|dishwasher|hotel|receptionist)\b""", RegexOption.IGNORE_CASE)),
        FeaturedAsset("feat-electrician", R.drawable.featured_electrician, "Licensed electrician inspecting a control panel", Regex("""\b(electrician|plumber|welder|mechanic|construction|technician|maintenance|carpenter|hvac|trades)\b""", RegexOption.IGNORE_CASE)),
        FeaturedAsset("feat-security", R.drawable.featured_security, "Security officer on duty in a modern building lobby", Regex("""\b(security|guard|officer|patrol|customer service|sales assistant|reception)\b""", RegexOption.IGNORE_CASE))
    )

    fun getDisplaySalary(salaryLabel: String?): String? {
        if (salaryLabel.isNullOrBlank()) return null
        val cleaned = salaryLabel.trim()
        return if (UNDISCLOSED_SALARY_RE.containsMatchIn(cleaned)) null else cleaned
    }

    fun cleanJobTitle(rawTitle: String?): String {
        if (rawTitle.isNullOrBlank()) return "Open Position"
        var title = rawTitle.replace('–', '-').replace('—', '-').replace(Regex("\\s+"), " ").trim()
        title = title.replace(Regex("""\s*\(\d{1,3}\)\s*$"""), "").trim()

        if ('|' in title) {
            val parts = title.split('|').map { it.trim() }.filter { it.isNotEmpty() }
            val meaningful = parts.filter { p ->
                !Regex("""^(full[\s-]?time|part[\s-]?time|casual|contract|permanent|remote|hybrid|telehealth|dido|fifo|on[\s-]?site|illinois|california|texas|florida|new york|wyoming|guam|puerto rico|american samoa|district of columbia)""", RegexOption.IGNORE_CASE).containsMatchIn(p) &&
                    !Regex("""^[A-Za-z\s]+,\s*[A-Z]{2,3}$""").matches(p)
            }
            if (meaningful.isNotEmpty()) {
                val roleLike = meaningful.find {
                    Regex("""\b(nurse|caregiver|care worker|cleaner|driver|worker|assistant|officer|guard|chef|cook|waiter|waitress|electrician|plumber|welder|mechanic|engineer|scientist|analyst|manager|lead|developer|technician|operator|helper|packer|picker|housekeeper|receptionist|specialist|coordinator|intern|trainee|accountant|teacher)\b""", RegexOption.IGNORE_CASE).containsMatchIn(it)
                }
                title = (roleLike ?: meaningful.first()).trim()
            }
        }

        title = title.replace(Regex("""^(?:full[\s-]?time|part[\s-]?time|casual|remote|hybrid|urgent|hiring now|internship)\s*[-:]\s*""", RegexOption.IGNORE_CASE), "").trim()

        if (Regex("""psychiatric\s+mental\s+health\s+nurse\s+practitioner""", RegexOption.IGNORE_CASE).containsMatchIn(title)) return "Psychiatric Nurse Practitioner"
        if (Regex("""registered\s+nurse\s+(?:preleveur|polyvalent|or\s+technician\s+laboratory)""", RegexOption.IGNORE_CASE).containsMatchIn(title)) return "Registered Nurse"
        if (Regex("""^nurse\s+practitioner\s*/\s*physician\s+assistant""", RegexOption.IGNORE_CASE).containsMatchIn(title)) return "Nurse Practitioner"
        if (Regex("""^inspecteur\s+(?:gms\s+)?food\s+store\s+quality""", RegexOption.IGNORE_CASE).containsMatchIn(title)) return "Food Quality Inspector"
        if (Regex("""^scientist\s+i+\s*-\s*lc/?ms""", RegexOption.IGNORE_CASE).containsMatchIn(title)) return "Laboratory Scientist"
        if (Regex("""^chef\s+team\s+production""", RegexOption.IGNORE_CASE).containsMatchIn(title)) return "Production Team Lead"
        if (Regex("""^general\s+assistant\s*/\s*store\s+person""", RegexOption.IGNORE_CASE).containsMatchIn(title)) return "General Store Assistant"

        title = title.replace(NOISE_BRACKETS_RE, "").replace(NOISE_PARENS_RE, "").trim()
        title = title
            .replace(Regex("""\s+(?:en\s+)?a\s+[A-Z][a-zA-Z\s-]+$"""), "")
            .replace(Regex("""\s+-\s+(?:remote|hybrid|full[\s-]?time|part[\s-]?time|casual|fixed\s+term[^,]*|temporary|permanent|contract|all\s+levels|telehealth.*)$""", RegexOption.IGNORE_CASE), "")
            .trim()

        if (" - " in title && title.length > 34) {
            val first = title.substringBefore(" - ").trim()
            if (first.length >= 6) title = first
        }
        if (',' in title && title.length > 38) {
            val first = title.substringBefore(',').trim()
            if (first.length >= 8) title = first
        }
        title = title.replace(Regex("""\s*[-/:,|]+\s*$"""), "").replace(Regex("""\s{2,}"""), " ").trim()

        val words = title.split(' ')
        if (words.size > 6) title = words.take(6).joinToString(" ")
        if (title.length > 48) {
            val cut = title.take(48)
            val lastSpace = cut.lastIndexOf(' ')
            title = (if (lastSpace > 20) cut.substring(0, lastSpace) else cut).trim()
        }
        if (title.count { it == '(' } > title.count { it == ')' }) {
            title = title.replace(Regex("""\s*\([^)]*$"""), "").trim()
        }
        val stripTrailing = Regex("""\s+(?:&|and|or|of|in|at|for|with|to|by|the|a|an|on)\s*$|\s*[-/:,|&;.]+\s*$""", RegexOption.IGNORE_CASE)
        title = title.replace(stripTrailing, "").replace(stripTrailing, "").trim()
        return title.ifEmpty { "Open Position" }
    }

    fun normalizeJobRecord(job: JobRecord): JobRecord = job.copy(
        title = cleanJobTitle(job.title),
        workMode = "on-site",
        salaryLabel = getDisplaySalary(job.salaryLabel).orEmpty()
    )

    fun getSponsorshipBadge(job: JobRecord): SponsorshipBadge = when {
        job.sponsorshipStatus == "subject_to_eligibility" ->
            SponsorshipBadge("Sponsorship subject to eligibility", SponsorshipTone.ELIGIBLE)
        job.sponsorshipStatus == "confirmed" || job.visaSponsorship ->
            SponsorshipBadge("Confirmed sponsorship", SponsorshipTone.CONFIRMED)
        else ->
            SponsorshipBadge("Sponsorship not confirmed", SponsorshipTone.UNCONFIRMED)
    }

    fun getPopularJobPriority(job: JobRecord): Int {
        val title = job.title
        var score = when {
            NURSING_CARE_RE.containsMatchIn(title) -> 95
            CASUAL_POPULAR_RE.containsMatchIn(title) -> 88
            DRIVING_POPULAR_RE.containsMatchIn(title) -> 78
            HOSPITALITY_POPULAR_RE.containsMatchIn(title) -> 74
            SECURITY_TRADES_RE.containsMatchIn(title) && !CYBER_EXCLUDE_RE.containsMatchIn(title) -> 70
            job.category == "Nursing and Caregiving" || job.category == "Domestic and Home Care" -> 68
            job.category == "Cleaning and General Labour" -> 66
            job.category == "Warehouse and Factory" || job.category == "Driving" -> 60
            job.category == "Hotels and Restaurants" || job.category == "Hospitality and Tourism" -> 56
            job.category == "Security" || job.category == "Skilled Trades" || job.category == "Construction" -> 52
            job.category == "Healthcare and Medical" -> 48
            job.category in CASUAL_CATEGORIES -> 42
            job.category == "Medical Laboratory" -> 12
            else -> 0
        }
        if (NICHE_LAB_EXCLUDE_RE.containsMatchIn(title) && !NURSING_CARE_RE.containsMatchIn(title)) score -= 40
        if (job.visaSponsorship || job.sponsorshipStatus == "confirmed") score += 8
        else if (job.sponsorshipStatus == "subject_to_eligibility") score += 4
        if (job.destinationCountry in INTERNATIONAL_PRIORITY_COUNTRIES) score += 4
        if (job.verifiedEmployer) score += 4
        if (job.featured) score += 4
        if (job.isSample) score -= 20
        return score
    }

    private fun interleaveTopJobs(sorted: List<JobRecord>): List<JobRecord> {
        val seenTitleCount = mutableMapOf<String, Int>()
        val primary = mutableListOf<JobRecord>()
        val overflow = mutableListOf<JobRecord>()

        for (job in sorted) {
            val key = cleanJobTitle(job.title).lowercase(Locale.ROOT)
            val count = seenTitleCount[key] ?: 0
            if (count < 2) {
                seenTitleCount[key] = count + 1
                primary.add(job)
            } else {
                overflow.add(job)
            }
        }

        val buckets = List(6) { mutableListOf<JobRecord>() }
        val rest = mutableListOf<JobRecord>()
        val warehouseRe = Regex("""\b(warehouse|factory|packer|picker|production)\b""", RegexOption.IGNORE_CASE)
        val engineerRe = Regex("""\bengineer\b""", RegexOption.IGNORE_CASE)
        val cleanerRe = Regex("""\b(cleaner|cleaning|housekeep|general worker|general assistant|general store|casual|labourer|laborer)\b""", RegexOption.IGNORE_CASE)
        val kitchenRe = Regex("""\b(kitchen|chef|cook|waiter|waitress|hotel|barista|steward)\b""", RegexOption.IGNORE_CASE)
        val secTradesRe = Regex("""\b(security guard|security officer|electrician|plumber|welder|mechanic|carpenter)\b""", RegexOption.IGNORE_CASE)

        for (job in primary) {
            val t = job.title
            when {
                NURSING_CARE_RE.containsMatchIn(t) && buckets[0].size < 8 -> buckets[0].add(job)
                cleanerRe.containsMatchIn(t) && buckets[1].size < 8 -> buckets[1].add(job)
                warehouseRe.containsMatchIn(t) && !engineerRe.containsMatchIn(t) && buckets[2].size < 8 -> buckets[2].add(job)
                kitchenRe.containsMatchIn(t) && buckets[3].size < 8 -> buckets[3].add(job)
                DRIVING_POPULAR_RE.containsMatchIn(t) && buckets[4].size < 8 -> buckets[4].add(job)
                secTradesRe.containsMatchIn(t) && !CYBER_EXCLUDE_RE.containsMatchIn(t) && buckets[5].size < 8 -> buckets[5].add(job)
                else -> rest.add(job)
            }
        }

        val head = mutableListOf<JobRecord>()
        val maxLen = buckets.maxOfOrNull { it.size } ?: 0
        for (i in 0 until maxLen) {
            for (b in buckets) {
                if (i < b.size) head.add(b[i])
            }
        }
        return head + rest + overflow
    }

    private fun todayIso(): String =
        SimpleDateFormat("yyyy-MM-dd", Locale.US).format(Date())

    fun isExpiredJob(deadline: String?): Boolean {
        if (deadline.isNullOrBlank() || !Regex("""^\d{4}-\d{2}-\d{2}$""").matches(deadline)) return false
        return deadline < todayIso()
    }

    fun mergeJobDatabases(firestoreJobs: List<JobRecord>, seededJobs: List<JobRecord>): List<JobRecord> {
        val byId = LinkedHashMap<String, JobRecord>()
        val bySig = HashSet<String>()

        firestoreJobs
            .filter { !it.isSample && it.approvalStatus != "closed" && it.approvalStatus != "rejected" }
            .map(::normalizeJobRecord)
            .forEach { job ->
                val sig = "${job.title.lowercase(Locale.ROOT)}|${job.companyName.lowercase(Locale.ROOT)}|${job.destinationCountry.lowercase(Locale.ROOT)}"
                byId[job.id] = job
                bySig.add(sig)
            }

        seededJobs.map(::normalizeJobRecord).forEach { job ->
            if (job.id !in byId) {
                val sig = "${job.title.lowercase(Locale.ROOT)}|${job.companyName.lowercase(Locale.ROOT)}|${job.destinationCountry.lowercase(Locale.ROOT)}"
                if (sig !in bySig) {
                    byId[job.id] = job
                    bySig.add(sig)
                }
            }
        }
        return byId.values.toList()
    }

    fun computeDatabaseStats(jobs: List<JobRecord>, companiesFallback: Int = 0): SeedDatasetStats {
        val countries = HashSet<String>()
        val companies = HashSet<String>()
        val sources = HashSet<String>()
        var visaSponsored = 0
        var casual = 0
        var professional = 0

        for (j in jobs) {
            if (j.destinationCountry.isNotBlank()) countries.add(j.destinationCountry)
            if (j.companyName.isNotBlank()) companies.add(j.companyName.lowercase(Locale.ROOT))
            if (!j.sourceName.isNullOrBlank()) sources.add(j.sourceName)
            if (j.visaSponsorship || j.sponsorshipStatus == "confirmed" || j.sponsorshipStatus == "subject_to_eligibility") {
                visaSponsored++
            }
            if (j.category in CASUAL_CATEGORIES) casual++ else professional++
        }
        return SeedDatasetStats(
            totalJobs = jobs.size,
            totalCountries = countries.size,
            totalCompanies = if (companies.isNotEmpty()) companies.size else companiesFallback,
            totalVisaSponsored = visaSponsored,
            totalCasualJobs = casual,
            totalProfessionalJobs = professional,
            totalRemoteJobs = 0,
            connectedSources = sources.size
        )
    }

    fun buildHomepageSections(jobs: List<JobRecord>): JobDatabaseSections {
        val active = jobs.filter { !isExpiredJob(it.deadline) }
        val prioritized = interleaveTopJobs(
            active.sortedWith(
                compareByDescending<JobRecord> { getPopularJobPriority(it) }
                    .thenByDescending { it.publishedAt.orEmpty() }
            )
        )
        val warehouseRe = Regex("""\b(warehouse|factory|production|assembly|packer|picker|forklift|plant|operator)\b""", RegexOption.IGNORE_CASE)

        return JobDatabaseSections(
            popular = prioritized.take(24),
            latestInternational = active.sortedWith(
                compareByDescending<JobRecord> { if (it.destinationCountry in INTERNATIONAL_PRIORITY_COUNTRIES) 1 else 0 }
                    .thenByDescending { getPopularJobPriority(it) }
                    .thenByDescending { it.publishedAt.orEmpty() }
            ).take(4),
            visaSponsorship = prioritized.filter {
                it.visaSponsorship || it.sponsorshipStatus == "confirmed" || it.sponsorshipStatus == "subject_to_eligibility"
            }.take(4),
            healthcare = prioritized.filter {
                it.category in setOf("Healthcare and Medical", "Nursing and Caregiving", "Domestic and Home Care") ||
                    NURSING_CARE_RE.containsMatchIn(it.title)
            }.take(4),
            casual = prioritized.filter {
                it.category in CASUAL_CATEGORIES || CASUAL_POPULAR_RE.containsMatchIn(it.title)
            }.take(4),
            drivingLogistics = prioritized.filter {
                it.category == "Driving" || it.category == "Transport and Logistics" || DRIVING_POPULAR_RE.containsMatchIn(it.title)
            }.take(4),
            warehouseFactory = prioritized.filter {
                it.category == "Warehouse and Factory" || it.category == "Manufacturing" || warehouseRe.containsMatchIn(it.title)
            }.take(4),
            hospitality = prioritized.filter {
                it.category == "Hospitality and Tourism" || it.category == "Hotels and Restaurants" || HOSPITALITY_POPULAR_RE.containsMatchIn(it.title)
            }.take(4),
            professional = active.sortedByDescending { it.publishedAt.orEmpty() }
                .filter { it.category in PROFESSIONAL_CATEGORIES }
                .take(4)
        )
    }

    fun assignUniqueFeaturedImages(jobs: List<JobRecord>, maxCount: Int = FEATURED_REGISTRY.size): List<AssignedFeaturedJob> {
        val usedJobIds = HashSet<String>()
        val result = mutableListOf<AssignedFeaturedJob>()
        for (asset in FEATURED_REGISTRY) {
            if (result.size >= maxCount) break
            val match = jobs.find { job ->
                job.id !in usedJobIds &&
                    asset.matcher.containsMatchIn("${job.title} ${job.category} ${job.industry.orEmpty()}")
            }
            if (match != null) {
                usedJobIds.add(match.id)
                result.add(
                    AssignedFeaturedJob(
                        job = match,
                        imageResId = asset.resId,
                        imageAlt = "${match.title} — ${asset.alt}"
                    )
                )
            }
        }
        return result
    }

    fun filterAndSortJobs(
        jobs: List<JobRecord>,
        filters: JobFilterState,
        savedIds: Set<String> = emptySet(),
        recommendedCategory: String? = null,
        recommendedCountry: String? = null
    ): List<JobRecord> {
        val q = filters.query.trim().lowercase(Locale.ROOT)
        val tokens = if (q.isEmpty()) emptyList() else q.split(Regex("\\s+")).filter { it.isNotEmpty() }
        val aliasMap = mapOf("uk" to "united kingdom", "usa" to "united states", "us" to "united states", "uae" to "united arab emirates")
        val internRe = Regex("""\b(intern|internship|apprentice|apprenticeship|trainee|working student|graduate)\b""", RegexOption.IGNORE_CASE)

        val filtered = jobs.filter { job ->
            if (isExpiredJob(job.deadline)) return@filter false
            if (filters.savedOnly && job.id !in savedIds) return@filter false

            if (filters.internshipsOnly) {
                val isIntern = job.employmentType in setOf("Internship", "Apprenticeship", "Graduate Trainee") ||
                    internRe.containsMatchIn(job.title)
                if (!isIntern) return@filter false
            }

            when (filters.visaFilter) {
                "any_sponsored" -> if (!job.visaSponsorship && job.sponsorshipStatus != "confirmed" && job.sponsorshipStatus != "subject_to_eligibility") return@filter false
                "confirmed" -> if (job.sponsorshipStatus != "confirmed" && !job.visaSponsorship) return@filter false
                "subject_to_eligibility" -> if (job.sponsorshipStatus != "subject_to_eligibility") return@filter false
                "unconfirmed" -> if (job.visaSponsorship || job.sponsorshipStatus == "confirmed") return@filter false
            }

            if (filters.country != "All" && job.destinationCountry != filters.country) return@filter false
            if (filters.category != "All" && job.category != filters.category) return@filter false
            if (filters.industry != "All" && job.industry.orEmpty() != filters.industry) return@filter false
            if (filters.employmentType != "All" && job.employmentType != filters.employmentType) return@filter false
            if (filters.experience != "All" && job.experienceLevel != filters.experience) return@filter false

            if (filters.qualification != "All") {
                val firstWord = filters.qualification.lowercase(Locale.ROOT).substringBefore(' ')
                if (!"${job.qualifications.orEmpty()} ${job.description}".lowercase(Locale.ROOT).contains(firstWord)) {
                    return@filter false
                }
            }

            if (tokens.isNotEmpty()) {
                val hay = buildString {
                    append(job.title).append(' ').append(job.companyName).append(' ')
                    append(job.destinationCountry).append(' ').append(job.location).append(' ')
                    append(job.city.orEmpty()).append(' ').append(job.category).append(' ')
                    append(job.industry.orEmpty()).append(' ').append(job.employmentType).append(' ')
                    append(job.sourceName.orEmpty()).append(' ').append(job.shortDescription).append(' ')
                    append(job.qualifications.orEmpty()).append(' ').append(job.description)
                }.lowercase(Locale.ROOT)
                val matches = tokens.all { token ->
                    hay.contains(token) ||
                        (aliasMap[token]?.let { hay.contains(it) } == true) ||
                        (token.length > 4 && token.endsWith('s') && hay.contains(token.dropLast(1)))
                }
                if (!matches) return@filter false
            }
            true
        }

        return when (filters.sort) {
            "salary_high" -> filtered.sortedByDescending { it.salaryMax ?: it.salaryMin ?: -1.0 }
            "salary_low" -> filtered.sortedBy { it.salaryMin ?: it.salaryMax ?: Double.MAX_VALUE }
            "recommended" -> {
                val recCat = recommendedCategory?.lowercase(Locale.ROOT).orEmpty()
                val recCtry = recommendedCountry?.lowercase(Locale.ROOT).orEmpty()
                filtered.sortedWith(
                    compareByDescending<JobRecord> { j ->
                        getPopularJobPriority(j) +
                            (if (recCat.isNotEmpty() && j.category.lowercase(Locale.ROOT) == recCat) 25 else 0) +
                            (if (recCtry.isNotEmpty() && j.destinationCountry.lowercase(Locale.ROOT) == recCtry) 15 else 0)
                    }.thenByDescending { it.publishedAt.orEmpty() }
                )
            }
            else -> interleaveTopJobs(
                filtered.sortedWith(
                    compareBy<JobRecord> { if (it.isSample) 1 else 0 }
                        .thenByDescending { getPopularJobPriority(it) }
                        .thenByDescending { it.publishedAt.orEmpty() }
                )
            )
        }
    }

    private fun splitToBriefBullets(raw: String?, maxItems: Int = 4): List<String> {
        if (raw.isNullOrBlank()) return emptyList()
        val cleaned = raw.trim()
        if (Regex("""^see\s+official\s+listing$""", RegexOption.IGNORE_CASE).matches(cleaned)) return emptyList()
        return cleaned
            .split(Regex("""\r?\n|•|;\s+|\.\s+(?=[A-Z])"""))
            .map { it.replace(Regex("""^[-*•\d.)\s]+"""), "").trim() }
            .filter { it.length in 8..140 }
            .take(maxItems)
    }

    private fun shortenDescription(raw: String?, maxChars: Int = 260): String {
        if (raw.isNullOrBlank()) return ""
        val cleaned = raw.replace(Regex("\\s+"), " ").trim()
        if (cleaned.length <= maxChars) return cleaned
        val cut = cleaned.take(maxChars)
        val sentenceEnd = maxOf(cut.lastIndexOf(". "), cut.lastIndexOf("! "))
        if (sentenceEnd > 90) return cut.substring(0, sentenceEnd + 1).trim()
        val lastSpace = cut.lastIndexOf(' ')
        return "${(if (lastSpace > 100) cut.substring(0, lastSpace) else cut).trim()}..."
    }

    fun getBriefJobDetails(job: JobRecord): BriefJobDetails {
        val cat = job.category.lowercase(Locale.ROOT)
        val hay = "${job.title} $cat".lowercase(Locale.ROOT)
        val defaults = when {
            cat == "nursing and caregiving" || Regex("""nurse|nursing|caregiv|care worker|elderly|home care|midwife""").containsMatchIn(hay) ->
                Triple(
                    listOf("Degree or diploma in Nursing with active license (for Nurse roles)", "Care Certificate / CNA training and background check (for Care roles)", "Good English communication and commitment to patient safety"),
                    listOf("Patient Care", "Vital Signs", "Infection Control", "Teamwork", "Record Keeping"),
                    listOf("Provide safe, compassionate daily care or sample collection on site", "Monitor patient comfort and update clinical care records", "Work closely with nurses, doctors, and clinic support teams")
                )
            cat == "healthcare and medical" || Regex("""physician|doctor|pharmacist|therapist|clinical|medical officer""").containsMatchIn(hay) ->
                Triple(
                    listOf("Accredited medical, clinical, or allied health degree for the role", "Active professional registration or license where required", "Relevant clinical experience and clean background check"),
                    listOf("Clinical Care", "Infection Control", "Documentation", "Patient Safety", "Communication"),
                    listOf("Support or treat patients physically at the clinic or hospital", "Maintain accurate, confidential medical records", "Coordinate patient care plans with healthcare colleagues")
                )
            cat == "cleaning and general labour" || Regex("""clean|janitor|sanitation|laundry|general labo""").containsMatchIn(hay) ->
                Triple(
                    listOf("No formal academic degree required; secondary school helpful", "Ability to follow hygiene and workplace safety checklists", "Reliable, punctual, and physically fit for on-site shift work"),
                    listOf("Sanitation", "Safety Procedures", "Attention to Detail", "Time Management", "Teamwork"),
                    listOf("Clean and sanitize assigned rooms, floors, and communal areas", "Restock supplies and dispose of waste following safety rules", "Report hazards or maintenance issues promptly to supervisors")
                )
            cat == "warehouse and factory" || Regex("""warehouse|factory|picker|packer|storekeeper|forklift""").containsMatchIn(hay) ->
                Triple(
                    listOf("No formal degree required for general operative roles", "Comfortable with physical shift tasks and basic scanner use", "Valid forklift operator license required for forklift roles"),
                    listOf("Packing & Picking", "Stock Handling", "Safety Awareness", "Reliability", "Teamwork"),
                    listOf("Pick, pack, sort, and label goods accurately for dispatch", "Receive deliveries and keep warehouse work areas safe and tidy", "Follow daily production targets and safety guidelines on site")
                )
            cat == "driving" || Regex("""driver|hgv|truck|courier|delivery|fleet""").containsMatchIn(hay) ->
                Triple(
                    listOf("Valid driving license matching the vehicle class (CDL/HGV/LGV for heavy trucks)", "Clean driving record and medical fitness check", "Basic route navigation and commercial driving experience preferred"),
                    listOf("Safe Driving", "Route Planning", "Vehicle Checks", "Time Management", "Customer Care"),
                    listOf("Transport goods or passengers safely to scheduled destinations", "Complete pre-trip and post-trip vehicle safety inspections", "Keep accurate delivery logs and communicate with dispatch")
                )
            cat == "hotels and restaurants" || cat == "hospitality and tourism" || Regex("""chef|cook|kitchen|waiter|waitress|hotel|restaurant|barista|housekeep""").containsMatchIn(hay) ->
                Triple(
                    listOf("No formal degree required for entry-level kitchen or wait roles", "Food hygiene certificate helpful; culinary training for Chefs", "Friendly guest service attitude and flexible shift availability"),
                    listOf("Food Hygiene", "Guest Service", "Teamwork", "Speed & Accuracy", "Communication"),
                    listOf("Prepare food, serve guests, or clean and restock rooms on site", "Follow strict food hygiene, sanitation, and safety standards", "Coordinate smoothly with kitchen, reception, and housekeeping teams")
                )
            cat == "security" || Regex("""security guard|security officer|patrol|cctv""").containsMatchIn(hay) ->
                Triple(
                    listOf("Secondary school certificate and clean criminal background check", "Valid security guard license (e.g. SIA badge) where required", "Good observation, calm judgment, and clear reporting skills"),
                    listOf("Access Control", "Patrol & Monitoring", "Incident Reporting", "Calmness", "Alertness"),
                    listOf("Patrol premises and monitor entrances, alarms, and CCTV on shift", "Verify visitor passes and keep accurate site access logs", "Respond calmly to alarms, emergencies, and inquiries")
                )
            cat in setOf("skilled trades", "construction") || Regex("""electrician|plumber|welder|mechanic|carpenter|hvac|construction""").containsMatchIn(hay) ->
                Triple(
                    listOf("Vocational trade certificate, diploma, or completed apprenticeship", "Relevant trade license where legally required", "Hands-on site safety and tool handling awareness"),
                    listOf("Troubleshooting", "Safety Standards", "Tool Operation", "Quality Checks", "Teamwork"),
                    listOf("Install, inspect, repair, or maintain physical equipment on site", "Read work orders or blueprints and follow safety rules", "Record completed tasks and material needs accurately")
                )
            cat in setOf("information technology", "software development", "artificial intelligence", "cybersecurity") || Regex("""software|developer|data scientist|devops|cloud|cyber""").containsMatchIn(hay) ->
                Triple(
                    listOf("Degree or diploma in Computer Science, IT, or equivalent experience", "Proficiency with relevant languages, systems, and Git", "Strong troubleshooting and collaborative problem-solving skills"),
                    listOf("Software Design", "Testing", "Debugging", "Version Control", "Collaboration"),
                    listOf("Design, build, test, and maintain reliable software or IT systems", "Review work and document technical processes clearly", "Collaborate with engineering and product teams to deliver results")
                )
            else ->
                Triple(
                    listOf("High school diploma or relevant qualification for the role", "Clear communication skills and ability to work in a team on site", "Updated CV showing recent work or training history"),
                    listOf("Communication", "Organization", "Problem Solving", "Reliability", "Teamwork"),
                    listOf("Carry out daily on-site tasks according to quality standards", "Collaborate with colleagues and supervisors on team goals", "Maintain accurate records and follow company procedures")
                )
        }

        val baseDesc = shortenDescription(job.shortDescription.ifBlank { job.description }, 260)
        val parsedQuals = splitToBriefBullets(job.qualifications, 4)
        val parsedResp = splitToBriefBullets(job.responsibilities, 3)

        return BriefJobDetails(
            description = baseDesc.ifBlank { "${cleanJobTitle(job.title)} role at ${job.companyName} in ${job.location}." },
            qualifications = parsedQuals.ifEmpty { defaults.first },
            keySkills = defaults.second,
            responsibilities = parsedResp.ifEmpty { defaults.third }
        )
    }

    fun sanitizeFirestoreId(raw: String, maxLen: Int = 128): String =
        raw.replace(Regex("[^a-zA-Z0-9_\\-]"), "_").take(maxLen).ifEmpty { "doc" }
}
