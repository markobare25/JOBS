import { computeDatabaseStats, normalizeJobRecord } from '../data/jobFormatting';
import type { SeedDataset } from '../types/models';

let cachedDataset: SeedDataset | null = null;

const EMPTY_DATASET: SeedDataset = {
  generatedAt: '',
  stats: {
    totalJobs: 0,
    totalCountries: 0,
    totalCompanies: 0,
    totalVisaSponsored: 0,
    totalCasualJobs: 0,
    totalProfessionalJobs: 0,
    totalRemoteJobs: 0,
    connectedSources: 0,
  },
  companies: [],
  jobs: [],
};

export async function loadSeedDataset(): Promise<SeedDataset> {
  if (cachedDataset) return cachedDataset;
  try {
    const res = await fetch('/data/jobs-seed.json');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const parsed = (await res.json()) as Partial<SeedDataset>;
    const rawJobs = Array.isArray(parsed.jobs) ? parsed.jobs : [];
    const normalizedJobs = rawJobs.map(normalizeJobRecord);
    const companies = Array.isArray(parsed.companies) ? parsed.companies : [];
    const dataset: SeedDataset = {
      generatedAt: parsed.generatedAt || '',
      companies,
      jobs: normalizedJobs,
      stats: computeDatabaseStats(normalizedJobs, companies.length),
    };
    cachedDataset = dataset;
    return dataset;
  } catch (err) {
    console.error('Failed to load jobs seed dataset:', err);
    return EMPTY_DATASET;
  }
}
