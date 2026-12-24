import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const TODAY = new Date().toISOString().slice(0, 10);
const OUT_FILE = path.resolve('public/data/jobs-seed.json');

const COUNTRY_MATCHERS = [
  ['Kenya', /\b(kenya|nairobi|mombasa|kisumu|eldoret)\b/i],
  ['Nigeria', /\b(nigeria|lagos|abuja|port harcourt|kano|ibadan)\b/i],
  ['Ghana', /\b(ghana|accra|kumasi|takoradi)\b/i],
  ['Uganda', /\b(uganda|kampala|entebbe|jinja)\b/i],
  ['Tanzania', /\b(tanzania|dar es salaam|arusha|dodoma|zanzibar)\b/i],
  ['South Africa', /\b(south africa|johannesburg|cape town|durban|pretoria|sandton)\b/i],
  ['Rwanda', /\b(rwanda|kigali)\b/i],
  ['Ethiopia', /\b(ethiopia|addis ababa)\b/i],
  ['Botswana', /\b(botswana|gaborone)\b/i],
  ['Zambia', /\b(zambia|lusaka|ndola)\b/i],
  ['Zimbabwe', /\b(zimbabwe|harare|bulawayo)\b/i],
  ['Egypt', /\b(egypt|cairo|alexandria|giza)\b/i],
  ['Morocco', /\b(morocco|casablanca|rabat|marrakech|tangier)\b/i],
  ['United Kingdom', /\b(united kingdom|uk|england|scotland|wales|london|manchester|birmingham|leeds|glasgow|edinburgh|bristol|liverpool|oxford|cambridge|belfast|reading|sheffield)\b/i],
  ['Germany', /\b(germany|deutschland|berlin|munich|münchen|hamburg|frankfurt|cologne|köln|stuttgart|düsseldorf|dusseldorf|leipzig|dortmund|essen|bremen|hanover|hannover|nuremberg|nürnberg|bonn|karlsruhe|mannheim|gerlingen|renningen|reutlingen)\b/i],
  ['Netherlands', /\b(netherlands|holland|amsterdam|rotterdam|utrecht|eindhoven|the hague|den haag|delft)\b/i],
  ['Ireland', /\b(ireland|dublin|cork|galway|limerick)\b/i],
  ['France', /\b(france|paris|lyon|marseille|toulouse|nice|nantes|bordeaux|lille|strasbourg|montpellier|aubervilliers)\b/i],
  ['Sweden', /\b(sweden|stockholm|gothenburg|göteborg|malmö|malmo|uppsala)\b/i],
  ['Norway', /\b(norway|oslo|bergen|trondheim|stavanger)\b/i],
  ['Denmark', /\b(denmark|copenhagen|aarhus|odense|aalborg)\b/i],
  ['Finland', /\b(finland|helsinki|espoo|tampere|turku|oulu)\b/i],
  ['Switzerland', /\b(switzerland|zurich|zürich|geneva|genève|basel|bern|lausanne)\b/i],
  ['Belgium', /\b(belgium|brussels|antwerp|ghent|leuven|bruges)\b/i],
  ['Poland', /\b(poland|warsaw|krakow|kraków|wroclaw|wrocław|gdansk|gdańsk|poznan|poznań|katowice|lodz|łódź)\b/i],
  ['Portugal', /\b(portugal|lisbon|lisboa|porto|braga|coimbra)\b/i],
  ['United States', /\b(united states|usa|\bu\.s\.?\b|new york|san francisco|seattle|austin|boston|chicago|los angeles|miami|denver|atlanta|dallas|houston|washington,?\s*dc|california|texas|florida|virginia|illinois|massachusetts|colorado|georgia|north carolina|pennsylvania|ohio|michigan|arizona|oregon|utah|minnesota|nevada|tennessee|maryland|new jersey|hawthorne|bastrop|starbase|redmond|cape canaveral|brownsville|vandenberg|mcgregor)\b/i],
  ['Canada', /\b(canada|toronto|vancouver|montreal|montréal|calgary|ottawa|edmonton|winnipeg|waterloo|halifax|ontario|alberta|quebec|british columbia)\b/i],
  ['United Arab Emirates', /\b(united arab emirates|\buae\b|dubai|abu dhabi|sharjah|ajman)\b/i],
  ['Saudi Arabia', /\b(saudi arabia|\bksa\b|riyadh|jeddah|dammam|khobar|neom|makkah|madinah)\b/i],
  ['Qatar', /\b(qatar|doha|lusail)\b/i],
  ['Kuwait', /\b(kuwait|kuwait city)\b/i],
  ['Bahrain', /\b(bahrain|manama)\b/i],
  ['Oman', /\b(oman|muscat|salalah)\b/i],
  ['Australia', /\b(australia|sydney|melbourne|brisbane|perth|adelaide|canberra|gold coast)\b/i],
  ['New Zealand', /\b(new zealand|auckland|wellington|christchurch)\b/i],
  ['Singapore', /\b(singapore)\b/i],
  ['Japan', /\b(japan|tokyo|osaka|yokohama|fukuoka|kyoto)\b/i],
  ['South Korea', /\b(south korea|korea|seoul|busan)\b/i],
  ['Malaysia', /\b(malaysia|kuala lumpur|penang|johor|petaling jaya|cyberjaya)\b/i],
];

const ISO_COUNTRY = {
  ke: 'Kenya', ng: 'Nigeria', gh: 'Ghana', ug: 'Uganda', tz: 'Tanzania', za: 'South Africa',
  rw: 'Rwanda', et: 'Ethiopia', bw: 'Botswana', zm: 'Zambia', zw: 'Zimbabwe', eg: 'Egypt', ma: 'Morocco',
  gb: 'United Kingdom', uk: 'United Kingdom', de: 'Germany', nl: 'Netherlands', ie: 'Ireland', fr: 'France',
  se: 'Sweden', no: 'Norway', dk: 'Denmark', fi: 'Finland', ch: 'Switzerland', be: 'Belgium', pl: 'Poland',
  pt: 'Portugal', us: 'United States', ca: 'Canada', ae: 'United Arab Emirates', sa: 'Saudi Arabia',
  qa: 'Qatar', kw: 'Kuwait', bh: 'Bahrain', om: 'Oman', au: 'Australia', nz: 'New Zealand',
  sg: 'Singapore', jp: 'Japan', kr: 'South Korea', my: 'Malaysia',
};

const NEGATED_VISA_RE = /\b(no\s+visa\s+sponsorship|without\s+visa\s+sponsorship|cannot\s+sponsor|can't\s+sponsor|not\s+(?:able|eligible|offering|providing)\s+to\s+sponsor|do\s+not\s+sponsor|does\s+not\s+sponsor|unable\s+to\s+sponsor|must\s+(?:already\s+)?(?:have|hold|possess)\s+(?:valid\s+)?(?:work\s+authorization|right\s+to\s+work|visa)|no\s+sponsorship|sponsorship\s+(?:is\s+)?not\s+available|not\s+sponsoring)\b/i;
const CONFIRMED_VISA_RE = /\b(visa\s+sponsorship\s+(?:is\s+)?(?:available|provided|offered|included)|we\s+(?:offer|provide)\s+visa\s+sponsorship|sponsor(?:ing|s)?\s+(?:work\s+)?visas?|certificate\s+of\s+sponsorship|skilled\s+worker\s+visa\s+sponsorship|blue\s+card\s+sponsorship|work\s+permit\s+sponsorship|h-?1b\s+sponsorship)\b/i;
const ELIGIBLE_VISA_RE = /\b(visa\s+sponsorship|relocation\s+(?:package|support|assistance)\s+(?:available|provided|offered)|relocation\s+sponsored|work\s+permit\s+(?:support|assistance)|sponsorship\s+(?:possible|considered|available\s+for\s+(?:qualified|eligible|right)))\b/i;

function decodeHtml(str) {
  return String(str || '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCharCode(parseInt(h, 16)));
}

function stripHtml(raw, maxLen = 1100) {
  if (!raw) return '';
  const once = decodeHtml(raw);
  const twice = decodeHtml(once);
  return twice
    .replace(/<script[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style[\s\S]*?<\/style>/gi, ' ')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|div|li|h[1-6]|tr)>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n\s*\n+/g, '\n')
    .trim()
    .slice(0, maxLen);
}

function isSafeHttps(url) {
  if (!url || typeof url !== 'string') return false;
  try {
    const u = new URL(url.trim());
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

function inferCountry(locText, isoCode, fallback = '') {
  if (isoCode) {
    const mapped = ISO_COUNTRY[String(isoCode).toLowerCase()];
    if (mapped) return mapped;
  }
  const s = String(locText || '');
  for (const [name, re] of COUNTRY_MATCHERS) {
    if (re.test(s)) return name;
  }
  if (/\b(remote|worldwide|anywhere|global|emea|apac|latam)\b/i.test(s)) {
    return 'Remote / Worldwide';
  }
  return fallback || 'Remote / Worldwide';
}

function inferCity(locText, country) {
  const clean = String(locText || '').trim();
  if (!clean) return country === 'Remote / Worldwide' ? 'Remote' : country;
  const first = clean.split(',')[0].split('/')[0].trim();
  return first.slice(0, 60) || country;
}

function inferCategory(title, dept = '', text = '') {
  const s = `${title} ${dept}`.toLowerCase();
  // Tech & Cybersecurity FIRST so "ICT Security", "Cloud Security", "Web Server", "Chef de Projet" never misclassify
  if (/\b(cyber|infosec|ict security|it security|information security|security engineer|security analyst|security specialist|security architect|appsec|soc analyst|penetration|threat|iam|dlp|devsecops)\b/.test(s)) return 'Cybersecurity';
  if (/\b(machine learning|artificial intelligence|\bai\b|\bllm\b|deep learning|data scientist|nlp|computer vision)\b/.test(s)) return 'Artificial Intelligence';
  if (/\b(software|developer|frontend|front-end|backend|back-end|full.?stack|mobile|ios|android|devops|sre|platform engineer|web dev|programmer|qa engineer|test engineer)\b/.test(s)) return 'Software Development';
  if (/\b(it support|helpdesk|help desk|sysadmin|system admin|network engineer|cloud|database|it specialist|information tech|data engineer|data analyst|business analyst|sap |erp |crm )\b/.test(s)) return 'Information Technology';
  // Healthcare
  if (/\b(nurse|nursing|caregiver|care assistant|home care|hca|midwife|carer|patient care)\b/.test(s)) return 'Nursing and Caregiving';
  if (/\b(laboratory|lab tech|biomedical|phlebotom|microbiolog|pathology|bioanalytical|histology|assay|chemist|biolog)\b/.test(s)) return 'Medical Laboratory';
  if (/\b(doctor|physician|medical|clinic|clinical|pharmacist|pharmacy|dentist|paramedic|radiolog|therapist|healthcare|health care)\b/.test(s)) return 'Healthcare and Medical';
  // Casual, Hospitality, Cleaning, Trades, Logistics
  if (/\b(housekeep|room attendant|cleaner|cleaning|janitor|custodian|laundry|porter|sanitation|general labour|general labor|groundskeeper|steward|environmental service|reinigung|nettoyage)\b/.test(s)) return 'Cleaning and General Labour';
  if (/\b(security guard|security officer|patrol|loss prevention|surveillance|access control|protection officer|wachschutz|agent de sécurité|sicherheitsdienst|sécurité)\b/.test(s)) return 'Security';
  if (/\b(waiter|waitress|bartender|barista|cook|kitchen|dishwasher|culinary|catering|food service|banquet|dining|restaurant|f&b|boulanger|pâtissier|commis|sous chef|executive chef|head chef|chef de partie|pastry chef|köch|koch)\b/.test(s)) return 'Hotels and Restaurants';
  if (/\b(hotel|hospitality|front desk|receptionist|concierge|guest service|guest experience|resort|tourism|hébergement|empfang)\b/.test(s)) return 'Hospitality and Tourism';
  if (/\b(driver|driving|delivery|courier|rider|chauffeur|truck|hgv|lgv|cdl|fleet|dispatch|fahrer|chauffeur)\b/.test(s)) return 'Driving';
  if (/\b(warehouse|picker|packer|packing|fulfillment|fulfilment|forklift|factory|production operator|production assistant|assembly|plant operator|sorter|lager|magasinier|operator|production)\b/.test(s)) return 'Warehouse and Factory';
  if (/\b(logistics|supply chain|freight|customs|shipping|cargo|inventory|procurement|sourcing|purchasing|logistik)\b/.test(s)) return 'Transport and Logistics';
  if (/\b(electrician|plumber|welder|mechanic|machinist|hvac|carpenter|mason|technician|maintenance|millwright|fabricator|fitter|toolmaker|techniker|technicien|mechatronik)\b/.test(s)) return 'Skilled Trades';
  if (/\b(construction|civil|surveyor|scaffold|site manager|site supervisor|foreman|architect|structural|building|bauleiter|chantier)\b/.test(s)) return 'Construction';
  if (/\b(farm|agricultur|crop|livestock|horticultur|agronom|harvest|fruit picker|greenhouse|dairy)\b/.test(s)) return 'Agriculture';
  if (/\b(oil|gas|petroleum|drilling|offshore|refinery|pipeline)\b/.test(s)) return 'Oil and Gas';
  if (/\b(manufactur|industrial engineer|quality assurance|process engineer|packaging)\b/.test(s)) return 'Manufacturing';
  if (/\b(accountant|accounting|finance|financial|audit|payroll|tax|bookkeep|treasury|controller|actuar|billing|buchhalter|comptable)\b/.test(s)) return 'Finance and Accounting';
  if (/\b(teacher|tutor|lecturer|professor|instructor|trainer|education|curriculum|academic|researcher|research scientist)\b/.test(s)) return 'Education';
  if (/\b(customer service|customer support|customer care|call cent|contact cent|client support|member support|support specialist|guest support)\b/.test(s)) return 'Customer Service';
  if (/\b(sales|marketing|account executive|business dev|bdr|sdr|growth|brand|content writer|copywriter|social media|seo|digital marketing|cashier|shop assistant|retail|store associate|merchandis|supermarket|vendeur|verkäufer|produit)\b/.test(s)) return 'Sales and Marketing';
  if (/\b(domestic|nanny|au pair|care worker|home health)\b/.test(s)) return 'Domestic and Home Care';
  if (/\b(engineer|mechanical|electrical|aerospace|propulsion|robotics|systems engineer|hardware|ingenieur|ingénieur)\b/.test(s)) return 'Engineering';
  if (/\b(admin|administrative|assistant|coordinator|office manager|executive assistant|clerk|data entry|virtual assistant|hr |human resource|recruiter|talent|operations|project manager|program manager|chef de projet)\b/.test(s)) return 'Administration';
  return inferCategoryFromHint(text);
}

function inferCategoryFromHint(text) {
  const t = String(text || '').slice(0, 180).toLowerCase();
  if (/\b(hospital|patient|clinical|nursing)\b/.test(t)) return 'Healthcare and Medical';
  if (/\b(hotel|hospitality|restaurant)\b/.test(t)) return 'Hospitality and Tourism';
  if (/\b(warehouse|logistics|supply chain)\b/.test(t)) return 'Transport and Logistics';
  if (/\b(software|engineering|developer)\b/.test(t)) return 'Software Development';
  return 'Administration';
}

function inferIndustry(category) {
  if (['Healthcare and Medical', 'Nursing and Caregiving', 'Medical Laboratory', 'Domestic and Home Care'].includes(category)) return 'Healthcare';
  if (['Information Technology', 'Software Development', 'Artificial Intelligence', 'Cybersecurity'].includes(category)) return 'Technology';
  if (['Hospitality and Tourism', 'Hotels and Restaurants'].includes(category)) return 'Hospitality & Tourism';
  if (['Construction', 'Skilled Trades'].includes(category)) return 'Construction & Trades';
  if (['Transport and Logistics', 'Driving', 'Warehouse and Factory'].includes(category)) return 'Transport & Logistics';
  if (category === 'Agriculture') return 'Agriculture & Agribusiness';
  if (category === 'Manufacturing') return 'Manufacturing';
  if (category === 'Oil and Gas') return 'Oil & Gas';
  if (category === 'Engineering') return 'Energy & Engineering';
  if (category === 'Finance and Accounting') return 'Financial Services';
  if (['Sales and Marketing', 'Customer Service'].includes(category)) return 'Retail & Customer Service';
  if (category === 'Education') return 'Education & Training';
  if (['Security', 'Cleaning and General Labour'].includes(category)) return 'Security & Facilities';
  return 'Administration & Operations';
}

function inferExperience(title, raw = '') {
  const s = `${title} ${raw}`.toLowerCase();
  if (/\b(no experience|entry[- ]level|junior|jr\.?|intern|internship|apprentice|apprenticeship|graduate trainee|trainee|starter|associate)\b/.test(s)) {
    return 'Entry Level (0–1 yr)';
  }
  if (/\b(senior|sr\.?|lead|principal|staff|head of|director|vp |vice president|architect)\b/.test(s)) {
    return 'Senior / Lead';
  }
  if (/\b(manager|supervisor|specialist|mid)\b/.test(s)) {
    return '3–5 years';
  }
  return '1–3 years';
}

function inferEmploymentType(title, rawType = '', workMode = 'on-site') {
  const s = `${title} ${rawType}`.toLowerCase();
  if (/\bintern\b|\binternship\b/.test(s)) return 'Internship';
  if (/\bapprentice\b|\bapprenticeship\b/.test(s)) return 'Apprenticeship';
  if (/\bgraduate\b|\btrainee\b/.test(s)) return 'Graduate Trainee';
  if (/\bcasual\b/.test(s)) return 'Casual';
  if (/\bseasonal\b/.test(s)) return 'Seasonal';
  if (/\bpart[- ]time\b/.test(s)) return 'Part-time';
  if (/\btemp\b|\btemporary\b/.test(s)) return 'Temporary';
  if (/\bcontract\b|\bfreelance\b/.test(s)) return 'Contract';
  if (workMode === 'remote' && /\bremote\b/.test(s)) return 'Remote';
  return 'Full-time';
}

function inferWorkMode(title, loc, remoteFlag = false) {
  if (remoteFlag) return 'remote';
  const s = `${title} ${loc}`.toLowerCase();
  if (/\bremote\b|\bwork from home\b|\bwfh\b|\banywhere\b/.test(s)) return 'remote';
  if (/\bhybrid\b/.test(s)) return 'hybrid';
  return 'on-site';
}

function inferSponsorship(flag, text) {
  if (NEGATED_VISA_RE.test(text)) {
    return { visaSponsorship: false, sponsorshipStatus: 'unconfirmed' };
  }
  if (flag === true || CONFIRMED_VISA_RE.test(text)) {
    return { visaSponsorship: true, sponsorshipStatus: 'confirmed' };
  }
  if (ELIGIBLE_VISA_RE.test(text)) {
    return { visaSponsorship: true, sponsorshipStatus: 'subject_to_eligibility' };
  }
  return { visaSponsorship: false, sponsorshipStatus: 'unconfirmed' };
}

function inferQualification(text) {
  const s = String(text || '').toLowerCase();
  if (/\b(phd|doctorate)\b/.test(s)) return 'PhD / Doctorate';
  if (/\b(master'?s|msc|mba|m\.s\.)\b/.test(s)) return "Master's Degree";
  if (/\b(bachelor'?s|bsc|b\.s\.|undergraduate degree|university degree)\b/.test(s)) return "Bachelor's Degree";
  if (/\b(diploma|associate degree|hnd)\b/.test(s)) return 'Diploma';
  if (/\b(certificate|certification|tvet|vocational|license|licence|nvq)\b/.test(s)) return 'Certificate';
  if (/\b(high school|secondary|ged|kcse|no formal|no degree)\b/.test(s)) return 'High School / Certificate';
  return 'See official listing';
}

function inferTint(category) {
  if (['Healthcare and Medical', 'Nursing and Caregiving', 'Medical Laboratory', 'Domestic and Home Care'].includes(category)) return 'lavender';
  if (['Information Technology', 'Software Development', 'Artificial Intelligence', 'Cybersecurity', 'Engineering'].includes(category)) return 'periwinkle';
  if (['Hospitality and Tourism', 'Hotels and Restaurants', 'Cleaning and General Labour', 'Security'].includes(category)) return 'stone';
  return 'sage';
}

function inferImageKey(category) {
  if (['Healthcare and Medical', 'Nursing and Caregiving', 'Medical Laboratory', 'Domestic and Home Care'].includes(category)) return 'healthcare';
  if (['Hospitality and Tourism', 'Hotels and Restaurants'].includes(category)) return 'hospitality';
  if (['Transport and Logistics', 'Driving', 'Warehouse and Factory', 'Construction', 'Skilled Trades', 'Manufacturing'].includes(category)) return 'logistics';
  return 'technology';
}

function makeJobId(sourceUrl, title, company, country) {
  const raw = `${sourceUrl}|${title}|${company}|${country}`.toLowerCase();
  return `src_${crypto.createHash('sha1').update(raw).digest('hex').slice(0, 12)}`;
}

function makeJob(fields) {
  const title = String(fields.title || '').trim().slice(0, 140);
  const companyName = String(fields.companyName || '').trim().slice(0, 140);
  if (title.length < 3 || companyName.length < 2) return null;
  if (/\b(request for proposals|\brfp\b|tender notice|board member)\b/i.test(title)) return null;
  if (!isSafeHttps(fields.sourceUrl)) return null;

  const destinationCountry = fields.destinationCountry || 'Remote / Worldwide';
  const city = inferCity(fields.location || destinationCountry, destinationCountry);
  const category = fields.category || inferCategory(title, fields.department || '', fields.description || '');
  const industry = fields.industry || inferIndustry(category);
  const workMode = fields.workMode || inferWorkMode(title, fields.location || '', fields.remoteFlag);
  const desc = stripHtml(fields.description || '', 600) || `${title} at ${companyName} (${destinationCountry}). View full details and apply on the official employer portal.`;
  const shortDesc = desc.replace(/\n/g, ' ').slice(0, 200);
  const spon = inferSponsorship(fields.visaFlag, `${title} ${desc}`);
  const reloc = /\b(relocation|relocate|housing|accommodation)\b/i.test(desc) && !/\bno relocation\b/i.test(desc);
  const publishedAt = fields.publishedAt && /^\d{4}-\d{2}-\d{2}/.test(String(fields.publishedAt))
    ? String(fields.publishedAt).slice(0, 10)
    : TODAY;

  const job = {
    id: makeJobId(fields.sourceUrl, title, companyName, destinationCountry),
    employerId: `ext_${String(fields.sourceName || 'feed').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 24)}`,
    title,
    companyName,
    ...(isSafeHttps(fields.companyLogo) ? { companyLogo: fields.companyLogo } : {}),
    destinationCountry,
    location: String(fields.location || destinationCountry).trim().slice(0, 110),
    city,
    category,
    industry,
    workMode,
    ...(typeof fields.salaryMin === 'number' && fields.salaryMin > 0 ? { salaryMin: Math.round(fields.salaryMin) } : {}),
    ...(typeof fields.salaryMax === 'number' && fields.salaryMax > 0 ? { salaryMax: Math.round(fields.salaryMax) } : {}),
    salaryLabel: String(fields.salaryLabel || 'Competitive / Not disclosed').slice(0, 75),
    currency: String(fields.currency || 'USD').slice(0, 10),
    employmentType: inferEmploymentType(title, fields.employmentType || '', workMode),
    vacancies: 1,
    experienceLevel: inferExperience(title, fields.experienceLevel || ''),
    qualifications: inferQualification(desc),
    shortDescription: shortDesc,
    description: desc,
    deadline: fields.deadline && /^\d{4}-\d{2}-\d{2}/.test(String(fields.deadline))
      ? String(fields.deadline).slice(0, 10)
      : 'Open until filled',
    visaSponsorship: spon.visaSponsorship,
    sponsorshipStatus: spon.sponsorshipStatus,
    relocationAssistance: reloc,
    verifiedEmployer: Boolean(fields.verifiedEmployer),
    isSample: false,
    isExternal: true,
    sourceName: String(fields.sourceName || 'Public Feed').slice(0, 75),
    sourceUrl: String(fields.sourceUrl).trim(),
    publishedAt,
    lastVerifiedAt: TODAY,
    listingStatus: 'active',
    featured: Boolean(spon.visaSponsorship),
    approvalStatus: 'approved',
    tintKey: inferTint(category),
    imageKey: inferImageKey(category),
  };
  return job;
}

async function fetchJson(url, timeoutMs = 15000) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(timeoutMs),
    headers: { 'User-Agent': 'TerralinkCareers/2.0', Accept: 'application/json' },
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return await res.json();
}

async function fetchSmartRecruiters(companySlug, companyLabel, maxItems = 120) {
  const jobs = [];
  const pages = Math.ceil(maxItems / 100);
  for (let p = 0; p < pages; p++) {
    const offset = p * 100;
    const limit = Math.min(100, maxItems - offset);
    const data = await fetchJson(
      `https://api.smartrecruiters.com/v1/companies/${companySlug}/postings?limit=${limit}&offset=${offset}`
    );
    const content = Array.isArray(data?.content) ? data.content : [];
    for (const item of content) {
      const locObj = item.location || {};
      const country = inferCountry(
        `${locObj.city || ''} ${locObj.region || ''} ${locObj.fullLocation || ''}`,
        locObj.country
      );
      const loc = locObj.fullLocation || [locObj.city, country].filter(Boolean).join(', ') || country;
      const officialUrl = `https://jobs.smartrecruiters.com/${companySlug}/${item.id}`;
      const job = makeJob({
        title: item.name,
        companyName: item.company?.name || companyLabel,
        destinationCountry: country,
        location: loc,
        department: item.department?.label || item.function?.label || '',
        employmentType: item.typeOfEmployment?.label || '',
        experienceLevel: item.experienceLevel?.label || '',
        remoteFlag: Boolean(locObj.remote),
        description: `${item.name} at ${companyLabel}. Location: ${loc}. Department: ${item.department?.label || 'General'}. Function: ${item.function?.label || 'Operations'}. Experience: ${item.experienceLevel?.label || 'See official listing'}. Employment type: ${item.typeOfEmployment?.label || 'Full-time'}. Apply directly on the official ${companyLabel} careers portal.`,
        sourceName: `${companyLabel} Careers`,
        sourceUrl: officialUrl,
        publishedAt: item.releasedDate,
        verifiedEmployer: true,
      });
      if (job) jobs.push(job);
    }
    if (content.length < limit) break;
  }
  return jobs;
}

async function fetchGreenhouse(slug, label, maxItems = 100) {
  const data = await fetchJson(`https://boards-api.greenhouse.io/v1/boards/${slug}/jobs`);
  const list = Array.isArray(data?.jobs) ? data.jobs.slice(0, maxItems) : [];
  return list
    .map((item) => {
      const loc = item.location?.name || 'Remote / Worldwide';
      const country = inferCountry(loc);
      return makeJob({
        title: item.title,
        companyName: label,
        destinationCountry: country,
        location: loc,
        description: `${item.title} at ${label}. Official direct vacancy located in ${loc}. View complete responsibilities, requirements, and submit your application directly on the official ${label} career site.`,
        sourceName: `${label} Careers`,
        sourceUrl: item.absolute_url,
        publishedAt: item.updated_at,
        verifiedEmployer: true,
      });
    })
    .filter(Boolean);
}

async function fetchArbeitnow() {
  const pages = [
    'https://www.arbeitnow.com/api/job-board-api?visa_sponsorship=true',
    'https://www.arbeitnow.com/api/job-board-api?page=1',
    'https://www.arbeitnow.com/api/job-board-api?page=2',
  ];
  const jobs = [];
  for (const url of pages) {
    const isVisaFeed = url.includes('visa_sponsorship=true');
    const data = await fetchJson(url);
    const items = Array.isArray(data?.data) ? data.data : [];
    for (const item of items) {
      const loc = item.location || (item.remote ? 'Remote' : 'Germany');
      const country = inferCountry(loc, undefined, 'Germany');
      const createdIso = item.created_at ? new Date(Number(item.created_at) * 1000).toISOString().slice(0, 10) : TODAY;
      const job = makeJob({
        title: item.title,
        companyName: item.company_name,
        destinationCountry: country,
        location: loc,
        remoteFlag: Boolean(item.remote),
        visaFlag: isVisaFeed || Boolean(item.visa_sponsorship),
        description: item.description,
        employmentType: Array.isArray(item.job_types) ? item.job_types.join(' ') : '',
        sourceName: 'Arbeitnow',
        sourceUrl: item.url,
        publishedAt: createdIso,
      });
      if (job) {
        if (isVisaFeed && job.sponsorshipStatus === 'unconfirmed') {
          job.visaSponsorship = true;
          job.sponsorshipStatus = 'confirmed';
          job.featured = true;
        }
        jobs.push(job);
      }
    }
  }
  return jobs;
}

async function fetchJobicy() {
  const data = await fetchJson('https://jobicy.com/api/v2/remote-jobs?count=100');
  const items = Array.isArray(data?.jobs) ? data.jobs : [];
  return items
    .map((item) => {
      const min = Number(item.annualSalaryMin) || 0;
      const max = Number(item.annualSalaryMax) || 0;
      const cur = item.salaryCurrency || 'USD';
      const salaryLabel =
        min > 0 && max > 0
          ? `${cur} ${min.toLocaleString()} – ${max.toLocaleString()} / yr`
          : min > 0
          ? `${cur} ${min.toLocaleString()}+ / yr`
          : 'Competitive / Not disclosed';
      const geo = item.jobGeo || 'Remote / Worldwide';
      const country = inferCountry(geo);
      return makeJob({
        title: item.jobTitle,
        companyName: item.companyName,
        companyLogo: item.companyLogo,
        destinationCountry: country,
        location: geo,
        remoteFlag: true,
        salaryMin: min || undefined,
        salaryMax: max || undefined,
        salaryLabel,
        currency: cur,
        employmentType: Array.isArray(item.jobType) ? item.jobType.join(' ') : '',
        experienceLevel: item.jobLevel || '',
        description: item.jobDescription || item.jobExcerpt,
        sourceName: 'Jobicy',
        sourceUrl: item.url,
        publishedAt: item.pubDate,
      });
    })
    .filter(Boolean);
}

async function fetchRemoteOk() {
  const data = await fetchJson('https://remoteok.com/api');
  if (!Array.isArray(data)) return [];
  return data
    .slice(1)
    .map((item) => {
      const min = Number(item.salary_min) || 0;
      const max = Number(item.salary_max) || 0;
      const salaryLabel =
        min > 0 && max > 0
          ? `USD ${min.toLocaleString()} – ${max.toLocaleString()} / yr`
          : 'Competitive / Not disclosed';
      const loc = item.location || 'Remote / Worldwide';
      return makeJob({
        title: item.position,
        companyName: item.company,
        companyLogo: item.company_logo || item.logo,
        destinationCountry: inferCountry(loc),
        location: loc,
        remoteFlag: true,
        salaryMin: min || undefined,
        salaryMax: max || undefined,
        salaryLabel,
        currency: 'USD',
        description: item.description,
        sourceName: 'RemoteOK',
        sourceUrl: item.apply_url || item.url,
        publishedAt: item.date,
      });
    })
    .filter(Boolean);
}

async function fetchHimalayas() {
  const jobs = [];
  for (let i = 0; i < 4; i++) {
    const data = await fetchJson(`https://himalayas.app/jobs/api?limit=20&offset=${i * 20}`);
    const items = Array.isArray(data?.jobs) ? data.jobs : [];
    for (const item of items) {
      const min = Number(item.minSalary) || 0;
      const max = Number(item.maxSalary) || 0;
      const cur = item.currency || 'USD';
      const salaryLabel =
        min > 0 && max > 0
          ? `${cur} ${min.toLocaleString()} – ${max.toLocaleString()} / yr`
          : 'Competitive / Not disclosed';
      const locs = Array.isArray(item.locationRestrictions) && item.locationRestrictions.length > 0
        ? item.locationRestrictions.join(', ')
        : 'Remote / Worldwide';
      const pubDate = item.pubDate ? new Date(Number(item.pubDate) * 1000).toISOString().slice(0, 10) : TODAY;
      const expDate = item.expiryDate ? new Date(Number(item.expiryDate) * 1000).toISOString().slice(0, 10) : undefined;
      const job = makeJob({
        title: item.title,
        companyName: item.companyName,
        companyLogo: item.companyLogo,
        destinationCountry: inferCountry(locs),
        location: locs,
        remoteFlag: true,
        salaryMin: min || undefined,
        salaryMax: max || undefined,
        salaryLabel,
        currency: cur,
        employmentType: item.employmentType || '',
        experienceLevel: Array.isArray(item.seniority) ? item.seniority.join(' ') : '',
        description: item.description || item.excerpt,
        deadline: expDate,
        sourceName: 'Himalayas',
        sourceUrl: item.applicationLink || item.guid,
        publishedAt: pubDate,
      });
      if (job) jobs.push(job);
    }
  }
  return jobs;
}

async function fetchWorkingNomads() {
  const data = await fetchJson('https://www.workingnomads.com/api/exposed_jobs/');
  if (!Array.isArray(data)) return [];
  return data
    .slice(0, 80)
    .map((item) =>
      makeJob({
        title: item.title,
        companyName: item.company_name,
        destinationCountry: inferCountry(item.location || 'Remote / Worldwide'),
        location: item.location || 'Remote / Worldwide',
        remoteFlag: true,
        description: item.description,
        sourceName: 'WorkingNomads',
        sourceUrl: item.url,
        publishedAt: item.pub_date,
      })
    )
    .filter(Boolean);
}

async function fetchRemotive() {
  const data = await fetchJson('https://remotive.com/api/remote-jobs?limit=100');
  const items = Array.isArray(data?.jobs) ? data.jobs : [];
  return items
    .map((item) =>
      makeJob({
        title: item.title,
        companyName: item.company_name,
        companyLogo: item.company_logo,
        destinationCountry: inferCountry(item.candidate_required_location || 'Remote / Worldwide'),
        location: item.candidate_required_location || 'Remote / Worldwide',
        remoteFlag: true,
        salaryLabel: item.salary || 'Competitive / Not disclosed',
        employmentType: item.job_type || '',
        description: item.description,
        sourceName: 'Remotive',
        sourceUrl: item.url,
        publishedAt: item.publication_date,
      })
    )
    .filter(Boolean);
}

async function main() {
  const tasks = [
    ['Arbeitnow', () => fetchArbeitnow()],
    ['Accor Hospitality', () => fetchSmartRecruiters('Accor', 'Accor Hotels', 160)],
    ['Sodexo Facilities', () => fetchSmartRecruiters('Sodexo', 'Sodexo', 120)],
    ['Aramark Food & Hospitality', () => fetchSmartRecruiters('Aramark', 'Aramark', 140)],
    ['Securitas Security', () => fetchSmartRecruiters('Securitas', 'Securitas', 140)],
    ['Eurofins Medical Labs', () => fetchSmartRecruiters('Eurofins', 'Eurofins Scientific', 140)],
    ['Bosch Group', () => fetchSmartRecruiters('BoschGroup', 'Bosch', 140)],
    ['Veolia Construction & Utilities', () => fetchSmartRecruiters('Veolia', 'Veolia', 140)],
    ['Frasers Retail & Warehouse', () => fetchSmartRecruiters('FrasersGroup', 'Frasers Group', 100)],
    ['Grab Asia-Pacific', () => fetchSmartRecruiters('Grab', 'Grab', 100)],
    ['Colliers', () => fetchSmartRecruiters('Colliers', 'Colliers', 60)],
    ['Western Digital', () => fetchSmartRecruiters('WesternDigital', 'Western Digital', 60)],
    ['Experian', () => fetchSmartRecruiters('Experian', 'Experian', 60)],
    ['Jumia Africa', () => fetchGreenhouse('jumia', 'Jumia', 50)],
    ['Moniepoint Africa', () => fetchGreenhouse('moniepoint', 'Moniepoint', 50)],
    ['Careem Middle East', () => fetchGreenhouse('careem', 'Careem', 25)],
    ['HelloFresh', () => fetchGreenhouse('hellofresh', 'HelloFresh', 80)],
    ['Wolt Delivery', () => fetchGreenhouse('wolt', 'Wolt', 80)],
    ['Flexport Logistics', () => fetchGreenhouse('flexport', 'Flexport', 60)],
    ['Deliveroo', () => fetchGreenhouse('deliveroo', 'Deliveroo', 60)],
    ['Agoda Hospitality', () => fetchGreenhouse('agoda', 'Agoda', 60)],
    ['SpaceX Trades & Eng', () => fetchGreenhouse('spacex', 'SpaceX', 80)],
    ['GitLab Remote', () => fetchGreenhouse('gitlab', 'GitLab', 60)],
    ['Canonical Remote', () => fetchGreenhouse('canonical', 'Canonical', 60)],
    ['Stripe', () => fetchGreenhouse('stripe', 'Stripe', 60)],
    ['Jobicy', () => fetchJobicy()],
    ['RemoteOK', () => fetchRemoteOk()],
    ['Himalayas', () => fetchHimalayas()],
    ['WorkingNomads', () => fetchWorkingNomads()],
    ['Remotive', () => fetchRemotive()],
  ];

  const results = await Promise.allSettled(tasks.map(([, fn]) => fn()));
  const byId = new Map();
  const byKey = new Map();
  const sourceStats = [];

  for (let i = 0; i < tasks.length; i++) {
    const [name] = tasks[i];
    const r = results[i];
    if (r.status === 'fulfilled') {
      sourceStats.push({ name, ok: true, fetched: r.value.length });
      for (const job of r.value) {
        const key = `${job.title.toLowerCase()}|${job.companyName.toLowerCase()}|${job.destinationCountry.toLowerCase()}`;
        const existing = byKey.get(key);
        if (!existing || (!existing.visaSponsorship && job.visaSponsorship) || (!existing.companyLogo && job.companyLogo)) {
          if (existing) byId.delete(existing.id);
          byId.set(job.id, job);
          byKey.set(key, job);
        }
      }
    } else {
      sourceStats.push({ name, ok: false, fetched: 0, error: String(r.reason?.message || r.reason) });
    }
  }

  const jobs = Array.from(byId.values()).sort((a, b) => {
    if (a.visaSponsorship !== b.visaSponsorship) return a.visaSponsorship ? -1 : 1;
    return String(b.publishedAt).localeCompare(String(a.publishedAt));
  });

  // Compute honest stats
  const countries = new Set(jobs.map((j) => j.destinationCountry));
  const companiesMap = new Map();
  const categoryCounts = {};
  const countryCounts = {};
  let visaCount = 0;
  let casualCount = 0;
  let professionalCount = 0;
  let remoteCount = 0;

  const CASUAL_CATS = new Set([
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
  ]);

  for (const j of jobs) {
    categoryCounts[j.category] = (categoryCounts[j.category] || 0) + 1;
    countryCounts[j.destinationCountry] = (countryCounts[j.destinationCountry] || 0) + 1;
    if (j.visaSponsorship) visaCount++;
    if (j.workMode === 'remote') remoteCount++;
    if (CASUAL_CATS.has(j.category)) casualCount++;
    else professionalCount++;

    const ck = `${j.companyName.toLowerCase()}|${j.destinationCountry.toLowerCase()}`;
    const existing = companiesMap.get(ck);
    if (existing) {
      existing.vacancyCount += 1;
    } else {
      companiesMap.set(ck, {
        id: `co_${crypto.createHash('sha1').update(ck).digest('hex').slice(0, 10)}`,
        name: j.companyName,
        logoUrl: j.companyLogo || '',
        country: j.destinationCountry,
        industry: j.industry,
        description: `Hiring across ${j.category} via ${j.sourceName}.`,
        careersUrl: j.sourceUrl,
        vacancyCount: 1,
        verified: Boolean(j.verifiedEmployer),
        isExternal: true,
        sourceName: j.sourceName,
      });
    }
  }

  const companies = Array.from(companiesMap.values())
    .sort((a, b) => b.vacancyCount - a.vacancyCount)
    .slice(0, 250);

  fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
  fs.writeFileSync(
    OUT_FILE,
    JSON.stringify({
      generatedAt: new Date().toISOString(),
      stats: {
        totalJobs: jobs.length,
        totalCountries: countries.size,
        totalCompanies: companiesMap.size,
        totalVisaSponsored: visaCount,
        totalCasualJobs: casualCount,
        totalProfessionalJobs: professionalCount,
        totalRemoteJobs: remoteCount,
        connectedSources: sourceStats.filter((s) => s.ok).length,
      },
      sources: sourceStats,
      companies,
      jobs,
    })
  );

  const sizeMb = (fs.statSync(OUT_FILE).size / (1024 * 1024)).toFixed(2);
  console.log('Saved:', OUT_FILE, `(${sizeMb} MB)`);
  console.log('Stats:', {
    totalJobs: jobs.length,
    totalCountries: countries.size,
    totalCompanies: companiesMap.size,
    totalVisaSponsored: visaCount,
    totalCasualJobs: casualCount,
    totalProfessionalJobs: professionalCount,
    totalRemoteJobs: remoteCount,
    sourcesOk: sourceStats.filter((s) => s.ok).length,
    sourcesFailed: sourceStats.filter((s) => !s.ok).map((s) => `${s.name}: ${s.error}`),
  });
  console.log('Top categories:', Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).slice(0, 18));
  console.log('Top countries:', Object.entries(countryCounts).sort((a, b) => b[1] - a[1]).slice(0, 20));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
