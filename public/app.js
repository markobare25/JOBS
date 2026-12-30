const APP_NAME = 'TimeStamp Employers';
const SHARED_URL = window.location.origin;
const CONTACT_EMAIL = 'support@timestampemployers.com';
const WHATSAPP_NUMBER = '19125091703';
const TELEGRAM_URL = 'https://t.me/TimeStampEmployers';
const JOBS_PER_PAGE = 20;

const SAVED_KEY = 'tse_saved_jobs_v1';
const SUBMISSIONS_KEY = 'tse_employer_submissions_v1';
const APPLICATIONS_KEY = 'tse_applications_v1';

const POPULAR_CATEGORIES = [
  'Nursing and Caregiving',
  'Cleaning and General Labour',
  'Warehouse and Factory',
  'Driving',
  'Hotels and Restaurants',
  'Security',
  'Skilled Trades',
  'Information Technology',
];

const DESTINATIONS = [
  { name: 'United Kingdom', flag: '🇬🇧', note: 'Healthcare, care, IT & hospitality' },
  { name: 'Canada', flag: '🇨🇦', note: 'Hospitality, trades & logistics' },
  { name: 'United States', flag: '🇺🇸', note: 'Tech, engineering & nursing' },
  { name: 'Germany', flag: '🇩🇪', note: 'Visa sponsorship, IT & engineering' },
  { name: 'Australia', flag: '🇦🇺', note: 'Warehouse, nursing & trades' },
  { name: 'New Zealand', flag: '🇳🇿', note: 'Agriculture & healthcare' },
  { name: 'Ireland', flag: '🇮🇪', note: 'Caregiving, IT & hospitality' },
  { name: 'Netherlands', flag: '🇳🇱', note: 'Technology & logistics' },
  { name: 'Sweden', flag: '🇸🇪', note: 'Engineering, tech & healthcare' },
  { name: 'United Arab Emirates', flag: '🇦🇪', note: 'Hospitality, aviation & tech' },
  { name: 'Saudi Arabia', flag: '🇸🇦', note: 'Healthcare, oil & gas & IT' },
  { name: 'Singapore', flag: '🇸🇬', note: 'Finance, tech & logistics' },
];

const INDUSTRIES = [
  'Healthcare', 'Technology', 'Hospitality & Tourism', 'Construction & Trades',
  'Transport & Logistics', 'Agriculture & Agribusiness', 'Manufacturing',
  'Energy & Engineering', 'Oil & Gas', 'Financial Services',
  'Retail & Customer Service', 'Education & Training', 'Security & Facilities',
  'Administration & Operations',
];

const COUNTRIES = [
  'United Kingdom', 'Canada', 'United States', 'Germany', 'Australia',
  'New Zealand', 'Ireland', 'Netherlands', 'Sweden', 'Norway', 'France',
  'Switzerland', 'United Arab Emirates', 'Saudi Arabia', 'Qatar', 'Singapore',
  'Japan', 'Kenya', 'Nigeria', 'Ghana', 'Uganda', 'Tanzania', 'South Africa',
  'Rwanda', 'Ethiopia', 'Zambia', 'Zimbabwe', 'Egypt', 'Morocco',
];

const FEATURED_ASSETS = [
  { img: '/images/featured_nurse.jpg', re: /\b(nurse|nursing|rn|medical|clinical|doctor|hospital|pharmac)\b/i },
  { img: '/images/featured_caregiver.jpg', re: /\b(caregiver|care worker|elderly|home care|support worker|healthcare assistant)\b/i },
  { img: '/images/featured_driver.jpg', re: /\b(driver|hgv|truck|delivery|courier|bus driver|taxi|transport|forklift)\b/i },
  { img: '/images/featured_cleaner.jpg', re: /\b(cleaner|cleaning|housekeep|janitor|sanitation|domestic|laundry)\b/i },
  { img: '/images/featured_warehouse.jpg', re: /\b(warehouse|packer|picker|factory|production|assembly|logistics|general worker|labour)\b/i },
  { img: '/images/featured_chef.jpg', re: /\b(chef|cook|kitchen|waiter|waitress|restaurant|hospitality|barista|hotel)\b/i },
  { img: '/images/featured_electrician.jpg', re: /\b(electrician|plumber|welder|mechanic|construction|technician|maintenance|carpenter|hvac)\b/i },
  { img: '/images/featured_security.jpg', re: /\b(security|guard|officer|patrol|customer service|reception)\b/i },
];

const SCHOLARSHIPS = [
  { id: 'chevening', title: 'Chevening Scholarships (UK Government)', provider: 'UK FCDO', country: 'United Kingdom', level: "Master's Degree", funding: 'Fully Funded', url: 'https://www.chevening.org/scholarships/' },
  { id: 'commonwealth', title: 'Commonwealth Scholarships', provider: 'CSC (UK)', country: 'United Kingdom', level: "Master's / PhD", funding: 'Fully Funded', url: 'https://cscuk.fcdo.gov.uk/scholarships/' },
  { id: 'gates', title: 'Gates Cambridge Scholarships', provider: 'University of Cambridge', country: 'United Kingdom', level: "Master's / PhD", funding: 'Fully Funded', url: 'https://www.gatescambridge.org/' },
  { id: 'daad', title: 'DAAD International Scholarships', provider: 'DAAD Germany', country: 'Germany', level: "Bachelor's / Master's / PhD", funding: 'Varies by Programme', url: 'https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/' },
  { id: 'erasmus', title: 'Erasmus Mundus Joint Masters', provider: 'European Union (EACEA)', country: 'Europe', level: "Master's Degree", funding: 'Fully Funded', url: 'https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en' },
  { id: 'fulbright', title: 'Fulbright Foreign Student Program', provider: 'U.S. Department of State', country: 'United States', level: "Master's / PhD", funding: 'Varies by Programme', url: 'https://foreign.fulbrightonline.org/' },
  { id: 'australia-awards', title: 'Australia Awards Scholarships', provider: 'Australian DFAT', country: 'Australia', level: "Undergraduate / Master's", funding: 'Fully Funded', url: 'https://www.dfat.gov.au/people-to-people/australia-awards/australia-awards-scholarships' },
  { id: 'mastercard', title: 'Mastercard Foundation Scholars Program', provider: 'Mastercard Foundation', country: 'Global / Africa', level: "Undergraduate / Master's", funding: 'Fully Funded', url: 'https://mastercardfdn.org/all/scholars/' },
  { id: 'ireland', title: 'Government of Ireland Scholarships', provider: 'HEA Ireland', country: 'Ireland', level: "Bachelor's / Master's / PhD", funding: 'Partially Funded', url: 'https://hea.ie/policy/internationalisation/goi-ies/' },
  { id: 'nl', title: 'NL Scholarship (Study in NL)', provider: 'Dutch Ministry of Education', country: 'Netherlands', level: "Bachelor's / Master's", funding: 'Partially Funded', url: 'https://www.studyinnl.org/finances/nl-scholarship' },
  { id: 'vanier', title: 'Vanier Canada Graduate Scholarships', provider: 'Government of Canada', country: 'Canada', level: 'PhD / Doctorate', funding: 'Fully Funded', url: 'https://vanier.gc.ca/' },
  { id: 'mext', title: 'MEXT Japanese Government Scholarships', provider: 'MEXT Japan', country: 'Japan', level: 'All Levels', funding: 'Fully Funded', url: 'https://www.studyinjapan.go.jp/en/planning/scholarships/mext-scholarships/' },
  { id: 'si-sweden', title: 'Swedish Institute Scholarships', provider: 'Swedish Institute', country: 'Sweden', level: "Master's Degree", funding: 'Fully Funded', url: 'https://si.se/en/apply/scholarships/' },
  { id: 'hungaricum', title: 'Stipendium Hungaricum', provider: 'Tempus Public Foundation', country: 'Hungary', level: "Undergraduate / Master's / PhD", funding: 'Fully Funded', url: 'https://stipendiumhungaricum.hu/' },
  { id: 'swiss', title: 'Swiss Government Excellence Scholarships', provider: 'Swiss FCS', country: 'Switzerland', level: 'PhD / Research', funding: 'Fully Funded', url: 'https://www.sbfi.admin.ch/en/swiss-government-excellence-scholarships' },
];

const VISA_GUIDES = [
  { short: 'UK', full: 'United Kingdom', pathway: 'Skilled Worker / Health & Care Worker Visa', url: 'https://www.gov.uk/skilled-worker-visa', points: ['Valid job offer and Certificate of Sponsorship (CoS) from a licensed UK sponsor.', 'Approved English proof (IELTS/OET) where required.', 'Meets salary threshold and TB test for listed countries.'] },
  { short: 'USA', full: 'United States', pathway: 'H-1B / H-2B / EB-3 / O-1 Pathways', url: 'https://travel.state.gov/content/travel/en/us-visas/employment.html', points: ['Employer petition filed with USCIS before embassy interview.', 'Degree equivalency or verified work experience for the role.', 'Annual caps apply to categories such as H-1B.'] },
  { short: 'Canada', full: 'Canada', pathway: 'Express Entry / PNP / Work Permit', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html', points: ['Language results (IELTS/CELPIP/TEF) and Educational Credential Assessment (ECA).', 'Employer-specific permits typically require an LMIA.', 'Proof of settlement funds and police clearance.'] },
  { short: 'Australia', full: 'Australia', pathway: 'Skills in Demand (Subclass 482) / 189 / 190', url: 'https://immi.homeaffairs.gov.au/visas/working-in-australia', points: ['Role must appear on an eligible skilled occupation list.', 'Skills assessment, English test, and employer nomination where applicable.', 'Health and character clearances required.'] },
  { short: 'Germany', full: 'Germany', pathway: 'EU Blue Card / Opportunity Card', url: 'https://www.make-it-in-germany.com/en/visa-residence', points: ['Recognized degree or vocational qualification comparable to German standards.', 'Employment contract meeting salary criteria (or points for Opportunity Card).', 'Health insurance proof and German proficiency for regulated roles.'] },
  { short: 'UAE', full: 'United Arab Emirates', pathway: 'Employer Residence Work Visa', url: 'https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas', points: ['Employer initiates entry permit, work permit, and Emirates ID.', 'Medical fitness screening and attested certificates required.', 'Signed MOHRE or free-zone contract required.'] },
  { short: 'Saudi Arabia', full: 'Saudi Arabia', pathway: 'Employer-Sponsored Work Visa / Iqama', url: 'https://visa.mofa.gov.sa/', points: ['Licensed Saudi employer sponsors your visa via official platforms.', 'Attested qualifications, medical clearance, and police report.', 'Residence permit (Iqama) issued after arrival.'] },
  { short: 'Ireland', full: 'Ireland', pathway: 'Critical Skills / General Employment Permit', url: 'https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/', points: ['Job offer from an eligible Irish-registered employer.', 'Employment permit approved before entry visa (if required).', 'Professional registration for regulated healthcare and teaching roles.'] },
];

const state = {
  route: readRouteFromPath(),
  jobs: [],
  countryCounts: {},
  loading: true,
  stats: { totalJobs: 0, totalCountries: 0, totalCompanies: 0, totalVisa: 0, totalCasual: 0 },
  filters: { q: '', country: 'All', category: 'All', visaOnly: false, savedOnly: false },
  page: 1,
  scholarshipQ: '',
  scholarshipFunding: 'All',
  visaGuide: 'UK',
  employerSubmitted: false,
  savedIds: loadJson(SAVED_KEY, []),
  applications: loadJson(APPLICATIONS_KEY, []),
  submissions: loadJson(SUBMISSIONS_KEY, []),
  // Admin auth state kept strictly in JS memory (never persisted to browser storage)
  adminToken: null,
  adminEmail: '',
  adminError: '',
  adminBusy: false,
};

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function saveJson(key, val) {
  try { localStorage.setItem(key, JSON.stringify(val)); } catch { /* ignore */ }
}

function safeUrl(raw) {
  if (!raw) return null;
  try {
    const parsed = new URL(String(raw), window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    return null;
  } catch {
    return null;
  }
}

function readRouteFromPath() {
  const p = window.location.pathname.toLowerCase();
  if (p.startsWith('/jobs')) return 'jobs';
  if (p.startsWith('/scholarships')) return 'scholarships';
  if (p.startsWith('/visa')) return 'visa';
  if (p.startsWith('/employer')) return 'employer';
  if (p === '/admin' || p.startsWith('/admin/')) return 'admin';
  return 'home';
}

function closeMobileMenu() {
  const drawer = document.getElementById('mobileNav');
  const toggle = document.getElementById('menuToggleBtn');
  if (drawer) drawer.hidden = true;
  if (toggle) {
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
  }
}

function toggleMobileMenu() {
  const drawer = document.getElementById('mobileNav');
  const toggle = document.getElementById('menuToggleBtn');
  if (!drawer || !toggle) return;
  const open = drawer.hidden;
  drawer.hidden = !open;
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
}

function navigate(route, push = true) {
  state.route = route;
  const path = route === 'home' ? '/' : `/${route}`;
  if (push && window.location.pathname !== path) {
    window.history.pushState({}, '', path);
  }
  closeMobileMenu();
  document.querySelectorAll('.nav-btn, .mobile-nav-btn').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === route);
  });
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (v == null || v === false) continue;
    if (k === 'className') node.className = v;
    else if (k === 'onClick') node.addEventListener('click', v);
    else if (k === 'onInput') node.addEventListener('input', v);
    else if (k === 'onChange') node.addEventListener('change', v);
    else if (k === 'onSubmit') node.addEventListener('submit', v);
    else if (k.startsWith('data-')) node.setAttribute(k, String(v));
    else if (v === true) node.setAttribute(k, '');
    else node.setAttribute(k, String(v));
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.appendChild(
      typeof child === 'string' || typeof child === 'number'
        ? document.createTextNode(String(child))
        : child
    );
  }
  return node;
}

function svgIcon(paths, size = 18) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  for (const spec of paths) {
    const child = document.createElementNS(ns, spec.tag);
    for (const [k, v] of Object.entries(spec.attrs)) {
      child.setAttribute(k, String(v));
    }
    svg.appendChild(child);
  }
  return svg;
}

const searchIcon = () => svgIcon([
  { tag: 'circle', attrs: { cx: 11, cy: 11, r: 8 } },
  { tag: 'line', attrs: { x1: 21, y1: 21, x2: 16.65, y2: 16.65 } },
], 18);

const lockIcon = () => svgIcon([
  { tag: 'rect', attrs: { x: 3, y: 11, width: 18, height: 11, rx: 2, ry: 2 } },
  { tag: 'path', attrs: { d: 'M7 11V7a5 5 0 0 1 10 0v4' } },
], 22);

const workIcon = () => svgIcon([
  { tag: 'rect', attrs: { x: 2, y: 7, width: 20, height: 14, rx: 2, ry: 2 } },
  { tag: 'path', attrs: { d: 'M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16' } },
], 20);

const pinIcon = () => svgIcon([
  { tag: 'path', attrs: { d: 'M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z' } },
  { tag: 'circle', attrs: { cx: 12, cy: 10, r: 3 } },
], 14);

const schoolIcon = () => svgIcon([
  { tag: 'path', attrs: { d: 'M22 10L12 5 2 10l10 5 10-5z' } },
  { tag: 'path', attrs: { d: 'M6 12v5c3 3 9 3 12 0v-5' } },
], 20);

const globeIcon = () => svgIcon([
  { tag: 'circle', attrs: { cx: 12, cy: 12, r: 10 } },
  { tag: 'line', attrs: { x1: 2, y1: 12, x2: 22, y2: 12 } },
  { tag: 'path', attrs: { d: 'M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z' } },
], 18);

const verifiedIcon = (size = 15) => svgIcon([
  { tag: 'path', attrs: { d: 'M22 11.08V12a10 10 0 1 1-5.93-9.14' } },
  { tag: 'polyline', attrs: { points: '22 4 12 14.01 9 11.01' } },
], size);

const bookmarkIcon = (filled = false) => {
  const icon = svgIcon([
    { tag: 'path', attrs: { d: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z' } },
  ], 19);
  if (filled) icon.setAttribute('fill', 'currentColor');
  return icon;
};

function toast(message) {
  const t = document.getElementById('toastRoot');
  t.textContent = message;
  t.hidden = false;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { t.hidden = true; }, 3200);
}

async function shareLink(
  title = APP_NAME,
  text = `${APP_NAME} — Verified international job opportunities & employer hiring.`
) {
  const url = SHARED_URL;
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch { /* cancelled or fallback */ }
  }
  try {
    await navigator.clipboard.writeText(`${text}\n${url}`);
    toast(`${APP_NAME} link copied!`);
  } catch {
    toast(`${APP_NAME}: ${url}`);
  }
}

function cleanSalary(sal) {
  if (!sal) return '';
  const s = String(sal).trim();
  if (!s || /competitive|not\s*disclosed|negotiable|see\s+official|tbd|n\/a|unspecified/i.test(s)) return '';
  return s;
}

function toggleSave(jobId) {
  const idx = state.savedIds.indexOf(jobId);
  if (idx >= 0) {
    state.savedIds.splice(idx, 1);
    toast('Removed from saved jobs.');
  } else {
    state.savedIds.push(jobId);
    toast('Saved to bookmarks.');
  }
  saveJson(SAVED_KEY, state.savedIds);
  render();
}

function isVisaSponsoredJob(job) {
  return Boolean(
    job.visaSponsorship ||
    job.sponsorshipStatus === 'confirmed' ||
    job.sponsorshipStatus === 'subject_to_eligibility'
  );
}

function buildJobCard(job, featuredImg = null) {
  const isSaved = state.savedIds.includes(job.id);
  const salary = cleanSalary(job.salaryLabel);
  const sponsored = isVisaSponsoredJob(job);

  return el('article', {
    className: 'job-card',
    onClick: () => openJobModal(job),
  },
    featuredImg
      ? el('div', { className: 'job-card-media' },
          el('img', { src: featuredImg, alt: job.title || 'Job opportunity', className: 'job-card-img', loading: 'lazy' }),
          el('span', { className: 'job-country-badge' }, job.destinationCountry || 'Global')
        )
      : null,
    el('div', { className: 'job-card-body' },
      el('div', { className: 'job-card-top' },
        el('div', { style: 'min-width:0;flex:1;' },
          el('div', { className: 'job-title' }, job.title || 'Open Position'),
          el('div', { className: 'job-company' },
            job.companyName || '',
            job.verifiedEmployer ? el('span', { className: 'job-verified-icon', title: 'Verified employer' }, verifiedIcon(14)) : null
          )
        ),
        el('button', {
          type: 'button',
          className: `bookmark-btn ${isSaved ? 'saved' : ''}`,
          'aria-label': isSaved ? 'Remove bookmark' : 'Save opportunity',
          onClick: (e) => { e.stopPropagation(); toggleSave(job.id); },
        }, bookmarkIcon(isSaved))
      ),
      el('div', { className: 'job-meta' },
        el('span', { className: 'job-meta-icon' }, pinIcon()),
        [job.city, job.destinationCountry].filter(Boolean).join(', ') || job.location || 'International'
      ),
      el('div', { className: 'pills' },
        job.employmentType ? el('span', { className: 'pill' }, job.employmentType) : null,
        sponsored
          ? el('span', { className: `pill ${job.visaSponsorship ? 'pill-sage' : 'pill-periwinkle'}` },
              job.visaSponsorship ? 'Confirmed sponsorship' : 'Sponsorship eligible')
          : null,
        state.applications.includes(job.id) ? el('span', { className: 'pill pill-lavender' }, 'Applied') : null
      ),
      el('div', { className: 'job-footer' },
        el('span', { className: 'salary' }, salary || job.category || 'On-site role'),
        el('span', { className: 'more-details-label' }, 'More Details →')
      )
    )
  );
}

function openJobModal(job) {
  const root = document.getElementById('modalRoot');
  const salary = cleanSalary(job.salaryLabel);
  const applied = state.applications.includes(job.id);
  const sourceHref = safeUrl(job.sourceUrl);
  const close = () => { root.replaceChildren(); };

  const backdrop = el('div', {
    className: 'modal-backdrop',
    onClick: (e) => { if (e.target === backdrop) close(); },
  },
    el('div', { className: 'modal-card', role: 'dialog', 'aria-modal': 'true' },
      el('div', { className: 'row-wrap', style: 'justify-content:space-between;align-items:flex-start;' },
        el('div', {},
          el('h2', {}, job.title || 'Open Position'),
          el('p', { className: 'muted' }, `${job.companyName || ''} · ${job.location || job.destinationCountry || ''}`)
        ),
        el('button', { type: 'button', className: 'btn btn-outline btn-sm', onClick: close }, 'Close')
      ),
      el('div', { className: 'pills' },
        salary ? el('span', { className: 'pill pill-lavender' }, salary) : null,
        job.employmentType ? el('span', { className: 'pill' }, job.employmentType) : null,
        job.visaSponsorship ? el('span', { className: 'pill pill-sage' }, 'Confirmed Sponsorship') : null
      ),
      el('p', {}, job.shortDescription || job.description || 'See official listing for full role details.'),
      job.qualifications ? el('div', {}, el('h3', { style: 'font-size:15px;margin-bottom:4px;' }, 'Qualifications'), el('p', { className: 'muted' }, job.qualifications)) : null,
      el('div', { className: 'row-wrap' },
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          disabled: applied,
          onClick: () => {
            state.applications.push(job.id);
            saveJson(APPLICATIONS_KEY, state.applications);
            toast('Application saved to your list.');
            close();
            render();
          },
        }, applied ? 'Applied' : 'Apply Now'),
        sourceHref ? el('a', { href: sourceHref, target: '_blank', rel: 'noopener noreferrer', className: 'btn btn-outline' }, 'Official Source') : null,
        el('button', {
          type: 'button',
          className: 'btn btn-outline',
          onClick: () => shareLink(`${job.title} — ${APP_NAME}`, `${job.title} at ${job.companyName} (${job.destinationCountry}) on ${APP_NAME}`),
        }, 'Share')
      )
    )
  );
  root.replaceChildren(backdrop);
}

function pickFeatured(jobs) {
  const used = new Set();
  const out = [];
  for (const asset of FEATURED_ASSETS) {
    const match = jobs.find((j) => !used.has(j.id) && asset.re.test(`${j.title} ${j.category || ''}`));
    if (match) {
      used.add(match.id);
      out.push({ job: match, img: asset.img });
    }
  }
  return out;
}

function filteredJobs() {
  const q = state.filters.q.trim().toLowerCase();
  return state.jobs.filter((j) => {
    if (state.filters.savedOnly && !state.savedIds.includes(j.id)) return false;
    if (state.filters.visaOnly && !j.visaSponsorship && j.sponsorshipStatus !== 'confirmed' && j.sponsorshipStatus !== 'subject_to_eligibility') return false;
    if (state.filters.country !== 'All' && j.destinationCountry !== state.filters.country) return false;
    if (state.filters.category !== 'All' && j.category !== state.filters.category) return false;
    if (q) {
      const hay = `${j.title} ${j.companyName} ${j.destinationCountry} ${j.location} ${j.category || ''}`.toLowerCase();
      if (!q.split(/\s+/).every((tok) => hay.includes(tok))) return false;
    }
    return true;
  });
}

function buildContactCard() {
  return el('section', { className: 'contact-card' },
    el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
      el('div', {},
        el('h2', { style: 'font-size:18px;' }, 'Need help finding a role?'),
        el('p', { className: 'muted' }, `Reach ${APP_NAME} directly on WhatsApp, Telegram, or Email.`)
      ),
      el('button', { type: 'button', className: 'btn btn-outline btn-sm', onClick: () => shareLink() }, `Share ${APP_NAME}`)
    ),
    el('div', { className: 'row-wrap' },
      el('a', {
        className: 'btn btn-whatsapp btn-sm',
        href: `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hello ${APP_NAME}, I would like assistance with international jobs.`)}`,
        target: '_blank',
        rel: 'noopener noreferrer',
      }, 'WhatsApp'),
      el('a', { className: 'btn btn-telegram btn-sm', href: TELEGRAM_URL, target: '_blank', rel: 'noopener noreferrer' }, 'Telegram'),
      el('a', { className: 'btn btn-outline btn-sm', href: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${APP_NAME} – Enquiry`)}` }, CONTACT_EMAIL)
    )
  );
}

function sectionHeader(title, subtitle, actionLabel, onAction) {
  return el('div', { className: 'section-header' },
    el('div', {},
      el('h2', {}, title),
      subtitle ? el('p', {}, subtitle) : null
    ),
    actionLabel && onAction
      ? el('button', { type: 'button', className: 'text-link-btn', onClick: onAction }, actionLabel)
      : null
  );
}

function renderHome(root) {
  let homeQuery = '';
  const searchInput = el('input', {
    className: 'hero-search-input',
    type: 'search',
    placeholder: 'Search nurse, driver, cleaner, UK…',
    'aria-label': 'Search nurse, driver, cleaner, UK',
    onInput: (e) => { homeQuery = e.target.value; },
  });

  // 1. Original Hero Banner Card (dark gradient image overlay + blush form panel)
  root.appendChild(el('section', { className: 'hero-card' },
    el('div', { className: 'hero-media' },
      el('img', { src: '/images/hero_global_careers.jpg', alt: `Global professionals at ${APP_NAME}` }),
      el('div', { className: 'hero-overlay' },
        el('span', { className: 'hero-eyebrow' }, 'GLOBAL RECRUITMENT'),
        el('h1', { className: 'hero-title' }, 'Your Career. Your Future.')
      )
    ),
    el('form', {
      className: 'hero-body',
      onSubmit: (e) => {
        e.preventDefault();
        state.filters = { q: homeQuery, country: 'All', category: 'All', visaOnly: false, savedOnly: false };
        state.page = 1;
        navigate('jobs');
      },
    },
      el('p', { className: 'hero-sub' }, 'Discover international jobs, scholarships, and verified global employers with transparent visa guidance.'),
      el('div', { className: 'hero-search-input-wrap' },
        el('span', { className: 'hero-search-icon' }, searchIcon()),
        searchInput
      ),
      el('button', { type: 'submit', className: 'btn hero-primary-btn' }, 'Explore International Jobs →'),
      el('div', { className: 'dual-cta-row' },
        el('button', {
          type: 'button',
          className: 'dual-cta-card',
          onClick: () => navigate('jobs'),
        },
          el('span', { className: 'cta-icon' }, workIcon()),
          el('strong', {}, 'Job Seeker'),
          el('span', {}, 'Browse & apply')
        ),
        el('button', {
          type: 'button',
          className: 'dual-cta-card dark',
          onClick: () => { state.employerSubmitted = false; navigate('employer'); },
        },
          el('span', { className: 'cta-icon' }, workIcon()),
          el('strong', {}, 'Continue as a Hirer'),
          el('span', {}, 'Post vacancies')
        )
      )
    )
  ));

  // 2. Original Pastel Stats Strip (5 cards)
  root.appendChild(el('section', { className: 'h-scroll stats-scroll', 'aria-label': 'Platform highlights' },
    el('div', { className: 'pastel-stat bg-lavender' }, el('strong', {}, state.loading ? '…' : String(state.stats.totalJobs)), el('span', {}, 'Open Vacancies')),
    el('div', { className: 'pastel-stat bg-periwinkle-stat' }, el('strong', {}, state.loading ? '…' : String(state.stats.totalCountries)), el('span', {}, 'Countries')),
    el('div', { className: 'pastel-stat bg-stone' }, el('strong', {}, state.loading ? '…' : String(state.stats.totalCompanies)), el('span', {}, 'Employers')),
    el('div', { className: 'pastel-stat bg-sage' }, el('strong', {}, state.loading ? '…' : String(state.stats.totalVisa)), el('span', {}, 'Visa Sponsored')),
    el('div', { className: 'pastel-stat bg-blush-stat' }, el('strong', {}, state.loading ? '…' : String(state.stats.totalCasual)), el('span', {}, 'Entry & Trades'))
  ));

  // 3. Popular Job Opportunities (horizontal carousel with 8 unique photos)
  const featured = pickFeatured(state.jobs);
  if (featured.length > 0) {
    root.appendChild(el('section', { className: 'section-stack' },
      sectionHeader(
        'Popular Job Opportunities',
        'Hand-picked high-demand roles across top hiring corridors',
        'View all',
        () => navigate('jobs')
      ),
      el('div', { className: 'h-scroll' },
        ...featured.map((f) => el('div', { className: 'featured-card-slot' }, buildJobCard(f.job, f.img)))
      )
    ));
  }

  // 4. Popular Categories (pastel FlowRow chips)
  const catClasses = ['cat-lavender', 'cat-periwinkle', 'cat-stone', 'cat-sage'];
  root.appendChild(el('section', { className: 'section-stack' },
    sectionHeader(
      'Popular Categories',
      'Jump directly into the sectors hiring internationally',
      'All jobs',
      () => navigate('jobs')
    ),
    el('div', { className: 'chips' },
      ...POPULAR_CATEGORIES.map((cat, idx) => el('button', {
        type: 'button',
        className: `cat-chip ${catClasses[idx % 4]}`,
        onClick: () => {
          state.filters = { q: '', country: 'All', category: cat, visaOnly: false, savedOnly: false };
          state.page = 1;
          navigate('jobs');
        },
      }, cat))
    )
  ));

  // 5. Visa Sponsorship Roles (top 3)
  const visaRoles = state.jobs.filter(isVisaSponsoredJob).slice(0, 3);
  if (visaRoles.length > 0) {
    root.appendChild(el('section', { className: 'section-stack' },
      sectionHeader(
        'Visa Sponsorship Roles',
        'Roles noting confirmed or eligibility-based sponsorship',
        'Filter',
        () => {
          state.filters = { q: '', country: 'All', category: 'All', visaOnly: true, savedOnly: false };
          state.page = 1;
          navigate('jobs');
        }
      ),
      el('div', { className: 'cards-stack' }, ...visaRoles.map((j) => buildJobCard(j)))
    ));
  }

  // 6. Healthcare & Nursing (top 2)
  const healthcareRoles = state.jobs
    .filter((j) => /nurs|caregiv|healthcare|medical|clinical/i.test(`${j.category || ''} ${j.title || ''}`))
    .slice(0, 2);
  if (healthcareRoles.length > 0) {
    root.appendChild(el('section', { className: 'section-stack' },
      sectionHeader(
        'Healthcare & Nursing',
        'Nurses, caregivers, and clinical support roles abroad',
        'See all',
        () => {
          state.filters = { q: '', country: 'All', category: 'Nursing and Caregiving', visaOnly: false, savedOnly: false };
          state.page = 1;
          navigate('jobs');
        }
      ),
      el('div', { className: 'cards-stack' }, ...healthcareRoles.map((j) => buildJobCard(j)))
    ));
  }

  // 7. Official Global Scholarships Preview Card
  root.appendChild(el('section', { className: 'scholarship-preview' },
    el('div', { className: 'scholarship-preview-head' },
      schoolIcon(),
      el('h2', {}, 'Official Global Scholarships')
    ),
    el('p', { className: 'scholarship-preview-desc' },
      `Explore ${SCHOLARSHIPS.length} verified government and foundation funding portals including Chevening, Commonwealth, DAAD, Fulbright & Erasmus Mundus.`
    ),
    ...SCHOLARSHIPS.slice(0, 2).map((s) => {
      const href = safeUrl(s.url);
      return el('a', {
        className: 'scholarship-mini',
        href: href || '/scholarships',
        target: href ? '_blank' : false,
        rel: href ? 'noopener noreferrer' : false,
      },
        el('div', {},
          el('strong', {}, s.title),
          el('span', {}, `${s.country} • ${s.funding}`)
        ),
        el('span', { className: 'scholarship-mini-arrow', 'aria-hidden': 'true' }, '→')
      );
    }),
    el('button', {
      type: 'button',
      className: 'text-link-btn',
      style: 'align-self:flex-start;color:var(--ink);',
      onClick: () => navigate('scholarships'),
    }, 'Browse all scholarships')
  ));

  // 8. Top Hiring Destinations (horizontal carousel with sector notes)
  root.appendChild(el('section', { className: 'section-stack' },
    sectionHeader('Top Hiring Destinations', 'Tap a country to browse open vacancies'),
    el('div', { className: 'h-scroll' },
      ...DESTINATIONS.map((d) => el('button', {
        type: 'button',
        className: 'dest-card',
        onClick: () => {
          state.filters = { q: '', country: d.name, category: 'All', visaOnly: false, savedOnly: false };
          state.page = 1;
          navigate('jobs');
        },
      },
        el('span', { className: 'dest-flag', 'aria-hidden': 'true' }, d.flag),
        el('strong', {}, d.name),
        el('span', {}, d.note)
      ))
    )
  ));

  // 9. Work Visas & Relocation Guide Teaser Card
  root.appendChild(el('button', {
    type: 'button',
    className: 'visa-teaser',
    onClick: () => navigate('visa'),
  },
    el('img', { src: '/images/visa_journey.jpg', alt: 'Passport and international travel documents' }),
    el('div', { className: 'visa-teaser-body' },
      el('div', { className: 'visa-teaser-title' },
        globeIcon(),
        el('h2', {}, 'Work Visas & Relocation Guide')
      ),
      el('p', { className: 'muted' }, 'Country-specific pathways, required documents checklist, and official government links for 8 major destinations.'),
      el('span', { className: 'visa-teaser-cta' }, 'Open visa guide →')
    )
  ));

  // 10. How It Works (4 Steps)
  root.appendChild(el('section', { className: 'how-card' },
    el('h2', {}, 'How It Works'),
    el('div', { className: 'how-steps' },
      ...[
        ['01', 'Explore verified international jobs & filter by destination or sponsorship.'],
        ['02', 'Save opportunities you like and prepare your updated CV and documents.'],
        ['03', 'Apply directly to vacancies and track submission statuses.'],
        ['04', 'Review official embassy links and prepare your travel with our visa guide.'],
      ].map(([step, desc]) => el('div', { className: 'how-step' },
        el('span', { className: 'how-badge' }, step),
        el('p', {}, desc)
      ))
    )
  ));

  // 11. Hiring Global Talent? Dark Callout Card
  root.appendChild(el('section', { className: 'hirer-callout' },
    el('div', { className: 'hirer-callout-head' },
      verifiedIcon(20),
      el('h2', {}, 'Hiring Global Talent?')
    ),
    el('p', {}, `Register your organization on ${APP_NAME} or send our recruitment desk a hiring enquiry.`),
    el('div', { className: 'hirer-callout-actions' },
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        onClick: () => { state.employerSubmitted = false; navigate('employer'); },
      }, 'Employer Portal'),
      el('a', {
        className: 'btn btn-outline-light',
        href: `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(`${APP_NAME} – Hiring Enquiry`)}`,
      }, 'Send Enquiry')
    )
  ));

  // 12. Need Assistance? Contact & Share Card
  root.appendChild(buildContactCard());
}

function renderJobs(root) {
  const list = filteredJobs();
  const shown = list.slice(0, state.page * JOBS_PER_PAGE);

  root.appendChild(el('section', { className: 'panel bg-blush' },
    el('h1', { style: 'font-size:26px;' }, 'International Jobs'),
    el('p', { className: 'muted' }, `${list.length} matching roles across ${state.stats.totalCountries} countries`),
    el('div', { className: 'form-grid' },
      el('input', {
        className: 'input',
        type: 'search',
        value: state.filters.q,
        placeholder: 'Search title, company, country…',
        onInput: (e) => { state.filters.q = e.target.value; state.page = 1; render(); },
      }),
      el('select', {
        className: 'select',
        onChange: (e) => { state.filters.country = e.target.value; state.page = 1; render(); },
      },
        ...['All', ...COUNTRIES].map((c) => el('option', { value: c, selected: state.filters.country === c }, c === 'All' ? 'All countries' : c))
      )
    ),
    el('div', { className: 'chips' },
      el('button', {
        type: 'button',
        className: `chip ${state.filters.visaOnly ? 'active' : ''}`,
        onClick: () => { state.filters.visaOnly = !state.filters.visaOnly; state.page = 1; render(); },
      }, 'Visa Sponsored'),
      el('button', {
        type: 'button',
        className: `chip ${state.filters.savedOnly ? 'active' : ''}`,
        onClick: () => { state.filters.savedOnly = !state.filters.savedOnly; state.page = 1; render(); },
      }, `Saved (${state.savedIds.length})`),
      el('button', {
        type: 'button',
        className: 'chip',
        onClick: () => { state.filters = { q: '', country: 'All', category: 'All', visaOnly: false, savedOnly: false }; state.page = 1; render(); },
      }, 'Reset Filters')
    )
  ));

  if (state.loading) {
    root.appendChild(el('div', { className: 'panel' }, el('p', {}, 'Loading verified vacancies…')));
    return;
  }

  if (shown.length === 0) {
    root.appendChild(el('div', { className: 'panel' }, el('p', {}, 'No matching jobs found. Try clearing your filters.')));
    return;
  }

  root.appendChild(el('div', { className: 'cards-grid cards-grid-wide' }, ...shown.map((j) => buildJobCard(j))));

  if (shown.length < list.length) {
    root.appendChild(el('button', {
      type: 'button',
      className: 'btn btn-outline',
      onClick: () => { state.page++; render(); },
    }, `Load more (${list.length - shown.length} remaining)`));
  }
}

function renderScholarships(root) {
  const list = SCHOLARSHIPS.filter((s) => {
    const q = state.scholarshipQ.trim().toLowerCase();
    const okQ = !q || `${s.title} ${s.provider} ${s.country} ${s.level}`.toLowerCase().includes(q);
    const okF = state.scholarshipFunding === 'All' || s.funding === state.scholarshipFunding;
    return okQ && okF;
  });

  root.appendChild(el('section', { className: 'panel bg-periwinkle' },
    el('h1', { style: 'font-size:26px;' }, 'Official Scholarships'),
    el('p', {}, `Direct links to ${SCHOLARSHIPS.length} verified government, foundation, and university portals.`),
    el('input', {
      className: 'input',
      type: 'search',
      value: state.scholarshipQ,
      placeholder: 'Search Chevening, Germany, Masters…',
      onInput: (e) => { state.scholarshipQ = e.target.value; render(); },
    }),
    el('div', { className: 'chips' },
      ...['All', 'Fully Funded', 'Partially Funded', 'Varies by Programme'].map((f) => el('button', {
        type: 'button',
        className: `chip ${state.scholarshipFunding === f ? 'active' : ''}`,
        onClick: () => { state.scholarshipFunding = f; render(); },
      }, f))
    )
  ));

  root.appendChild(el('div', { className: 'cards-grid cards-grid-wide' },
    ...list.map((s) => {
      const href = safeUrl(s.url);
      return el('article', { className: 'panel' },
        el('h3', { style: 'font-size:16px;' }, s.title),
        el('p', { className: 'muted' }, s.provider),
        el('div', { className: 'pills' },
          el('span', { className: 'pill' }, s.country),
          el('span', { className: `pill ${s.funding === 'Fully Funded' ? 'pill-sage' : 'pill-lavender'}` }, s.funding),
          el('span', { className: 'pill' }, s.level)
        ),
        href ? el('a', { href, target: '_blank', rel: 'noopener noreferrer', className: 'btn btn-primary', style: 'margin-top:auto;' }, 'Visit Official Portal') : null
      );
    })
  ));
}

function renderVisa(root) {
  const active = VISA_GUIDES.find((g) => g.short === state.visaGuide) || VISA_GUIDES[0];
  const activeHref = safeUrl(active.url);

  root.appendChild(el('section', { className: 'visa-card' },
    el('div', { className: 'visa-card-body' },
      el('h1', { style: 'font-size:28px;' }, 'International Work Visa Guide'),
      el('p', { className: 'muted' }, 'Country-specific work pathways, checklists, and official government links.')
    ),
    el('img', { src: '/images/visa_journey.jpg', alt: 'Passport and travel documentation' })
  ));

  root.appendChild(el('section', { className: 'panel' },
    el('h2', {}, 'Country-Specific Visa Guidance'),
    el('div', { className: 'chips' },
      ...VISA_GUIDES.map((g) => el('button', {
        type: 'button',
        className: `chip ${g.short === active.short ? 'active' : ''}`,
        onClick: () => { state.visaGuide = g.short; render(); },
      }, g.short))
    ),
    el('div', { className: 'panel bg-blush' },
      el('h3', {}, active.full),
      el('p', { style: 'color:var(--brand);font-weight:700;font-size:13px;' }, active.pathway),
      el('ul', { className: 'bullets' }, ...active.points.map((p) => el('li', {}, p))),
      activeHref ? el('a', { href: activeHref, target: '_blank', rel: 'noopener noreferrer', className: 'btn btn-dark', style: 'align-self:flex-start;' }, 'Official Government Site') : null
    )
  ));

  root.appendChild(buildContactCard());
}

function renderEmployer(root) {
  root.appendChild(el('section', { className: 'panel', style: 'max-width:740px;width:100%;margin:0 auto;' },
    el('h1', { style: 'font-size:26px;' }, 'Employer Registration'),
    state.employerSubmitted
      ? el('div', { className: 'banner banner-warn' },
          el('strong', {}, 'Your details have been submitted and are under review.'),
          ' Our team will review your submission for approval.'
        )
      : null,
    el('form', {
      className: 'form-grid',
      onSubmit: (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const entry = {
          id: `emp_${Date.now()}`,
          companyName: String(fd.get('companyName') || '').trim(),
          country: String(fd.get('country') || '').trim(),
          city: String(fd.get('city') || '').trim(),
          industry: String(fd.get('industry') || '').trim(),
          registrationNumber: String(fd.get('registrationNumber') || '').trim(),
          website: String(fd.get('website') || '').trim(),
          contactName: String(fd.get('contactName') || '').trim(),
          contactEmail: String(fd.get('contactEmail') || '').trim(),
          contactPhone: String(fd.get('contactPhone') || '').trim(),
          description: String(fd.get('description') || '').trim(),
          status: 'pending',
          submittedAt: new Date().toISOString().slice(0, 10),
        };
        if (entry.companyName.length < 2 || !entry.contactName || !entry.contactEmail) {
          toast('Please fill in company name, contact person, and email.');
          return;
        }
        state.submissions.unshift(entry);
        saveJson(SUBMISSIONS_KEY, state.submissions);
        state.employerSubmitted = true;
        toast('Your details have been submitted and are under review.');
        render();
      },
    },
      el('div', { className: 'field' }, el('label', {}, 'Company name *'), el('input', { name: 'companyName', className: 'input', required: true })),
      el('div', { className: 'field' }, el('label', {}, 'Country *'), el('select', { name: 'country', className: 'select' }, ...COUNTRIES.map((c) => el('option', { value: c }, c)))),
      el('div', { className: 'field' }, el('label', {}, 'City'), el('input', { name: 'city', className: 'input' })),
      el('div', { className: 'field' }, el('label', {}, 'Industry *'), el('select', { name: 'industry', className: 'select' }, ...INDUSTRIES.map((i) => el('option', { value: i }, i)))),
      el('div', { className: 'field' }, el('label', {}, 'Business registration number'), el('input', { name: 'registrationNumber', className: 'input' })),
      el('div', { className: 'field' }, el('label', {}, 'Website'), el('input', { name: 'website', className: 'input', placeholder: 'https://' })),
      el('div', { className: 'field' }, el('label', {}, 'Contact person *'), el('input', { name: 'contactName', className: 'input', required: true })),
      el('div', { className: 'field' }, el('label', {}, 'Business email *'), el('input', { name: 'contactEmail', type: 'email', className: 'input', required: true })),
      el('div', { className: 'field field-full' }, el('label', {}, 'Phone number'), el('input', { name: 'contactPhone', className: 'input' })),
      el('div', { className: 'field field-full' }, el('label', {}, 'Organization description'), el('textarea', { name: 'description', rows: '3', className: 'textarea' })),
      el('div', { className: 'field field-full' }, el('button', { type: 'submit', className: 'btn btn-primary', style: 'width:100%;' }, 'Submit for Review'))
    )
  ));
}

async function handleAdminSignIn(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  const email = String(fd.get('email') || '').trim();
  const password = String(fd.get('password') || '');

  if (!email || !password) {
    state.adminError = 'Please enter both email and password.';
    render();
    return;
  }

  state.adminBusy = true;
  state.adminError = '';
  render();

  try {
    const res = await fetch('/api/admin/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'fetch',
      },
      body: JSON.stringify({ email, password }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || !data.token) {
      state.adminError = data.error || 'Invalid email or password.';
      return;
    }
    state.adminToken = data.token;
    state.adminEmail = data.email || email;
    state.adminError = '';
    toast('Signed in to admin portal.');
  } catch {
    state.adminError = 'Unable to reach the sign-in service. Please try again.';
  } finally {
    state.adminBusy = false;
    render();
  }
}

async function handleAdminSignOut() {
  state.adminToken = null;
  state.adminEmail = '';
  state.adminError = '';
  try {
    await fetch('/api/admin/logout', {
      method: 'POST',
      headers: { 'X-Requested-With': 'fetch' },
    });
  } catch { /* ignore */ }
  toast('Signed out.');
  render();
}

function renderAdmin(root) {
  // Strictly gated by server-verified email & password on /admin only
  if (!state.adminToken) {
    root.appendChild(el('section', { className: 'auth-card' },
      el('div', { className: 'auth-badge' }, lockIcon()),
      el('div', {},
        el('h1', { style: 'font-size:24px;' }, 'Admin Sign In'),
        el('p', { className: 'muted', style: 'margin-top:4px;' }, 'Enter your administrator email and password to continue.')
      ),
      state.adminError
        ? el('div', { className: 'banner banner-err', role: 'alert' }, state.adminError)
        : null,
      el('form', { className: 'section-stack', onSubmit: handleAdminSignIn },
        el('div', { className: 'field' },
          el('label', { for: 'adminEmailInput' }, 'Email'),
          el('input', {
            id: 'adminEmailInput',
            name: 'email',
            type: 'email',
            className: 'input',
            autocomplete: 'username',
            required: true,
            placeholder: 'admin@example.com',
          })
        ),
        el('div', { className: 'field' },
          el('label', { for: 'adminPasswordInput' }, 'Password'),
          el('input', {
            id: 'adminPasswordInput',
            name: 'password',
            type: 'password',
            className: 'input',
            autocomplete: 'current-password',
            required: true,
            placeholder: 'Enter password',
          })
        ),
        el('button', {
          type: 'submit',
          className: 'btn btn-primary',
          style: 'width:100%;',
          disabled: state.adminBusy,
        }, state.adminBusy ? 'Signing in…' : 'Sign In')
      ),
      el('button', {
        type: 'button',
        className: 'text-link-btn',
        style: 'align-self:center;',
        onClick: () => navigate('home'),
      }, '← Back to Home')
    ));
    return;
  }

  root.appendChild(el('section', { className: 'panel' },
    el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
      el('div', {},
        el('h1', { style: 'font-size:26px;' }, `Employer Approvals (${state.submissions.length})`),
        el('p', { className: 'muted' }, `Signed in as ${state.adminEmail}`)
      ),
      el('button', { type: 'button', className: 'btn btn-outline btn-sm', onClick: handleAdminSignOut }, 'Sign Out')
    ),
    el('div', { className: 'banner banner-info' },
      'Submissions shown here are stored in this browser. For shared cross-device approvals, open the ',
      el('strong', {}, 'TimeStamp Employers Android app'),
      ' (connected to Firebase Firestore).'
    ),
    state.submissions.length === 0
      ? el('p', { className: 'muted' }, 'No employer registration submissions yet.')
      : el('div', { className: 'section-stack' },
          ...state.submissions.map((sub) => el('article', { className: 'panel bg-blush' },
            el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
              el('strong', { style: 'font-size:16px;' }, sub.companyName),
              el('span', { className: `pill ${sub.status === 'approved' ? 'pill-sage' : sub.status === 'rejected' ? 'pill-err' : 'pill-warn'}` }, sub.status.toUpperCase())
            ),
            el('p', { className: 'muted' }, `${sub.country}${sub.city ? `, ${sub.city}` : ''} · ${sub.industry}`),
            el('p', {}, `Contact: ${sub.contactName} (${sub.contactEmail})`),
            sub.registrationNumber ? el('p', { className: 'muted' }, `Reg #: ${sub.registrationNumber}`) : null,
            el('div', { className: 'row-wrap' },
              el('button', {
                type: 'button',
                className: 'btn btn-primary btn-sm',
                disabled: sub.status === 'approved',
                onClick: () => { sub.status = 'approved'; saveJson(SUBMISSIONS_KEY, state.submissions); toast('Employer approved.'); render(); },
              }, 'Approve'),
              el('button', {
                type: 'button',
                className: 'btn btn-danger btn-sm',
                disabled: sub.status === 'rejected',
                onClick: () => { sub.status = 'rejected'; saveJson(SUBMISSIONS_KEY, state.submissions); toast('Employer rejected.'); render(); },
              }, 'Reject')
            )
          ))
        )
  ));
}

function render() {
  const root = document.getElementById('app');
  root.replaceChildren();
  if (state.route === 'jobs') renderJobs(root);
  else if (state.route === 'scholarships') renderScholarships(root);
  else if (state.route === 'visa') renderVisa(root);
  else if (state.route === 'employer') renderEmployer(root);
  else if (state.route === 'admin') renderAdmin(root);
  else renderHome(root);
}

async function init() {
  document.querySelectorAll('[data-nav]').forEach((node) => {
    node.addEventListener('click', (e) => {
      e.preventDefault();
      navigate(node.dataset.nav);
    });
  });

  const shareHeaderBtn = document.getElementById('shareHeaderBtn');
  if (shareHeaderBtn) shareHeaderBtn.addEventListener('click', () => shareLink());

  const shareMobileBtn = document.getElementById('shareMobileBtn');
  if (shareMobileBtn) {
    shareMobileBtn.addEventListener('click', () => {
      closeMobileMenu();
      shareLink();
    });
  }

  const menuToggleBtn = document.getElementById('menuToggleBtn');
  if (menuToggleBtn) menuToggleBtn.addEventListener('click', toggleMobileMenu);

  document.addEventListener('click', (e) => {
    const header = document.getElementById('siteHeader');
    const drawer = document.getElementById('mobileNav');
    if (drawer && !drawer.hidden && header && !header.contains(e.target)) {
      closeMobileMenu();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileMenu();
      const modalRoot = document.getElementById('modalRoot');
      if (modalRoot && modalRoot.hasChildNodes()) modalRoot.replaceChildren();
    }
  });

  window.addEventListener('popstate', () => navigate(readRouteFromPath(), false));
  navigate(state.route, false);

  try {
    const res = await fetch('/data/jobs-seed.json', { cache: 'force-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const jobs = Array.isArray(data.jobs) ? data.jobs : [];
    state.jobs = jobs;
    const countries = new Set();
    const counts = {};
    const companies = new Set();
    let visa = 0;
    let casual = 0;
    for (const j of jobs) {
      if (j.destinationCountry) {
        countries.add(j.destinationCountry);
        counts[j.destinationCountry] = (counts[j.destinationCountry] || 0) + 1;
      }
      if (j.companyName) companies.add(String(j.companyName).toLowerCase());
      if (isVisaSponsoredJob(j)) visa++;
      if (/clean|driver|warehouse|factory|security|cook|chef|hotel|trade|labour|casual|entry/i.test(`${j.category || ''} ${j.title || ''} ${j.employmentType || ''}`)) {
        casual++;
      }
    }
    state.countryCounts = counts;
    state.stats = {
      totalJobs: jobs.length,
      totalCountries: countries.size,
      totalCompanies: companies.size,
      totalVisa: visa,
      totalCasual: casual,
    };
  } catch (err) {
    console.warn('Could not load jobs-seed.json:', err);
  } finally {
    state.loading = false;
    render();
  }
}

init();
