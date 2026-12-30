import type { CountryGuide, CountryInfo, ScholarshipRecord, VisaServiceItem } from '../types/models';

export const APP_CONSTANTS = {
  AGENCY_FEE_USD: 10.0,
  JOBS_PER_PAGE: 20,
  APP_NAME: 'TimeStamp Employers',
  SHARED_APP_URL: typeof window !== 'undefined' ? window.location.origin : 'https://ais-pre-7sxdlg4vw5lj2hzmbbtjj7-743212780646.europe-west1.run.app',
  CONTACT_PHONE_DISPLAY: '+254 700 000 000',
  CONTACT_PHONE_HREF: '+254700000000',
  CONTACT_WHATSAPP_NUMBER: (import.meta.env.VITE_CONTACT_WHATSAPP as string | undefined) || '19125091703',
  CONTACT_EMAIL: (import.meta.env.VITE_CONTACT_EMAIL as string | undefined) || 'support@timestampemployers.com',
  CONTACT_TELEGRAM_HANDLE: (import.meta.env.VITE_CONTACT_TELEGRAM_HANDLE as string | undefined) || 'TimeStampEmployers',
  CONTACT_TELEGRAM_URL: (import.meta.env.VITE_CONTACT_TELEGRAM_URL as string | undefined) || 'https://t.me/TimeStampEmployers',
  ADMIN_EMAILS: new Set([
    'travousmaina@gmail.com',
    'lebronderick58@gmail.com',
    'willymorison28@gmail.com',
  ]),
};

export const AFRICAN_COUNTRIES: CountryInfo[] = [
  { name: 'Kenya', flag: '🇰🇪', callingCode: '+254', currency: 'KES', currencySymbol: 'KSh' },
  { name: 'Nigeria', flag: '🇳🇬', callingCode: '+234', currency: 'NGN', currencySymbol: '₦' },
  { name: 'Ghana', flag: '🇬🇭', callingCode: '+233', currency: 'GHS', currencySymbol: 'GH₵' },
  { name: 'Uganda', flag: '🇺🇬', callingCode: '+256', currency: 'UGX', currencySymbol: 'UGX' },
  { name: 'Tanzania', flag: '🇹🇿', callingCode: '+255', currency: 'TZS', currencySymbol: 'TSh' },
  { name: 'South Africa', flag: '🇿🇦', callingCode: '+27', currency: 'ZAR', currencySymbol: 'ZAR' },
  { name: 'Ethiopia', flag: '🇪🇹', callingCode: '+251', currency: 'ETB', currencySymbol: 'ETB' },
  { name: 'Rwanda', flag: '🇷🇼', callingCode: '+250', currency: 'RWF', currencySymbol: 'RWF' },
  { name: 'Cameroon', flag: '🇨🇲', callingCode: '+237', currency: 'XAF', currencySymbol: 'FCFA' },
  { name: 'Zambia', flag: '🇿🇲', callingCode: '+260', currency: 'ZMW', currencySymbol: 'ZMW' },
  { name: 'Zimbabwe', flag: '🇿🇼', callingCode: '+263', currency: 'USD', currencySymbol: '$' },
  { name: 'Senegal', flag: '🇸🇳', callingCode: '+221', currency: 'XOF', currencySymbol: 'CFA' },
  { name: "Côte d'Ivoire", flag: '🇨🇮', callingCode: '+225', currency: 'XOF', currencySymbol: 'CFA' },
];

export const INTERNATIONAL_COUNTRIES: string[] = [
  'Kenya', 'Nigeria', 'Ghana', 'Uganda', 'Tanzania', 'South Africa', 'Rwanda',
  'Ethiopia', 'Botswana', 'Zambia', 'Zimbabwe', 'Egypt', 'Morocco',
  'United Kingdom', 'Germany', 'Netherlands', 'Ireland', 'France', 'Sweden',
  'Norway', 'Denmark', 'Finland', 'Switzerland', 'Belgium', 'Poland', 'Portugal',
  'United States', 'Canada',
  'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Kuwait', 'Bahrain', 'Oman',
  'Australia', 'New Zealand', 'Singapore', 'Japan', 'South Korea', 'Malaysia',
];

export const DESTINATION_INFO: CountryInfo[] = [
  { name: 'United Kingdom', flag: '🇬🇧', callingCode: '+44', currency: 'GBP', currencySymbol: '£', note: 'Healthcare, care, IT & hospitality' },
  { name: 'Canada', flag: '🇨🇦', callingCode: '+1', currency: 'CAD', currencySymbol: 'CAD$', note: 'Hospitality, trades & logistics' },
  { name: 'United States', flag: '🇺🇸', callingCode: '+1', currency: 'USD', currencySymbol: '$', note: 'Tech, engineering & nursing' },
  { name: 'Germany', flag: '🇩🇪', callingCode: '+49', currency: 'EUR', currencySymbol: '€', note: 'Visa sponsorship, IT & engineering' },
  { name: 'Australia', flag: '🇦🇺', callingCode: '+61', currency: 'AUD', currencySymbol: 'A$', note: 'Warehouse, nursing & trades' },
  { name: 'New Zealand', flag: '🇳🇿', callingCode: '+64', currency: 'NZD', currencySymbol: 'NZ$', note: 'Agriculture & healthcare' },
  { name: 'Ireland', flag: '🇮🇪', callingCode: '+353', currency: 'EUR', currencySymbol: '€', note: 'Caregiving, IT & hospitality' },
  { name: 'Netherlands', flag: '🇳🇱', callingCode: '+31', currency: 'EUR', currencySymbol: '€', note: 'Technology & logistics' },
  { name: 'Sweden', flag: '🇸🇪', callingCode: '+46', currency: 'SEK', currencySymbol: 'kr', note: 'Engineering, tech & healthcare' },
  { name: 'United Arab Emirates', flag: '🇦🇪', callingCode: '+971', currency: 'AED', currencySymbol: 'AED', note: 'Hospitality, aviation & tech' },
  { name: 'Saudi Arabia', flag: '🇸🇦', callingCode: '+966', currency: 'SAR', currencySymbol: 'SAR', note: 'Healthcare, oil & gas & IT' },
  { name: 'Singapore', flag: '🇸🇬', callingCode: '+65', currency: 'SGD', currencySymbol: 'S$', note: 'Finance, tech & logistics' },
];

export const FEE_EXEMPT_COUNTRIES = new Set([
  'United Kingdom', 'Canada', 'Australia', 'New Zealand',
  'Germany', 'Ireland', 'Netherlands', 'France',
]);

export const JOB_CATEGORIES: string[] = [
  'Healthcare and Medical',
  'Nursing and Caregiving',
  'Medical Laboratory',
  'Engineering',
  'Construction',
  'Information Technology',
  'Software Development',
  'Artificial Intelligence',
  'Cybersecurity',
  'Finance and Accounting',
  'Hospitality and Tourism',
  'Hotels and Restaurants',
  'Transport and Logistics',
  'Driving',
  'Warehouse and Factory',
  'Agriculture',
  'Education',
  'Administration',
  'Customer Service',
  'Sales and Marketing',
  'Security',
  'Cleaning and General Labour',
  'Oil and Gas',
  'Manufacturing',
  'Skilled Trades',
  'Domestic and Home Care',
];

export const POPULAR_CATEGORIES_HOME: string[] = [
  'Nursing and Caregiving',
  'Cleaning and General Labour',
  'Warehouse and Factory',
  'Driving',
  'Hotels and Restaurants',
  'Security',
  'Skilled Trades',
  'Information Technology',
];

export const INDUSTRIES: string[] = [
  'Healthcare', 'Technology', 'Hospitality & Tourism', 'Construction & Trades',
  'Transport & Logistics', 'Agriculture & Agribusiness', 'Manufacturing',
  'Energy & Engineering', 'Oil & Gas', 'Financial Services',
  'Retail & Customer Service', 'Education & Training', 'Security & Facilities',
  'Administration & Operations',
];

export const EXPERIENCE_LEVELS: string[] = [
  'No Experience / Entry', 'Entry Level (0–1 yr)', '1–3 years',
  '3–5 years', '5+ years', 'Senior / Lead',
];

export const EMPLOYMENT_TYPES: string[] = [
  'Full-time', 'Part-time', 'Casual', 'Temporary', 'Contract',
  'Permanent', 'Seasonal', 'Internship', 'Apprenticeship',
  'Graduate Trainee', 'Skilled', 'Unskilled',
];

export const REPORT_REASONS: string[] = [
  'Expired or closed vacancy',
  'Broken or unofficial application link',
  'Suspicious fee request or potential scam',
  'Incorrect salary or sponsorship claim',
  'Duplicate listing',
  'Other issue',
];

export const VISA_PATHWAYS: Array<{ title: string; description: string }> = [
  {
    title: 'Work Visas',
    description: 'Authorization issued by a destination government allowing foreign nationals to legally work for a fixed period.',
  },
  {
    title: 'Skilled Worker Visas',
    description: 'Points-based or occupation-list routes for qualified professionals such as nurses, engineers, IT specialists, and tradespeople.',
  },
  {
    title: 'Employer-Sponsored Visas',
    description: 'Requires a formal job offer from a licensed employer who sponsors your work authorization or Certificate of Sponsorship.',
  },
  {
    title: 'Work Permits',
    description: 'Country-specific residence and employment permits linked to an approved contract, labor test, or quota.',
  },
];

export const COUNTRY_GUIDES: CountryGuide[] = [
  {
    shortName: 'UK',
    fullName: 'United Kingdom',
    pathway: 'Skilled Worker Visa / Health and Care Worker Visa',
    highlights: [
      'Valid job offer and Certificate of Sponsorship (CoS) from a licensed UK sponsor.',
      'Approved English language proof (IELTS/OET or equivalent) where required.',
      'Meets applicable salary threshold and tuberculosis test (for listed countries).',
    ],
    officialUrl: 'https://www.gov.uk/skilled-worker-visa',
  },
  {
    shortName: 'USA',
    fullName: 'United States',
    pathway: 'H-1B / H-2B / EB-3 / O-1 Employment Pathways',
    highlights: [
      'Employer petition filed with USCIS before embassy interview.',
      'Degree/credential equivalency or verified work experience for the role.',
      'Annual caps and lotteries apply to categories such as H-1B.',
    ],
    officialUrl: 'https://travel.state.gov/content/travel/en/us-visas/employment.html',
  },
  {
    shortName: 'Canada',
    fullName: 'Canada',
    pathway: 'Express Entry / Provincial Nominee Program (PNP) / Work Permit',
    highlights: [
      'Language test results (IELTS/CELPIP/TEF) and Educational Credential Assessment (ECA).',
      'Employer-specific permits typically require a Labour Market Impact Assessment (LMIA).',
      'Proof of settlement funds and clean police clearance.',
    ],
    officialUrl: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html',
  },
  {
    shortName: 'Australia',
    fullName: 'Australia',
    pathway: 'Skills in Demand (Subclass 482) / Skilled Independent (189/190)',
    highlights: [
      'Role must be on an eligible skilled occupation list.',
      'Relevant skills assessment, English test, and employer nomination where applicable.',
      'Mandatory health checks and character clearances.',
    ],
    officialUrl: 'https://immi.homeaffairs.gov.au/visas/working-in-australia',
  },
  {
    shortName: 'Germany',
    fullName: 'Germany',
    pathway: 'EU Blue Card / Skilled Worker Visa / Opportunity Card',
    highlights: [
      'Recognized academic degree or vocational qualification comparable to German standards.',
      'Formal employment contract meeting salary criteria (or points for Opportunity Card).',
      'Proof of health insurance and basic German language skills for many regulated roles.',
    ],
    officialUrl: 'https://www.make-it-in-germany.com/en/visa-residence',
  },
  {
    shortName: 'UAE',
    fullName: 'United Arab Emirates',
    pathway: 'Employer Residence Work Visa / Green Visa',
    highlights: [
      'Employer initiates entry permit, work permit, and Emirates ID registration.',
      'Medical fitness screening and attested educational certificates are standard.',
      'Signed MOHRE or free-zone employment contract required.',
    ],
    officialUrl: 'https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas',
  },
  {
    shortName: 'Saudi Arabia',
    fullName: 'Saudi Arabia',
    pathway: 'Employer-Sponsored Work Visa / Iqama',
    highlights: [
      'Licensed Saudi employer sponsors your work visa via official platforms.',
      'Attested qualifications, medical clearance, and police report required.',
      'Residence permit (Iqama) is issued after arrival.',
    ],
    officialUrl: 'https://visa.mofa.gov.sa/',
  },
  {
    shortName: 'Ireland',
    fullName: 'Ireland',
    pathway: 'Critical Skills / General Employment Permit',
    highlights: [
      'Job offer from an eligible Irish-registered employer meeting permit salary rules.',
      'Employment permit approved before applying for an entry visa (if required).',
      'Professional registration required for regulated healthcare and teaching roles.',
    ],
    officialUrl: 'https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/',
  },
];

export const REQUIRED_DOCUMENTS: string[] = [
  'Valid passport (typically 6+ months validity beyond planned travel date)',
  'Formal signed job offer and employer sponsorship/permit documents',
  'Updated CV / resume matching your verified work history',
  'Academic degrees, diplomas, transcripts, and professional licenses',
  'Language proficiency test results (e.g., IELTS, OET, CELPIP, Goethe) if required',
  'Police clearance certificate from countries of recent residence',
  'Medical fitness / tuberculosis screening results (where required)',
  'Passport-sized photographs and completed official visa application forms',
];

export const JOURNEY_STEPS: string[] = [
  'Discover an international job matching your skills.',
  'Submit your application once your profile and access are active.',
  'The employer reviews your qualifications and experience.',
  'Attend a scheduled interview with the hiring team.',
  'Receive a formal employment offer if selected.',
  'Complete the appropriate immigration and visa process with authorized professionals.',
  'Receive approved visa and travel documentation from government authorities.',
  'Arrange travel and pre-departure orientation.',
];

export const DEFAULT_VISA_SERVICES: VisaServiceItem[] = [
  {
    id: 'recruitment-assistance',
    title: 'Recruitment Assistance',
    summary: 'Profile review, employer shortlisting coordination, and interview scheduling support across approved hiring corridors.',
    provider: 'TimeStamp Employers Recruitment Desk',
    feeDisclosure: 'Covered under platform registration review; no placement fee guaranteed.',
    refundPolicy: 'Service fee is non-refundable once profile verification begins, except for duplicate verified charges.',
  },
  {
    id: 'visa-guidance',
    title: 'Visa Application Guidance',
    summary: 'Structured checklists and referral coordination with licensed immigration practitioners in destination countries.',
    provider: 'Authorized Destination-Country Legal Partners',
    feeDisclosure: 'Quoted separately in advance by the licensed partner before engagement. Government embassy fees are paid directly to authorities.',
    refundPolicy: 'Independent partner terms apply; government visa fees are non-refundable regardless of outcome.',
  },
  {
    id: 'work-permit-guidance',
    title: 'Work Permit Guidance',
    summary: 'Documentation overview for Certificate of Sponsorship (UK), LMIA (Canada), Opportunity Card (Germany), and regional permits.',
    provider: 'Authorized Immigration Representatives',
    feeDisclosure: 'Optional paid consultation disclosed in writing before booking.',
    refundPolicy: 'Full refund if cancelled 48 hours before a scheduled consultation.',
  },
  {
    id: 'document-preparation',
    title: 'Document Preparation',
    summary: 'CV formatting to international standards, credential attestation guidance, and language test booking checklists.',
    provider: 'TimeStamp Employers Support Team',
    feeDisclosure: 'Standard formatting checklist included; optional notarization fees paid directly to third parties.',
    refundPolicy: 'Unused optional review credits refunded within 14 days.',
  },
  {
    id: 'interview-preparation',
    title: 'Interview Preparation',
    summary: 'Sector-specific mock questions, workplace etiquette coaching, and remote video-call readiness tips.',
    provider: 'TimeStamp Employers Career Coaches',
    feeDisclosure: 'Self-paced guides included for registered candidates.',
    refundPolicy: 'N/A for included candidate resources.',
  },
  {
    id: 'relocation-predeparture',
    title: 'Travel, Relocation & Pre-Departure',
    summary: 'Housing research pointers, banking setup guidance, airport transit checklists, and local cultural orientation.',
    provider: 'TimeStamp Employers Pre-Departure Desk',
    feeDisclosure: 'Orientation guide provided after confirmed employment offer and approved visa.',
    refundPolicy: 'Third-party flight or housing bookings follow provider refund rules.',
  },
];

export const VISA_FAQS: Array<{ question: string; answer: string }> = [
  {
    question: 'Can TimeStamp Employers guarantee my visa approval?',
    answer: 'No. Visa approvals and immigration decisions are determined strictly by the relevant government immigration authorities. TimeStamp Employers provides job discovery and guidance only.',
  },
  {
    question: 'Does every job listing include visa sponsorship?',
    answer: 'No. Only roles labeled "Confirmed sponsorship" or "Sponsorship available subject to eligibility" mention sponsorship support. Always verify sponsorship directly with the employer.',
  },
  {
    question: 'How long does a work visa application take?',
    answer: 'Processing times vary by country, visa category, security checks, and season — ranging from a few weeks to several months. Check the destination government website for current estimates.',
  },
  {
    question: 'Do I need to pay government visa fees separately?',
    answer: 'Yes. Official embassy/immigration fees, medical exams, biometrics, and document attestation fees are paid directly to the authorized authorities or clinics unless your employer covers them.',
  },
];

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
    fundingType: 'Fully Funded',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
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
    fundingType: 'Fully Funded',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
  },
  {
    id: 'portal-gates-cambridge',
    title: 'Gates Cambridge Scholarships',
    provider: 'University of Cambridge / Gates Cambridge Trust',
    country: 'United Kingdom',
    qualificationLevel: "Master's Degree / PhD",
    coverage: 'Full cost of studying at Cambridge (verify exact stipend and allowance details online).',
    eligibility: 'Citizens of countries outside the UK applying for full-time postgraduate study at Cambridge.',
    deadline: 'Check official annual cycle',
    officialUrl: 'https://www.gatescambridge.org/',
    sourceName: 'Official University Trust',
    fundingType: 'Fully Funded',
    scholarshipType: 'University',
    lastVerifiedAt: '2026-12-24',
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
    fundingType: 'Varies by Programme',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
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
    fundingType: 'Fully Funded',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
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
    fundingType: 'Varies by Programme',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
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
    fundingType: 'Fully Funded',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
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
    fundingType: 'Fully Funded',
    scholarshipType: 'Foundation / International',
    lastVerifiedAt: '2026-12-24',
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
    fundingType: 'Partially Funded',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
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
    fundingType: 'Partially Funded',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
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
    fundingType: 'Fully Funded',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
  },
  {
    id: 'portal-mext-japan',
    title: 'MEXT Japanese Government Scholarships',
    provider: 'Ministry of Education, Culture, Sports, Science and Technology (Japan)',
    country: 'Japan',
    qualificationLevel: "Undergraduate / Master's / PhD / Research",
    coverage: 'Check your local Japanese Embassy or Study in Japan portal for current coverage.',
    eligibility: 'International applicants meeting age, nationality, and academic criteria.',
    deadline: 'Embassy / University-specific',
    officialUrl: 'https://www.studyinjapan.go.jp/en/planning/scholarships/mext-scholarships/',
    sourceName: 'Official Government Portal',
    fundingType: 'Fully Funded',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
  },
  {
    id: 'portal-si-sweden',
    title: 'Swedish Institute Scholarships for Global Professionals',
    provider: 'Swedish Institute (Government of Sweden)',
    country: 'Sweden',
    qualificationLevel: "Master's Degree",
    coverage: 'Verify current tuition, living allowance, and travel grant terms on SI portal.',
    eligibility: 'Citizens of eligible countries with leadership and work experience.',
    deadline: 'Check official annual cycle',
    officialUrl: 'https://si.se/en/apply/scholarships/',
    sourceName: 'Official Government Portal',
    fundingType: 'Fully Funded',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
  },
  {
    id: 'portal-stipendium-hungaricum',
    title: 'Stipendium Hungaricum Scholarship Programme',
    provider: 'Government of Hungary / Tempus Public Foundation',
    country: 'Hungary',
    qualificationLevel: "Undergraduate / Master's / PhD",
    coverage: 'Check official partner country agreements for tuition, stipend, and housing terms.',
    eligibility: 'Citizens of participating partner countries nominated by sending authorities.',
    deadline: 'Check official annual call',
    officialUrl: 'https://stipendiumhungaricum.hu/',
    sourceName: 'Official Government Portal',
    fundingType: 'Fully Funded',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
  },
  {
    id: 'portal-swiss-gov-excellence',
    title: 'Swiss Government Excellence Scholarships',
    provider: 'Federal Commission for Scholarships for Foreign Students (FCS)',
    country: 'Switzerland',
    qualificationLevel: 'PhD / Research / Postgraduate',
    coverage: 'Check official country sheet for current monthly grant and fee conditions.',
    eligibility: 'International postgraduate researchers and artists with a Swiss academic supervisor.',
    deadline: 'Country-specific deadlines',
    officialUrl: 'https://www.sbfi.admin.ch/en/swiss-government-excellence-scholarships',
    sourceName: 'Official Government Portal',
    fundingType: 'Fully Funded',
    scholarshipType: 'Government',
    lastVerifiedAt: '2026-12-24',
  },
];

export function formatApplicationStatus(status: string): string {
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
    default:
      return status.replace(/_/g, ' ').replace(/^\w/, (c) => c.toUpperCase());
  }
}

export function getFirstName(fullName?: string | null, fallback = 'there'): string {
  if (!fullName || !fullName.trim()) return fallback;
  return fullName.trim().split(/\s+/)[0] || fallback;
}
