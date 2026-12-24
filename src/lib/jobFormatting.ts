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

  // Hard cap to avoid overcrowding on mobile cards (max 6 words / 48 chars)
  const words = title.split(' ');
  if (words.length > 6) {
    title = words.slice(0, 6).join(' ');
  }
  if (title.length > 48) {
    const cut = title.slice(0, 48);
    const lastSpace = cut.lastIndexOf(' ');
    title = (lastSpace > 20 ? cut.slice(0, lastSpace) : cut).trim();
  }
  // Strip any dangling unclosed parenthesis created by truncation
  if ((title.match(/\(/g) || []).length > (title.match(/\)/g) || []).length) {
    title = title.replace(/\s*\([^)]*$/, '').trim();
  }
  const stripTrailing = (s: string) =>
    s
      .replace(/\s+(?:&|and|or|of|in|at|for|with|to|by|the|a|an|on)\s*$/i, '')
      .replace(/\s*[-/:,|&;.]+\s*$/g, '')
      .trim();
  title = stripTrailing(stripTrailing(title));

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
      'Degree or diploma in Nursing with active license (for Nurse roles)',
      'Care Certificate / CNA training and background check (for Care roles)',
      'Good English communication and commitment to patient safety',
    ],
    skills: ['Patient Care', 'Vital Signs', 'Infection Control', 'Teamwork', 'Record Keeping'],
    responsibilities: [
      'Provide safe, compassionate daily care or sample collection on site',
      'Monitor patient comfort and update clinical care records',
      'Work closely with nurses, doctors, and clinic support teams',
    ],
  },
  healthcare: {
    qualifications: [
      'Accredited medical, clinical, or allied health degree for the role',
      'Active professional registration or license where required',
      'Relevant clinical experience and clean background check',
    ],
    skills: ['Clinical Care', 'Infection Control', 'Documentation', 'Patient Safety', 'Communication'],
    responsibilities: [
      'Support or treat patients physically at the clinic or hospital',
      'Maintain accurate, confidential medical records',
      'Coordinate patient care plans with healthcare colleagues',
    ],
  },
  lab: {
    qualifications: [
      'Degree or diploma in Laboratory Science, Biology, Chemistry, or Phlebotomy',
      'Relevant laboratory certification where required by law',
      'Strong accuracy and commitment to lab safety protocols',
    ],
    skills: ['Sample Analysis', 'Quality Control', 'Lab Safety', 'Equipment Calibration', 'Data Logging'],
    responsibilities: [
      'Collect, prepare, and analyze samples on site using lab equipment',
      'Perform routine quality checks and maintain clean instruments',
      'Record accurate test results in laboratory information systems',
    ],
  },
  cleaning: {
    qualifications: [
      'No formal academic degree required; secondary school education helpful',
      'Ability to follow hygiene and workplace safety checklists',
      'Reliable, punctual, and physically fit for on-site shift work',
    ],
    skills: ['Sanitation', 'Safety Procedures', 'Attention to Detail', 'Time Management', 'Teamwork'],
    responsibilities: [
      'Clean and sanitize assigned rooms, floors, and communal areas',
      'Restock supplies and dispose of waste following safety rules',
      'Report hazards or maintenance issues promptly to supervisors',
    ],
  },
  warehouse: {
    qualifications: [
      'No formal degree required for general operative roles; secondary school preferred',
      'Comfortable with physical shift tasks and basic scanner/IT use',
      'Valid forklift operator license required for forklift roles',
    ],
    skills: ['Packing & Picking', 'Stock Handling', 'Safety Awareness', 'Reliability', 'Teamwork'],
    responsibilities: [
      'Pick, pack, sort, and label goods accurately for dispatch',
      'Receive deliveries and keep warehouse work areas safe and tidy',
      'Follow daily production targets and safety guidelines on site',
    ],
  },
  driving: {
    qualifications: [
      'Valid driving license matching the vehicle class (CDL/HGV/LGV for heavy trucks)',
      'Clean driving record and medical fitness check',
      'Basic route navigation and commercial driving experience preferred',
    ],
    skills: ['Safe Driving', 'Route Planning', 'Vehicle Checks', 'Time Management', 'Customer Care'],
    responsibilities: [
      'Transport goods or passengers safely to scheduled destinations',
      'Complete pre-trip and post-trip vehicle safety inspections',
      'Keep accurate delivery logs and communicate with dispatch',
    ],
  },
  hospitality: {
    qualifications: [
      'No formal degree required for entry-level kitchen, wait, or housekeeping roles',
      'Food hygiene certificate helpful for kitchen staff; culinary training for Chefs',
      'Friendly guest service attitude and flexible shift availability',
    ],
    skills: ['Food Hygiene', 'Guest Service', 'Teamwork', 'Speed & Accuracy', 'Communication'],
    responsibilities: [
      'Prepare food, serve guests, or clean and restock rooms on site',
      'Follow strict food hygiene, sanitation, and safety standards',
      'Coordinate smoothly with kitchen, reception, and housekeeping teams',
    ],
  },
  security: {
    qualifications: [
      'Secondary school certificate and clean criminal background check',
      'Valid security guard license (e.g., SIA badge / state license) where required',
      'Good observation, calm judgment, and clear reporting skills',
    ],
    skills: ['Access Control', 'Patrol & Monitoring', 'Incident Reporting', 'Calmness', 'Alertness'],
    responsibilities: [
      'Patrol premises and monitor entrances, alarms, and CCTV systems on shift',
      'Verify visitor passes and keep accurate site access logs',
      'Respond calmly to alarms, emergencies, and inquiries',
    ],
  },
  trades: {
    qualifications: [
      'Vocational trade certificate, diploma, or completed apprenticeship',
      'Relevant trade license where legally required',
      'Hands-on site safety and tool handling awareness',
    ],
    skills: ['Troubleshooting', 'Safety Standards', 'Tool Operation', 'Quality Checks', 'Teamwork'],
    responsibilities: [
      'Install, inspect, repair, or maintain physical equipment on site',
      'Read work orders or blueprints and follow safety rules',
      'Record completed tasks and material needs accurately',
    ],
  },
  construction: {
    qualifications: [
      'Construction trade card (e.g., CSCS/OSHA), apprenticeship, or civil degree',
      'Physical fitness and practical site safety knowledge',
      'Experience following project drawings and building standards',
    ],
    skills: ['Site Safety', 'Blueprint Reading', 'Equipment Use', 'Quality Control', 'Teamwork'],
    responsibilities: [
      'Perform or supervise physical construction work on the job site',
      'Follow drawings, schedules, and quality inspection checks',
      'Enforce workplace health and safety standards daily',
    ],
  },
  software: {
    qualifications: [
      'Bachelor degree in Computer Science or equivalent practical experience',
      'Proficiency in relevant programming languages, frameworks, and Git',
      'Strong debugging, testing, and collaborative problem-solving skills',
    ],
    skills: ['Software Design', 'Code Testing', 'Debugging', 'Version Control', 'Collaboration'],
    responsibilities: [
      'Design, write, test, and maintain software systems on site',
      'Review code and document technical architecture clearly',
      'Collaborate with product and engineering teams to ship features',
    ],
  },
  ai: {
    qualifications: [
      'Bachelor or advanced degree in Computer Science, Data Science, or Math',
      'Hands-on experience with Python, statistics, and ML frameworks',
      'Ability to validate model quality on real-world datasets',
    ],
    skills: ['Python', 'Machine Learning', 'Statistics', 'Data Analysis', 'Model Evaluation'],
    responsibilities: [
      'Build, test, and deploy analytical or machine learning models',
      'Clean and inspect datasets to ensure accurate model behavior',
      'Work on site with engineers and teams to solve operational problems',
    ],
  },
  cybersecurity: {
    qualifications: [
      'Degree in Cybersecurity, IT, Computer Science, or equivalent experience',
      'Security certifications (e.g., Security+, CISSP, CEH) are an advantage',
      'Understanding of network security, access controls, and audits',
    ],
    skills: ['Threat Monitoring', 'Access Controls', 'Incident Response', 'Risk Auditing', 'Compliance'],
    responsibilities: [
      'Monitor systems and networks for security vulnerabilities on site',
      'Investigate alerts and enforce strong access policies',
      'Document audits, patches, and security awareness procedures',
    ],
  },
  it: {
    qualifications: [
      'Diploma or degree in IT, Computer Systems, or equivalent experience',
      'Familiarity with hardware, networks, databases, or support ticketing',
      'Vendor certifications (CompTIA, Microsoft, Cisco, AWS) helpful',
    ],
    skills: ['Troubleshooting', 'Networking', 'User Support', 'System Admin', 'Documentation'],
    responsibilities: [
      'Install, maintain, and troubleshoot IT hardware and systems on site',
      'Resolve user support tickets and manage secure access',
      'Maintain backups, configurations, and technical documentation',
    ],
  },
  engineering: {
    qualifications: [
      'Degree or higher diploma in the relevant engineering discipline',
      'Hands-on project experience with safety and quality standards',
      'Strong analytical and technical problem-solving skills',
    ],
    skills: ['Engineering Design', 'Process Control', 'Troubleshooting', 'Safety Compliance', 'Documentation'],
    responsibilities: [
      'Design, test, and improve physical systems or processes on site',
      'Diagnose performance defects and verify safety compliance',
      'Collaborate with technicians and managers on project delivery',
    ],
  },
  accounting: {
    qualifications: [
      'Degree in Accounting, Finance, Economics, or related field',
      'Proficiency with spreadsheets and accounting/ERP software',
      'CPA, ACCA, or CFA helpful for senior or chartered roles',
    ],
    skills: ['Financial Reporting', 'Reconciliation', 'Budgeting', 'Compliance', 'Spreadsheets'],
    responsibilities: [
      'Prepare accurate financial statements, reconciliations, or budgets',
      'Ensure compliance with tax, payroll, and audit requirements',
      'Analyze costs and advise management on financial controls',
    ],
  },
  logistics: {
    qualifications: [
      'Secondary education, diploma, or degree in Supply Chain / Logistics',
      'Experience with inventory, dispatch, or ERP tracking tools',
      'Strong planning, scheduling, and supplier coordination skills',
    ],
    skills: ['Supply Chain', 'Dispatch Planning', 'Inventory Control', 'Coordination', 'Documentation'],
    responsibilities: [
      'Plan and track shipments, orders, and stock levels on site',
      'Coordinate daily with suppliers, drivers, and carriers',
      'Ensure timely fulfillment and accurate shipping records',
    ],
  },
  customer_service: {
    qualifications: [
      'High school diploma or equivalent qualification',
      'Clear spoken and written communication with strong patience',
      'Basic familiarity with CRM, POS, or support computer tools',
    ],
    skills: ['Customer Care', 'Active Listening', 'Problem Solving', 'CRM Systems', 'Communication'],
    responsibilities: [
      'Handle customer inquiries, bookings, and issues professionally',
      'Process account updates or orders accurately and promptly',
      'Log interactions and escalate complex cases to supervisors',
    ],
  },
  sales: {
    qualifications: [
      'Diploma or degree in Business, Marketing, or relevant sales experience',
      'Strong communication, negotiation, and relationship-building skills',
      'Comfort tracking targets and using basic digital tools',
    ],
    skills: ['Client Relations', 'Negotiation', 'Target Delivery', 'Presentation', 'Market Knowledge'],
    responsibilities: [
      'Promote products or services and build client relationships on site',
      'Execute sales, marketing, or merchandising activities',
      'Track performance metrics and report customer feedback',
    ],
  },
  education: {
    qualifications: [
      'Degree in Education or relevant teaching subject area',
      'Recognized teaching qualification or license where required',
      'Clean background check and clear classroom communication',
    ],
    skills: ['Lesson Planning', 'Instruction', 'Assessment', 'Mentoring', 'Classroom Management'],
    responsibilities: [
      'Plan and deliver lessons physically in the classroom or lab',
      'Assess learner progress and give constructive feedback',
      'Maintain a safe, inclusive, and focused learning environment',
    ],
  },
  manufacturing: {
    qualifications: [
      'Secondary education, vocational diploma, or relevant plant experience',
      'Understanding of production quality and safety procedures',
      'Reliable teamwork and attention to operational checklists',
    ],
    skills: ['Production Ops', 'Quality Checks', 'Safety Standards', 'Equipment Care', 'Teamwork'],
    responsibilities: [
      'Operate or supervise manufacturing processes on the plant floor',
      'Meet daily output and quality standards safely',
      'Report faults and maintain accurate shift records',
    ],
  },
  general: {
    qualifications: [
      'High school diploma or relevant qualification for the role',
      'Clear communication skills and ability to work in a team on site',
      'Updated CV showing recent work or training history',
    ],
    skills: ['Communication', 'Organization', 'Problem Solving', 'Reliability', 'Teamwork'],
    responsibilities: [
      'Carry out daily on-site tasks according to quality standards',
      'Collaborate with colleagues and supervisors on team goals',
      'Maintain accurate records and follow company procedures',
    ],
  },
};

function detectRoleBucket(job: JobRecord): keyof typeof ROLE_BRIEF_DEFAULTS {
  const cat = (job.category || '').toLowerCase();
  const hay = `${job.title} ${cat}`.toLowerCase();
  if (cat === 'nursing and caregiving' || /(nurse|nursing|caregiv|care worker|elderly|home care|midwife)/.test(hay)) return 'nursing';
  if (cat === 'healthcare and medical' || /(physician|doctor|pharmacist|therapist|clinical|occupational health|medical officer)/.test(hay)) return 'healthcare';
  if (cat === 'medical laboratory' || /(laboratory|lab |phlebotom|chemist|microbiolog|fsqa|food quality)/.test(hay)) return 'lab';
  if (cat === 'cleaning and general labour' || /(clean|janitor|sanitation|laundry|general labour|general labor)/.test(hay)) return 'cleaning';
  if (cat === 'warehouse and factory' || /(warehouse|factory|picker|packer|storekeeper|forklift)/.test(hay)) return 'warehouse';
  if (cat === 'driving' || /(driver|hgv|truck|courier|delivery|fleet)/.test(hay)) return 'driving';
  if (cat === 'hotels and restaurants' || cat === 'hospitality and tourism' || /(chef|cook|kitchen|waiter|waitress|hotel|hospitality|restaurant|barista|steward|housekeep)/.test(hay)) return 'hospitality';
  if (cat === 'security' || /(security guard|security officer|patrol|cctv|loss prevention)/.test(hay)) return 'security';
  if (cat === 'construction' || /(construction|civil engineer|site supervisor|scaffolder|quantity surveyor)/.test(hay)) return 'construction';
  if (cat === 'skilled trades' || /(electrician|plumber|welder|mechanic|carpenter|hvac|maintenance|handyman)/.test(hay)) return 'trades';
  if (cat === 'cybersecurity' || /(cybersecurity|infosec|soc analyst|appsec)/.test(hay)) return 'cybersecurity';
  if (cat === 'artificial intelligence' || /(machine learning|data scientist|data science|artificial intelligence|applied scientist)/.test(hay)) return 'ai';
  if (cat === 'software development' || /(software|developer|frontend|backend|devops|sre|qa engineer|cloud engineer)/.test(hay)) return 'software';
  if (cat === 'information technology' || /(it support|service desk|help desk|sysadmin|network engineer|data analyst|it operations)/.test(hay)) return 'it';
  if (cat === 'engineering' || /(engineer|engineering|robotics|propulsion|avionics|wastewater|waste water)/.test(hay)) return 'engineering';
  if (cat === 'finance and accounting' || /(accountant|accounting|finance|auditor|payroll|tax|compliance|regulatory|billing|collections)/.test(hay)) return 'accounting';
  if (cat === 'transport and logistics' || /(supply chain|logistics|freight|shipping|procurement|dispatch|customs)/.test(hay)) return 'logistics';
  if (cat === 'customer service' || /(customer service|customer support|client management|call center|contact center)/.test(hay)) return 'customer_service';
  if (cat === 'sales and marketing' || /(sales|marketing|account executive|account manager|business development|commercial|retail|brand|growth)/.test(hay)) return 'sales';
  if (cat === 'education' || /(teacher|tutor|lecturer|instructor|curriculum)/.test(hay)) return 'education';
  if (cat === 'manufacturing' || /(manufacturing|production|plant manager|assembly)/.test(hay)) return 'manufacturing';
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
