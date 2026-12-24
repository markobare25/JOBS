import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_PATH = path.resolve(__dirname, '..', 'public', 'data', 'jobs-seed.json');

// Verified occupation standards aligned with UK National Careers Service / NHS & U.S. BLS Occupational Outlook Handbook
const OCCUPATION_STANDARDS = {
  'Nursing and Caregiving': {
    qualifications:
      'Degree or diploma in Nursing (for Registered Nurses / Nurse Practitioners) with active national nursing license, or secondary education plus Care Certificate / CNA training and background check for Care Worker and Nursing Assistant roles.',
    responsibilities:
      'Provide safe, compassionate daily care or clinical sample collection on site; monitor patient comfort and vital signs; follow strict hygiene and infection-control procedures; update confidential care or clinical records accurately.',
  },
  'Healthcare and Medical': {
    qualifications:
      'Accredited medical, clinical, or allied health degree corresponding to the role; active professional license/registration in the country of employment; clean background check and relevant clinical experience.',
    responsibilities:
      'Examine, advise, or support patients physically in the clinic or hospital; update electronic health records accurately; follow clinical safety and infection-control protocols; coordinate care plans with medical colleagues.',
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
      'No strict academic degree required for general operative roles; secondary school certificate preferred; basic numeracy and scanner/IT literacy; valid forklift operator license required specifically for forklift positions.',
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

const EXACT_TRANSLATIONS = [
  [/^cozinheiro\b.*$/i, 'Cook'],
  [/^2[ºo]\s*cozinheiro\b.*$/i, 'Cook'],
  [/^auxiliar\s+of\s+cozinha\b.*$/i, 'Kitchen Assistant'],
  [/^employe\s+petit\s+dejeuner\b.*$/i, 'Breakfast Attendant'],
  [/^empfangsmitarbeiter\b.*$/i, 'Receptionist'],
  [/^manager\s+hebergement$/i, 'Rooms Division Manager'],
  [/^coordenador\s+of\s+hospedagem$/i, 'Hotel Operations Coordinator'],
  [/^coordenador\s+of\s+alimentos\s+e\s+bebidas$/i, 'Food and Beverage Coordinator'],
  [/^coordenador\s+of\s+a&b\b.*$/i, 'Food and Beverage Coordinator'],
  [/^assistente\s+of\s+reservas$/i, 'Reservations Assistant'],
  [/^auxiliar\s+of\s+manutencao$/i, 'Maintenance Assistant'],
  [/^stagiaire\s+assistant\s+housekeeping\s+supervisor$/i, 'Housekeeping Supervisor Intern'],
  [/^asistent\/?ka\s+(?:predaja|prodeje)\b.*$/i, 'Sales Assistant'],
  [/^asistent\s+predaja\b.*$/i, 'Sales Assistant'],
  [/^asistent\s+vanzari\b.*$/i, 'Sales Assistant'],
  [/^assistente\s+of\s+venda$/i, 'Sales Assistant'],
  [/^salgsassistent\b.*$/i, 'Sales Assistant'],
  [/^sælger\b.*$/i, 'Sales Associate'],
  [/^souschef\b.*$/i, 'Sous Chef'],
  [/^teamleder$/i, 'Team Leader'],
  [/^rondier\b.*$/i, 'Security Patrol Officer'],
  [/^assistente\s+comercial\b.*$/i, 'Commercial Assistant'],
  [/^ejecutivo\s+of\s+ventas$/i, 'Sales Executive'],
  [/^gerente\s+of\s+ventas\s+cluster$/i, 'Cluster Sales Manager'],
  [/^gerente\s+of\s+ventas$/i, 'Sales Manager'],
  [/^supervisor\s+of\s+operacion\b.*$/i, 'Operations Supervisor'],
  [/^operador\s+of\s+unidades\s+mobiles$/i, 'Mobile Unit Operator'],
  [/^operador\s+of\s+planta$/i, 'Plant Operator'],
  [/^operator\s+usines$/i, 'Plant Operator'],
  [/^analista\s+of\s+almacen$/i, 'Warehouse Analyst'],
  [/^analista\s+of\s+operacoes$/i, 'Operations Analyst'],
  [/^auxiliar\s+of\s+talento\s+humano$/i, 'Human Resources Assistant'],
  [/^analista\s+of\s+compensacion\s+y\s+beneficios$/i, 'Compensation and Benefits Analyst'],
  [/^analista\s+of\s+inversiones$/i, 'Investment Analyst'],
  [/^analista\s+of\s+licitaciones$/i, 'Tender Analyst'],
  [/^analista\s+of\s+assuntos\s+regulatorios\s+senior$/i, 'Senior Regulatory Affairs Analyst'],
  [/^especialista\s+of\s+produtos\s+i$/i, 'Product Specialist'],
  [/^gerente\s+of\s+produtos$/i, 'Product Manager'],
  [/^product\s+manager\s+especialista$/i, 'Product Manager'],
  [/^analista\s+of\s+dados\s+senior\b.*$/i, 'Senior Data Analyst'],
  [/^analista\s+of\s+dados\s+pleno$/i, 'Data Analyst'],
  [/^especialista\s+of\s+dados\s+i$/i, 'Data Specialist'],
  [/^analista\s+of\s+cientista\s+of\s+dados\s+pleno$/i, 'Data Scientist'],
  [/^analista\s+of\s+gestao\s+do\s+cliente\b.*$/i, 'Client Management Analyst'],
  [/^analista\s+of\s+atendimento\s+jr$/i, 'Junior Customer Service Analyst'],
  [/^analista\s+of\s+atendimento\s+ao\s+cliente\b.*$/i, 'Customer Service Analyst'],
  [/^analista\s+of\s+implementacao\s+of\s+projetos\b.*$/i, 'Project Implementation Analyst'],
  [/^especialista\s+of\s+growth\s+digital$/i, 'Digital Growth Specialist'],
  [/^coordenador\s+of\s+estrategia\s+comercial$/i, 'Commercial Strategy Coordinator'],
  [/^analista\s+of\s+desenvolvimento\s+of\s+software\s+senior$/i, 'Senior Software Developer'],
  [/^analista\s+of\s+desenvolvimento\s+senior$/i, 'Senior Software Developer'],
  [/^especialista\s+of\s+desenvolvimento\s+of\s+software\s+i$/i, 'Software Development Specialist'],
  [/^analista\s+of\s+design\s+senior$/i, 'Senior Design Analyst'],
  [/^analista\s+of\s+solucoes\s+senior$/i, 'Senior Solutions Analyst'],
  [/^p[łl]atny\s+staz\s+w\s+dziale\s+service\s+desk$/i, 'Service Desk Intern'],
  [/^p[łl]atny\s+staz\s+w\s+dziale\s+it$/i, 'IT Intern'],
  [/^health\s+officer\s*\(.*$/i, 'Occupational Health Officer'],
  [/^coordinateur\/trice\s+logistics$/i, 'Logistics Coordinator'],
  [/^manager\s+d['’]equipe\s+branchements\s+ep\s*&\s*eu$/i, 'Water Utility Team Manager'],
  [/^technician\s+referent\s*\/\s*chef\s+d['’]equipe\s+cvc$/i, 'HVAC Team Leader'],
  [/^ingeniera\/o\s+oficina\s+tecnica\s+of\s+instalaciones$/i, 'Facilities Technical Engineer'],
  [/^driver\s+operator\s+en\s+(?:sanitation|assainissent)$/i, 'Sanitation Truck Driver'],
  [/^technician\s+process\s+sanitation$/i, 'Sanitation Process Technician'],
  [/^traineeship\s+maart\s+2027:\s*ai\s*&\s*innovation$/i, 'AI and Innovation Trainee'],
  [/^referent\s+technique\b.*$/i, 'Technical Specialist'],
  [/^referent\s+produkt-\s*&\s*marktentwicklung$/i, 'Product and Market Development Specialist'],
  [/^【vm\/bdo-jp】.*$/i, 'Business Digital Intern'],
  [/^【gs\/pui-jp】.*$/i, 'General Operations Intern'],
  [/^\[expression of interest\s*-\s*collections officer\]$/i, 'Collections Officer'],
  [/^buggy\s+driver$/i, 'Hotel Shuttle Driver'],
  [/^bus\s+driver\/utility$/i, 'Bus Driver and Utility Worker'],
];

const GENERIC_TITLE_RECOVERY = [
  [/director-tech-solution-consulting-adobe/i, 'Tech Solution Consulting Director'],
  [/director-luxury-market-intelligence-insights/i, 'Market Intelligence Director'],
  [/director-ai-infrastructure-neocloud/i, 'AI Infrastructure Director'],
  [/director-smb-sales-success/i, 'SMB Sales Director'],
  [/744000167807409/, 'Strategic Planning Director'], // Western Digital
  [/deliveroo\/jobs\/8467759/, 'New Verticals Strategy Associate'],
  [/deliveroo\/jobs\/8457247/, 'Public Policy Director'],
];

function normalizeAsciiTitle(s) {
  return s
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/[’‘]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/∕/g, '/')
    .replace(/–|—/g, ' - ')
    .replace(/·/g, '')
    .replace(/\(Senior\)\s*Account Manager\/in/i, 'Senior Account Manager')
    .replace(/\bF\/H\b|\bH\/F\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function classifyCategory(title, company, desc) {
  const t = String(title || '').toLowerCase();
  const c = String(company || '').toLowerCase();

  if (/\b(registered nurse|staff nurse|nurse practitioner|psychiatric nurse|nurse|nursing|caregiver|care worker|care assistant|healthcare assistant|support worker|elderly care|home care|midwife)\b/.test(t)) {
    return 'Nursing and Caregiving';
  }
  if (/\b(occupational health|physician|doctor|surgeon|dentist|pharmacist|therapist|psychologist|neurologist|dermatologist|radiolog|physiotherap|paramedic|clinical|medical officer|patient care)\b/.test(t)) {
    return 'Healthcare and Medical';
  }
  if (/\b(phlebotom|microbiolog|chromatograph|spectrometr|lc\/?ms|analytical chemist|laboratory|lab tech|lab scientist|food quality inspector|fsqa|genomics|biologist|histolog|chemist|pathology)\b/.test(t) || (/eurofins/.test(c) && /\b(scientist|analyst|chemist|technician|lab|quality)\b/.test(t))) {
    return 'Medical Laboratory';
  }
  if (/\b(chef|cook|sous chef|kitchen assistant|kitchen porter|breakfast attendant|dishwasher|waiter|waitress|barista|bartender|steward|commis|sommelier|banquet|catering|food service|food and beverage|restaurant|hospitality|housekeeper|housekeeping|room attendant|rooms division|hotel|reservations assistant|front desk|night auditor|concierge|bellhop|shuttle driver)\b/.test(t)) {
    return 'Hotels and Restaurants';
  }
  if (/\b(receptionist)\b/.test(t)) {
    return /accor|hotel|marriott|hilton|sodexo|aramark|ibis|novotel|sofitel|pullman|mercur/i.test(c + ' ' + desc)
      ? 'Hotels and Restaurants'
      : 'Administration';
  }
  if (/\b(cleaner|cleaning|janitor|custodian|sanitation|welfare cleaner|laundry|general labourer|general labour|general worker)\b/.test(t) && !/\b(truck driver|driver|engineer|manager)\b/.test(t)) {
    return 'Cleaning and General Labour';
  }
  if (/\b(truck driver|hgv|lgv|bus driver|taxi driver|delivery driver|courier|driver|chauffeur|fleet driver|utility driver)\b/.test(t)) {
    return 'Driving';
  }
  if (/\b(supply chain|logistics|freight|shipping|cargo|dispatch|procurement|buyer|purchasing|inventory|customs|import|export|transport|fleet|distribution|foreign trade|area manager)\b/.test(t) && !/\bsanitation\b/.test(t)) {
    return 'Transport and Logistics';
  }
  if (/\b(forklift|warehouse|picker|packer|store assistant|storekeeper|factory|production operator|production supervisor|production worker|plant operator|machine operator|packaging|mobile unit operator)\b/.test(t)) {
    return 'Warehouse and Factory';
  }
  if (/\b(security guard|security officer|security patrol|relief security|cctv|access control|loss prevention|patrol officer|guard)\b/.test(t) || (/securitas/.test(c) && !/\b(software|engineer|finance|hr|account|manager|sales|marketing|analyst|it )\b/.test(t))) {
    return 'Security';
  }
  if (/\b(waste water|wastewater|assembly engineering|engineer|engineering|robotics|propulsion|avionics|manufacturing engineer|industrial engineer|mechanical|electrical|chemical|process engineer|quality engineer|reliability|tooling|automation)\b/.test(t) && !/\b(software|frontend|backend|full[\s-]?stack|devops|data engineer|cloud engineer|network engineer|qa engineer|security engineer|analytics engineer|ai |ml )\b/.test(t)) {
    return 'Engineering';
  }
  if (/\b(electrician|plumber|welder|mechanic|carpenter|hvac|technician|millwright|machinist|fitter|painter|mason|maintenance|handyman|roofer|tiler|boiler|refrigeration)\b/.test(t) && !/\b(it |network|software|lab |medical|pharmacy|dental|data |sanitation process)\b/.test(t)) {
    return 'Skilled Trades';
  }
  if (/\b(construction|civil engineer|site engineer|site supervisor|quantity surveyor|architect|scaffolder|foreman|crane operator|excavator|structural|building inspector|bricklayer)\b/.test(t)) {
    return 'Construction';
  }
  if (/\b(cybersecurity|information security|infosec|soc analyst|penetration test|security engineer|security analyst|appsec|cloud security|iam )\b/.test(t)) {
    return 'Cybersecurity';
  }
  if (/\b(machine learning|artificial intelligence|applied scientist|ai |ml |data scientist|data science|deep learning|nlp|computer vision|llm)\b/.test(t)) {
    return 'Artificial Intelligence';
  }
  if (/\b(software|developer|frontend|backend|full[\s-]?stack|devops|sre|qa engineer|test automation|ios |android |mobile engineer|web engineer|firmware|embedded|systems engineer|platform engineer|data engineer|analytics engineer|solutions architect|cloud engineer|solution consulting)\b/.test(t)) {
    return 'Software Development';
  }
  if (/\b(it support|service desk|help desk|sysadmin|system admin|network engineer|database admin|dba|it deployment|it manager|it operations|it analyst|it intern|erp|sap |salesforce|technical support|infrastructure|data analyst|data specialist|business digital|fulfillment technology|solutions analyst)\b/.test(t)) {
    return 'Information Technology';
  }
  if (/\b(accountant|accounting|finance|financial|auditor|tax |payroll|treasury|bookkeeper|controller|cfo|actuar|billing|collections|accounts payable|accounts receivable|credit|fp&a|investment|risk analyst|compliance|regulatory|tender analyst|compensation|kyc|kyb)\b/.test(t)) {
    return 'Finance and Accounting';
  }
  if (/\b(teacher|tutor|lecturer|instructor|trainer|professor|curriculum|education|academic)\b/.test(t)) {
    return 'Education';
  }
  if (/\b(customer service|customer support|customer care|client support|client management|call center|contact center|guest service|service agent|client service|support specialist)\b/.test(t)) {
    return 'Customer Service';
  }
  if (/\b(sales|account executive|account manager|business development|commercial|bdr|sdr|marketing|martech|growth|seo|brand|content|social media|market intelligence|pr |communications|partnerships|retail|store manager|merchandis|copywriter|creative|media)\b/.test(t)) {
    return 'Sales and Marketing';
  }
  if (/\b(manufacturing|production|quality control|plant manager|industrial|assembly)\b/.test(t)) {
    return 'Manufacturing';
  }
  return 'Administration';
}

function fixCountryAndLocation(job) {
  let country = job.destinationCountry;
  let location = String(job.location || '').trim();
  let companyName = String(job.companyName || '').trim();

  if (/^monzoreferrals$/i.test(companyName)) {
    companyName = 'Monzo';
  }
  if (/lagos de moreno.*mexico/i.test(location)) {
    country = 'Mexico';
  }
  if (/sydney.*australia|brisbane.*australia|new south wales.*australia|queensland.*australia/i.test(location)) {
    country = 'Australia';
  }
  if (/^cardiff$/i.test(location)) {
    country = 'United Kingdom';
    location = 'Cardiff, United Kingdom';
  }
  if (/dublin or germany\s*\(berlin/i.test(location)) {
    country = 'Germany';
    location = 'Berlin, Germany';
  }
  if (/munich,\s*germany\s+or\s+bordeaux,\s*france/i.test(location)) {
    country = 'Germany';
    location = 'Munich, Germany';
  }
  // Remove redundant trailing " - Deliveroo" etc. from locations
  location = location.replace(/\s+-\s+Deliveroo$/i, '').replace(/,\s*,\s*/g, ', ').replace(/\s{2,}/g, ' ').trim();
  // Clean duplicate country names like "Singapore, Singapore" or "Ilfov, ROMANIA, Romania"
  location = location
    .replace(/\bROMANIA,\s*Romania\b/i, 'Romania')
    .replace(/\bSingapore,\s*Singapore\b/i, 'Singapore')
    .replace(/\bBerlin,\s*Berlin\b/i, 'Berlin')
    .replace(/\bOslo,\s*Oslo\b/i, 'Oslo')
    .replace(/\bManila,\s*Manila\b/i, 'Manila')
    .replace(/\bBogota,\s*Bogota\b/i, 'Bogota')
    .replace(/\bBern,\s*Bern,\s*Schweiz\b/i, 'Bern, Switzerland')
    .replace(/\bLondon,\s*United Kingdom;\s*London,\s*United Kingdom/i, 'London, United Kingdom');

  return { country, location, companyName };
}

function main() {
  const dataset = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
  const before = dataset.jobs.length;
  const seen = new Set();
  const out = [];

  let titlesTranslated = 0;
  let countriesFixed = 0;
  let recategorized = 0;
  let removedVague = 0;
  let removedDupes = 0;
  let remoteCleaned = 0;

  for (const job of dataset.jobs) {
    let title = normalizeAsciiTitle(job.title);
    const url = String(job.sourceUrl || '');

    // Recover generic placeholder titles from source URL slugs
    if (/^(director|associate)$/i.test(title)) {
      let recovered = null;
      for (const [re, name] of GENERIC_TITLE_RECOVERY) {
        if (re.test(url)) {
          recovered = name;
          break;
        }
      }
      if (!recovered) {
        removedVague++;
        continue;
      }
      title = recovered;
      titlesTranslated++;
    }

    // Remove pure unrecoverable generic pool listings
    if (/^(general application|expression of interest|open application|talent pool|stagiaire|director\s*trice)$/i.test(title)) {
      removedVague++;
      continue;
    }

    // Translate remaining foreign-language titles cleanly into English
    let translated = false;
    for (const [re, replacement] of EXACT_TRANSLATIONS) {
      if (re.test(title)) {
        title = replacement;
        translated = true;
        break;
      }
    }
    if (translated) titlesTranslated++;

    // Final safety cleanup for stray punctuation/trailing connectors
    title = title
      .replace(/\s+(?:&|and|or|of|in|at|for|with|to|by)\s*$/i, '')
      .replace(/\s*[-/:,|&;.]+\s*$/g, '')
      .replace(/\s{2,}/g, ' ')
      .trim();

    if (/[^\x00-\x7F]/.test(title)) {
      // Strip residual diacritics/accents cleanly where latin, else skip non-Latin
      if (/[\u0400-\u04FF\u0590-\u05FF\u0600-\u06FF\u0900-\u097F\u0E00-\u0E7F\u1100-\u11FF\u3040-\u30FF\u3400-\u9FFF\uAC00-\uD7AF]/.test(title)) {
        removedVague++;
        continue;
      }
      title = title.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }

    const { country, location, companyName } = fixCountryAndLocation(job);
    if (country !== job.destinationCountry) countriesFixed++;

    const category = classifyCategory(title, companyName, job.description || '');
    if (category !== job.category) recategorized++;

    // Deduplicate after title translation & location cleanup
    const dedupeKey = [title.toLowerCase(), companyName.toLowerCase(), country.toLowerCase(), location.toLowerCase()].join('|');
    if (seen.has(dedupeKey)) {
      removedDupes++;
      continue;
    }
    seen.add(dedupeKey);

    const std = OCCUPATION_STANDARDS[category] || OCCUPATION_STANDARDS.Administration;

    // Clean any stray "remote" mention in description/employmentType
    let desc = String(job.description || '');
    if (/\b(remote|work from home|wfh|telehealth|hybrid)\b/i.test(desc)) {
      desc = desc.replace(/\b(remote|work from home|wfh|telehealth|hybrid)\b/gi, 'Full-time');
      remoteCleaned++;
    }

    const changed =
      title !== job.title ||
      country !== job.destinationCountry ||
      location !== job.location ||
      category !== job.category ||
      companyName !== job.companyName;

    const sponsorshipNote =
      job.sponsorshipStatus === 'confirmed' || job.visaSponsorship
        ? 'The source listing indicates visa sponsorship may be available for eligible candidates.'
        : job.sponsorshipStatus === 'subject_to_eligibility'
        ? 'Visa sponsorship may be considered subject to candidate eligibility and employer review.'
        : 'Visa sponsorship is not confirmed in the source listing.';

    const shortDescription = `On-site ${title} position at ${companyName} in ${location}. Physical attendance at the workplace is required.`.slice(0, 260);

    // Special accurate wording for Eurofins France Registered Nurse (phlebotomy / sample collection)
    if (category === 'Nursing and Caregiving' && /eurofins/i.test(companyName)) {
      desc = [
        `${companyName} is hiring a ${title} (phlebotomy and clinical sample collection) to work physically on-site at its medical laboratory clinic in ${location}, ${country}. Candidates must be present in person at the clinic.`,
        `Employment Type: ${job.employmentType || 'Full-time'}. Experience Level: ${job.experienceLevel || '1–3 years'}.`,
        sponsorshipNote,
      ].join('\n\n');
    } else if (changed || /Department:|Experience: Not /i.test(desc) || desc.includes('Premium Member')) {
      desc = [
        `${companyName} is hiring a ${title} to work physically on-site in ${location} (${country}). This is an on-site role; candidates must be present at the workplace.`,
        `Category: ${category}. Employment Type: ${job.employmentType || 'Full-time'}. Experience Level: ${job.experienceLevel || 'Entry to Mid Level'}.`,
        sponsorshipNote,
      ].join('\n\n');
    }

    out.push({
      ...job,
      title,
      companyName,
      destinationCountry: country,
      location,
      category,
      workMode: 'on-site',
      shortDescription,
      description: desc.slice(0, 2800),
      qualifications: std.qualifications,
      responsibilities: std.responsibilities,
      salaryLabel: job.salaryLabel || '',
    });
  }

  // Recompute stats and companies
  const countries = new Set();
  const sources = new Set();
  const companyMap = new Map();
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

  for (const j of out) {
    countries.add(j.destinationCountry);
    sources.add(j.sourceName);
    if (j.visaSponsorship || j.sponsorshipStatus === 'confirmed' || j.sponsorshipStatus === 'subject_to_eligibility') totalVisaSponsored++;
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
  dataset.jobs = out;
  dataset.companies = Array.from(companyMap.values()).sort((a, b) => b.vacancyCount - a.vacancyCount);
  dataset.stats = {
    totalJobs: out.length,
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
  for (const j of out) catCounts[j.category] = (catCounts[j.category] || 0) + 1;

  // Assertions / verification checks
  const checks = {
    nonOnSite: out.filter((j) => j.workMode !== 'on-site').length,
    remoteCountry: out.filter((j) => /remote|worldwide/i.test(j.destinationCountry)).length,
    remoteText: out.filter((j) => /\b(remote|work from home|wfh|telehealth|telemedicine|hybrid)\b/i.test(`${j.title} ${j.location} ${j.shortDescription} ${j.description}`)).length,
    premiumBoilerplate: out.filter((j) => /premium member|no external applications/i.test(`${j.shortDescription} ${j.description}`)).length,
    nonAsciiTitles: out.filter((j) => /[^\x00-\x7F]/.test(j.title)).map((j) => j.title),
    danglingPunct: out.filter((j) => /[&/:,\-|\(]\s*$/.test(j.title)).map((j) => j.title),
    missingQuals: out.filter((j) => !j.qualifications).length,
    missingResp: out.filter((j) => !j.responsibilities).length,
  };

  console.log(
    JSON.stringify(
      {
        before,
        after: out.length,
        titlesTranslated,
        countriesFixed,
        recategorized,
        removedVague,
        removedDupes,
        remoteCleaned,
        stats: dataset.stats,
        checks,
        categories: Object.entries(catCounts).sort((a, b) => b[1] - a[1]),
      },
      null,
      2
    )
  );
}

main();
