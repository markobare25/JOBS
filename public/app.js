const APP_NAME = 'TimeStamp Careers';
const CONTACT_EMAIL = 'support@timestampcareers.com';
const WHATSAPP_NUMBER = '19125091703'; // Preserved from Constants.kt
const AGENCY_FEE_USD = 10;
const JOBS_PER_PAGE = 25;

const SAVED_KEY = 'tsc_saved_jobs_v1';
const SUBMISSIONS_KEY = 'tsc_employer_submissions_v1';
const APPLICATIONS_KEY = 'tsc_applications_v1';
const USER_KEY = 'tsc_seeker_user_v1';
const PAYMENT_KEY = 'tsc_payment_status_v1';
const NOTIFS_KEY = 'tsc_notifications_v1';

const PAYMENT_COUNTRIES = [
  { name: 'Kenya', currency: 'KES', rate: 129.5, decimals: 2, methods: ['M-Pesa STK Push', 'Card (Visa / Mastercard)'] },
  { name: 'Uganda', currency: 'UGX', rate: 3680, decimals: 0, methods: ['Mobile Money (MTN / Airtel)', 'Card (Visa / Mastercard)'] },
  { name: 'Tanzania', currency: 'TZS', rate: 2620, decimals: 0, methods: ['Mobile Money (M-Pesa / Tigo Pesa)', 'Card (Visa / Mastercard)'] },
  { name: 'Nigeria', currency: 'NGN', rate: 1580, decimals: 2, methods: ['Bank Transfer', 'Mobile Money', 'Card (Visa / Mastercard)'] },
  { name: 'Ghana', currency: 'GHS', rate: 15.2, decimals: 2, methods: ['Mobile Money (MTN / Telecel)', 'Card (Visa / Mastercard)'] },
  { name: 'South Africa', currency: 'ZAR', rate: 18.2, decimals: 2, methods: ['Instant Bank / EFT', 'Card (Visa / Mastercard)'] },
  { name: 'Rwanda', currency: 'RWF', rate: 1380, decimals: 0, methods: ['Mobile Money (MTN MoMo)', 'Card (Visa / Mastercard)'] },
  { name: 'Ethiopia', currency: 'ETB', rate: 125, decimals: 2, methods: ['Card (Visa / Mastercard)', 'Mobile Money'] },
  { name: 'Zambia', currency: 'ZMW', rate: 27.5, decimals: 2, methods: ['Mobile Money (Airtel / MTN)', 'Card (Visa / Mastercard)'] },
  { name: 'United Kingdom', currency: 'GBP', rate: 0.79, decimals: 2, methods: ['Card (Visa / Mastercard)'] },
  { name: 'United States', currency: 'USD', rate: 1, decimals: 2, methods: ['Card (Visa / Mastercard)'] },
  { name: 'Canada', currency: 'CAD', rate: 1.39, decimals: 2, methods: ['Card (Visa / Mastercard)'] },
  { name: 'Germany', currency: 'EUR', rate: 0.92, decimals: 2, methods: ['Card (Visa / Mastercard)'] },
  { name: 'Ireland', currency: 'EUR', rate: 0.92, decimals: 2, methods: ['Card (Visa / Mastercard)'] },
  { name: 'United Arab Emirates', currency: 'AED', rate: 3.6725, decimals: 2, methods: ['Card (Visa / Mastercard)'] },
  { name: 'Australia', currency: 'AUD', rate: 1.53, decimals: 2, methods: ['Card (Visa / Mastercard)'] },
  { name: 'India', currency: 'INR', rate: 84.5, decimals: 2, methods: ['Card (Visa / Mastercard)'] },
];

const QUICK_FILTERS = [
  { id: 'All', label: 'All' },
  { id: 'Healthcare', label: 'Healthcare' },
  { id: 'Tech', label: 'Tech' },
  { id: 'Finance', label: 'Finance' },
  { id: 'Hospitality', label: 'Hospitality' },
  { id: 'Logistics', label: 'Logistics' },
  { id: 'Sales', label: 'Sales' },
  { id: 'Admin', label: 'Admin' },
];

const CATEGORY_TO_GROUP = {
  'Healthcare and Medical': 'Healthcare',
  'Nursing and Caregiving': 'Healthcare',
  'Medical Laboratory': 'Healthcare',
  'Software Development': 'Tech',
  'Artificial Intelligence': 'Tech',
  'Cybersecurity': 'Tech',
  'Information Technology': 'Tech',
  'Engineering': 'Tech',
  'Finance and Accounting': 'Finance',
  'Hotels and Restaurants': 'Hospitality',
  'Cleaning and General Labour': 'Hospitality',
  'Transport and Logistics': 'Logistics',
  'Driving': 'Logistics',
  'Warehouse and Factory': 'Logistics',
  'Manufacturing': 'Logistics',
  'Construction': 'Logistics',
  'Skilled Trades': 'Logistics',
  'Sales and Marketing': 'Sales',
  'Customer Service': 'Sales',
  'Administration': 'Admin',
  'Security': 'Admin',
};

const INDUSTRIES = [
  'Healthcare', 'Technology', 'Hospitality & Tourism', 'Construction & Trades',
  'Transport & Logistics', 'Manufacturing', 'Financial Services',
  'Retail & Customer Service', 'Education & Training', 'Security & Facilities',
  'Administration & Operations',
];

const DEFAULT_COUNTRIES = [
  'United Kingdom', 'Canada', 'United States', 'Germany', 'Australia',
  'New Zealand', 'Ireland', 'Netherlands', 'Sweden', 'Norway', 'France',
  'Switzerland', 'United Arab Emirates', 'Saudi Arabia', 'Singapore',
];

const SCHOLARSHIPS = [
  { id: 'chevening', title: 'Chevening Scholarships', provider: 'UK FCDO', country: 'United Kingdom', funding: 'Fully Funded', url: 'https://www.chevening.org/scholarships/' },
  { id: 'commonwealth', title: 'Commonwealth Scholarships', provider: 'CSC (UK)', country: 'United Kingdom', funding: 'Fully Funded', url: 'https://cscuk.fcdo.gov.uk/scholarships/' },
  { id: 'daad', title: 'DAAD International Scholarships', provider: 'DAAD Germany', country: 'Germany', funding: 'Varies', url: 'https://www2.daad.de/deutschland/stipendium/datenbank/en/21148-scholarship-database/' },
  { id: 'erasmus', title: 'Erasmus Mundus Joint Masters', provider: 'European Union', country: 'Europe', funding: 'Fully Funded', url: 'https://www.eacea.ec.europa.eu/scholarships/erasmus-mundus-catalogue_en' },
  { id: 'fulbright', title: 'Fulbright Foreign Student Program', provider: 'U.S. Department of State', country: 'United States', funding: 'Varies', url: 'https://foreign.fulbrightonline.org/' },
  { id: 'australia-awards', title: 'Australia Awards Scholarships', provider: 'Australian DFAT', country: 'Australia', funding: 'Fully Funded', url: 'https://www.dfat.gov.au/people-to-people/australia-awards/australia-awards-scholarships' },
  { id: 'ireland', title: 'Government of Ireland Scholarships', provider: 'HEA Ireland', country: 'Ireland', funding: 'Partially Funded', url: 'https://hea.ie/policy/internationalisation/goi-ies/' },
  { id: 'vanier', title: 'Vanier Canada Graduate Scholarships', provider: 'Government of Canada', country: 'Canada', funding: 'Fully Funded', url: 'https://vanier.gc.ca/' },
];

const VISA_GUIDES = [
  { short: 'UK', full: 'United Kingdom', pathway: 'Skilled Worker / Health & Care Worker Visa', url: 'https://www.gov.uk/skilled-worker-visa', points: ['Valid job offer and Certificate of Sponsorship from a licensed UK sponsor.', 'Approved English proof where required.', 'Salary threshold and TB test for listed countries.'] },
  { short: 'USA', full: 'United States', pathway: 'H-1B / H-2B / EB-3 Pathways', url: 'https://travel.state.gov/content/travel/en/us-visas/employment.html', points: ['Employer petition filed with USCIS before interview.', 'Degree equivalency or verified work experience.', 'Annual caps apply to categories such as H-1B.'] },
  { short: 'Canada', full: 'Canada', pathway: 'Express Entry / PNP / Work Permit', url: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/work-canada.html', points: ['Language results and credential assessment.', 'Employer permits typically require an LMIA.', 'Proof of funds and police clearance.'] },
  { short: 'Australia', full: 'Australia', pathway: 'Skills in Demand (Subclass 482) / 189 / 190', url: 'https://immi.homeaffairs.gov.au/visas/working-in-australia', points: ['Eligible skilled occupation listing.', 'Skills assessment and employer nomination.', 'Health and character clearances.'] },
  { short: 'Germany', full: 'Germany', pathway: 'EU Blue Card / Opportunity Card', url: 'https://www.make-it-in-germany.com/en/visa-residence', points: ['Recognized degree or vocational qualification.', 'Employment contract meeting salary threshold.', 'Health insurance proof required.'] },
  { short: 'Ireland', full: 'Ireland', pathway: 'Critical Skills / General Employment Permit', url: 'https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/', points: ['Job offer from an Irish-registered employer.', 'Permit approved prior to entry visa if needed.', 'Registration required for regulated roles.'] },
];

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

const defaultNotifs = [
  { id: 'welcome_fee', title: 'Agency fee pending', message: 'Complete your one-time USD 10 agency fee to unlock instant applications.', read: false, time: 'Now' },
];

const state = {
  route: readRouteFromPath(),
  portalTab: 'home', // home | jobs | scholarships | visa | profile
  jobs: [],
  countries: DEFAULT_COUNTRIES,
  loading: true,
  filters: { q: '', country: 'All', group: 'All' },
  page: 1,
  visaGuide: 'UK',
  employerSubmitted: false,
  authMode: 'signin', // signin | register
  authError: '',
  pendingApplyJobId: null,
  paymentCountry: 'Kenya',
  paymentMethod: 'M-Pesa STK Push',
  paymentRef: '',
  paymentError: '',
  // Never stores plaintext passwords in localStorage
  user: loadJson(USER_KEY, null),
  payment: loadJson(PAYMENT_KEY, { status: 'pending', paidAt: null, method: null, reference: null, currency: 'USD', amountLocal: null }),
  savedIds: loadJson(SAVED_KEY, []),
  applications: loadJson(APPLICATIONS_KEY, []),
  submissions: loadJson(SUBMISSIONS_KEY, []),
  notifications: loadJson(NOTIFS_KEY, defaultNotifs),
  // Admin auth state kept strictly in JS memory
  adminToken: null,
  adminEmail: '',
  adminError: '',
  adminBusy: false,
};

function safeUrl(raw) {
  if (!raw) return null;
  try {
    const parsed = new URL(String(raw), window.location.origin);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return parsed.href;
    return null;
  } catch {
    return null;
  }
}

function readRouteFromPath() {
  const p = window.location.pathname.toLowerCase();
  if (p.startsWith('/portal') || p.startsWith('/dashboard')) return 'portal';
  if (p.startsWith('/auth') || p.startsWith('/login') || p.startsWith('/register')) return 'auth';
  if (p.startsWith('/payment')) return 'payment';
  if (p.startsWith('/scholarships')) return 'scholarships';
  if (p.startsWith('/visa')) return 'visa';
  if (p.startsWith('/employer')) return 'employer';
  if (p === '/admin' || p.startsWith('/admin/')) return 'admin';
  return 'home';
}

function isPortalLayout() {
  return state.route === 'portal' || state.route === 'payment';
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

function updateChrome() {
  const portal = isPortalLayout();
  document.body.classList.toggle('portal-mode', portal);

  const bottomNav = document.getElementById('portalBottomNav');
  if (bottomNav) {
    bottomNav.hidden = !portal;
    bottomNav.querySelectorAll('.bottom-nav-item').forEach((btn) => {
      btn.classList.toggle('active', state.route === 'portal' && btn.dataset.portalTab === state.portalTab);
    });
  }

  const bell = document.getElementById('notifBellBtn');
  const badge = document.getElementById('notifBadge');
  const unread = state.notifications.filter((n) => !n.read).length;
  if (bell) bell.hidden = !(portal || state.user);
  if (badge) {
    badge.hidden = unread === 0;
    badge.textContent = unread > 9 ? '9+' : String(unread);
  }

  const headerAuthBtn = document.getElementById('headerAuthBtn');
  const mobileAuthBtn = document.getElementById('mobileAuthBtn');
  if (headerAuthBtn) {
    if (state.user) {
      headerAuthBtn.textContent = state.user.firstName || 'Portal';
      headerAuthBtn.dataset.nav = 'portal';
    } else {
      headerAuthBtn.textContent = 'Sign In';
      headerAuthBtn.dataset.nav = 'auth';
    }
  }
  if (mobileAuthBtn) {
    mobileAuthBtn.textContent = state.user ? 'Job Seeker Portal' : 'Sign In / Register';
    mobileAuthBtn.dataset.nav = state.user ? 'portal' : 'auth';
  }

  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.nav === state.route);
  });
}

function navigate(route, push = true) {
  state.route = route;
  const path = route === 'home' ? '/' : `/${route}`;
  if (push && window.location.pathname !== path) {
    window.history.pushState({}, '', path);
  }
  closeMobileMenu();
  updateChrome();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigatePortalTab(tab) {
  state.portalTab = tab;
  state.route = 'portal';
  if (window.location.pathname !== '/portal') {
    window.history.pushState({}, '', '/portal');
  }
  updateChrome();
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

function svgIcon(paths, size = 20) {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '1.9');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  for (const spec of paths) {
    const child = document.createElementNS(ns, spec.tag);
    for (const [k, v] of Object.entries(spec.attrs)) child.setAttribute(k, String(v));
    svg.appendChild(child);
  }
  return svg;
}

const searchIcon = (size = 16) => svgIcon([
  { tag: 'circle', attrs: { cx: 11, cy: 11, r: 8 } },
  { tag: 'line', attrs: { x1: 21, y1: 21, x2: 16.65, y2: 16.65 } },
], size);

const userIcon = (size = 20) => svgIcon([
  { tag: 'path', attrs: { d: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' } },
  { tag: 'circle', attrs: { cx: 12, cy: 7, r: 4 } },
], size);

const cardIcon = (size = 20) => svgIcon([
  { tag: 'rect', attrs: { x: 2, y: 5, width: 20, height: 14, rx: 2 } },
  { tag: 'line', attrs: { x1: 2, y1: 10, x2: 22, y2: 10 } },
], size);

const docIcon = (size = 20) => svgIcon([
  { tag: 'path', attrs: { d: 'M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z' } },
  { tag: 'polyline', attrs: { points: '14 2 14 8 20 8' } },
  { tag: 'line', attrs: { x1: 8, y1: 13, x2: 16, y2: 13 } },
  { tag: 'line', attrs: { x1: 8, y1: 17, x2: 13, y2: 17 } },
], size);

const briefcaseIcon = (size = 20) => svgIcon([
  { tag: 'rect', attrs: { x: 2, y: 7, width: 20, height: 14, rx: 2 } },
  { tag: 'path', attrs: { d: 'M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16' } },
], size);

function toast(message) {
  const t = document.getElementById('toastRoot');
  t.textContent = message;
  t.hidden = false;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { t.hidden = true; }, 3000);
}

function addNotification(title, message) {
  state.notifications.unshift({
    id: `n_${Date.now()}`,
    title,
    message,
    read: false,
    time: 'Just now',
  });
  state.notifications = state.notifications.slice(0, 20);
  saveJson(NOTIFS_KEY, state.notifications);
  updateChrome();
}

async function shareBrand(title = APP_NAME, text = `${APP_NAME} — Simple, verified job listings worldwide.`) {
  const url = window.location.origin;
  if (navigator.share) {
    try {
      await navigator.share({ title, text, url });
      return;
    } catch { /* fallback */ }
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

function formatJobType(job) {
  const mode = String(job.workMode || '').trim();
  if (/remote/i.test(mode)) return 'Remote';
  const emp = String(job.employmentType || '').trim();
  if (/contract|temp/i.test(emp)) return 'Contract';
  if (/part/i.test(emp)) return 'Part-time';
  if (/intern/i.test(emp)) return 'Internship';
  return emp || 'Full-time';
}

function formatLocalFee(countryCfg) {
  const amount = AGENCY_FEE_USD * countryCfg.rate;
  return `${countryCfg.currency} ${amount.toLocaleString('en-US', {
    minimumFractionDigits: countryCfg.decimals,
    maximumFractionDigits: countryCfg.decimals,
  })}`;
}

function isFeePaid() {
  return state.payment && state.payment.status === 'paid';
}

function isProfileComplete() {
  return Boolean(state.user && state.user.fullName && state.user.country && state.user.profession);
}

function jobGroup(job) {
  return CATEGORY_TO_GROUP[job.category] || 'Admin';
}

function filteredJobs() {
  const q = state.filters.q.trim().toLowerCase();
  return state.jobs.filter((j) => {
    if (state.filters.country !== 'All' && j.destinationCountry !== state.filters.country) return false;
    if (state.filters.group !== 'All' && jobGroup(j) !== state.filters.group) return false;
    if (q) {
      const hay = `${j.title || ''} ${j.companyName || ''} ${j.destinationCountry || ''} ${j.city || ''} ${j.category || ''}`.toLowerCase();
      if (!q.split(/\s+/).every((tok) => hay.includes(tok))) return false;
    }
    return true;
  });
}

function closeDrawer() {
  const root = document.getElementById('drawerRoot');
  if (root) root.replaceChildren();
}

function openNotificationsDrawer() {
  const root = document.getElementById('drawerRoot');
  state.notifications.forEach((n) => { n.read = true; });
  saveJson(NOTIFS_KEY, state.notifications);
  updateChrome();

  const backdrop = el('div', {
    className: 'drawer-backdrop',
    onClick: (e) => { if (e.target === backdrop) closeDrawer(); },
  },
    el('aside', { className: 'drawer-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Notifications' },
      el('div', { className: 'drawer-head' },
        el('div', {},
          el('h2', { className: 'drawer-title' }, 'Notifications'),
          el('p', { className: 'drawer-company' }, APP_NAME)
        ),
        el('button', { type: 'button', className: 'drawer-close', 'aria-label': 'Close', onClick: closeDrawer }, '×')
      ),
      state.notifications.length === 0
        ? el('p', { className: 'muted' }, 'No notifications yet.')
        : el('div', { className: 'stack' },
            ...state.notifications.map((n) => el('div', { className: 'notif-item' },
              el('strong', {}, n.title),
              el('span', {}, n.message)
            ))
          )
    )
  );
  root.replaceChildren(backdrop);
}

function completeApplication(job) {
  if (!state.applications.includes(job.id)) {
    state.applications.push(job.id);
    saveJson(APPLICATIONS_KEY, state.applications);
    addNotification('Application submitted', `You applied for ${job.title} at ${job.companyName}.`);
  }
  state.pendingApplyJobId = null;
  toast(`Applied to ${job.title}!`);
  closeDrawer();
  render();
}

function handleApplyClick(job) {
  // 1. Not signed in → remember job and go directly to Sign In / Register
  if (!state.user) {
    state.pendingApplyJobId = job.id;
    state.authMode = 'signin';
    state.authError = '';
    closeDrawer();
    toast('Sign in or register to continue applying.');
    navigate('auth');
    return;
  }

  // 2. Signed in but USD 10 fee pending → go to payment flow
  if (!isFeePaid()) {
    state.pendingApplyJobId = job.id;
    closeDrawer();
    toast('Complete the USD 10 agency fee to submit your application.');
    navigate('payment');
    return;
  }

  // 3. Signed in and paid → submit application directly
  completeApplication(job);
}

function openJobDrawer(job) {
  const root = document.getElementById('drawerRoot');
  const salary = cleanSalary(job.salaryLabel);
  const applied = state.applications.includes(job.id);
  const saved = state.savedIds.includes(job.id);
  const sourceHref = safeUrl(job.sourceUrl);
  const loc = [job.companyName, [job.city, job.destinationCountry].filter(Boolean).join(', ')].filter(Boolean).join(' · ');

  const backdrop = el('div', {
    className: 'drawer-backdrop',
    onClick: (e) => { if (e.target === backdrop) closeDrawer(); },
  },
    el('aside', { className: 'drawer-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': job.title || 'Job details' },
      el('div', { className: 'drawer-head' },
        el('div', {},
          el('h2', { className: 'drawer-title' }, job.title || 'Open Role'),
          el('p', { className: 'drawer-company' }, loc || 'International')
        ),
        el('button', { type: 'button', className: 'drawer-close', 'aria-label': 'Close', onClick: closeDrawer }, '×')
      ),
      el('div', { className: 'drawer-facts' },
        el('div', { className: 'drawer-fact' },
          el('span', {}, 'Job Type'),
          el('strong', {}, formatJobType(job))
        ),
        el('div', { className: 'drawer-fact' },
          el('span', {}, 'Location'),
          el('strong', {}, job.destinationCountry || 'Global')
        ),
        salary ? el('div', { className: 'drawer-fact' },
          el('span', {}, 'Salary'),
          el('strong', {}, salary)
        ) : null,
        el('div', { className: 'drawer-fact' },
          el('span', {}, 'Category'),
          el('strong', {}, jobGroup(job))
        )
      ),
      el('div', { className: 'drawer-section' },
        el('h3', {}, 'Job Description'),
        el('p', {}, job.description || job.shortDescription || 'Review the role details and submit your application.')
      ),
      job.qualifications ? el('div', { className: 'drawer-section' },
        el('h3', {}, 'Requirements'),
        el('p', {}, job.qualifications)
      ) : null,
      !isFeePaid() && !applied
        ? el('div', { className: 'banner banner-info' }, 'One-time USD 10 agency fee applies before submitting your first application.')
        : null,
      el('div', { className: 'drawer-footer' },
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          style: 'width:100%;',
          disabled: applied,
          onClick: () => handleApplyClick(job),
        }, applied ? 'Applied' : 'APPLY NOW'),
        el('div', { className: 'drawer-secondary-row' },
          el('button', {
            type: 'button',
            className: 'clear-link',
            onClick: () => {
              const idx = state.savedIds.indexOf(job.id);
              if (idx >= 0) {
                state.savedIds.splice(idx, 1);
                toast('Removed from saved roles.');
              } else {
                state.savedIds.push(job.id);
                toast('Saved to your portal.');
              }
              saveJson(SAVED_KEY, state.savedIds);
              openJobDrawer(job);
            },
          }, saved ? 'Remove saved' : 'Save role'),
          el('button', {
            type: 'button',
            className: 'clear-link',
            onClick: () => shareBrand(`${job.title} — ${APP_NAME}`, `${job.title} at ${job.companyName} (${job.destinationCountry}) on ${APP_NAME}`),
          }, 'Share'),
          sourceHref
            ? el('a', { href: sourceHref, target: '_blank', rel: 'noopener noreferrer', className: 'muted' }, 'Source →')
            : null
        )
      )
    )
  );

  root.replaceChildren(backdrop);
}

function buildJobRow(job) {
  const salary = cleanSalary(job.salaryLabel);
  const jobType = formatJobType(job);
  const applied = state.applications.includes(job.id);
  const locationText = [job.city, job.destinationCountry].filter(Boolean).join(', ') || job.location || 'International';
  const sub = [job.companyName, locationText].filter(Boolean).join(' · ');

  return el('button', {
    type: 'button',
    className: 'job-row',
    onClick: () => openJobDrawer(job),
  },
    el('div', { className: 'job-row-main' },
      el('div', { className: 'job-row-title' }, job.title || 'Open Role'),
      el('div', { className: 'job-row-sub' }, sub)
    ),
    el('div', { className: 'job-row-side' },
      el('div', { className: 'job-row-meta' },
        salary ? el('span', { className: 'job-row-salary' }, salary) : null,
        el('span', { className: 'job-row-type' }, jobType)
      ),
      el('span', { className: `job-row-action ${applied ? 'applied' : ''}` }, applied ? 'Applied' : 'More Details')
    )
  );
}

function renderJobBrowser(root, showIntro = true) {
  let pendingQ = state.filters.q;
  let pendingCountry = state.filters.country;

  const searchInput = el('input', {
    className: 'search-input',
    type: 'search',
    value: state.filters.q,
    placeholder: 'Job title or keyword',
    'aria-label': 'Job title or keyword',
    onInput: (e) => { pendingQ = e.target.value; },
  });

  const countrySelect = el('select', {
    className: 'search-select',
    'aria-label': 'Country',
    onChange: (e) => {
      pendingCountry = e.target.value;
      state.filters.country = pendingCountry;
      state.page = 1;
      render();
    },
  },
    ...['All', ...state.countries].map((c) =>
      el('option', { value: c, selected: state.filters.country === c }, c === 'All' ? 'All countries' : c)
    )
  );

  root.appendChild(el('section', { className: 'intro-section' },
    showIntro ? el('h1', { className: 'intro-title' }, 'Find your next role') : el('h1', { className: 'intro-title', style: 'font-size:24px;' }, 'Browse Jobs'),
    showIntro ? el('p', { className: 'intro-subtitle' }, 'Simple, verified listings from employers worldwide.') : null,
    el('form', {
      className: 'search-bar',
      onSubmit: (e) => {
        e.preventDefault();
        state.filters.q = pendingQ;
        state.filters.country = pendingCountry;
        state.page = 1;
        render();
      },
    },
      el('div', { className: 'search-field' },
        el('span', { className: 'search-icon' }, searchIcon(16)),
        searchInput
      ),
      el('div', { className: 'search-select-wrap' }, countrySelect),
      el('button', { type: 'submit', className: 'search-submit' }, 'Search')
    )
  ));

  root.appendChild(el('div', { className: 'filter-row', role: 'group', 'aria-label': 'Filter by category' },
    ...QUICK_FILTERS.map((f) => el('button', {
      type: 'button',
      className: `filter-chip ${state.filters.group === f.id ? 'active' : ''}`,
      onClick: () => {
        state.filters.group = f.id;
        state.page = 1;
        render();
      },
    }, f.label))
  ));

  const list = filteredJobs();
  const shown = list.slice(0, state.page * JOBS_PER_PAGE);
  const hasFilters = Boolean(state.filters.q || state.filters.country !== 'All' || state.filters.group !== 'All');

  root.appendChild(el('div', { className: 'list-meta' },
    el('span', {}, state.loading ? 'Loading roles…' : `${list.length.toLocaleString('en-US')} open ${list.length === 1 ? 'role' : 'roles'}`),
    hasFilters
      ? el('button', {
          type: 'button',
          className: 'clear-link',
          onClick: () => {
            state.filters = { q: '', country: 'All', group: 'All' };
            state.page = 1;
            render();
          },
        }, 'Clear filters')
      : null
  ));

  if (state.loading) {
    root.appendChild(el('div', { className: 'job-list' }, el('div', { className: 'empty-state' }, 'Loading open roles…')));
  } else if (shown.length === 0) {
    root.appendChild(el('div', { className: 'job-list' }, el('div', { className: 'empty-state' }, 'No matching roles found. Try another keyword or country.')));
  } else {
    root.appendChild(el('section', { className: 'job-list', 'aria-label': 'Open roles' },
      ...shown.map(buildJobRow)
    ));
  }

  if (shown.length < list.length) {
    root.appendChild(el('div', { className: 'load-more-wrap' },
      el('button', {
        type: 'button',
        className: 'btn btn-outline',
        onClick: () => { state.page++; render(); },
      }, `Show more (${(list.length - shown.length).toLocaleString('en-US')} remaining)`)
    ));
  }
}

function renderHome(root) {
  renderJobBrowser(root, true);

  root.appendChild(el('section', { className: 'hiring-strip' },
    el('span', {}, 'Hiring? Post a job in minutes'),
    el('button', {
      type: 'button',
      className: 'hiring-strip-link',
      onClick: () => { state.employerSubmitted = false; navigate('employer'); },
    }, 'Post a job →')
  ));
}

function renderPortalHome(root) {
  const firstName = state.user?.firstName || 'there';
  const totalCount = state.jobs.length;
  const formattedCount = state.loading ? '…' : totalCount.toLocaleString('en-US');
  const paid = isFeePaid();
  let q = '';

  const wrap = el('div', { className: 'portal-wrap' });

  // Greeting Card
  wrap.appendChild(el('section', { className: 'portal-greeting-card' },
    el('h1', { className: 'portal-greeting-title' }, `Hello, ${firstName}`),
    el('p', { className: 'portal-greeting-sub' }, 'Find your next opportunity.'),
    el('form', {
      className: 'portal-search-pill',
      onSubmit: (e) => {
        e.preventDefault();
        state.filters = { q, country: 'All', group: 'All' };
        state.page = 1;
        navigatePortalTab('jobs');
      },
    },
      el('span', { className: 'search-icon' }, searchIcon(17)),
      el('input', {
        type: 'search',
        placeholder: `Search ${formattedCount} jobs...`,
        'aria-label': 'Search jobs',
        onInput: (e) => { q = e.target.value; },
      }),
      el('button', { type: 'submit', className: 'portal-search-btn' }, 'Search')
    )
  ));

  // 2×2 Quick-Action Tile Grid
  wrap.appendChild(el('section', { className: 'portal-grid', 'aria-label': 'Quick actions' },
    el('button', {
      type: 'button',
      className: 'portal-tile portal-tile-profile',
      onClick: () => navigatePortalTab('profile'),
    },
      el('span', { className: 'portal-tile-icon' }, userIcon(20)),
      el('div', {},
        el('strong', {}, 'My Profile'),
        el('span', {}, isProfileComplete() ? 'Profile complete' : 'Finish profile')
      )
    ),
    el('button', {
      type: 'button',
      className: 'portal-tile portal-tile-payment',
      onClick: () => navigate('payment'),
    },
      el('span', { className: 'portal-tile-icon' }, cardIcon(20)),
      el('div', {},
        el('strong', {}, 'Payment Status'),
        el('span', {}, paid ? 'Paid' : `USD ${AGENCY_FEE_USD} fee pending`)
      )
    ),
    el('button', {
      type: 'button',
      className: 'portal-tile portal-tile-apps',
      onClick: () => navigatePortalTab('profile'),
    },
      el('span', { className: 'portal-tile-icon' }, docIcon(20)),
      el('div', {},
        el('strong', {}, 'My Applications'),
        el('span', {}, `${state.applications.length} submitted`)
      )
    ),
    el('button', {
      type: 'button',
      className: 'portal-tile portal-tile-jobs',
      onClick: () => navigatePortalTab('jobs'),
    },
      el('span', { className: 'portal-tile-icon' }, briefcaseIcon(20)),
      el('div', {},
        el('strong', {}, 'Open Jobs'),
        el('span', {}, `${formattedCount} live roles`)
      )
    )
  ));

  // Top opportunities section
  const topJobs = state.jobs.slice(0, 8);
  wrap.appendChild(el('section', { className: 'stack' },
    el('div', { className: 'portal-section-head' },
      el('h2', {}, 'Top opportunities'),
      el('button', {
        type: 'button',
        className: 'portal-explore-btn',
        onClick: () => navigatePortalTab('jobs'),
      }, 'Explore >')
    ),
    state.loading
      ? el('div', { className: 'job-list' }, el('div', { className: 'empty-state' }, 'Loading opportunities…'))
      : el('div', { className: 'job-list' }, ...topJobs.map(buildJobRow))
  ));

  root.appendChild(wrap);
}

function renderPortalProfile(root) {
  const wrap = el('div', { className: 'portal-wrap' });
  const paid = isFeePaid();

  if (!state.user) {
    wrap.appendChild(el('section', { className: 'panel' },
      el('h1', { style: 'font-size:22px;' }, 'Job Seeker Profile'),
      el('p', { className: 'muted' }, 'Sign in or create an account to save your profile, pay the agency fee, and track applications.'),
      el('button', { type: 'button', className: 'btn btn-primary', onClick: () => navigate('auth') }, 'Sign In / Register')
    ));
    root.appendChild(wrap);
    return;
  }

  wrap.appendChild(el('section', { className: 'panel' },
    el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
      el('div', {},
        el('h1', { style: 'font-size:22px;' }, state.user.fullName || state.user.firstName || 'My Profile'),
        el('p', { className: 'muted' }, state.user.email)
      ),
      el('button', {
        type: 'button',
        className: 'btn btn-outline btn-sm',
        onClick: () => {
          state.user = null;
          localStorage.removeItem(USER_KEY);
          toast('Signed out.');
          navigate('home');
        },
      }, 'Sign Out')
    ),
    el('div', { className: `banner ${paid ? 'banner-ok' : 'banner-warn'} row-wrap`, style: 'justify-content:space-between;' },
      el('span', {}, paid ? `Agency fee: Paid (${state.payment.reference || 'Confirmed'})` : `Payment Status: USD ${AGENCY_FEE_USD} fee pending`),
      !paid
        ? el('button', { type: 'button', className: 'btn btn-primary btn-sm', onClick: () => navigate('payment') }, 'Pay USD 10')
        : null
    ),
    el('form', {
      className: 'form-grid',
      onSubmit: (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const fullName = String(fd.get('fullName') || '').trim();
        state.user = {
          ...state.user,
          fullName: fullName || state.user.fullName,
          firstName: (fullName || state.user.firstName || 'there').split(/\s+/)[0],
          phone: String(fd.get('phone') || '').trim(),
          country: String(fd.get('country') || '').trim(),
          profession: String(fd.get('profession') || '').trim(),
        };
        saveJson(USER_KEY, state.user);
        toast('Profile saved.');
        render();
      },
    },
      el('div', { className: 'field' }, el('label', {}, 'Full name'), el('input', { name: 'fullName', className: 'input', value: state.user.fullName || '', required: true })),
      el('div', { className: 'field' }, el('label', {}, 'Phone number'), el('input', { name: 'phone', className: 'input', value: state.user.phone || '' })),
      el('div', { className: 'field' }, el('label', {}, 'Country'), el('select', { name: 'country', className: 'select' }, ...DEFAULT_COUNTRIES.map((c) => el('option', { value: c, selected: state.user.country === c }, c)))),
      el('div', { className: 'field' }, el('label', {}, 'Profession'), el('input', { name: 'profession', className: 'input', value: state.user.profession || '', placeholder: 'e.g. Nurse, Driver, Developer' })),
      el('div', { className: 'field field-full' }, el('button', { type: 'submit', className: 'btn btn-primary', style: 'width:100%;' }, 'Save Profile'))
    )
  ));

  const appliedJobs = state.jobs.filter((j) => state.applications.includes(j.id));
  wrap.appendChild(el('section', { className: 'stack' },
    el('h2', { style: 'font-size:17px;' }, `My Applications (${appliedJobs.length})`),
    appliedJobs.length === 0
      ? el('div', { className: 'job-list' }, el('div', { className: 'empty-state' }, '0 submitted yet.'))
      : el('div', { className: 'job-list' }, ...appliedJobs.map(buildJobRow))
  ));

  const savedJobs = state.jobs.filter((j) => state.savedIds.includes(j.id));
  wrap.appendChild(el('section', { className: 'stack' },
    el('h2', { style: 'font-size:17px;' }, `Saved Roles (${savedJobs.length})`),
    savedJobs.length === 0
      ? el('div', { className: 'job-list' }, el('div', { className: 'empty-state' }, 'No saved roles yet.'))
      : el('div', { className: 'job-list' }, ...savedJobs.map(buildJobRow))
  ));

  root.appendChild(wrap);
}

function renderPortal(root) {
  if (state.portalTab === 'jobs') renderJobBrowser(root, false);
  else if (state.portalTab === 'scholarships') renderScholarships(root);
  else if (state.portalTab === 'visa') renderVisa(root);
  else if (state.portalTab === 'profile') renderPortalProfile(root);
  else renderPortalHome(root);
}

function renderAuth(root) {
  const isReg = state.authMode === 'register';
  const pendingJob = state.pendingApplyJobId ? state.jobs.find((j) => j.id === state.pendingApplyJobId) : null;

  root.appendChild(el('section', { className: 'auth-card' },
    el('div', {},
      el('h1', { style: 'font-size:22px;' }, isReg ? 'Create Account' : 'Sign In'),
      el('p', { className: 'muted', style: 'margin-top:4px;' },
        pendingJob
          ? `Continue to apply for ${pendingJob.title} at ${pendingJob.companyName}.`
          : `Access your ${APP_NAME} Job Seeker Portal.`
      )
    ),
    el('div', { className: 'auth-tabs' },
      el('button', {
        type: 'button',
        className: `auth-tab ${!isReg ? 'active' : ''}`,
        onClick: () => { state.authMode = 'signin'; state.authError = ''; render(); },
      }, 'Sign In'),
      el('button', {
        type: 'button',
        className: `auth-tab ${isReg ? 'active' : ''}`,
        onClick: () => { state.authMode = 'register'; state.authError = ''; render(); },
      }, 'Register')
    ),
    state.authError ? el('div', { className: 'banner banner-err', role: 'alert' }, state.authError) : null,
    el('form', {
      className: 'stack',
      onSubmit: (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const fullName = String(fd.get('fullName') || '').trim();
        const email = String(fd.get('email') || '').trim().toLowerCase();
        const password = String(fd.get('password') || '');

        if (!email || !email.includes('@')) {
          state.authError = 'Please enter a valid email address.';
          render();
          return;
        }
        if (password.length < 6) {
          state.authError = 'Password must be at least 6 characters.';
          render();
          return;
        }
        if (isReg && fullName.length < 2) {
          state.authError = 'Please enter your full name.';
          render();
          return;
        }

        const derivedName = fullName || email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
        const firstName = derivedName.split(/\s+/)[0];
        // Never persist plaintext password to localStorage
        state.user = {
          fullName: derivedName,
          firstName,
          email,
          phone: '',
          country: 'Kenya',
          profession: '',
          signedInAt: new Date().toISOString(),
        };
        saveJson(USER_KEY, state.user);
        state.authError = '';
        toast(`Welcome, ${firstName}!`);

        if (pendingJob) {
          state.portalTab = 'home';
          navigate('portal');
          setTimeout(() => openJobDrawer(pendingJob), 120);
        } else {
          state.portalTab = 'home';
          navigate('portal');
        }
      },
    },
      isReg
        ? el('div', { className: 'field' },
            el('label', { for: 'authFullName' }, 'Full name'),
            el('input', { id: 'authFullName', name: 'fullName', className: 'input', required: true, placeholder: 'Jane Mwangi' })
          )
        : null,
      el('div', { className: 'field' },
        el('label', { for: 'authEmail' }, 'Email'),
        el('input', { id: 'authEmail', name: 'email', type: 'email', className: 'input', autocomplete: 'email', required: true, placeholder: 'you@example.com' })
      ),
      el('div', { className: 'field' },
        el('label', { for: 'authPassword' }, 'Password'),
        el('input', { id: 'authPassword', name: 'password', type: 'password', className: 'input', autocomplete: isReg ? 'new-password' : 'current-password', required: true, placeholder: 'At least 6 characters' })
      ),
      el('button', { type: 'submit', className: 'btn btn-primary', style: 'width:100%;' }, isReg ? 'Create Account & Continue' : 'Sign In & Continue')
    ),
    el('button', { type: 'button', className: 'clear-link', style: 'align-self:center;', onClick: () => navigate('home') }, '← Back to Browse Jobs')
  ));
}

function renderPayment(root) {
  const paid = isFeePaid();
  const countryCfg = PAYMENT_COUNTRIES.find((c) => c.name === state.paymentCountry) || PAYMENT_COUNTRIES[0];
  if (!countryCfg.methods.includes(state.paymentMethod)) {
    state.paymentMethod = countryCfg.methods[0];
  }
  const pendingJob = state.pendingApplyJobId ? state.jobs.find((j) => j.id === state.pendingApplyJobId) : null;
  const wrap = el('div', { className: 'portal-wrap' });

  wrap.appendChild(el('section', { className: 'panel' },
    el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
      el('div', {},
        el('h1', { style: 'font-size:22px;' }, 'Agency Fee Payment'),
        el('p', { className: 'muted' }, pendingJob ? `Required before applying to ${pendingJob.title}.` : 'One-time registration fee for job applications.')
      ),
      el('span', { className: `pill ${paid ? 'pill-ok' : 'pill-warn'}` }, paid ? 'Paid' : `USD ${AGENCY_FEE_USD} fee pending`)
    ),
    el('div', { className: 'fee-summary' },
      el('div', {},
        el('span', { className: 'muted' }, `One-time fee (${countryCfg.name})`),
        el('div', { className: 'fee-amount' }, `USD ${AGENCY_FEE_USD}.00`)
      ),
      el('div', { style: 'text-align:right;' },
        el('span', { className: 'muted' }, 'Estimated local amount'),
        el('strong', { style: 'display:block;font-size:16px;' }, formatLocalFee(countryCfg))
      )
    ),
    paid
      ? el('div', { className: 'banner banner-ok' },
          el('strong', {}, 'Payment complete. '),
          `Reference: ${state.payment.reference || 'Confirmed'} (${state.payment.method || 'Verified'}). You can apply to open roles right away.`
        )
      : el('form', {
          className: 'stack',
          onSubmit: (e) => {
            e.preventDefault();
            const fd = new FormData(e.target);
            const refInput = String(fd.get('paymentRef') || '').trim();
            if (!refInput) {
              state.paymentError = state.paymentMethod.includes('M-Pesa') || state.paymentMethod.includes('Money')
                ? 'Enter your mobile money phone number to continue.'
                : 'Enter your cardholder name or payment reference.';
              render();
              return;
            }
            const receipt = `TSC-${Date.now().toString().slice(-6)}`;
            state.payment = {
              status: 'paid',
              paidAt: new Date().toISOString(),
              method: state.paymentMethod,
              reference: receipt,
              currency: countryCfg.currency,
              amountLocal: formatLocalFee(countryCfg),
            };
            saveJson(PAYMENT_KEY, state.payment);
            state.paymentError = '';
            // Clear unread agency fee notification
            state.notifications = state.notifications.map((n) => n.id === 'welcome_fee' ? { ...n, read: true } : n);
            addNotification('Payment confirmed', `USD ${AGENCY_FEE_USD} agency fee recorded (${receipt}).`);
            toast(`USD ${AGENCY_FEE_USD} payment complete!`);

            if (pendingJob) {
              completeApplication(pendingJob);
            } else {
              render();
            }
          },
        },
          state.paymentError ? el('div', { className: 'banner banner-err', role: 'alert' }, state.paymentError) : null,
          el('div', { className: 'field' },
            el('label', {}, 'Country'),
            el('select', {
              className: 'select',
              onChange: (e) => {
                state.paymentCountry = e.target.value;
                state.paymentError = '';
                render();
              },
            }, ...PAYMENT_COUNTRIES.map((c) => el('option', { value: c.name, selected: c.name === state.paymentCountry }, `${c.name} (${c.currency})`)))
          ),
          el('div', { className: 'field' },
            el('label', {}, 'Payment method'),
            el('select', {
              className: 'select',
              onChange: (e) => { state.paymentMethod = e.target.value; render(); },
            }, ...countryCfg.methods.map((m) => el('option', { value: m, selected: m === state.paymentMethod }, m)))
          ),
          el('div', { className: 'field' },
            el('label', {}, state.paymentMethod.includes('M-Pesa') || state.paymentMethod.includes('Money') ? 'Mobile money number' : 'Payer name / reference'),
            el('input', {
              name: 'paymentRef',
              className: 'input',
              value: state.paymentRef,
              placeholder: state.paymentMethod.includes('M-Pesa') ? 'e.g. 0712 345 678' : 'Enter name or reference',
              onInput: (e) => { state.paymentRef = e.target.value; },
              required: true,
            })
          ),
          el('p', { className: 'muted' }, 'Note: This static web build records your USD 10 payment status locally in your browser. Live gateway checkout requires M-Pesa / Flutterwave server keys on Vercel.'),
          el('button', { type: 'submit', className: 'btn btn-primary', style: 'width:100%;' },
            pendingJob ? `Complete USD ${AGENCY_FEE_USD} Fee & Apply` : `Complete USD ${AGENCY_FEE_USD} Payment`
          )
        ),
    el('button', {
      type: 'button',
      className: 'btn btn-outline',
      style: 'align-self:flex-start;',
      onClick: () => navigatePortalTab('home'),
    }, '← Back to Portal')
  ));

  root.appendChild(wrap);
}

function renderEmployer(root) {
  root.appendChild(el('section', { className: 'panel', style: 'max-width:680px;width:100%;margin:0 auto;' },
    el('div', {},
      el('h1', { style: 'font-size:24px;' }, 'Post a Job'),
      el('p', { className: 'muted', style: 'margin-top:4px;' }, 'Submit your company details for review.')
    ),
    state.employerSubmitted
      ? el('div', { className: 'banner banner-warn' }, el('strong', {}, 'Your details have been submitted and are under review.'))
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
      el('div', { className: 'field' }, el('label', {}, 'Country *'), el('select', { name: 'country', className: 'select' }, ...DEFAULT_COUNTRIES.map((c) => el('option', { value: c }, c)))),
      el('div', { className: 'field' }, el('label', {}, 'City'), el('input', { name: 'city', className: 'input' })),
      el('div', { className: 'field' }, el('label', {}, 'Industry *'), el('select', { name: 'industry', className: 'select' }, ...INDUSTRIES.map((i) => el('option', { value: i }, i)))),
      el('div', { className: 'field' }, el('label', {}, 'Registration number'), el('input', { name: 'registrationNumber', className: 'input' })),
      el('div', { className: 'field' }, el('label', {}, 'Website'), el('input', { name: 'website', className: 'input', placeholder: 'https://' })),
      el('div', { className: 'field' }, el('label', {}, 'Contact person *'), el('input', { name: 'contactName', className: 'input', required: true })),
      el('div', { className: 'field' }, el('label', {}, 'Business email *'), el('input', { name: 'contactEmail', type: 'email', className: 'input', required: true })),
      el('div', { className: 'field field-full' }, el('label', {}, 'Phone number'), el('input', { name: 'contactPhone', className: 'input' })),
      el('div', { className: 'field field-full' }, el('label', {}, 'Role or organization summary'), el('textarea', { name: 'description', rows: '3', className: 'textarea' })),
      el('div', { className: 'field field-full' }, el('button', { type: 'submit', className: 'btn btn-primary', style: 'width:100%;' }, 'Submit for Review'))
    )
  ));
}

function renderScholarships(root) {
  root.appendChild(el('section', { className: 'intro-section' },
    el('h1', { className: 'intro-title' }, 'Scholarships'),
    el('p', { className: 'intro-subtitle' }, 'Direct links to official government and university portals.')
  ));

  root.appendChild(el('section', { className: 'job-list' },
    ...SCHOLARSHIPS.map((s) => {
      const href = safeUrl(s.url);
      return el('a', {
        className: 'job-row',
        href: href || '#',
        target: '_blank',
        rel: 'noopener noreferrer',
      },
        el('div', { className: 'job-row-main' },
          el('div', { className: 'job-row-title' }, s.title),
          el('div', { className: 'job-row-sub' }, `${s.provider} · ${s.country}`)
        ),
        el('div', { className: 'job-row-side' },
          el('span', { className: 'job-row-type' }, s.funding),
          el('span', { className: 'job-row-action' }, 'Visit')
        )
      );
    })
  ));
}

function renderVisa(root) {
  const active = VISA_GUIDES.find((g) => g.short === state.visaGuide) || VISA_GUIDES[0];
  const href = safeUrl(active.url);

  root.appendChild(el('section', { className: 'intro-section' },
    el('h1', { className: 'intro-title' }, 'Visa Guide'),
    el('p', { className: 'intro-subtitle' }, 'Work permit pathways and official government links.')
  ));

  root.appendChild(el('div', { className: 'filter-row' },
    ...VISA_GUIDES.map((g) => el('button', {
      type: 'button',
      className: `filter-chip ${g.short === active.short ? 'active' : ''}`,
      onClick: () => { state.visaGuide = g.short; render(); },
    }, g.short))
  ));

  root.appendChild(el('section', { className: 'panel' },
    el('h2', { style: 'font-size:20px;' }, active.full),
    el('p', { className: 'muted' }, active.pathway),
    el('ul', { className: 'bullets' }, ...active.points.map((p) => el('li', {}, p))),
    href ? el('a', { href, target: '_blank', rel: 'noopener noreferrer', className: 'btn btn-outline', style: 'align-self:flex-start;' }, 'Official site →') : null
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
    toast('Signed in.');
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
    await fetch('/api/admin/logout', { method: 'POST', headers: { 'X-Requested-With': 'fetch' } });
  } catch { /* ignore */ }
  toast('Signed out.');
  render();
}

function renderAdmin(root) {
  if (!state.adminToken) {
    root.appendChild(el('section', { className: 'auth-card' },
      el('div', {},
        el('h1', { style: 'font-size:20px;' }, 'Admin Sign In'),
        el('p', { className: 'muted', style: 'margin-top:4px;' }, 'Authorized administrators only.')
      ),
      state.adminError ? el('div', { className: 'banner banner-err', role: 'alert' }, state.adminError) : null,
      el('form', { className: 'stack', onSubmit: handleAdminSignIn },
        el('div', { className: 'field' },
          el('label', { for: 'adminEmailInput' }, 'Email'),
          el('input', { id: 'adminEmailInput', name: 'email', type: 'email', className: 'input', autocomplete: 'username', required: true })
        ),
        el('div', { className: 'field' },
          el('label', { for: 'adminPasswordInput' }, 'Password'),
          el('input', { id: 'adminPasswordInput', name: 'password', type: 'password', className: 'input', autocomplete: 'current-password', required: true })
        ),
        el('button', { type: 'submit', className: 'btn btn-primary', style: 'width:100%;', disabled: state.adminBusy }, state.adminBusy ? 'Signing in…' : 'Sign In')
      )
    ));
    return;
  }

  root.appendChild(el('section', { className: 'panel' },
    el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
      el('div', {},
        el('h1', { style: 'font-size:22px;' }, `Employer Approvals (${state.submissions.length})`),
        el('p', { className: 'muted' }, `Signed in as ${state.adminEmail}`)
      ),
      el('button', { type: 'button', className: 'btn btn-outline btn-sm', onClick: handleAdminSignOut }, 'Sign Out')
    ),
    state.submissions.length === 0
      ? el('p', { className: 'muted' }, 'No employer submissions yet.')
      : el('div', { className: 'stack' },
          ...state.submissions.map((sub) => el('article', { className: 'panel' },
            el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
              el('strong', {}, sub.companyName),
              el('span', { className: `pill ${sub.status === 'approved' ? 'pill-ok' : sub.status === 'rejected' ? 'pill-err' : 'pill-warn'}` }, sub.status)
            ),
            el('p', { className: 'muted' }, `${sub.country}${sub.city ? `, ${sub.city}` : ''} · ${sub.industry}`),
            el('p', { style: 'font-size:13px;' }, `${sub.contactName} (${sub.contactEmail})`),
            el('div', { className: 'row-wrap' },
              el('button', {
                type: 'button',
                className: 'btn btn-primary btn-sm',
                disabled: sub.status === 'approved',
                onClick: () => { sub.status = 'approved'; saveJson(SUBMISSIONS_KEY, state.submissions); toast('Approved.'); render(); },
              }, 'Approve'),
              el('button', {
                type: 'button',
                className: 'btn btn-danger btn-sm',
                disabled: sub.status === 'rejected',
                onClick: () => { sub.status = 'rejected'; saveJson(SUBMISSIONS_KEY, state.submissions); toast('Rejected.'); render(); },
              }, 'Reject')
            )
          ))
        )
  ));
}

function render() {
  const root = document.getElementById('app');
  root.replaceChildren();
  updateChrome();
  if (state.route === 'portal') renderPortal(root);
  else if (state.route === 'auth') renderAuth(root);
  else if (state.route === 'payment') renderPayment(root);
  else if (state.route === 'employer') renderEmployer(root);
  else if (state.route === 'scholarships') renderScholarships(root);
  else if (state.route === 'visa') renderVisa(root);
  else if (state.route === 'admin') renderAdmin(root);
  else renderHome(root);
}

async function init() {
  document.querySelectorAll('[data-nav]').forEach((node) => {
    node.addEventListener('click', (e) => {
      e.preventDefault();
      const target = node.dataset.nav;
      if (target === 'portal') state.portalTab = 'home';
      navigate(target);
    });
  });

  document.querySelectorAll('[data-portal-tab]').forEach((btn) => {
    btn.addEventListener('click', () => navigatePortalTab(btn.dataset.portalTab));
  });

  document.getElementById('headerShareBtn')?.addEventListener('click', () => shareBrand());
  document.getElementById('mobileShareBtn')?.addEventListener('click', () => { closeMobileMenu(); shareBrand(); });
  document.getElementById('footerShareBtn')?.addEventListener('click', () => shareBrand());
  document.getElementById('notifBellBtn')?.addEventListener('click', openNotificationsDrawer);
  document.getElementById('menuToggleBtn')?.addEventListener('click', toggleMobileMenu);

  document.addEventListener('click', (e) => {
    const header = document.getElementById('siteHeader');
    const drawer = document.getElementById('mobileNav');
    if (drawer && !drawer.hidden && header && !header.contains(e.target)) closeMobileMenu();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileMenu();
      closeDrawer();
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
    const countrySet = new Set(jobs.map((j) => j.destinationCountry).filter(Boolean));
    state.countries = Array.from(countrySet).sort((a, b) => a.localeCompare(b));
  } catch (err) {
    console.warn('Could not load jobs-seed.json:', err);
  } finally {
    state.loading = false;
    render();
  }
}

init();
