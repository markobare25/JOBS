import type { JobRecord } from '../types';

const UNDISCLOSED_SALARY_RE =
  /^\s*$|competitive|not\s*disclosed|negotiable|see\s+official\s+listing|\btbd\b|\bn\/a\b|unspecified/i;

/**
 * Returns a clean display salary string, or null when salary is undisclosed / competitive.
 * Ensures "Competitive / Not disclosed" never renders anywhere in the UI.
 */
export function getDisplaySalary(salaryLabel?: string | null): string | null {
  if (!salaryLabel) return null;
  const cleaned = salaryLabel.trim();
  if (!cleaned || UNDISCLOSED_SALARY_RE.test(cleaned)) {
    return null;
  }
  return cleaned;
}

const NOISE_PARENS_RE =
  /\s*\((?:m\/f\/[dx]|f\/m\/[dx]|m\/w\/d|w\/m\/d|all\s+genders|gn|remote|hybrid|full[\s-]?time|part[\s-]?time|contract|permanent|temporary|casual|shift|days?|nights?|pmhnp|rn|lpn|german\s+speaking|french\s+speaking|spanish\s+speaking|english\s+speaking|dutch\s+speaking|italian\s+speaking|bilingual|contract|usa|uk|eu|emea|apac|latam|remote\s*-\s*[^)]+)\)/gi;

const NOISE_BRACKETS_RE = /\s*\[[^\]]{1,40}\]/g;

/**
 * Converts long, cluttered job feed titles into short, direct, easy-to-scan titles.
 */
export function cleanJobTitle(rawTitle?: string | null): string {
  if (!rawTitle) return 'Open Position';
  let title = rawTitle
    .replace(/\u2013|\u2014/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();

  // Remove trailing department codes like "(89)", "(44)", "(68)"
  title = title.replace(/\s*\(\d{1,3}\)\s*$/g, '').trim();

  // Handle verbose US/AU pipe-delimited titles (e.g. "Illinois | Full-Time - Psychiatric Mental Health Nurse Practitioner | ...")
  if (title.includes('|')) {
    const parts = title
      .split('|')
      .map((p) => p.trim())
      .filter((p) => p.length > 0);
    const meaningful = parts.filter(
      (p) =>
        !/^(full[\s-]?time|part[\s-]?time|casual|contract|permanent|remote|hybrid|telehealth|dido|fifo|on[\s-]?site|illinois|california|texas|florida|new york|wyoming|guam|puerto rico|american samoa|district of columbia|u\.?s\.?\s*virgin islands|commonwealth of)/i.test(
          p
        ) && !/^[A-Za-z\s]+,\s*[A-Z]{2,3}$/.test(p)
    );
    if (meaningful.length > 0) {
      // Pick the most role-descriptive segment
      const roleLike = meaningful.find((p) =>
        /\b(nurse|caregiver|care worker|cleaner|driver|worker|assistant|officer|guard|chef|cook|waiter|waitress|electrician|plumber|welder|mechanic|engineer|scientist|analyst|manager|lead|developer|technician|operator|helper|packer|picker|housekeeper|receptionist|specialist|coordinator|intern|trainee|accountant|teacher)\b/i.test(
          p
        )
      );
      title = (roleLike || meaningful[0]).trim();
    }
  }

  // Strip leading state/mode prefixes like "Full-Time - " or "Illinois - "
  title = title
    .replace(/^(?:full[\s-]?time|part[\s-]?time|casual|remote|hybrid|urgent|hiring now|internship)\s*[-:]\s*/i, '')
    .trim();

  // Specific cleanups for common verbose roles in the feed
  if (/psychiatric\s+mental\s+health\s+nurse\s+practitioner/i.test(title)) {
    return 'Psychiatric Nurse Practitioner';
  }
  if (/registered\s+nurse\s+(?:preleveur|polyvalent|or\s+technician\s+laboratory)/i.test(title)) {
    return 'Registered Nurse';
  }
  if (/^nurse\s+practitioner\s*\/\s*physician\s+assistant/i.test(title)) {
    return 'Nurse Practitioner';
  }
  if (/^inspecteur\s+(?:gms\s+)?food\s+store\s+quality/i.test(title)) {
    return 'Food Quality Inspector';
  }
  if (/^scientist\s+i+\s*-\s*lc\/?ms/i.test(title)) {
    return 'Laboratory Scientist';
  }
  if (/^chef\s+team\s+production/i.test(title)) {
    return 'Production Team Lead';
  }
  if (/^chef\.?fe?\s+of\s+projets/i.test(title)) {
    return 'Project Coordinator';
  }
  if (/^general\s+assistant\s*\/\s*store\s+person/i.test(title)) {
    return 'General Store Assistant';
  }

  // Remove noisy parentheticals and bracket tags
  title = title.replace(NOISE_BRACKETS_RE, '').replace(NOISE_PARENS_RE, '').trim();

  // Remove trailing French/location suffixes like "a Saint Nazaire", "en a Reze", "- Paris", "- Cork"
  title = title
    .replace(/\s+(?:en\s+)?a\s+[A-Z][a-zA-Z\s-]+$/g, '')
    .replace(/\s+-\s+(?:remote|hybrid|full[\s-]?time|part[\s-]?time|casual|fixed\s+term[^,]*|temporary|permanent|contract|all\s+levels|telehealth.*)$/i, '')
    .trim();

  // Remove trailing city/region/country after " - " when the title is long
  if (title.includes(' - ') && title.length > 34) {
    const first = title.split(' - ')[0].trim();
    if (first.length >= 6) {
      title = first;
    }
  }

  // Remove trailing comma clauses if still long (e.g., ", EMEA", ", Global Client Solutions")
  if (title.includes(',') && title.length > 38) {
    const first = title.split(',')[0].trim();
    if (first.length >= 8) {
      title = first;
    }
  }

  // Clean trailing punctuation & redundant spaces
  title = title
    .replace(/\s*[-/:,|]+\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Hard cap to avoid overcrowding on mobile cards (max 6 words / 46 chars)
  const words = title.split(' ');
  if (words.length > 6) {
    title = words.slice(0, 6).join(' ');
  }
  if (title.length > 46) {
    const cut = title.slice(0, 46);
    const lastSpace = cut.lastIndexOf(' ');
    title = (lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trim();
  }
  // Strip any dangling unclosed parenthesis created by truncation
  if ((title.match(/\(/g) || []).length > (title.match(/\)/g) || []).length) {
    title = title.replace(/\s*\([^)]*$/, '').trim();
  }
  title = title.replace(/\s*[-/:,|]+\s*$/g, '').trim();

  return title || 'Open Position';
}

export interface BriefJobDetails {
  description: string;
  qualifications: string[];
  keySkills: string[];
  responsibilities: string[];
}

function splitToBriefBullets(raw: string | undefined, maxItems = 4): string[] {
  if (!raw) return [];
  const cleaned = raw.trim();
  if (!cleaned || /^see\s+official\s+listing$/i.test(cleaned)) return [];
  return cleaned
    .split(/\r?\n|•|;\s+|\.\s+(?=[A-Z])/)
    .map((s) => s.replace(/^[-*•\d.)\s]+/, '').trim())
    .filter((s) => s.length >= 8 && s.length <= 140)
    .slice(0, maxItems);
}

const ROLE_BRIEF_DEFAULTS: Record<string, { qualifications: string[]; skills: string[]; responsibilities: string[] }> = {
  nursing: {
    qualifications: [
      'Relevant nursing or caregiving qualification / certificate',
      'Active license or registration where required by country',
      'Good English communication and patient care record',
    ],
    skills: ['Patient Care', 'Vital Signs', 'Medication Safety', 'Teamwork', 'Record Keeping'],
    responsibilities: [
      'Provide safe, compassionate daily care to patients or residents',
      'Monitor health status and update clinical care records',
      'Work closely with nurses, doctors, and support staff',
    ],
  },
  cleaning: {
    qualifications: [
      'Basic secondary education; prior cleaning experience helpful',
      'Ability to follow hygiene and health & safety checklists',
      'Reliable, punctual, and physically fit for shift work',
    ],
    skills: ['Sanitation', 'Safety Procedures', 'Attention to Detail', 'Time Management', 'Teamwork'],
    responsibilities: [
      'Clean and maintain assigned facilities, rooms, or work areas',
      'Restock supplies and report maintenance issues promptly',
      'Follow chemical handling and workplace safety rules',
    ],
  },
  warehouse: {
    qualifications: [
      'Secondary school certificate; warehouse experience is a plus',
      'Comfortable with physical tasks, packing, or shift schedules',
      'Forklift license beneficial for operator roles',
    ],
    skills: ['Packing & Picking', 'Stock Handling', 'Safety Awareness', 'Reliability', 'Teamwork'],
    responsibilities: [
      'Pick, pack, sort, and label goods accurately for dispatch',
      'Load and unload deliveries while keeping the area tidy',
      'Follow daily production targets and safety guidelines',
    ],
  },
  driving: {
    qualifications: [
      'Valid driving license matching the required vehicle class',
      'Clean driving record and basic route navigation skills',
      'Prior commercial, delivery, or fleet experience preferred',
    ],
    skills: ['Safe Driving', 'Route Planning', 'Vehicle Checks', 'Time Management', 'Customer Care'],
    responsibilities: [
      'Safely transport goods or passengers to scheduled destinations',
      'Complete daily vehicle inspections and delivery logs',
      'Communicate clearly with dispatch and customers',
    ],
  },
  hospitality: {
    qualifications: [
      'Prior kitchen, hotel, or customer-facing experience helpful',
      'Food hygiene or hospitality certificate is an advantage',
      'Friendly attitude and flexibility for weekend/evening shifts',
    ],
    skills: ['Food Hygiene', 'Guest Service', 'Teamwork', 'Speed & Accuracy', 'Communication'],
    responsibilities: [
      'Support food prep, dining service, or guest housekeeping',
      'Keep kitchen and service areas clean and well stocked',
      'Deliver welcoming service to guests at all times',
    ],
  },
  security: {
    qualifications: [
      'Secondary school certificate and clean background check',
      'Security guard license / SIA badge where required',
      'Good observation, reporting, and communication skills',
    ],
    skills: ['Access Control', 'Patrol & Monitoring', 'Incident Reporting', 'Calmness', 'Alertness'],
    responsibilities: [
      'Monitor entrances, premises, and CCTV systems on shift',
      'Greet visitors, verify passes, and keep accurate logs',
      'Respond calmly to alarms, emergencies, and inquiries',
    ],
  },
  trades: {
    qualifications: [
      'Relevant vocational certificate, trade test, or apprenticeship',
      'Practical hands-on experience in the trade',
      'Understanding of site safety and tool handling standards',
    ],
    skills: ['Troubleshooting', 'Safety Standards', 'Tool Operation', 'Quality Checks', 'Teamwork'],
    responsibilities: [
      'Install, inspect, repair, or maintain systems and equipment',
      'Read work orders and follow safety protocols on site',
      'Report completed tasks and material needs accurately',
    ],
  },
  general: {
    qualifications: [
      'Relevant qualification or practical experience for the role',
      'Clear communication skills and ability to work in a team',
      'Updated CV showing recent work or training history',
    ],
    skills: ['Communication', 'Organization', 'Problem Solving', 'Reliability', 'Teamwork'],
    responsibilities: [
      'Carry out daily tasks according to team targets and quality standards',
      'Collaborate with colleagues and supervisors on key priorities',
      'Maintain accurate records and follow company procedures',
    ],
  },
};

function detectRoleBucket(job: JobRecord): keyof typeof ROLE_BRIEF_DEFAULTS {
  const hay = `${job.title} ${job.category}`.toLowerCase();
  if (/(nurse|nursing|caregiv|care worker|healthcare|medical|elderly|home care)/.test(hay)) return 'nursing';
  if (/(clean|janitor|housekeep|sanitation|domestic|laundry)/.test(hay)) return 'cleaning';
  if (/(warehouse|factory|picker|packer|production|assembly|plant|general labour|general labor|farm)/.test(hay)) return 'warehouse';
  if (/(driver|hgv|truck|courier|delivery|forklift|transport|fleet)/.test(hay)) return 'driving';
  if (/(chef|cook|kitchen|waiter|waitress|hotel|hospitality|restaurant|barista|steward)/.test(hay)) return 'hospitality';
  if (/(security officer|security guard|patrol|cctv|loss prevention)/.test(hay)) return 'security';
  if (/(electrician|plumber|welder|mechanic|carpenter|hvac|construct|maintenance|technician)/.test(hay)) return 'trades';
  return 'general';
}

function shortenDescription(raw: string | undefined, maxChars = 260): string {
  if (!raw) return '';
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxChars) return cleaned;
  const cut = cleaned.slice(0, maxChars);
  const sentenceEnd = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '));
  if (sentenceEnd > 90) return cut.slice(0, sentenceEnd + 1).trim();
  const lastSpace = cut.lastIndexOf(' ');
  return `${(lastSpace > 100 ? cut.slice(0, lastSpace) : cut).trim()}...`;
}

/**
 * Returns brief, structured details for the "More Details" modal before applying.
 */
export function getBriefJobDetails(job: JobRecord): BriefJobDetails {
  const bucket = detectRoleBucket(job);
  const defaults = ROLE_BRIEF_DEFAULTS[bucket];

  const baseDesc = shortenDescription(job.shortDescription || job.description, 260);
  const parsedQuals = splitToBriefBullets(job.qualifications, 4);
  const parsedResp = splitToBriefBullets(job.responsibilities, 3);

  // Extract concise key skills from job text if matching common terms, else use role defaults
  const text = `${job.title} ${job.description} ${job.qualifications || ''}`.toLowerCase();
  const extractedSkills: string[] = [];
  const skillChecks: [RegExp, string][] = [
    [/\bpatient care\b/, 'Patient Care'],
    [/\bmedication\b/, 'Medication Safety'],
    [/\bfirst aid|\bcpr\b/, 'First Aid / CPR'],
    [/\bcommunication\b/, 'Communication'],
    [/\bteamwork|team player\b/, 'Teamwork'],
    [/\btime management\b/, 'Time Management'],
    [/\bcustomer service|guest\b/, 'Customer Service'],
    [/\bhealth and safety|safety\b/, 'Safety Standards'],
    [/\bforklift\b/, 'Forklift Operation'],
    [/\bhygiene|sanitation\b/, 'Hygiene & Cleaning'],
    [/\binventory|stock\b/, 'Stock Handling'],
    [/\bdriving|license|licence\b/, 'Safe Driving'],
    [/\bquality\b/, 'Quality Control'],
    [/\bmaintenance\b/, 'Maintenance'],
    [/\bproblem solving|troubleshoot\b/, 'Problem Solving'],
    [/\bexcel|spreadsheet\b/, 'Spreadsheets'],
    [/\bproject management\b/, 'Project Coordination'],
    [/\bdata analysis|analytics\b/, 'Data Analysis'],
    [/\bpython\b/, 'Python'],
    [/\bsql\b/, 'SQL'],
    [/\bjavascript|typescript\b/, 'JavaScript / TS'],
    [/\breact\b/, 'React'],
    [/\baws|cloud\b/, 'Cloud Platforms'],
    [/\bcyber|infosec\b/, 'Security Controls'],
  ];
  for (const [re, label] of skillChecks) {
    if (re.test(text) && !extractedSkills.includes(label)) {
      extractedSkills.push(label);
      if (extractedSkills.length >= 5) break;
    }
  }

  return {
    description: baseDesc || `${cleanJobTitle(job.title)} role at ${job.companyName} in ${job.location}.`,
    qualifications: parsedQuals.length > 0 ? parsedQuals : defaults.qualifications,
    keySkills: extractedSkills.length >= 3 ? extractedSkills : defaults.skills,
    responsibilities: parsedResp.length > 0 ? parsedResp : defaults.responsibilities,
  };
}
