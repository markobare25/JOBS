import type { Timestamp } from 'firebase/firestore';

export type UserRole = 'job_seeker' | 'employer' | 'admin';
export type AccountStatus = 'active' | 'suspended' | 'pending_review';
export type PaymentStatus = 'unpaid' | 'pending' | 'paid' | 'exempt';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected' | 'closed';
export type EmployerApprovalStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type ApplicationStatus =
  | 'submitted'
  | 'under_review'
  | 'shortlisted'
  | 'interview_scheduled'
  | 'offer_extended'
  | 'rejected';

export type TintKey = 'lavender' | 'periwinkle' | 'stone' | 'sage';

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
  industry: string;
  website?: string;
  description?: string;
  contactName: string;
  contactEmail: string;
  contactPhone?: string;
  registrationNumber?: string;
  verified: boolean;
  approvalStatus: EmployerApprovalStatus;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

export interface JobRecord {
  id: string;
  employerId: string;
  title: string;
  companyName: string;
  companyDescription?: string;
  destinationCountry: string;
  location: string;
  category: string;
  salaryMin?: number;
  salaryMax?: number;
  salaryLabel: string;
  currency: string;
  employmentType: string;
  vacancies: number;
  experienceLevel: string;
  qualifications?: string;
  shortDescription: string;
  description: string;
  responsibilities?: string;
  benefits?: string;
  deadline: string;
  visaSponsorship: boolean;
  relocationAssistance: boolean;
  verifiedEmployer: boolean;
  isSample: boolean;
  featured: boolean;
  approvalStatus: ApprovalStatus;
  tintKey?: TintKey;
  imageKey?: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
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
  type: 'account' | 'profile' | 'payment' | 'job' | 'application' | 'interview' | 'message';
  read: boolean;
  createdAt?: Timestamp;
}

export interface DocumentRecord {
  id: string;
  ownerId: string;
  ownerName: string;
  docType: 'cv' | 'certificate' | 'license' | 'passport';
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
] as const;

export const DESTINATION_COUNTRIES = [
  ...DESTINATION_INFO.map((d) => d.name),
  'Other International',
];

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
];

export const EXPERIENCE_LEVELS = ['Entry Level (0–1 yr)', '1–3 years', '3–5 years', '5+ years', 'Senior / Lead'];
export const EMPLOYMENT_TYPES = ['Full-time', 'Contract', 'Seasonal', 'Permanent'];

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

export const DEFAULT_PLATFORM_SETTINGS: PlatformSettings = {
  id: 'global',
  heroHeading: 'Your Career. Your Future.',
  heroSubheading: 'Discover international opportunities and connect with employers around the world.',
  feeEnabled: true,
  feeAmountUsd: 5,
  feeExemptCountries: '',
  contactEmail: 'support@terralinkcareers.com',
  contactPhone: '+254 700 000 000',
  faqsText:
    'Does paying the $5 fee guarantee a job or visa? No. The $5 USD fee is an agency registration and platform service fee covering profile verification and direct job application access. Employment offers are decided solely by employers, and visas are decided solely by destination-country governments.\n\nDo I pay the $5 fee for each application? No. Once confirmed, your registration activates application access across eligible listings without repeated registration fees.\n\nHow are sample listings labelled? Demonstration listings shown before administrator-verified employer postings are clearly marked as Sample Listing.',
  termsText:
    'Terralink Careers operates as a digital recruitment platform connecting job seekers and employers. All job offers are subject to employer interviews and verification. Immigration and visa decisions remain strictly with the relevant national government authorities.',
  privacyText:
    'Candidate personal data, phone numbers, CVs, and identity records are protected under role-based access rules. Passport documents are requested only when legally required for an active recruitment or immigration stage.',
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

// Clearly marked demonstration listings (isSample: true) until replaced/approved by administrator
export const SAMPLE_DEMO_JOBS: JobRecord[] = [
  {
    id: 'sample-uk-nurse-01',
    employerId: 'sample-employer',
    title: 'Registered General Nurse',
    companyName: 'Thames Care Hospital Group',
    companyDescription: 'NHS partner acute and rehabilitation care group across Greater London and Kent.',
    destinationCountry: 'United Kingdom',
    location: 'London, UK',
    category: 'Healthcare and Nursing',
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
    category: 'Hospitality and Hotels',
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
    featured: true,
    approvalStatus: 'approved',
    tintKey: 'stone',
    imageKey: 'hospitality',
  },
  {
    id: 'sample-de-driver-03',
    employerId: 'sample-employer',
    title: 'Commercial Delivery Driver',
    companyName: 'RheinLink Logistics GmbH',
    companyDescription: 'Regional cold-chain and retail parcel distribution specialist in western Germany.',
    destinationCountry: 'Germany',
    location: 'Düsseldorf, Germany',
    category: 'Driving and Logistics',
    salaryMin: 34000,
    salaryMax: 41000,
    salaryLabel: '€34,000 – €41,000 / yr',
    currency: 'EUR',
    employmentType: 'Full-time',
    vacancies: 8,
    experienceLevel: '1–3 years',
    qualifications: 'Valid commercial driving license (convertible), clean driving record, basic A2 German or willingness to learn.',
    shortDescription: 'Daytime regional delivery routes with modern electric and Euro-6 fleet.',
    description: 'Operate modern vans on planned daytime distribution routes throughout North Rhine-Westphalia with electronic manifest scanning.',
    responsibilities: 'Complete pre-trip vehicle checks, deliver consignments safely on schedule, obtain digital proof of delivery, and follow road safety standards.',
    benefits: '28 days paid holiday, overtime allowance, German language class stipend.',
    deadline: '2027-05-01',
    visaSponsorship: true,
    relocationAssistance: false,
    verifiedEmployer: false,
    isSample: true,
    featured: true,
    approvalStatus: 'approved',
    tintKey: 'periwinkle',
    imageKey: 'logistics',
  },
  {
    id: 'sample-nl-tech-04',
    employerId: 'sample-employer',
    title: 'Full-Stack Web Engineer',
    companyName: 'Noord Digital Systems',
    companyDescription: 'Fintech and enterprise cloud software studio based in Amsterdam.',
    destinationCountry: 'Netherlands',
    location: 'Amsterdam, Netherlands',
    category: 'IT and Technology',
    salaryMin: 58000,
    salaryMax: 74000,
    salaryLabel: '€58,000 – €74,000 / yr',
    currency: 'EUR',
    employmentType: 'Permanent',
    vacancies: 3,
    experienceLevel: '3–5 years',
    qualifications: 'Experience with TypeScript, React, Node.js, PostgreSQL, and automated testing.',
    shortDescription: 'Build resilient payments and analytics products in an English-speaking team.',
    description: 'Collaborate with product designers and backend engineers to ship accessible web platforms serving European enterprise clients.',
    responsibilities: 'Design clean APIs, write well-tested React interfaces, participate in code reviews, and monitor production performance.',
    benefits: 'Hybrid remote flexibility, learning budget, relocation support, transit pass.',
    deadline: '2027-04-30',
    visaSponsorship: true,
    relocationAssistance: true,
    verifiedEmployer: false,
    isSample: true,
    featured: true,
    approvalStatus: 'approved',
    tintKey: 'sage',
    imageKey: 'technology',
  },
  {
    id: 'sample-ie-care-05',
    employerId: 'sample-employer',
    title: 'Senior Care Assistant',
    companyName: 'Emerald Haven Care Homes',
    companyDescription: 'Community-focused assisted living residences across Dublin and Cork.',
    destinationCountry: 'Ireland',
    location: 'Cork, Ireland',
    category: 'Caregiving',
    salaryMin: 30000,
    salaryMax: 34500,
    salaryLabel: '€30,000 – €34,500 / yr',
    currency: 'EUR',
    employmentType: 'Full-time',
    vacancies: 10,
    experienceLevel: '1–3 years',
    qualifications: 'Healthcare assistant certificate or QQI Level 5 equivalent; compassionate communication.',
    shortDescription: 'Support older adults with dignity in welcoming residential care suites.',
    description: 'Work alongside registered nurses and families to maintain resident wellbeing, mobility, and daily comfort.',
    responsibilities: 'Assist with daily living routines, document care observations, encourage social activities, and uphold dignity and safety protocols.',
    benefits: 'Paid training modules, shift differentials, work permit guidance.',
    deadline: '2027-05-15',
    visaSponsorship: true,
    relocationAssistance: true,
    verifiedEmployer: false,
    isSample: true,
    featured: false,
    approvalStatus: 'approved',
    tintKey: 'lavender',
    imageKey: 'healthcare',
  },
  {
    id: 'sample-au-warehouse-06',
    employerId: 'sample-employer',
    title: 'Warehouse Operations Lead',
    companyName: 'Southern Cross Freight Co.',
    companyDescription: 'Automated cold-storage and logistics network serving Brisbane and Sydney.',
    destinationCountry: 'Australia',
    location: 'Brisbane, Australia',
    category: 'Warehouse and General Labour',
    salaryMin: 62000,
    salaryMax: 72000,
    salaryLabel: 'AUD $62,000 – $72,000 / yr',
    currency: 'AUD',
    employmentType: 'Full-time',
    vacancies: 6,
    experienceLevel: '3–5 years',
    qualifications: 'Prior dispatch or inventory supervision; forklift certification advantageous.',
    shortDescription: 'Coordinate pick-pack teams, inventory counts, and safe dispatch docks.',
    description: 'Lead a morning warehouse team ensuring timely order fulfillment, safety compliance, and accurate barcode inventory tracking.',
    responsibilities: 'Plan shift allocations, conduct daily safety huddles, audit stock levels, and liaise with fleet dispatchers.',
    benefits: 'Superannuation contributions, safety gear provided, career progression path.',
    deadline: '2027-05-20',
    visaSponsorship: false,
    relocationAssistance: true,
    verifiedEmployer: false,
    isSample: true,
    featured: false,
    approvalStatus: 'approved',
    tintKey: 'stone',
    imageKey: 'logistics',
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
