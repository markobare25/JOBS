import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'job_seeker' | 'employer' | 'admin';
export type AccountStatus = 'active' | 'suspended' | 'pending_review';
export type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'exempt';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'closed';
export type EmployerApprovalStatus = 'not_submitted' | 'pending' | 'approved' | 'rejected' | 'suspended';
export type ApplicationStatus =
  | 'submitted'
  | 'under_review'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'offer_extended'
  | 'rejected';

export type TintKey = 'lavender' | 'periwinkle' | 'stone' | 'sage';
export type DiscoveryTab = 'jobs' | 'courses' | 'scholarships' | 'companies' | 'internships';

export interface UserRecord {
  uid: string;
  fullName: string;
  email: string;
  country?: string;
  callingCode?: string;
  phone?: string;
  phoneCode?: string;
  phoneNumber?: string;
  role: UserRole;
  accountStatus: AccountStatus;
  profileCompleted: boolean;
  paymentStatus: PaymentStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export type DemoRole = 'job_seeker' | 'hirer';

export interface DemoUserProfile {
  id: string;
  fullName: string;
  company?: string;
  email: string;
  country: string;
  phoneCode: string;
  phoneNumber: string;
  role: DemoRole;
  isDemo: true;
}

export const DEMO_USERS: Record<DemoRole, DemoUserProfile> = {
  job_seeker: {
    id: 'demo-seeker-001',
    fullName: 'Maxx Roy',
    email: 'seeker@terralinkdemo.com',
    country: 'Kenya',
    phoneCode: '+254',
    phoneNumber: '7316464646',
    role: 'job_seeker',
    isDemo: true,
  },
  hirer: {
    id: 'demo-hirer-001',
    fullName: 'Terralink Hiring Team',
    company: 'Terralink Careers',
    email: 'hirer@terralinkdemo.com',
    country: 'Kenya',
    phoneCode: '+254',
    phoneNumber: '700000000',
    role: 'hirer',
    isDemo: true,
  },
};

export interface JobSeekerProfile {
  uid: string;
  fullName: string;
  dateOfBirth: string;
  gender?: string;
  nationality: string;
  countryOfResidence: string;
  phone: string;
  email: string;
  currentLocation: string;
  jobCategory: string;
  preferredJobTitle: string;
  yearsExperience: string;
  employmentStatus: string;
  educationLevel: string;
  qualifications?: string;
  skills: string;
  previousEmployment?: string;
  preferredDestination: string;
  expectedSalary?: string;
  availability: string;
  cvFileName?: string;
  cvUrl?: string;
  passportNoticeAccepted?: boolean;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface EmployerProfile {
  uid: string;
  companyName: string;
  country: string;
  city?: string;
  physicalAddress?: string;
  industry: string;
  website?: string;
  description?: string;
  contactName: string;
  contactPosition?: string;
  contactEmail: string;
  contactPhone?: string;
  registrationNumber?: string;
  businessLicenseNumber?: string;
  logoUrl?: string;
  verified: boolean;
  approvalStatus: EmployerApprovalStatus;
  verificationNotes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface CompanyVerificationRecord {
  id: string;
  employerId: string;
  registeredCompanyName: string;
  countryOfRegistration: string;
  registrationNumber: string;
  businessLicenseNumber: string;
  physicalAddress: string;
  website?: string;
  officialBusinessEmail: string;
  contactPerson: string;
  contactPosition: string;
  businessPhone: string;
  registrationCertFileName?: string;
  registrationCertUrl?: string;
  businessLicenseFileName?: string;
  businessLicenseUrl?: string;
  otherDocFileName?: string;
  otherDocUrl?: string;
  status: 'pending' | 'approved' | 'rejected';
  reviewerNotes?: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface JobRecord {
  id: string;
  employerId: string;
  title: string;
  companyName: string;
  companyDescription?: string;
  companyLogo?: string;
  destinationCountry: string;
  location: string;
  city?: string;
  category: string;
  industry?: string;
  workMode?: 'on-site' | 'remote' | 'hybrid';
  salaryMin?: number;
  salaryMax?: number;
  salaryLabel: string;
  currency: string;
  employmentType: string;
  vacancies: number;
  experienceLevel: string;
  qualifications?: string;
  requiredDocuments?: string;
  shortDescription: string;
  description: string;
  responsibilities?: string;
  benefits?: string;
  deadline: string;
  visaSponsorship: boolean;
  relocationAssistance: boolean;
  verifiedEmployer: boolean;
  isSample: boolean;
  isExternal?: boolean;
  sourceName?: string;
  sourceUrl?: string;
  publishedAt?: string;
  lastVerifiedAt?: string;
  featured: boolean;
  approvalStatus: ApprovalStatus;
  tintKey?: TintKey;
  imageKey?: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface CourseRecord {
  id: string;
  institutionName: string;
  country: string;
  programme: string;
  qualificationLevel: string;
  duration: string;
  tuitionFees?: string;
  entryRequirements?: string;
  deadline?: string;
  deliveryMode?: 'on-campus' | 'online' | 'hybrid';
  officialUrl: string;
  sourceName: string;
  lastVerifiedAt?: string;
  isPortal?: boolean;
  active: boolean;
  createdAt?: Timestamp | string;
}

export interface ScholarshipRecord {
  id: string;
  title: string;
  provider: string;
  country: string;
  qualificationLevel: string;
  coverage: string;
  eligibility?: string;
  deadline?: string;
  officialUrl: string;
  sourceName: string;
  lastVerifiedAt?: string;
  isPortal?: boolean;
  active: boolean;
  createdAt?: Timestamp | string;
}

export interface CompanyDirectoryRecord {
  id: string;
  name: string;
  logoUrl?: string;
  country: string;
  industry: string;
  description?: string;
  website?: string;
  careersUrl?: string;
  contactEmail?: string;
  vacancyCount?: number;
  verified: boolean;
  isExternal?: boolean;
  sourceName?: string;
  updatedAt?: Timestamp | string;
}

export interface SavedOpportunityRecord {
  id: string;
  ownerId: string;
  opportunityId: string;
  opportunityType: 'job' | 'course' | 'scholarship' | 'internship' | 'company';
  title: string;
  organization: string;
  country: string;
  url?: string;
  sourceName?: string;
  createdAt?: Timestamp | string;
}

export interface ListingReportRecord {
  id: string;
  reporterId: string;
  opportunityId: string;
  opportunityTitle: string;
  sourceName?: string;
  reason: string;
  details?: string;
  status: 'open' | 'reviewed' | 'resolved';
  createdAt?: Timestamp | string;
}

export interface ApplicationRecord {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  destinationCountry: string;
  employerId: string;
  seekerId: string;
  seekerName: string;
  seekerEmail: string;
  seekerCountry: string;
  seekerJobTitle?: string;
  yearsExperience?: string;
  cvFileName?: string;
  cvUrl?: string;
  coverNote?: string;
  status: ApplicationStatus;
  interviewDate?: string;
  interviewNotes?: string;
  employerNotes?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface PaymentRecord {
  id: string;
  reference: string;
  userId: string;
  userName: string;
  userEmail: string;
  country: string;
  usdAmount: number;
  localAmount: number;
  currency: string;
  exchangeRate: number;
  rateDate: string;
  method: string;
  provider: string;
  status: 'pending' | 'confirmed' | 'failed' | 'refunded';
  providerTxId?: string;
  receiptSignature?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface MessageRecord {
  id: string;
  senderId: string;
  senderName: string;
  senderEmail: string;
  senderPhone?: string;
  senderRole: UserRole;
  recipientId: string;
  subject: string;
  body: string;
  read: boolean;
  status: 'open' | 'replied' | 'resolved' | 'archived';
  adminReply?: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface NotificationRecord {
  id: string;
  userId: string;
  title: string;
  body: string;
  type: 'account' | 'profile' | 'payment' | 'job' | 'application' | 'interview' | 'message' | 'verification';
  read: boolean;
  createdAt?: Timestamp;
}

export interface DocumentRecord {
  id: string;
  ownerId: string;
  ownerName: string;
  docType: 'cv' | 'certificate' | 'license' | 'passport' | 'company_registration' | 'business_license' | 'business_other';
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  storagePath?: string;
  downloadUrl?: string;
  status: 'uploaded' | 'verified' | 'flagged';
  createdAt?: Timestamp;
}

export interface VisaServiceRecord {
  id: string;
  title: string;
  summary: string;
  provider: string;
  feeDisclosure: string;
  refundPolicy: string;
  active: boolean;
  updatedAt?: Timestamp;
}

export interface PlatformSettings {
  id: string;
  heroHeading: string;
  heroSubheading: string;
  feeEnabled: boolean;
  feeAmountUsd: number;
  feeExemptCountries?: string;
  contactEmail: string;
  contactPhone?: string;
  faqsText?: string;
  termsText?: string;
  privacyText?: string;
  updatedAt?: Timestamp;
}

export interface AuditLogRecord {
  id: string;
  actorUid: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  details?: string;
  createdAt?: Timestamp;
}

export interface CountryInfo {
  name: string;
  flag: string;
  callingCode: string;
  currency: string;
  currencySymbol: string;
  paymentMethods: string[];
}

export const AFRICAN_COUNTRIES: CountryInfo[] = [
  { name: 'Kenya', flag: '🇰🇪', callingCode: '+254', currency: 'KES', currencySymbol: 'KSh', paymentMethods: ['M-Pesa STK Push', 'Visa / Mastercard'] },
  { name: 'Nigeria', flag: '🇳🇬', callingCode: '+234', currency: 'NGN', currencySymbol: '₦', paymentMethods: ['Bank Transfer', 'Mobile Money', 'Visa / Mastercard'] },
  { name: 'Ghana', flag: '🇬🇭', callingCode: '+233', currency: 'GHS', currencySymbol: 'GH₵', paymentMethods: ['MTN / Vodafone Mobile Money', 'Visa / Mastercard'] },
  { name: 'Uganda', flag: '🇺🇬', callingCode: '+256', currency: 'UGX', currencySymbol: 'UGX', paymentMethods: ['MTN / Airtel Mobile Money', 'Visa / Mastercard'] },
  { name: 'Tanzania', flag: '🇹🇿', callingCode: '+255', currency: 'TZS', currencySymbol: 'TSh', paymentMethods: ['M-Pesa / Tigo Pesa', 'Visa / Mastercard'] },
  { name: 'South Africa', flag: '🇿🇦', callingCode: '+27', currency: 'ZAR', currencySymbol: 'ZAR', paymentMethods: ['EFT / Instant Bank', 'Visa / Mastercard'] },
  { name: 'Ethiopia', flag: '🇪🇹', callingCode: '+251', currency: 'ETB', currencySymbol: 'ETB', paymentMethods: ['Visa / Mastercard', 'Mobile Money'] },
  { name: 'Rwanda', flag: '🇷🇼', callingCode: '+250', currency: 'RWF', currencySymbol: 'RWF', paymentMethods: ['MTN MoMo', 'Visa / Mastercard'] },
  { name: 'Cameroon', flag: '🇨🇲', callingCode: '+237', currency: 'XAF', currencySymbol: 'FCFA', paymentMethods: ['Mobile Money', 'Visa / Mastercard'] },
  { name: 'Zambia', flag: '🇿🇲', callingCode: '+260', currency: 'ZMW', currencySymbol: 'ZMW', paymentMethods: ['Airtel / MTN Mobile Money', 'Visa / Mastercard'] },
  { name: 'Zimbabwe', flag: '🇿🇼', callingCode: '+263', currency: 'USD', currencySymbol: '$', paymentMethods: ['Visa / Mastercard', 'EcoCash (USD)'] },
  { name: 'Senegal', flag: '🇸🇳', callingCode: '+221', currency: 'XOF', currencySymbol: 'CFA', paymentMethods: ['Orange Money / Wave', 'Visa / Mastercard'] },
  { name: "Côte d'Ivoire", flag: '🇨🇮', callingCode: '+225', currency: 'XOF', currencySymbol: 'CFA', paymentMethods: ['Orange / MTN Money', 'Visa / Mastercard'] },
];

export const INTERNATIONAL_COUNTRIES = [
  'Kenya',
  'Nigeria',
  'Ghana',
  'Uganda',
  'Tanzania',
  'South Africa',
  'Rwanda',
  'Ethiopia',
  'United Kingdom',
  'United States',
  'Canada',
  'Germany',
  'Australia',
  'New Zealand',
  'Ireland',
  'Netherlands',
  'France',
  'UAE',
  'Qatar',
  'Saudi Arabia',
  'Remote / Worldwide',
];

export const DESTINATION_INFO = [
  { name: 'United Kingdom', flag: '🇬🇧', note: 'Healthcare, care & hospitality' },
  { name: 'Canada', flag: '🇨🇦', note: 'Hospitality, trades & logistics' },
  { name: 'United States', flag: '🇺🇸', note: 'Tech, engineering & nursing' },
  { name: 'Germany', flag: '🇩🇪', note: 'Logistics, IT & manufacturing' },
  { name: 'Australia', flag: '🇦🇺', note: 'Warehouse, nursing & trades' },
  { name: 'New Zealand', flag: '🇳🇿', note: 'Agriculture & healthcare' },
  { name: 'Ireland', flag: '🇮🇪', note: 'Caregiving & hospitality' },
  { name: 'Netherlands', flag: '🇳🇱', note: 'Technology & logistics' },
  { name: 'France', flag: '🇫🇷', note: 'Hospitality & services' },
  { name: 'UAE', flag: '🇦🇪', note: 'Hospitality, aviation & tech' },
  { name: 'Qatar', flag: '🇶🇦', note: 'Engineering, healthcare & retail' },
  { name: 'Saudi Arabia', flag: '🇸🇦', note: 'Healthcare, construction & IT' },
] as const;

export const DESTINATION_COUNTRIES = [
  ...DESTINATION_INFO.map((d) => d.name),
  'Kenya',
  'Nigeria',
  'Ghana',
  'Uganda',
  'Tanzania',
  'South Africa',
  'Rwanda',
  'Ethiopia',
  'Remote / Worldwide',
  'Other International',
];

// Configurable countries where charging job seekers recruitment/placement fees may be prohibited or restricted.
// Confirm with qualified legal counsel before activating paid seeker registration in any jurisdiction.
export const DEFAULT_FEE_EXEMPT_COUNTRIES = 'United Kingdom,Canada,Australia,New Zealand,Germany,Ireland,Netherlands,France';

// Configurable target statistics (replace with verified operational totals before publishing)
export const SITE_STATS = [
  { value: '2.7M+', label: 'Jobs', isTarget: true },
  { value: '70K+', label: 'Companies', isTarget: true },
  { value: '100+', label: 'Countries', isTarget: true },
] as const;

// Configurable official recruitment contact details
export const CONTACT_CONFIG = {
  phoneDisplay: '+254 700 000 000',
  phoneHref: '+254700000000',
  whatsappNumber: '254700000000',
  email: 'support@terralinkcareers.com',
  telegramHandle: 'TerralinkCareers',
  telegramUrl: 'https://t.me/TerralinkCareers',
} as const;

export const JOB_CATEGORIES = [
  'Healthcare and Nursing',
  'Hospitality and Hotels',
  'Construction',
  'Driving and Logistics',
  'Agriculture',
  'Manufacturing',
  'Cleaning and Domestic Services',
  'IT and Technology',
  'Engineering',
  'Caregiving',
  'Security',
  'Customer Service',
  'Warehouse and General Labour',
  'Finance and Accounting',
  'Marketing and Sales',
  'Education and Training',
];

export const INDUSTRIES = [
  'Healthcare',
  'Technology',
  'Hospitality & Tourism',
  'Construction & Trades',
  'Transport & Logistics',
  'Agriculture & Agribusiness',
  'Manufacturing',
  'Energy & Engineering',
  'Financial Services',
  'Retail & Customer Service',
  'Education & Research',
  'Security & Facilities',
];

export const EXPERIENCE_LEVELS = [
  'No Experience / Entry',
  'Entry Level (0–1 yr)',
  '1–3 years',
  '3–5 years',
  '5+ years',
  'Senior / Lead',
];

export const EMPLOYMENT_TYPES = [
  'Full-time',
  'Part-time',
  'Casual',
  'Temporary',
  'Contract',
  'Permanent',
  'Remote',
  'Seasonal',
  'Internship',
  'Apprenticeship',
  'Graduate Trainee',
  'Skilled',
  'Unskilled',
];

export const QUALIFICATION_LEVELS = [
  'Certificate',
  'Diploma',
  'Higher Diploma',
  'Undergraduate Degree',
  "Bachelor's Degree",
  'Postgraduate Diploma',
  "Master's Degree",
  'PhD / Doctorate',
  'Professional Certification',
  'Short Course',
  'Online Course',
  'Technical & Vocational Training (TVET)',
  'Research Opportunity',
];

export const APP_IMAGES = {
  hero: '/src/assets/images/hero_global_careers_1798105006240.jpg',
  healthcare: '/src/assets/images/job_healthcare_1798105006329.jpg',
  hospitality: '/src/assets/images/job_hospitality_1798105008268.jpg',
  logistics: '/src/assets/images/job_logistics_1798105006851.jpg',
  technology: '/src/assets/images/job_technology_1798105006154.jpg',
  visa: '/src/assets/images/visa_journey_1798105007409.jpg',
} as const;

export const TINT_BG: Record<TintKey, string> = {
  lavender: 'bg-[#F1DCE8]',
  periwinkle: 'bg-[#DDE0F2]',
  stone: 'bg-[#ECE3DF]',
  sage: 'bg-[#E9EED8]',
};

export const ADMIN_EMAIL = 'willymorison28@gmail.com';
export const AGENCY_FEE_USD = 10;

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  id: 'global',
  heroHeading: 'Your Career. Your Future.',
  heroSubheading: 'Discover international jobs, education programmes, scholarships, and verified employers around the world.',
  feeEnabled: true,
  feeAmountUsd: AGENCY_FEE_USD,
  feeExemptCountries: DEFAULT_FEE_EXEMPT_COUNTRIES,
  contactEmail: 'support@terralinkcareers.com',
  contactPhone: '+254 700 000 000',
  faqsText:
    'Does paying the USD 10 fee guarantee a job or visa? No. The USD 10 fee is a recruitment agency/service fee covering profile verification and application access where permitted by law. Employment offers are decided solely by employers, and visas are decided solely by destination-country governments.\n\nDo I pay USD 10 for each application? No. Once confirmed, your registration activates application access across eligible listings without repeated registration fees.\n\nDo employers pay to register or post jobs? No. Employer registration, company verification, and job posting are completely free.\n\nAre external listings distinguished from employer-posted listings? Yes. External opportunities pulled from authorized public feeds display their original source, publication date, verification timestamp, and official application link.',
  termsText:
    'Terralink Careers operates as a digital recruitment and opportunity discovery platform connecting job seekers, learners, and verified employers. All job offers are subject to employer interviews and verification. Immigration and visa decisions remain strictly with the relevant national government authorities.',
  privacyText:
    'Candidate personal data, phone numbers, CVs, academic certificates, and company verification documents are protected under role-based access rules. Employers can only access their own data and applicants.',
};

export const DEFAULT_VISA_SERVICES: Omit<VisaServiceRecord, 'updatedAt'>[] = [
  {
    id: 'recruitment-assistance',
    title: 'Recruitment Assistance',
    summary: 'Profile review, employer shortlisting coordination, and interview scheduling support across approved hiring corridors.',
    provider: 'Terralink Careers Recruitment Desk',
    feeDisclosure: 'Covered under platform registration review; no placement fee guaranteed.',
    refundPolicy: 'Service fee is non-refundable once profile verification begins, except for duplicate verified charges.',
    active: true,
  },
  {
    id: 'visa-guidance',
    title: 'Visa Application Guidance',
    summary: 'Structured checklists and referral coordination with licensed immigration practitioners in destination countries.',
    provider: 'Authorized Destination-Country Legal Partners',
    feeDisclosure: 'Quoted separately in advance by the licensed partner before engagement. Government embassy fees are paid directly to authorities.',
    refundPolicy: 'Independent partner terms apply; government visa fees are non-refundable regardless of outcome.',
    active: true,
  },
  {
    id: 'work-permit-guidance',
    title: 'Work Permit Guidance',
    summary: 'Documentation overview for Certificate of Sponsorship (UK), LMIA (Canada), Opportunity Card (Germany), and regional permits.',
    provider: 'Authorized Immigration Representatives',
    feeDisclosure: 'Optional paid consultation disclosed in writing before booking.',
    refundPolicy: 'Full refund if cancelled 48 hours before a scheduled consultation.',
    active: true,
  },
  {
    id: 'document-preparation',
    title: 'Document Preparation',
    summary: 'CV formatting to international standards, credential attestation guidance, and language test booking checklists.',
    provider: 'Terralink Career Support Team',
    feeDisclosure: 'Standard formatting checklist included; optional notarization fees paid directly to third parties.',
    refundPolicy: 'Unused optional review credits refunded within 14 days.',
    active: true,
  },
  {
    id: 'interview-preparation',
    title: 'Interview Preparation',
    summary: 'Sector-specific mock questions, workplace etiquette coaching, and remote video-call readiness tips.',
    provider: 'Terralink Career Coaches',
    feeDisclosure: 'Self-paced guides included for registered candidates.',
    refundPolicy: 'N/A for included candidate resources.',
    active: true,
  },
  {
    id: 'relocation-predeparture',
    title: 'Travel, Relocation & Pre-Departure',
    summary: 'Housing research pointers, banking setup guidance, airport transit checklists, and local cultural orientation.',
    provider: 'Terralink Pre-Departure Desk',
    feeDisclosure: 'Orientation guide provided after confirmed employment offer and approved visa.',
    refundPolicy: 'Third-party flight or housing bookings follow provider refund rules.',
    active: true,
  },
];

// Official, publicly verified scholarship & government funding portals (linking directly to official pages).
// Never invent scholarship deadlines or unverified funding amounts.
export const OFFICIAL_SCHOLARSHIP_PORTALS: ScholarshipRecord[] = [
  {
    id: 'portal-chevening',
    title: 'Chevening Scholarships (UK Government)',
    provider: 'Foreign, Commonwealth & Development Office (UK)',
    country: 'United Kingdom',
    qualificationLevel: "Master's Degree",
    coverage: 'Check official portal for current tuition, stipend, and travel coverage.',
    eligibility: 'Citizens of Chevening-eligible countries with an undergraduate degree and work experience.',
    deadline: 'Check official annual cycle',
    officialUrl: 'https://www.chevening.org/scholarships/',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'portal-commonwealth',
    title: 'Commonwealth Scholarships',
    provider: 'Commonwealth Scholarship Commission (UK)',
    country: 'United Kingdom',
    qualificationLevel: "Master's Degree / PhD",
    coverage: 'Fully funded postgraduate options for eligible Commonwealth citizens; verify current cycle online.',
    eligibility: 'Citizens of Commonwealth countries including Kenya, Nigeria, Ghana, Uganda, Tanzania, Rwanda, and South Africa.',
    deadline: 'Check official annual cycle',
    officialUrl: 'https://cscuk.fcdo.gov.uk/scholarships/',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'portal-daad',
    title: 'DAAD International Scholarships',
    provider: 'German Academic Exchange Service (DAAD)',
    country: 'Germany',
    qualificationLevel: "Bachelor's / Master's / PhD / Research",
    coverage: 'Program-dependent stipends and tuition support for international students and researchers.',
    eligibility: 'Search the official DAAD database by country of origin and academic level.',
    deadline: 'Varies by programme',
    officialUrl: 'https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/',
    sourceName: 'Official Academic Database',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'portal-erasmus',
    title: 'Erasmus Mundus Joint Masters Catalogue',
    provider: 'European Union (EACEA)',
    country: 'Europe (Multi-country)',
    qualificationLevel: "Master's Degree",
    coverage: 'EU-funded scholarships available across selected joint master programmes.',
    eligibility: 'Open worldwide; check each joint programme consortium website for requirements.',
    deadline: 'Varies by programme',
    officialUrl: 'https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en',
    sourceName: 'Official EU Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'portal-fulbright',
    title: 'Fulbright Foreign Student Program',
    provider: 'U.S. Department of State',
    country: 'United States',
    qualificationLevel: "Master's Degree / PhD / Research",
    coverage: 'Varies by participating country commission or U.S. Embassy.',
    eligibility: 'International graduate students, young professionals, and artists.',
    deadline: 'Country-specific deadlines',
    officialUrl: 'https://foreign.fulbrightonline.org/',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'portal-australia-awards',
    title: 'Australia Awards Scholarships',
    provider: 'Australian Government (DFAT)',
    country: 'Australia',
    qualificationLevel: "Undergraduate / Master's / Research",
    coverage: 'Long-term development awards for eligible partner countries; verify details directly.',
    eligibility: 'Applicants from eligible African and Indo-Pacific partner countries.',
    deadline: 'Check official country profile',
    officialUrl: 'https://www.dfat.gov.au/people-to-people/australia-awards/australia-awards-scholarships',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'portal-mastercard-foundation',
    title: 'Mastercard Foundation Scholars Program',
    provider: 'Mastercard Foundation Partner Universities',
    country: 'Global / Africa / Canada / UK / US',
    qualificationLevel: "Undergraduate / Master's Degree",
    coverage: 'Comprehensive scholarships delivered directly through partner universities.',
    eligibility: 'Academically talented young people, particularly from Africa.',
    deadline: 'Varies by partner university',
    officialUrl: 'https://mastercardfdn.org/all/scholars/',
    sourceName: 'Official Foundation Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'portal-ireland-goi',
    title: 'Government of Ireland International Education Scholarships',
    provider: 'Higher Education Authority (Ireland)',
    country: 'Ireland',
    qualificationLevel: "Bachelor's / Master's / PhD",
    coverage: 'Check official HEA call for current stipend and tuition waiver rules.',
    eligibility: 'Non-EU/EEA applicants holding an offer from an eligible Irish institution.',
    deadline: 'Check official annual call',
    officialUrl: 'https://hea.ie/policy/internationalisation/goi-ies/',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'portal-nl-scholarship',
    title: 'NL Scholarship (Study in NL)',
    provider: 'Dutch Ministry of Education & Research Universities',
    country: 'Netherlands',
    qualificationLevel: "Bachelor's / Master's Degree",
    coverage: 'Verify current grant amount and participating Dutch universities on Study in NL.',
    eligibility: 'Non-EEA international students applying for full-time study in the Netherlands.',
    deadline: 'Varies by Dutch institution',
    officialUrl: 'https://www.studyinnl.org/finances/nl-scholarship',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'portal-vanier-canada',
    title: 'Vanier Canada Graduate Scholarships',
    provider: 'Government of Canada',
    country: 'Canada',
    qualificationLevel: 'PhD / Doctorate',
    coverage: 'Check official portal for active doctoral funding details and nomination cycles.',
    eligibility: 'Doctoral students nominated by an eligible Canadian institution.',
    deadline: 'Institution nomination deadlines',
    officialUrl: 'https://vanier.gc.ca/',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
];

// Official, publicly verified education & course portals (no invented tuition fees or fake deadlines).
export const OFFICIAL_COURSE_PORTALS: CourseRecord[] = [
  {
    id: 'edu-openlearn',
    institutionName: 'The Open University (OpenLearn)',
    country: 'United Kingdom',
    programme: 'Free Short & Certificate Courses (Health, Business, IT, Languages)',
    qualificationLevel: 'Short Course',
    duration: 'Self-paced',
    tuitionFees: 'Free (official OpenLearn catalogue)',
    entryRequirements: 'Open access; no formal prior qualifications required for most courses.',
    deadline: 'Rolling / Always open',
    deliveryMode: 'online',
    officialUrl: 'https://www.open.edu/openlearn/free-courses/full-catalogue',
    sourceName: 'Official University Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'edu-mit-ocw',
    institutionName: 'Massachusetts Institute of Technology (MIT OCW)',
    country: 'United States',
    programme: 'OpenCourseWare — Undergraduate & Graduate Study Materials',
    qualificationLevel: 'Online Course',
    duration: 'Self-paced',
    tuitionFees: 'Free study materials',
    entryRequirements: 'Open access worldwide.',
    deadline: 'Rolling / Always open',
    deliveryMode: 'online',
    officialUrl: 'https://ocw.mit.edu/',
    sourceName: 'Official University Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'edu-study-in-uk',
    institutionName: 'British Council — Study UK Course Finder',
    country: 'United Kingdom',
    programme: 'Undergraduate, Postgraduate, Diploma & Foundation Programmes',
    qualificationLevel: "Bachelor's / Master's / PhD",
    duration: 'Varies by programme',
    tuitionFees: 'See individual university pages',
    entryRequirements: 'Academic transcripts and English proficiency as required by each university.',
    deadline: 'Varies by university / UCAS',
    deliveryMode: 'on-campus',
    officialUrl: 'https://study-uk.britishcouncil.org/plan-studies/choosing-course',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'edu-educanada',
    institutionName: 'EduCanada — Official Programme Search',
    country: 'Canada',
    programme: 'Diplomas, Higher Diplomas, Degrees, Trades & Postgraduate Studies',
    qualificationLevel: 'Diploma / Degree / Postgraduate',
    duration: 'Varies by programme',
    tuitionFees: 'See official college/university admissions pages',
    entryRequirements: 'Institution-specific academic and language criteria.',
    deadline: 'Varies by intake',
    deliveryMode: 'on-campus',
    officialUrl: 'https://www.educanada.ca/index.aspx?lang=eng',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'edu-daad-courses',
    institutionName: 'DAAD — International Programmes in Germany',
    country: 'Germany',
    programme: 'English-Taught Bachelor, Master, PhD & Short Research Courses',
    qualificationLevel: "Bachelor's / Master's / PhD",
    duration: 'Varies by programme',
    tuitionFees: 'Many public universities have low or no tuition; verify per programme',
    entryRequirements: 'Recognised school/degree certificates and language proof.',
    deadline: 'Varies by institution',
    deliveryMode: 'on-campus',
    officialUrl: 'https://www2.daad.de/deutschland/studienangebote/international-programmes/en/',
    sourceName: 'Official Academic Database',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'edu-study-australia',
    institutionName: 'Study Australia — Course & VET Search',
    country: 'Australia',
    programme: 'TVET Certificates, Diplomas, Degrees & Research Programmes',
    qualificationLevel: 'Technical & Vocational Training (TVET)',
    duration: 'Varies by programme',
    tuitionFees: 'See CRICOS registered provider pages',
    entryRequirements: 'Provider-specific academic and English requirements.',
    deadline: 'Varies by semester',
    deliveryMode: 'on-campus',
    officialUrl: 'https://www.studyaustralia.gov.au/en/plan-your-studies/list-of-courses',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'edu-study-nz',
    institutionName: 'Study with New Zealand — Official Course Finder',
    country: 'New Zealand',
    programme: 'Certificates, Diplomas, Degrees & Postgraduate Qualifications',
    qualificationLevel: 'Certificate / Diploma / Degree',
    duration: 'Varies by programme',
    tuitionFees: 'See official institution pages',
    entryRequirements: 'Verified directly with each New Zealand provider.',
    deadline: 'Varies by intake',
    deliveryMode: 'on-campus',
    officialUrl: 'https://www.studywithnewzealand.govt.nz/',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'edu-study-nl',
    institutionName: 'Study in NL — Programme Finder',
    country: 'Netherlands',
    programme: 'English-Taught Bachelor, Master & Short Courses',
    qualificationLevel: "Undergraduate / Master's Degree",
    duration: '1–4 years',
    tuitionFees: 'See participating Dutch institution pages',
    entryRequirements: 'Direct admission requirements listed per programme.',
    deadline: 'Varies by institution',
    deliveryMode: 'on-campus',
    officialUrl: 'https://www.studyinnl.org/dutch-education/studies',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'edu-campus-france',
    institutionName: 'Campus France — Catalogue of Programmes',
    country: 'France',
    programme: 'Bachelor, Master, Engineering & Research Opportunities',
    qualificationLevel: 'Research Opportunity / Degree',
    duration: 'Varies by programme',
    tuitionFees: 'Verify on official Campus France portal',
    entryRequirements: 'Academic qualifications and French/English level per programme.',
    deadline: 'Varies by Études en France calendar',
    deliveryMode: 'on-campus',
    officialUrl: 'https://www.campusfrance.org/en',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'edu-coursera-cert',
    institutionName: 'Coursera — Professional Certificates & Degrees',
    country: 'Remote / Worldwide',
    programme: 'Professional Certifications, Short Courses & Online Degrees',
    qualificationLevel: 'Professional Certification',
    duration: '1–12 months',
    tuitionFees: 'Free audit options & paid certificates; verify on provider page',
    entryRequirements: 'Varies by certificate or degree programme.',
    deadline: 'Flexible / Rolling',
    deliveryMode: 'online',
    officialUrl: 'https://www.coursera.org/professional-certificates',
    sourceName: 'Official Education Platform',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'edu-alison-tvet',
    institutionName: 'Kenya TVETA — Accredited Institutions Directory',
    country: 'Kenya',
    programme: 'Accredited Certificates, Diplomas & Higher Diplomas (TVET)',
    qualificationLevel: 'Higher Diploma / TVET',
    duration: 'Varies by institution',
    tuitionFees: 'Check accredited college admissions',
    entryRequirements: 'KCSE / equivalent per programme level.',
    deadline: 'Check institutional intake dates',
    deliveryMode: 'on-campus',
    officialUrl: 'https://www.tveta.go.ke/',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
  {
    id: 'edu-education-ireland',
    institutionName: 'Education in Ireland — Course Finder',
    country: 'Ireland',
    programme: 'Undergraduate, Postgraduate Diploma, Master & PhD Programmes',
    qualificationLevel: 'Postgraduate Diploma / Degree',
    duration: '1–4 years',
    tuitionFees: 'Verify on official institution admissions pages',
    entryRequirements: 'Institution-specific academic and English criteria.',
    deadline: 'Varies by institution',
    deliveryMode: 'on-campus',
    officialUrl: 'https://www.educationinireland.com/en/where-can-i-study-/',
    sourceName: 'Official Government Portal',
    lastVerifiedAt: '2026-12-24',
    isPortal: true,
    active: true,
  },
];

// Clearly marked demonstration listings (isSample: true) only used as fallback if Firestore has no employer-posted jobs yet.
// Real live external opportunities are fetched from authorized public APIs via /api/opportunities/search.
export const SAMPLE_DEMO_JOBS: JobRecord[] = [
  {
    id: 'sample-uk-nurse-01',
    employerId: 'sample-employer',
    title: 'Registered General Nurse',
    companyName: 'Thames Care Hospital Group',
    companyDescription: 'NHS partner acute and rehabilitation care group across Greater London and Kent.',
    destinationCountry: 'United Kingdom',
    location: 'London, UK',
    city: 'London',
    category: 'Healthcare and Nursing',
    industry: 'Healthcare',
    workMode: 'on-site',
    salaryMin: 29970,
    salaryMax: 36483,
    salaryLabel: '£29,970 – £36,483 / yr',
    currency: 'GBP',
    employmentType: 'Full-time',
    vacancies: 12,
    experienceLevel: '1–3 years',
    qualifications: 'Nursing degree/diploma, active home-country license, IELTS/OET readiness for NMC registration.',
    shortDescription: 'Acute ward nursing with structured OSCE preparation and visa sponsorship.',
    description: 'Join a multidisciplinary clinical team delivering high-quality inpatient care. Candidates receive structured onboarding and OSCE training support after completing professional registration steps.',
    responsibilities: 'Deliver safe patient care plans, administer medications accurately, coordinate with physicians, and maintain clear electronic clinical notes.',
    benefits: 'Certificate of Sponsorship eligible, paid annual leave, NHS-aligned pension, onboarding accommodation support.',
    deadline: '2027-03-31',
    visaSponsorship: true,
    relocationAssistance: true,
    verifiedEmployer: false,
    isSample: true,
    isExternal: false,
    sourceName: 'Sample Listing',
    featured: true,
    approvalStatus: 'approved',
    tintKey: 'lavender',
    imageKey: 'healthcare',
  },
  {
    id: 'sample-ca-hotel-02',
    employerId: 'sample-employer',
    title: 'Guest Services Supervisor',
    companyName: 'Maple Crest Hospitality',
    companyDescription: 'Boutique city and mountain hotel collection operating in Alberta and British Columbia.',
    destinationCountry: 'Canada',
    location: 'Calgary, Canada',
    city: 'Calgary',
    category: 'Hospitality and Hotels',
    industry: 'Hospitality & Tourism',
    workMode: 'on-site',
    salaryMin: 48000,
    salaryMax: 56000,
    salaryLabel: 'CAD $48,000 – $56,000 / yr',
    currency: 'CAD',
    employmentType: 'Full-time',
    vacancies: 4,
    experienceLevel: '3–5 years',
    qualifications: 'Diploma in Hospitality Management or equivalent; strong English communication skills.',
    shortDescription: 'Lead front-desk guest experiences at a four-star boutique property.',
    description: 'Oversee daily check-ins, VIP guest requests, and front-desk shift scheduling in a warm, welcoming hotel environment.',
    responsibilities: 'Mentor front-desk associates, resolve guest escalations politely, manage reservation accuracy, and coordinate housekeeping handoffs.',
    benefits: 'Extended health coverage, staff meals on shift, performance bonus, relocation guidance.',
    deadline: '2027-04-15',
    visaSponsorship: true,
    relocationAssistance: true,
    verifiedEmployer: false,
    isSample: true,
    isExternal: false,
    sourceName: 'Sample Listing',
    featured: true,
    approvalStatus: 'approved',
    tintKey: 'stone',
    imageKey: 'hospitality',
  },
];

export function formatApplicationStatus(status: ApplicationStatus): string {
  switch (status) {
    case 'submitted':
      return 'Submitted';
    case 'under_review':
      return 'Under review';
    case 'shortlisted':
      return 'Shortlisted';
    case 'interview_scheduled':
      return 'Interview scheduled';
    case 'offer_extended':
      return 'Offer extended';
    case 'rejected':
      return 'Not selected';
  }
}

export function getFirstName(fullName: string | undefined, fallback = 'there'): string {
  if (!fullName) return fallback;
  const first = fullName.trim().split(/\s+/)[0];
  return first || fallback;
}
