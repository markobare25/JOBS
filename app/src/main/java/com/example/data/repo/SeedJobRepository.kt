package com.example.data.repo

import android.content.Context
import com.example.data.model.SeedDataset
import com.example.data.util.JobFormatting
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import kotlinx.serialization.json.Json

class SeedJobRepository(private val context: Context) {
    private val json = Json {
        ignoreUnknownKeys = true
        coerceInputValues = true
    }

    @Volatile
    private var cachedDataset: SeedDataset? = null

    suspend fun loadSeedDataset(): SeedDataset = withContext(Dispatchers.IO) {
        cachedDataset?.let { return@withContext it }
        runCatching {
            val raw = context.assets.open("jobs_seed.json").bufferedReader().use { it.readText() }
            val parsed = json.decodeFromString<SeedDataset>(raw)
            val normalizedJobs = parsed.jobs.map(JobFormatting::normalizeJobRecord)
            val dataset = parsed.copy(
                jobs = normalizedJobs,
                stats = JobFormatting.computeDatabaseStats(normalizedJobs, parsed.companies.size)
            )
            cachedDataset = dataset
            dataset
        }.getOrElse {
            SeedDataset()
        }
    }
}
