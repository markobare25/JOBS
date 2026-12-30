export type AppTab = 'home' | 'jobs' | 'scholarships' | 'visa' | 'account';

export type AccountSectionIndex = 0 | 1 | 2 | 3 | 4 | 5;

export interface SeedDatasetStats {
  totalJobs: number;
  totalCountries: number;
  totalCompanies: number;
  totalVisaSponsored: number;
  totalCasualJobs: number;
  totalProfessionalJobs: number;
  totalRemoteJobs: number;
  connectedSources: number;
}

export interface CompanyRecord {
  id: string;
  name: string;
  country: string;
  industry: string;
  description?: string | null;
  website?: string | null;
  careersUrl?: string | null;
  vacancyCount: number;
  verified: boolean;
  isExternal: boolean;
  sourceName?: string | null;
}

export interface JobRecord {
  id: string;
  employerId?: string;
  title: string;
  companyName: string;
  companyDescription?: string | null;
  destinationCountry: string;
  location: string;
  city?: string | null;
  category: string;
  industry?: string | null;
  workMode?: string | null;
  salaryMin?: number | null;
  salaryMax?: number | null;
  salaryLabel: string;
  currency: string;
  employmentType: string;
  vacancies: number;
  experienceLevel: string;
  qualifications?: string | null;
  requiredDocuments?: string | null;
  shortDescription: string;
  description: string;
  responsibilities?: string | null;
  benefits?: string | null;
  deadline: string;
  visaSponsorship: boolean;
  sponsorshipStatus?: string | null;
  relocationAssistance: boolean;
  verifiedEmployer: boolean;
  isSample: boolean;
  isExternal: boolean;
  sourceName?: string | null;
  sourceUrl?: string | null;
  publishedAt?: string | null;
  lastVerifiedAt?: string | null;
  listingStatus?: string | null;
  featured: boolean;
  approvalStatus: string;
  tintKey?: string | null;
  imageKey?: string | null;
}

export interface SeedDataset {
  generatedAt: string;
  stats: SeedDatasetStats;
  companies: CompanyRecord[];
  jobs: JobRecord[];
}

export interface ScholarshipRecord {
  id: string;
  title: string;
  provider: string;
  country: string;
  qualificationLevel: string;
  coverage: string;
  eligibility: string;
  deadline: string;
  officialUrl: string;
  sourceName: string;
  fundingType: string;
  scholarshipType: string;
  lastVerifiedAt: string;
}

export interface VisaServiceItem {
  id: string;
  title: string;
  summary: string;
  provider: string;
  feeDisclosure: string;
  refundPolicy: string;
}

export interface CountryGuide {
  shortName: string;
  fullName: string;
  pathway: string;
  highlights: string[];
  officialUrl: string;
}

export interface CountryInfo {
  name: string;
  flag: string;
  callingCode: string;
  currency: string;
  currencySymbol: string;
  note?: string;
}

export interface PaymentCountryConfig {
  name: string;
  flag: string;
  callingCode: string;
  currency: string;
  region: string;
  methods: string[];
}

export interface JobDatabaseSections {
  popular: JobRecord[];
  latestInternational: JobRecord[];
  visaSponsorship: JobRecord[];
  healthcare: JobRecord[];
  casual: JobRecord[];
  drivingLogistics: JobRecord[];
  warehouseFactory: JobRecord[];
  hospitality: JobRecord[];
  professional: JobRecord[];
}

export interface AssignedFeaturedJob {
  job: JobRecord;
  imageUrl: string;
  imageAlt: string;
}

export interface BriefJobDetails {
  description: string;
  qualifications: string[];
  keySkills: string[];
  responsibilities: string[];
}

export enum SponsorshipTone {
  CONFIRMED = 'CONFIRMED',
  ELIGIBLE = 'ELIGIBLE',
  UNCONFIRMED = 'UNCONFIRMED',
}

export interface SponsorshipBadge {
  label: string;
  tone: SponsorshipTone;
}

export interface JobFilterState {
  query: string;
  country: string;
  category: string;
  industry: string;
  employmentType: string;
  experience: string;
  qualification: string;
  visaFilter: 'all' | 'any_sponsored' | 'confirmed' | 'subject_to_eligibility' | 'unconfirmed';
  internshipsOnly: boolean;
  savedOnly: boolean;
  sort: 'newest' | 'recommended' | 'salary_high' | 'salary_low';
}

export const DEFAULT_JOB_FILTERS: JobFilterState = {
  query: '',
  country: 'All',
  category: 'All',
  industry: 'All',
  employmentType: 'All',
  experience: 'All',
  qualification: 'All',
  visaFilter: 'all',
  internshipsOnly: false,
  savedOnly: false,
  sort: 'newest',
};

// --- Firestore models ---

export interface UserAccount {
  id: string;
  uid: string;
  fullName: string;
  email: string;
  country?: string | null;
  callingCode?: string | null;
  phone?: string | null;
  role: 'job_seeker' | 'employer';
  paymentStatus: 'unpaid' | 'pending' | 'paid' | 'exempt';
  profileCompleted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SeekerProfile {
  id?: string;
  uid: string;
  fullName: string;
  dateOfBirth?: string | null;
  nationality?: string | null;
  countryOfResidence?: string | null;
  phone?: string | null;
  email: string;
  currentLocation?: string | null;
  jobCategory?: string | null;
  preferredJobTitle?: string | null;
  yearsExperience?: string | null;
  employmentStatus?: string | null;
  educationLevel?: string | null;
  skills?: string | null;
  languages?: string | null;
  preferredDestination?: string | null;
  expectedSalary?: string | null;
  availability?: string | null;
  cvFileName?: string | null;
  passportNoticeAccepted: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EmployerProfile {
  id?: string;
  uid: string;
  companyName: string;
  country: string;
  city?: string | null;
  industry: string;
  website?: string | null;
  description?: string | null;
  contactName: string;
  contactEmail: string;
  contactPhone?: string | null;
  registrationNumber?: string | null;
  approvalStatus: 'not_submitted' | 'pending' | 'approved' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EmployerSubmission {
  id: string;
  employerId: string;
  companyName: string;
  country: string;
  city?: string | null;
  industry: string;
  website?: string | null;
  description?: string | null;
  contactName: string;
  contactEmail: string;
  contactPhone?: string | null;
  registrationNumber?: string | null;
  status: 'pending' | 'approved' | 'rejected';
  reviewerNotes?: string | null;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SavedOpportunity {
  id: string;
  userId: string;
  opportunityId: string;
  opportunityType: 'job' | 'scholarship' | 'internship' | 'company';
  title: string;
  organization: string;
  country: string;
  sourceName?: string | null;
  createdAt?: unknown;
}

export interface ApplicationRecord {
  id: string;
  userId: string;
  opportunityId: string;
  opportunityType: 'job' | 'scholarship';
  title: string;
  companyName: string;
  destinationCountry: string;
  coverNote?: string | null;
  sourceName?: string | null;
  status: 'submitted' | 'under_review' | 'shortlisted' | 'interview_scheduled' | 'offer_extended' | 'rejected';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface JobAlertRecord {
  id: string;
  userId: string;
  label: string;
  query?: string | null;
  country?: string | null;
  category?: string | null;
  visaFilter?: string | null;
  createdAt?: unknown;
}

export interface HiringEnquiryRecord {
  id?: string;
  userId?: string;
  reference?: string;
  companyName: string;
  contactName: string;
  email: string;
  phone?: string | null;
  destinationCountry?: string | null;
  roleTitle: string;
  vacancies: number;
  notes?: string | null;
  createdAt?: unknown;
}

export interface ListingReportRecord {
  id?: string;
  userId: string;
  opportunityId: string;
  opportunityTitle: string;
  sourceName?: string | null;
  reason: string;
  details?: string | null;
  status: 'open' | 'reviewed' | 'resolved';
  createdAt?: unknown;
}

export interface EmployerJobListing {
  id?: string;
  employerId: string;
  title: string;
  companyName: string;
  destinationCountry: string;
  location: string;
  category: string;
  salaryLabel?: string | null;
  currency?: string | null;
  employmentType: string;
  vacancies: number;
  experienceLevel?: string | null;
  shortDescription?: string | null;
  description?: string | null;
  deadline?: string | null;
  visaSponsorship: boolean;
  relocationAssistance: boolean;
  approvalStatus: 'pending' | 'approved' | 'rejected' | 'closed';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export function employerJobToJobRecord(listing: EmployerJobListing): JobRecord {
  return {
    id: listing.id || '',
    employerId: listing.employerId,
    title: listing.title,
    companyName: listing.companyName,
    destinationCountry: listing.destinationCountry,
    location: listing.location,
    category: listing.category,
    salaryLabel: listing.salaryLabel || '',
    currency: listing.currency || 'USD',
    employmentType: listing.employmentType,
    vacancies: listing.vacancies,
    experienceLevel: listing.experienceLevel || '',
    shortDescription: listing.shortDescription || '',
    description: listing.description || '',
    deadline: listing.deadline || '',
    visaSponsorship: listing.visaSponsorship,
    sponsorshipStatus: listing.visaSponsorship ? 'confirmed' : 'unconfirmed',
    relocationAssistance: listing.relocationAssistance,
    verifiedEmployer: listing.approvalStatus === 'approved',
    isSample: false,
    isExternal: false,
    sourceName: 'Employer Direct',
    featured: false,
    approvalStatus: listing.approvalStatus,
  };
}
