import featuredNurse from '../assets/images/featured_nurse_1798123552603.jpg';
import featuredCaregiver from '../assets/images/featured_caregiver_1798123551257.jpg';
import featuredDriver from '../assets/images/featured_driver_1798123553324.jpg';
import featuredCleaner from '../assets/images/featured_cleaner_1798123551854.jpg';
import featuredWarehouse from '../assets/images/featured_warehouse_1798123566612.jpg';
import featuredChef from '../assets/images/featured_chef_1798123566482.jpg';
import featuredElectrician from '../assets/images/featured_electrician_1798123568041.jpg';
import featuredSecurity from '../assets/images/featured_security_1798123568094.jpg';
import type { JobRecord } from '../types';

export interface FeaturedImageAsset {
  id: string;
  url: string;
  alt: string;
  matcher: RegExp;
}

/**
 * Unique featured job image registry.
 * Each asset may be assigned to AT MOST ONE featured job listing on the homepage.
 * Ordinary job listings never receive AI-generated images.
 */
export const FEATURED_IMAGE_REGISTRY: FeaturedImageAsset[] = [
  {
    id: 'feat-nurse',
    url: featuredNurse,
    alt: 'Registered nurse in a modern hospital',
    matcher: /\b(nurse|nursing|rn|medical|clinical|doctor|hospital|lab technologist|pharmac)\b/i,
  },
  {
    id: 'feat-caregiver',
    url: featuredCaregiver,
    alt: 'Caregiver assisting an elderly resident',
    matcher: /\b(caregiver|care worker|elderly|home care|support worker|healthcare assistant|assisted living)\b/i,
  },
  {
    id: 'feat-driver',
    url: featuredDriver,
    alt: 'Professional commercial delivery driver',
    matcher: /\b(driver|hgv|truck|delivery|courier|bus driver|taxi|transport|fleet|forklift)\b/i,
  },
  {
    id: 'feat-cleaner',
    url: featuredCleaner,
    alt: 'Commercial cleaner in a modern office building',
    matcher: /\b(cleaner|cleaning|housekeep|janitor|custodian|sanitation|domestic|laundry)\b/i,
  },
  {
    id: 'feat-warehouse',
    url: featuredWarehouse,
    alt: 'Warehouse worker scanning inventory',
    matcher: /\b(warehouse|packer|picker|factory|production|assembly|logistics|general worker|labour|labor|farm|fruit)\b/i,
  },
  {
    id: 'feat-chef',
    url: featuredChef,
    alt: 'Professional chef preparing dishes in a restaurant kitchen',
    matcher: /\b(chef|cook|kitchen|waiter|waitress|restaurant|hospitality|barista|dishwasher|hotel|receptionist)\b/i,
  },
  {
    id: 'feat-electrician',
    url: featuredElectrician,
    alt: 'Licensed electrician inspecting a control panel',
    matcher: /\b(electrician|plumber|welder|mechanic|construction|technician|maintenance|carpenter|hvac|trades)\b/i,
  },
  {
    id: 'feat-security',
    url: featuredSecurity,
    alt: 'Security officer on duty in a modern building lobby',
    matcher: /\b(security|guard|officer|patrol|customer service|sales assistant|reception)\b/i,
  },
];

export interface AssignedFeaturedJob {
  job: JobRecord;
  imageId: string;
  imageUrl: string;
  imageAlt: string;
}

/**
 * Selects up to `maxCount` distinct popular jobs and assigns each a UNIQUE image ID and URL.
 * Tracks assigned `imageId`, `imageUrl`, and `job.id` in Sets so duplicates are impossible.
 */
export function assignUniqueFeaturedImages(
  jobs: JobRecord[],
  maxCount = FEATURED_IMAGE_REGISTRY.length
): AssignedFeaturedJob[] {
  const usedJobIds = new Set<string>();
  const usedImageIds = new Set<string>();
  const usedImageUrls = new Set<string>();
  const assigned: AssignedFeaturedJob[] = [];

  // Pass 1: Match each distinct image slot to the highest-priority matching job
  for (const asset of FEATURED_IMAGE_REGISTRY) {
    if (assigned.length >= maxCount) break;
    if (usedImageIds.has(asset.id) || usedImageUrls.has(asset.url)) continue;

    const match = jobs.find((job) => {
      if (usedJobIds.has(job.id)) return false;
      const haystack = `${job.title} ${job.category} ${job.industry || ''}`;
      return asset.matcher.test(haystack);
    });

    if (match) {
      usedJobIds.add(match.id);
      usedImageIds.add(asset.id);
      usedImageUrls.add(asset.url);
      assigned.push({
        job: match,
        imageId: asset.id,
        imageUrl: asset.url,
        imageAlt: `${match.title} — ${asset.alt}`,
      });
    }
  }

  return assigned;
}
