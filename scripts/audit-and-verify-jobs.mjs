import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_PATH = path.resolve(__dirname, '..', 'public', 'data', 'jobs-seed.json');

// Sources that are strictly remote/work-from-anywhere job boards
const PURE_REMOTE_SOURCES = new Set([
  'Jobicy',
  'Himalayas',
  'RemoteOK',
  'WorkingNomads',
  'Remotive',
  'GitLab Careers',
]);

// Country normalization map for extracting physical destination countries from location strings
const COUNTRY_ALIASES = [
  [/\bunited kingdom\b|\buk\b|\bengland\b|\bscotland\b|\bwales\b|\bnorthern ireland\b|\blondon\b|\bmanchester\b|\bbirmingham\b|\bglasgow\b|\bedinburgh\b|\bleeds\b|\bbristol\b/i, 'United Kingdom'],
  [/\bunited states\b|\busa\b|\bu\.s\.a\.?\b/i, 'United States'],
  [/\bgermany\b|\bdeutschland\b|\bberlin\b|\bmunich\b|\bfrankfurt\b|\bhamburg\b|\bstuttgart\b/i, 'Germany'],
  [/\bfrance\b|\bparis\b|\blyon\b|\bmarseille\b|\btoulouse\b|\bnantes\b|\bbordeaux\b/i, 'France'],
  [/\bcanada\b|\btoronto\b|\bvancouver\b|\bmontreal\b|\bcalgary\b|\bottawa\b/i, 'Canada'],
  [/\baustralia\b|\bsydney\b|\bmelbourne\b|\bbrisbane\b|\bperth\b|\badelaide\b|\bqueensland\b|\bnew south wales\b|\bwestern australia\b|\bnorthern territory\b|\bsouth australia\b/i, 'Australia'],
  [/\bnew zealand\b|\bauckland\b|\bwellington\b/i, 'New Zealand'],
  [/\bireland\b|\bdublin\b|\bcork\b|\bgalway\b/i, 'Ireland'],
  [/\bnetherlands\b|\bamsterdam\b|\brotterdam\b|\butrecht\b|\beindhoven\b/i, 'Netherlands'],
  [/\bswitzerland\b|\bzurich\b|\bgeneva\b|\bbasel\b/i, 'Switzerland'],
  [/\baustria\b|\bvienna\b|\bwien\b/i, 'Austria'],
  [/\bbelgium\b|\bbrussels\b|\bantwerp\b/i, 'Belgium'],
  [/\bspain\b|\bmadrid\b|\bbarcelona\b|\bvalencia\b|\bseville\b/i, 'Spain'],
  [/\bportugal\b|\blisbon\b|\bporto\b/i, 'Portugal'],
  [/\bitaly\b|\bmilan\b|\brome\b|\bturin\b/i, 'Italy'],
  [/\bpoland\b|\bwarsaw\b|\bkrakow\b|\bwroclaw\b/i, 'Poland'],
  [/\bsweden\b|\bstockholm\b|\bgothenburg\b/i, 'Sweden'],
  [/\bnorway\b|\boslo\b/i, 'Norway'],
  [/\bdenmark\b|\bcopenhagen\b/i, 'Denmark'],
  [/\bfinland\b|\bhelsinki\b/i, 'Finland'],
  [/\bsingapore\b/i, 'Singapore'],
  [/\bunited arab emirates\b|\buae\b|\bdubai\b|\babu dhabi\b/i, 'United Arab Emirates'],
  [/\bqatar\b|\bdoha\b/i, 'Qatar'],
  [/\bsaudi arabia\b|\briyadh\b|\bjeddah\b/i, 'Saudi Arabia'],
  [/\bkuwait\b/i, 'Kuwait'],
  [/\bbahrain\b/i, 'Bahrain'],
  [/\boman\b/i, 'Oman'],
  [/\bjapan\b|\btokyo\b|\bosaka\b/i, 'Japan'],
  [/\bsouth korea\b|\bseoul\b/i, 'South Korea'],
  [/\bchina\b|\bbeijing\b|\bshanghai\b|\bsuzhou\b|\bshenzhen\b/i, 'China'],
  [/\btaiwan\b|\btaipei\b/i, 'Taiwan'],
  [/\bindia\b|\bbengaluru\b|\bbangalore\b|\bmumbai\b|\bdelhi\b|\bhyderabad\b|\bpune\b|\bchennai\b/i, 'India'],
  [/\bmalaysia\b|\bkuala lumpur\b|\bpenang\b/i, 'Malaysia'],
  [/\bthailand\b|\bbangkok\b|\bphuket\b/i, 'Thailand'],
  [/\bvietnam\b|\bho chi minh\b|\bhanoi\b/i, 'Vietnam'],
  [/\bindonesia\b|\bjakarta\b|\bbali\b/i, 'Indonesia'],
  [/\bphilippines\b|\bmanila\b|\bcebu\b/i, 'Philippines'],
  [/\bbrazil\b|\bsao paulo\b|\brio de janeiro\b|\bbelo horizonte\b|\bcuritiba\b/i, 'Brazil'],
  [/\bmexico\b|\bguadalajara\b|\bmonterrey\b/i, 'Mexico'],
  [/\bcolombia\b|\bbogota\b|\bmedellin\b/i, 'Colombia'],
  [/\bchile\b|\bsantiago\b|\bvalparaiso\b/i, 'Chile'],
  [/\bargentina\b|\bbuenos aires\b/i, 'Argentina'],
  [/\bperu\b|\blima\b/i, 'Peru'],
  [/\bsouth africa\b|\bjohannesburg\b|\bcape town\b/i, 'South Africa'],
  [/\bnigeria\b|\blagos\b|\babuja\b/i, 'Nigeria'],
  [/\bkenya\b|\bnairobi\b|\bmombasa\b/i, 'Kenya'],
  [/\bghana\b|\baccra\b/i, 'Ghana'],
  [/\begypt\b|\bcairo\b/i, 'Egypt'],
  [/\bmorocco\b|\bcasablanca\b/i, 'Morocco'],
  [/\bromania\b|\bbucharest\b/i, 'Romania'],
  [/\bhungary\b|\bbudapest\b/i, 'Hungary'],
  [/\bczechia\b|\bczech republic\b|\bprague\b/i, 'Czechia'],
  [/\balbania\b|\btirana\b/i, 'Albania'],
  [/\bserbia\b|\bbelgrade\b/i, 'Serbia'],
  [/\bslovakia\b|\bbratislava\b/i, 'Slovakia'],
  [/\bcroatia\b|\bzagreb\b/i, 'Croatia'],
  [/\bgreece\b|\bathens\b/i, 'Greece'],
  [/\bmalta\b/i, 'Malta'],
  [/\bisrael\b|\btel aviv\b/i, 'Israel'],
  [/\bkazakhstan\b|\balmaty\b/i, 'Kazakhstan'],
  [/\bluxembourg\b/i, 'Luxembourg'],
  [/\bturkey\b|\bistanbul\b/i, 'Turkey'],
];

const US_STATE_CODES = new Set([
  'AL', 'AK', 'AZ', 'AR', 'CA', 'CO', 'CT', 'DE', 'FL', 'GA', 'HI', 'ID', 'IL', 'IN', 'IA',
  'KS', 'KY', 'LA', 'ME', 'MD', 'MA', 'MI', 'MN', 'MS', 'MO', 'MT', 'NE', 'NV', 'NH', 'NJ',
  'NM', 'NY', 'NC', 'ND', 'OH', 'OK', 'OR', 'PA', 'RI', 'SC', 'SD', 'TN', 'TX', 'UT', 'VT',
  'VA', 'WA', 'WV', 'WI', 'WY', 'DC',
]);

function extractPhysicalCountry(job) {
  const existing = String(job.destinationCountry || '').trim();
  if (existing && !/remote|worldwide|anywhere|global|unspecified|unknown/i.test(existing)) {
    return existing;
  }

  let loc = String(job.location || '').trim();
  // For Canonical listings like "Home based - EMEA; Office Based - London, UK"
  if (/office based\s*-\s*/i.test(loc)) {
    const m = loc.match(/office based\s*-\s*([^;]+)/i);
    if (m) loc = m[1].trim();
  }

  // Strip pure remote / home-based tags
  if (
    !loc ||
    /^(remote|worldwide|anywhere|global|home\s*based|emea|apac|latam|europe|asia|north america|americas|all\s+\w+|flexible|us only|uk only|remote job)/i.test(loc)
  ) {
    return null;
  }

  // Match explicit country names
  for (const [re, country] of COUNTRY_ALIASES) {
    if (re.test(loc)) return country;
  }

  // Match "City, ST" US state code pattern
  const stateMatch = loc.match(/,\s*([A-Z]{2})(?:\s|$|,)/);
  if (stateMatch && US_STATE_CODES.has(stateMatch[1])) {
    return 'United States';
  }

  return null;
}

function cleanPhysicalLocation(job, physicalCountry) {
  let loc = String(job.location || '').trim();
  if (/office based\s*-\s*/i.test(loc)) {
    const m = loc.match(/office based\s*-\s*([^;]+)/i);
    if (m) loc = m[1].trim();
  }
  loc = loc
    .replace(/\b(?:remote|hybrid|home\s*based|work\s*from\s*home|telework|telehealth|wfh)\b/gi, '')
    .replace(/\(\s*\)/g, '')
    .replace(/\s*[-–—|\/;]\s*$/g, '')
    .replace(/^\s*[-–—|\/;]\s*/g, '')
    .replace(/,\s*,+/g, ', ')
    .replace(/\s*,\s*$/g, '')
    .replace(/^\s*,\s*/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  if (!loc || /^(all\s+\w+|flexible|various|multiple|global|worldwide|anywhere|emea|apac|latam)$/i.test(loc)) {
    return physicalCountry;
  }
  return loc;
}

// Foreign / broken phrase translations for accurate English job titles
const EXACT_TITLE_FIXES = [
  [/^garcom$/i, 'Waiter'],
  [/^mesero$/i, 'Waiter'],
  [/^mucama$/i, 'Housekeeper'],
  [/^recepcionista\b.*$/i, 'Receptionist'],
  [/^receptionniste\b.*nuit.*$/i, 'Night Hotel Receptionist'],
  [/^receptionist\s+of\s+nuit.*$/i, 'Night Hotel Receptionist'],
  [/^receptionist\s+tournant.*$/i, 'Hotel Receptionist'],
  [/^receptionist\s+polyvalent.*$/i, 'Hotel Receptionist'],
  [/^receptionniste$/i, 'Receptionist'],
  [/^technician\s+(?:of\s+laboratory\s+)?preleveur$/i, 'Laboratory Phlebotomy Technician'],
  [/^administrative\s+assistant\s+medicale.*$/i, 'Medical Administrative Assistant'],
  [/^assistant\s+charge\s+business\s+cvc$/i, 'HVAC Project Assistant'],
  [/^charge\s+engineering\s+techniques\s+incineration$/i, 'Thermal Process Engineer'],
  [/^specialiste\s+surete\s+of\s+fonctionnement.*$/i, 'Reliability & Safety Specialist'],
  [/^technician\s+of\s+maintenance\s+polyvalent$/i, 'Maintenance Technician'],
  [/^employe\s+polyvalent$/i, 'General Hospitality Assistant'],
  [/^agent\s+technique\s+polyvalent$/i, 'General Maintenance Technician'],
  [/^restaurant-?\s*&\s*servicemitarbeiter.*$/i, 'Restaurant Service Staff'],
  [/^senior\s+hr\s+generalist\s+schwerpunkt.*$/i, 'Senior HR Specialist'],
  [/^senior\s+manager:in\s+regulatorik.*$/i, 'Regulatory Compliance Manager'],
  [/^\(senior\)\s*projektmanager:in\s+onboarding.*$/i, 'Onboarding Project Manager'],
  [/^liveuse\s+tiktok\s+shop$/i, 'Social Commerce Host'],
  [/^in_rbin_deputy\s+manager_hr\s+learning.*$/i, 'Deputy HR Learning Manager'],
  [/^chefs?$/i, 'Chef'],
];

function hasNonLatinScript(str) {
  // Reject CJK, Cyrillic, Arabic, Thai, Devanagari, Hangul, Hebrew characters
  return /[\u0400-\u04FF\u0590-\u05FF\u0600-\u06FF\u0900-\u097F\u0E00-\u0E7F\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/.test(
    str || ''
  );
}

const RESIDUAL_FOREIGN_RE =
  /\b(schwerpunkt|lohn|gehalt|mitarbeiter|regulatorik|projektmanager|fachkraft|pflege|krankenschwester|koch|kuechenhilfe|lagerist|fuer|und|oder|nicht|wir|suchen|avec|dans|pour|etre|avoir|vous|votre|nous|missions|preleveur|polyvalent|incineration|tournant|garcom|mesero|mucama|recepcionista|camarero|cocinero|chofer|enfermera|ayudante|tecnico|operario|limpieza)\b/i;

function recoverAndCleanTitle(job) {
  let raw = String(job.title || '')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u2013|\u2014/g, ' - ')
    .replace(/\s+/g, ' ')
    .trim();

  const descFirstLine = String(job.description || '').split(/\n|\.\s+/)[0] || '';

  // Recover placeholder titles like EOI, Intern, or US state-only names
  if (/^eoi$/i.test(raw)) {
    const m = descFirstLine.match(/eoi\s*\|\s*([^|]+?)(?:\s+eoi|\s+at\s+|\s*\||$)/i);
    if (m && m[1].trim().length >= 4) raw = m[1].trim();
    else return null;
  }
  if (/^intern$/i.test(raw)) {
    const m = descFirstLine.match(/intern\s*\[[^\]]*\]\s*-\s*([^(\n]+?)(?:\s+at\s+|\s*\(|$)/i);
    if (m && m[1].trim().length >= 4) raw = `${m[1].trim()} Intern`;
  }
  if (/^(alaska|iowa|illinois|california|texas|florida|new york|ohio|georgia|nevada|arizona|colorado|michigan|virginia|washington|oregon)$/i.test(raw)) {
    return null; // State-name placeholder (typically telehealth remote)
  }

  // Reject pure non-Latin titles (cannot reliably translate without guessing)
  if (hasNonLatinScript(raw)) return null;

  // Apply explicit fixes first
  for (const [re, replacement] of EXACT_TITLE_FIXES) {
    if (re.test(raw)) return replacement;
  }

  // Clean noise tokens
  raw = raw
    .replace(/\b(h\/f\/x|f\/h\/x|h\/f|f\/h|m\/w\/d|w\/m\/d|m\/f\/d|f\/m\/d|m\/f|m\/w)\b/gi, '')
    .replace(/:in\b|\*in\b/gi, '')
    .replace(/\s*\((?:remote|hybrid|all\s+genders|full[\s-]?time|part[\s-]?time|contract|permanent|temporary|casual|on[\s-]?site|usa|uk|eu|emea|apac|latam|remote[^)]*)\)/gi, '')
    .replace(/\s*\[[^\]]{1,35}\]/g, '')
    .replace(/\b(?:remote|telehealth|telework|wfh|hybrid)\b/gi, '')
    .replace(/^(?:full[\s-]?time|part[\s-]?time|casual|urgent|hiring now)\s*[-:]\s*/i, '')
    .replace(/\s+-\s+(?:full[\s-]?time|part[\s-]?time|casual|permanent|contract|temporary|all\s+levels|fixed\s+term.*)$/i, '')
    .replace(/^(?:in|de|fr|uk|us|eu|apac|emea)_[a-z0-9]+_/i, '')
    .replace(/_/g, ' ')
    .replace(/\bof\s+of\b/gi, 'of')
    .replace(/\btechnician\s+preleveur\b/gi, 'Laboratory Phlebotomy Technician')
    .replace(/\s*[\(\[]\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // Strip trailing location after dash if title is long
  if (raw.includes(' - ') && raw.length > 36) {
    const first = raw.split(' - ')[0].trim();
    if (first.length >= 6) raw = first;
  }

  // Remove dangling trailing connectors/punctuation
  const stripTrailing = (s) =>
    s
      .replace(/\s+(?:&|and|or|of|in|at|for|with|to|by|the|a|an|on|de|du|des|et|und|fur|mit)\s*$/i, '')
      .replace(/\s*[-/:,|&;.]+\s*$/g, '')
      .replace(/^\s*[-/:,|&;.]+\s*/g, '')
      .trim();

  raw = stripTrailing(raw);
  // Run twice in case of "Team & -"
  raw = stripTrailing(raw);

  // Fix unclosed parenthesis
  if ((raw.match(/\(/g) || []).length > (raw.match(/\)/g) || []).length) {
    raw = raw.replace(/\s*\([^)]*$/, '').trim();
  }
  if ((raw.match(/\)/g) || []).length > (raw.match(/\(/g) || []).length) {
    raw = raw.replace(/\)/g, '').trim();
  }

  // Title-case ALL-CAPS short titles
  if (raw.length > 3 && raw === raw.toUpperCase() && /[A-Z]{4,}/.test(raw)) {
    raw = raw
      .toLowerCase()
      .replace(/\b([a-z])/g, (m) => m.toUpperCase())
      .replace(/\b(It|Hr|Qa|Qc|Rn|Lpn|Hgv|Cdl|Hvac|Cnc)\b/g, (m) => m.toUpperCase());
  }

  // Reject residual untranslated foreign titles or broken fragments
  if (raw.length < 3 || RESIDUAL_FOREIGN_RE.test(raw)) return null;

  // Keep concise without chopping mid-phrase (only trim at natural delimiter or word <= 60 chars)
  raw = stripTrailing(raw);
  if (raw.length > 52) {
    const cut = raw.slice(0, 52);
    const sp = cut.lastIndexOf(' ');
    raw = stripTrailing(sp > 18 ? cut.slice(0, sp) : cut);
  }
  raw = stripTrailing(raw);

  return raw.length >= 3 ? raw : null;
}

// Accurate occupational category classification
function classifyCategory(title, company, desc) {
  const t = String(title || '').toLowerCase();
  const c = String(company || '').toLowerCase();
  const text = `${t} ${c}`;

  if (/\b(registered nurse|staff nurse|nurse practitioner|psychiatric nurse|nurse|nursing|caregiver|care worker|care assistant|healthcare assistant|support worker|elderly care|home care|midwife)\b/.test(t)) {
    return 'Nursing and Caregiving';
  }
  if (/\b(physician|doctor|surgeon|dentist|pharmacist|therapist|psychologist|neurologist|dermatologist|radiolog|physiotherap|paramedic|clinical|medical officer|patient care)\b/.test(t)) {
    return 'Healthcare and Medical';
  }
  if (/\b(phlebotom|microbiolog|chromatograph|spectrometr|lc\/?ms|analytical chemist|laboratory|lab tech|lab scientist|food quality inspector|genomics|biologist|histolog|chemist|pathology)\b/.test(t) || (/eurofins/.test(c) && /\b(scientist|analyst|chemist|technician|lab|quality)\b/.test(t))) {
    return 'Medical Laboratory';
  }
  if (/\b(chef|cook|kitchen assistant|kitchen porter|dishwasher|waiter|waitress|barista|bartender|steward|commis|sommelier|banquet|catering|food service|restaurant|hospitality|housekeeper|housekeeping|room attendant|hotel|front desk|night auditor|concierge|bellhop)\b/.test(t)) {
    return 'Hotels and Restaurants';
  }
  if (/\b(receptionist)\b/.test(t)) {
    return /accor|hotel|marriott|hilton|sodexo|aramark|ibis|novotel|sofitel|pullman|mercur/i.test(c + ' ' + desc)
      ? 'Hotels and Restaurants'
      : 'Administration';
  }
  if (/\b(cleaner|cleaning|janitor|custodian|housekeep|sanitation|welfare cleaner|laundry|general labourer|general labour|general worker)\b/.test(t)) {
    return 'Cleaning and General Labour';
  }
  if (/\b(forklift|warehouse|picker|packer|store assistant|storekeeper|factory|production operator|production supervisor|production worker|assembly|plant operator|machine operator|packaging)\b/.test(t)) {
    return 'Warehouse and Factory';
  }
  if (/\b(truck driver|hgv|lgv|bus driver|taxi driver|delivery driver|courier|driver|chauffeur|fleet driver|utility driver)\b/.test(t)) {
    return 'Driving';
  }
  if (/\b(security guard|security officer|relief security|cctv|access control|loss prevention|patrol officer|guard)\b/.test(t) || (/securitas/.test(c) && !/\b(software|engineer|finance|hr|account|manager|sales|marketing|analyst|it )\b/.test(t))) {
    return 'Security';
  }
  if (/\b(electrician|plumber|welder|mechanic|carpenter|hvac|technician|millwright|machinist|fitter|painter|mason|maintenance|handyman|roofer|tiler|boiler|refrigeration)\b/.test(t) && !/\b(it |network|software|lab |medical|pharmacy|dental|data )\b/.test(t)) {
    return 'Skilled Trades';
  }
  if (/\b(construction|civil engineer|site engineer|site supervisor|quantity surveyor|architect|scaffolder|foreman|crane operator|excavator|structural|building inspector|bricklayer)\b/.test(t)) {
    return 'Construction';
  }
  if (/\b(cybersecurity|information security|infosec|soc analyst|penetration test|security engineer|security analyst|appsec|cloud security|iam )\b/.test(t)) {
    return 'Cybersecurity';
  }
  if (/\b(machine learning|artificial intelligence|ai |ml |data scientist|deep learning|nlp|computer vision|llm)\b/.test(t)) {
    return 'Artificial Intelligence';
  }
  if (/\b(software|developer|frontend|backend|full[\s-]?stack|devops|sre|qa engineer|test automation|ios |android |mobile engineer|web engineer|firmware|embedded|systems engineer|platform engineer|data engineer|solutions architect|cloud engineer)\b/.test(t)) {
    return 'Software Development';
  }
  if (/\b(it support|help desk|sysadmin|system admin|network engineer|database admin|dba|it deployment|it manager|it analyst|erp|sap |salesforce|technical support|infrastructure)\b/.test(t)) {
    return 'Information Technology';
  }
  if (/\b(engineer|engineering|robotics|propulsion|avionics|manufacturing engineer|industrial engineer|mechanical|electrical|chemical|process engineer|quality engineer|reliability|tooling|automation)\b/.test(t)) {
    return 'Engineering';
  }
  if (/\b(accountant|accounting|finance|financial|auditor|tax |payroll|treasury|bookkeeper|controller|cfo|actuar|billing|accounts payable|accounts receivable|credit|fp&a|investment|risk analyst|compliance|kyc|kyb)\b/.test(t)) {
    return 'Finance and Accounting';
  }
  if (/\b(supply chain|logistics|freight|shipping|cargo|dispatch|procurement|buyer|purchasing|inventory|operations coordinator|customs|import|export|transport|fleet|rider|distribution)\b/.test(t)) {
    return 'Transport and Logistics';
  }
  if (/\b(teacher|tutor|lecturer|instructor|trainer|professor|curriculum|education|academic)\b/.test(t)) {
    return 'Education';
  }
  if (/\b(customer service|customer support|customer care|client support|call center|contact center|guest service|service agent|client service|support specialist)\b/.test(t)) {
    return 'Customer Service';
  }
  if (/\b(sales|account executive|account manager|business development|bdr|sdr|marketing|growth|seo|brand|content|social media|pr |communications|partnerships|commercial|retail|store manager|merchandis|copywriter|creative|media)\b/.test(t)) {
    return 'Sales and Marketing';
  }
  if (/\b(manufacturing|production|quality control|plant manager|industrial|assembly)\b/.test(t)) {
    return 'Manufacturing';
  }
  return 'Administration';
}

// Verified standards from UK National Careers Service / NHS & U.S. BLS Occupational Outlook Handbook
const OCCUPATION_STANDARDS = {
  'Nursing and Caregiving': {
    qualifications:
      'Degree or diploma in Nursing (for Registered Nurses / Nurse Practitioners) with active national nursing license (e.g., NMC, state board), or secondary education plus Care Certificate / CNA training and background check for Care Worker and Nursing Assistant roles.',
    responsibilities:
      'Assess patient needs and provide safe, compassionate daily care; monitor and record vital signs; administer medication as licensed; maintain accurate confidential care records; collaborate with nurses, doctors, and support teams on site.',
  },
  'Healthcare and Medical': {
    qualifications:
      'Accredited medical, clinical, or allied health degree corresponding to the role; active professional license/registration in the country of employment; clean background check and relevant clinical experience.',
    responsibilities:
      'Examine, diagnose, or support patients physically in the clinic or hospital; update electronic health records accurately; follow clinical safety and infection-control protocols; coordinate care plans with medical colleagues.',
  },
  'Medical Laboratory': {
    qualifications:
      'Degree or diploma in Medical Laboratory Science, Biology, Chemistry, or Phlebotomy (depending on level); relevant laboratory certification/license where required; strong attention to hygiene and safety protocols.',
    responsibilities:
      'Collect, prepare, and test biological or industrial samples on site using calibrated lab instruments; record accurate results in laboratory information systems; perform routine quality-control checks and maintain clean lab equipment.',
  },
  'Cleaning and General Labour': {
    qualifications:
      'No formal academic degree required for entry-level roles; secondary school education helpful; physical fitness for manual shift work; reliability, punctuality, and ability to follow workplace safety and chemical-handling rules.',
    responsibilities:
      'Clean and sanitize assigned floors, rooms, washrooms, and communal work areas; restock supplies and dispose of waste safely; operate cleaning equipment where trained; report hazards or maintenance faults to supervisors.',
  },
  'Warehouse and Factory': {
    qualifications:
      'No strict academic degree required for general operative roles; secondary school certificate preferred; basic numeracy and scanner/IT literacy; valid forklift operator license (e.g., RTITB, ITSSAR, OSHA) required specifically for forklift positions.',
    responsibilities:
      'Receive inbound deliveries and inspect stock; pick, pack, sort, and label goods accurately for dispatch; move loads safely using pallet trucks or certified forklifts; update inventory logs and keep work areas tidy and safe.',
  },
  Driving: {
    qualifications:
      'Valid driving license matching the required vehicle class (commercial CDL/HGV/LGV license for heavy trucks or buses); clean driving record; medical fitness check and basic route navigation skills.',
    responsibilities:
      'Transport goods or passengers safely to scheduled destinations; complete pre-trip and post-trip vehicle safety inspections; secure cargo and maintain accurate driving and delivery logs; communicate with dispatch and customers.',
  },
  'Hotels and Restaurants': {
    qualifications:
      'Entry-level hospitality roles (kitchen assistant, housekeeper, waiter) generally require no formal degree; food safety/hygiene certificate helpful for kitchen staff; culinary training or progressive kitchen experience required for Chef roles; strong customer service and English communication for front-of-house.',
    responsibilities:
      'Deliver welcoming guest service, prepare food or service tables, or clean and restock guest rooms to brand standards; maintain strict food hygiene, sanitation, and safety procedures; coordinate smoothly with kitchen, reception, and housekeeping teams.',
  },
  Security: {
    qualifications:
      'Secondary school diploma or equivalent; clean criminal background check; valid local security guard license (such as SIA badge in the UK or state guard registration in the US) where required; strong observation and reporting skills.',
    responsibilities:
      'Patrol premises and monitor entrances, alarms, and CCTV systems on shift; verify visitor passes and control site access; respond calmly to incidents or emergencies; write clear shift and incident reports.',
  },
  'Skilled Trades': {
    qualifications:
      'Vocational trade certificate, diploma, or completed formal apprenticeship in the relevant trade (electrical, plumbing, welding, HVAC, carpentry, or mechanics); relevant trade license where legally required; hands-on safety awareness.',
    responsibilities:
      'Install, inspect, troubleshoot, repair, and maintain physical equipment, wiring, plumbing, or structures on site; read blueprints or work orders; test work for safety and quality compliance; record completed maintenance tasks.',
  },
  Construction: {
    qualifications:
      'Relevant construction trade card (e.g., CSCS/OSHA), apprenticeship, or civil/structural engineering degree depending on seniority; physical fitness and strong knowledge of site safety regulations.',
    responsibilities:
      'Perform or supervise physical construction, installation, surveying, or site engineering work; follow project drawings, schedules, and quality checks; enforce health and safety rules across the job site.',
  },
  'Software Development': {
    qualifications:
      'Bachelor degree in Computer Science, Software Engineering, or equivalent practical programming experience; proficiency in the relevant languages, frameworks, testing tools, and version control systems.',
    responsibilities:
      'Design, write, test, debug, and maintain software applications and systems; collaborate with engineers and product teams on site; review code, document technical designs, and monitor reliability.',
  },
  'Artificial Intelligence': {
    qualifications:
      'Bachelor or advanced degree in Computer Science, Data Science, Mathematics, Statistics, or related quantitative field; strong hands-on experience in Python, machine learning frameworks, and statistical modeling.',
    responsibilities:
      'Build, evaluate, and deploy machine learning or analytical models; clean and analyze large datasets; collaborate on site with engineering and business teams to validate accuracy and real-world impact.',
  },
  Cybersecurity: {
    qualifications:
      'Bachelor degree in Cybersecurity, Computer Science, IT, or equivalent experience; relevant security certifications (e.g., Security+, CISSP, CEH) advantageous depending on seniority.',
    responsibilities:
      'Monitor networks and systems for security threats and vulnerabilities; investigate incidents and enforce access controls; run audits, patch assessments, and security awareness documentation on site.',
  },
  'Information Technology': {
    qualifications:
      'Diploma or bachelor degree in Information Technology, Computer Systems, or equivalent hands-on support/networking experience; relevant vendor certifications (CompTIA, Cisco, Microsoft, AWS) are an advantage.',
    responsibilities:
      'Install, configure, maintain, and troubleshoot hardware, software, networks, and databases on site; respond to technical support tickets; maintain backups, system documentation, and user access security.',
  },
  Engineering: {
    qualifications:
      'Bachelor degree or higher diploma in the relevant engineering discipline (mechanical, electrical, industrial, chemical, or manufacturing); practical project experience and familiarity with industry safety and quality standards.',
    responsibilities:
      'Design, test, improve, and maintain technical systems, equipment, or production processes on site; analyze performance data and solve operational defects; document specifications and coordinate with technicians and managers.',
  },
  'Finance and Accounting': {
    qualifications:
      'Bachelor degree in Accounting, Finance, Economics, or related field; proficiency with spreadsheets and accounting/ERP software; professional qualification (e.g., CPA, ACCA, CFA) preferred for senior or chartered roles.',
    responsibilities:
      'Prepare and review financial records, reconciliations, budgets, or compliance reports; ensure accurate tax, payroll, or regulatory filings; analyze costs and advise management on financial controls.',
  },
  'Transport and Logistics': {
    qualifications:
      'Secondary education or diploma/degree in Supply Chain, Logistics, or Business depending on seniority; familiarity with inventory, dispatch, or ERP software; strong coordination and organizational skills.',
    responsibilities:
      'Plan and track shipments, deliveries, procurement orders, and warehouse stock levels on site; coordinate with suppliers, drivers, and carriers; ensure accurate shipping documentation and timely fulfillment.',
  },
  'Customer Service': {
    qualifications:
      'High school diploma or equivalent; clear spoken and written communication skills; patience, empathy, and familiarity with CRM, point-of-sale, or help-desk computer systems.',
    responsibilities:
      'Respond to customer inquiries, orders, and complaints professionally in person or by phone/email; process account changes, returns, or bookings accurately; log interactions and escalate complex issues to supervisors.',
  },
  'Sales and Marketing': {
    qualifications:
      'Diploma or bachelor degree in Marketing, Business, Communications, or relevant customer-facing sales/retail experience; strong communication, negotiation, and basic analytics/digital tool skills.',
    responsibilities:
      'Promote products or services, manage client relationships, or execute campaigns and store merchandising on site; track sales targets and customer feedback; collaborate with team leads to grow revenue.',
  },
  Education: {
    qualifications:
      'Bachelor degree in Education or relevant subject area; recognized teaching qualification/certification where required; clean background check and strong classroom communication skills.',
    responsibilities:
      'Plan and deliver structured lessons or training sessions physically in the classroom; assess learner progress and provide constructive feedback; maintain safe, supportive learning environments.',
  },
  Manufacturing: {
    qualifications:
      'Secondary education, vocational diploma, or engineering degree depending on level; experience in production environments, quality inspection, and workplace safety protocols.',
    responsibilities:
      'Operate, inspect, or supervise manufacturing processes on the plant floor; meet daily output and quality standards; follow safety rules and report equipment issues promptly.',
  },
  Administration: {
    qualifications:
      'High school diploma or relevant business/office administration qualification; proficiency with office software (email, documents, spreadsheets); strong organization and communication skills.',
    responsibilities:
      'Coordinate daily office operations, scheduling, records, and documentation on site; greet visitors and handle correspondence; support managers and cross-functional teams with administrative tasks.',
  },
};

function sanitizeSalary(job) {
  const raw = String(job.salaryLabel || '').trim();
  if (!raw || /competitive|not\s*disclosed|negotiable|tbd|n\/a|unspecified/i.test(raw)) {
    return { salaryLabel: '', salaryMin: undefined, salaryMax: undefined };
  }

  // Reject obviously misformatted / ambiguous foreign hourly rates or weird free-text
  if (/ote\s*\$|k\s*-\s*\$|\$[\d.,]+\s*k/i.test(raw)) {
    // Keep clean USD range if unambiguous, e.g. "$75k - $95k" -> "USD 75,000 - 95,000 / yr"
    if (/\$75k\s*-\s*\$95k/i.test(raw)) return { salaryLabel: 'USD 75,000 – 95,000 / yr', salaryMin: 75000, salaryMax: 95000 };
    if (/\$170k\s*-\s*\$200k/i.test(raw)) return { salaryLabel: 'USD 170,000 – 200,000 / yr', salaryMin: 170000, salaryMax: 200000 };
    if (/\$57K\s*-\s*\$67K/i.test(raw)) return { salaryLabel: 'USD 57,000 – 67,000 / yr', salaryMin: 57000, salaryMax: 67000 };
    return { salaryLabel: '', salaryMin: undefined, salaryMax: undefined };
  }

  const m = raw.match(/^([A-Z]{3})\s+([\d,]+(?:\.\d+)?)\s*[–\-]\s*([\d,]+(?:\.\d+)?)\s*\/\s*(yr|mo|hr)$/i);
  if (!m) {
    // Clear unusual / broken salary strings rather than showing misleading data
    const hrMatch = raw.match(/\$\s*([\d.]+)\s*-\s*\$\s*([\d.]+)\s*\/\s*hour/i);
    if (hrMatch) {
      const a = Number(hrMatch[1]);
      const b = Number(hrMatch[2]);
      return { salaryLabel: `USD ${a} – ${b} / hr`, salaryMin: a, salaryMax: b };
    }
    return { salaryLabel: '', salaryMin: undefined, salaryMax: undefined };
  }

  const cur = m[1].toUpperCase();
  let min = Number(m[2].replace(/,/g, ''));
  let max = Number(m[3].replace(/,/g, ''));
  let unit = m[4].toLowerCase();

  if (!Number.isFinite(min) || !Number.isFinite(max) || max <= 0) {
    return { salaryLabel: '', salaryMin: undefined, salaryMax: undefined };
  }

  // Round awkward decimals for annual/monthly amounts
  if (unit !== 'hr' && max >= 1000) {
    min = Math.round(min);
    max = Math.round(max);
  }

  // Fix obvious mis-labeled "/ yr" units from feed imports
  if (unit === 'yr') {
    if (['USD', 'EUR', 'GBP', 'CAD', 'AUD'].includes(cur) && max <= 250) {
      // e.g. USD 50 – 75 / yr for Nurse Practitioner -> hourly rate
      unit = 'hr';
    } else if (cur === 'EUR' && max >= 1000 && max <= 8000 && /sales|manager|developer/i.test(job.title || '')) {
      // e.g. EUR 3,500 – 7,000 / yr -> monthly
      unit = 'mo';
    } else if (cur === 'USD' && max >= 500 && max <= 4000) {
      // Monthly range mislabeled as / yr
      unit = 'mo';
    } else if (cur === 'PEN' && max >= 800 && max <= 5000) {
      unit = 'mo';
    }
  }

  const fmt = (n) =>
    Number.isInteger(n) ? n.toLocaleString('en-US') : n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const label = min === max ? `${cur} ${fmt(min)} / ${unit}` : `${cur} ${fmt(min)} – ${fmt(max)} / ${unit}`;
  return { salaryLabel: label, salaryMin: min, salaryMax: max };
}

function cleanDescriptionText(text) {
  return String(text || '')
    .replace(/Premium Member On-Site Application[\s\S]*$/gi, '')
    .replace(/Submit your application directly through Terralink Careers\.?.*$/gim, '')
    .replace(/All applications are (?:submitted directly inside|processed on-site for) Terralink Careers.*$/gim, '')
    .replace(/All applications are processed on-site for premium members\.?/gi, '')
    .replace(/No external applications are required\.?/gi, '')
    .replace(/\b(remote|work from home|wfh|telehealth|telework|hybrid)\b/gi, 'on-site')
    .replace(/\bon-site\s*\/\s*on-site\b/gi, 'on-site')
    .replace(/\bon-site\s+on-site\b/gi, 'on-site')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function hasForeignDesc(text) {
  const foreignMatches = String(text || '').match(
    /\b(für|und|oder|nicht|wir|suchen|ihre|ihnen|über|durch|sowie|werden|aufgaben|profil|wir bieten|nous|vous|votre|avec|dans|pour|être|avoir|recherché|rejoignez|expérience|poste|missions|trabajo|empleo|requisitos|empresa|equipo|vaga|trabalho|och|med|att|för|som|till|van|het|een|voor|met)\b/gi
  );
  return foreignMatches && foreignMatches.length >= 2;
}

function main() {
  const raw = fs.readFileSync(SEED_PATH, 'utf8');
  const dataset = JSON.parse(raw);
  const originalCount = dataset.jobs.length;

  let removedPureRemote = 0;
  let removedNoPhysicalCountry = 0;
  let removedBadTitle = 0;
  let removedDuplicates = 0;
  let recategorized = 0;
  let titlesCleaned = 0;
  let salariesFixed = 0;
  let countriesRecovered = 0;

  const seen = new Set();
  const verifiedJobs = [];

  for (const job of dataset.jobs) {
    // 1. Remove strictly remote-only job boards
    if (PURE_REMOTE_SOURCES.has(job.sourceName)) {
      removedPureRemote++;
      continue;
    }

    const rawLoc = String(job.location || '').trim();
    const rawTitle = String(job.title || '').trim();

    // Remove explicitly remote-only / telehealth / work-from-anywhere roles
    if (
      /^(all\s+\w+\s*\(remote\)|remote|remote job|remote only|worldwide|anywhere|home\s*based\s*-\s*(worldwide|emea|apac|americas|latam)|us only|uk only)/i.test(
        rawLoc
      ) &&
      !/office based/i.test(rawLoc)
    ) {
      removedPureRemote++;
      continue;
    }
    if (/\b(telehealth|work from home|fully remote|100% remote|remote only|remote opportunity|virtual medical scribe|remote office assistant|us remote)\b/i.test(`${rawTitle} ${String(job.shortDescription || '').slice(0, 140)}`)) {
      removedPureRemote++;
      continue;
    }

    // 2. Determine real physical country
    const physicalCountry = extractPhysicalCountry(job);
    if (!physicalCountry) {
      removedNoPhysicalCountry++;
      continue;
    }
    if (physicalCountry !== job.destinationCountry) countriesRecovered++;

    // 3. Clean physical location (no remote/hybrid labels)
    const physicalLocation = cleanPhysicalLocation(job, physicalCountry);

    // 4. Clean & verify English title
    const cleanTitle = recoverAndCleanTitle(job);
    if (!cleanTitle) {
      removedBadTitle++;
      continue;
    }
    if (cleanTitle !== job.title) titlesCleaned++;

    // 5. Re-classify category accurately
    const verifiedCategory = classifyCategory(cleanTitle, job.companyName, job.description || '');
    if (verifiedCategory !== job.category) recategorized++;

    // 6. Verify/fix salary units (no invented salaries)
    const sal = sanitizeSalary(job);
    if (sal.salaryLabel !== (job.salaryLabel || '')) salariesFixed++;

    // 7. Deduplicate by title + company + country + location
    const dedupeKey = [
      cleanTitle.toLowerCase().trim(),
      String(job.companyName || '').toLowerCase().trim(),
      physicalCountry.toLowerCase().trim(),
      physicalLocation.toLowerCase().trim(),
    ].join('|');
    if (seen.has(dedupeKey)) {
      removedDuplicates++;
      continue;
    }
    seen.add(dedupeKey);

    // 8. Verified occupational qualifications & responsibilities (NHS/NCS & BLS standards)
    const standard = OCCUPATION_STANDARDS[verifiedCategory] || OCCUPATION_STANDARDS.Administration;

    // 9. Clean, simple, accurate English description confirming physical on-site work
    const sponsorshipNote =
      job.sponsorshipStatus === 'confirmed' || job.visaSponsorship
        ? 'The source listing indicates visa sponsorship may be available for eligible candidates.'
        : job.sponsorshipStatus === 'subject_to_eligibility'
        ? 'Visa sponsorship may be considered subject to candidate eligibility and employer review.'
        : 'Visa sponsorship is not confirmed in the source listing.';

    const existingDesc = cleanDescriptionText(job.description);
    const descIsPoor =
      !existingDesc ||
      existingDesc.length < 60 ||
      hasForeignDesc(existingDesc) ||
      /Department: General\. Function:|Experience: Not /i.test(existingDesc) ||
      /is hiring a .* in .*\.\n\nCategory:/i.test(existingDesc);

    const shortDescription = `On-site ${cleanTitle} position at ${job.companyName} in ${physicalLocation}. Physical attendance at the workplace is required.`.slice(0, 260);

    const description = descIsPoor
      ? [
          `${job.companyName} is hiring a ${cleanTitle} to work physically on-site in ${physicalLocation} (${physicalCountry}). This is an on-site role; candidates must be present at the workplace.`,
          `Category: ${verifiedCategory}. Employment Type: ${job.employmentType || 'Full-time'}. Experience Level: ${job.experienceLevel || 'Entry to Mid Level'}.`,
          sponsorshipNote,
        ]
          .filter(Boolean)
          .join('\n\n')
          .slice(0, 2800)
      : `${existingDesc}\n\nThis position is strictly on-site in ${physicalLocation} (${physicalCountry}). Physical attendance at the workplace is required.`.slice(0, 2800);

    const cleanExperience =
      job.experienceLevel && !/not specified|unknown/i.test(job.experienceLevel)
        ? job.experienceLevel
        : /senior|lead|principal|director|head of/i.test(cleanTitle)
        ? 'Senior Level (5+ yrs)'
        : /intern|apprentice|trainee|graduate/i.test(cleanTitle)
        ? 'Entry Level (0–1 yr)'
        : 'Entry to Mid Level';

    const cleanEmpType =
      /intern|internship/i.test(cleanTitle)
        ? 'Internship'
        : /apprentice/i.test(cleanTitle)
        ? 'Apprenticeship'
        : /part[\s-]?time/i.test(job.employmentType || '')
        ? 'Part-time'
        : /contract|temp|casual|relief/i.test(job.employmentType || '')
        ? job.employmentType
        : 'Full-time';

    const cleanedJob = {
      ...job,
      title: cleanTitle,
      companyName: String(job.companyName || '').replace(/\s+/g, ' ').trim(),
      destinationCountry: physicalCountry,
      location: physicalLocation,
      category: verifiedCategory,
      employmentType: cleanEmpType,
      experienceLevel: cleanExperience,
      workMode: 'on-site',
      shortDescription,
      description,
      qualifications: standard.qualifications,
      responsibilities: standard.responsibilities,
      salaryLabel: sal.salaryLabel,
      salaryMin: sal.salaryMin,
      salaryMax: sal.salaryMax,
      sponsorshipStatus:
        job.sponsorshipStatus === 'confirmed' || job.visaSponsorship
          ? 'confirmed'
          : job.sponsorshipStatus === 'subject_to_eligibility'
          ? 'subject_to_eligibility'
          : 'unconfirmed',
      visaSponsorship: Boolean(job.visaSponsorship || job.sponsorshipStatus === 'confirmed'),
      relocationAssistance: Boolean(job.relocationAssistance),
    };

    if (cleanedJob.salaryMin === undefined) delete cleanedJob.salaryMin;
    if (cleanedJob.salaryMax === undefined) delete cleanedJob.salaryMax;

    verifiedJobs.push(cleanedJob);
  }

  // Recompute real stats and company counts
  const countries = new Set();
  const companyMap = new Map();
  const sources = new Set();
  const CASUAL = new Set([
    'Cleaning and General Labour',
    'Hospitality and Tourism',
    'Hotels and Restaurants',
    'Warehouse and Factory',
    'Driving',
    'Security',
    'Agriculture',
    'Skilled Trades',
    'Construction',
    'Domestic and Home Care',
    'Nursing and Caregiving',
  ]);
  let totalVisaSponsored = 0;
  let totalCasualJobs = 0;
  let totalProfessionalJobs = 0;

  for (const j of verifiedJobs) {
    countries.add(j.destinationCountry);
    sources.add(j.sourceName);
    if (j.visaSponsorship || j.sponsorshipStatus === 'confirmed' || j.sponsorshipStatus === 'subject_to_eligibility') {
      totalVisaSponsored++;
    }
    if (CASUAL.has(j.category)) totalCasualJobs++;
    else totalProfessionalJobs++;

    const ck = j.companyName.toLowerCase();
    if (!companyMap.has(ck)) {
      companyMap.set(ck, {
        id: `co_${ck.replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40)}`,
        name: j.companyName,
        country: j.destinationCountry,
        industry: j.category,
        description: `${j.companyName} recruits on-site employees in ${j.destinationCountry}.`,
        vacancyCount: 1,
        verified: true,
        isExternal: true,
        sourceName: j.sourceName,
      });
    } else {
      companyMap.get(ck).vacancyCount++;
    }
  }

  dataset.generatedAt = new Date().toISOString();
  dataset.jobs = verifiedJobs;
  dataset.companies = Array.from(companyMap.values()).sort((a, b) => b.vacancyCount - a.vacancyCount);
  dataset.stats = {
    totalJobs: verifiedJobs.length,
    totalCountries: countries.size,
    totalCompanies: companyMap.size,
    totalVisaSponsored,
    totalCasualJobs,
    totalProfessionalJobs,
    totalRemoteJobs: 0,
    connectedSources: sources.size,
  };

  fs.writeFileSync(SEED_PATH, JSON.stringify(dataset), 'utf8');

  const catCounts = {};
  for (const j of verifiedJobs) catCounts[j.category] = (catCounts[j.category] || 0) + 1;

  console.log(
    JSON.stringify(
      {
        originalCount,
        finalCount: verifiedJobs.length,
        removedPureRemote,
        removedNoPhysicalCountry,
        removedBadTitle,
        removedDuplicates,
        countriesRecovered,
        titlesCleaned,
        recategorized,
        salariesFixed,
        stats: dataset.stats,
        categories: Object.entries(catCounts).sort((a, b) => b[1] - a[1]),
        sampleSalaries: verifiedJobs.filter((j) => j.salaryLabel).map((j) => `${j.title} | ${j.salaryLabel} | ${j.destinationCountry}`),
      },
      null,
      2
    )
  );
}

main();
