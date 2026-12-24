import fs from 'node:fs';
import path from 'node:path';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithEmailAndPassword } from 'firebase/auth';
import { doc, getDoc, getFirestore, serverTimestamp, setDoc, writeBatch } from 'firebase/firestore';

/**
 * Idempotent Firestore seeding script for Terralink Careers.
 * Reads pre-populated sourced jobs from public/data/jobs-seed.json and seeds them
 * into the existing Firestore `jobs` collection using deterministic unique IDs.
 *
 * - Never duplicates jobs when re-run (checks existing ID / uses merge-safe skip).
 * - Never touches user accounts or job seeker profiles.
 * - Requires admin credentials via env vars:
 *     FIREBASE_ADMIN_EMAIL=...
 *     FIREBASE_ADMIN_PASSWORD=...
 */

const SEED_FILE = path.resolve('public/data/jobs-seed.json');
const CONFIG_FILE = path.resolve('firebase-applet-config.json');

async function main() {
  if (!fs.existsSync(SEED_FILE)) {
    throw new Error('Missing public/data/jobs-seed.json. Run `node scripts/build-job-seed.mjs` first.');
  }
  const firebaseConfig = JSON.parse(fs.readFileSync(CONFIG_FILE, 'utf8'));
  const seed = JSON.parse(fs.readFileSync(SEED_FILE, 'utf8'));
  const jobs = Array.isArray(seed.jobs) ? seed.jobs : [];

  const email = process.env.FIREBASE_ADMIN_EMAIL;
  const password = process.env.FIREBASE_ADMIN_PASSWORD;
  if (!email || !password) {
    console.log(
      `Ready to seed ${jobs.length} unique jobs into Firestore project "${firebaseConfig.projectId}" (database "${firebaseConfig.firestoreDatabaseId}").\n` +
        'Set FIREBASE_ADMIN_EMAIL and FIREBASE_ADMIN_PASSWORD in your environment to execute the authenticated write.'
    );
    return;
  }

  const app = initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

  console.log(`Signing in as ${email}...`);
  await signInWithEmailAndPassword(auth, email, password);

  // Confirm sentinel/existing count efficiently
  let written = 0;
  let skipped = 0;
  const BATCH_SIZE = 200;

  for (let i = 0; i < jobs.length; i += BATCH_SIZE) {
    const chunk = jobs.slice(i, i + BATCH_SIZE);
    const batch = writeBatch(db);
    let batchWrites = 0;

    for (const raw of chunk) {
      const ref = doc(db, 'jobs', raw.id);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        skipped++;
        continue;
      }
      const cleanDoc = {
        id: String(raw.id),
        employerId: String(raw.employerId || 'ext_seed'),
        title: String(raw.title).slice(0, 140),
        companyName: String(raw.companyName).slice(0, 140),
        ...(raw.companyLogo ? { companyLogo: String(raw.companyLogo).slice(0, 600) } : {}),
        destinationCountry: String(raw.destinationCountry || 'Remote / Worldwide').slice(0, 80),
        location: String(raw.location || raw.destinationCountry || 'Remote').slice(0, 120),
        ...(raw.city ? { city: String(raw.city).slice(0, 80) } : {}),
        category: String(raw.category || 'Administration').slice(0, 80),
        ...(raw.industry ? { industry: String(raw.industry).slice(0, 80) } : {}),
        workMode: raw.workMode === 'remote' || raw.workMode === 'hybrid' ? raw.workMode : 'on-site',
        ...(typeof raw.salaryMin === 'number' ? { salaryMin: raw.salaryMin } : {}),
        ...(typeof raw.salaryMax === 'number' ? { salaryMax: raw.salaryMax } : {}),
        salaryLabel: String(raw.salaryLabel || 'Competitive / Not disclosed').slice(0, 80),
        currency: String(raw.currency || 'USD').slice(0, 10),
        employmentType: String(raw.employmentType || 'Full-time').slice(0, 40),
        vacancies: Math.max(1, Math.min(500, Number(raw.vacancies || 1))),
        experienceLevel: String(raw.experienceLevel || '1–3 years').slice(0, 60),
        qualifications: String(raw.qualifications || 'See official listing').slice(0, 1200),
        shortDescription: String(raw.shortDescription || raw.title).slice(0, 280),
        description: String(raw.description || raw.title).slice(0, 3000),
        deadline: String(raw.deadline || 'Open until filled').slice(0, 30),
        visaSponsorship: Boolean(raw.visaSponsorship),
        sponsorshipStatus:
          raw.sponsorshipStatus === 'confirmed' || raw.sponsorshipStatus === 'subject_to_eligibility'
            ? raw.sponsorshipStatus
            : 'unconfirmed',
        relocationAssistance: Boolean(raw.relocationAssistance),
        verifiedEmployer: Boolean(raw.verifiedEmployer),
        isSample: false,
        isExternal: true,
        sourceName: String(raw.sourceName || 'Public Feed').slice(0, 80),
        sourceUrl: String(raw.sourceUrl || '').slice(0, 600),
        publishedAt: String(raw.publishedAt || '').slice(0, 40),
        lastVerifiedAt: String(raw.lastVerifiedAt || '').slice(0, 40),
        listingStatus: raw.listingStatus === 'unverified' || raw.listingStatus === 'archived' ? raw.listingStatus : 'active',
        featured: Boolean(raw.featured),
        approvalStatus: 'approved',
        tintKey: ['lavender', 'periwinkle', 'stone', 'sage'].includes(raw.tintKey) ? raw.tintKey : 'sage',
        imageKey: String(raw.imageKey || 'technology').slice(0, 40),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      batch.set(ref, cleanDoc);
      batchWrites++;
      written++;
    }

    if (batchWrites > 0) {
      await batch.commit();
      console.log(`Committed batch (${written} inserted, ${skipped} skipped so far)`);
    }
  }

  await setDoc(
    doc(db, 'platform_settings', 'job_seed_meta'),
    {
      seededCount: written + skipped,
      lastSeededAt: new Date().toISOString(),
    },
    { merge: true }
  ).catch(() => {});

  console.log(`Firestore seed complete: ${written} new jobs inserted, ${skipped} existing jobs skipped (0 duplicates).`);
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
