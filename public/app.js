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

const SEEKER_COUNTRIES = [
  { name: 'Kenya', dialCode: '+254', currency: 'KES', rate: 129.5, decimals: 0 },
  { name: 'Nigeria', dialCode: '+234', currency: 'NGN', rate: 1580, decimals: 2 },
  { name: 'South Africa', dialCode: '+27', currency: 'ZAR', rate: 18.2, decimals: 2 },
  { name: 'Uganda', dialCode: '+256', currency: 'UGX', rate: 3680, decimals: 0 },
  { name: 'Tanzania', dialCode: '+255', currency: 'TZS', rate: 2620, decimals: 0 },
  { name: 'Ghana', dialCode: '+233', currency: 'GHS', rate: 15.2, decimals: 2 },
  { name: 'Ethiopia', dialCode: '+251', currency: 'ETB', rate: 125, decimals: 2 },
  { name: 'Rwanda', dialCode: '+250', currency: 'RWF', rate: 1380, decimals: 0 },
  { name: 'Zambia', dialCode: '+260', currency: 'ZMW', rate: 27.5, decimals: 2 },
  { name: 'Zimbabwe', dialCode: '+263', currency: 'USD', rate: 1, decimals: 2 },
  { name: 'Egypt', dialCode: '+20', currency: 'EGP', rate: 49.5, decimals: 2 },
  { name: 'Morocco', dialCode: '+212', currency: 'MAD', rate: 10, decimals: 2 },
  { name: 'Cameroon', dialCode: '+237', currency: 'XAF', rate: 605, decimals: 0 },
  { name: 'Senegal', dialCode: '+221', currency: 'XOF', rate: 605, decimals: 0 },
  { name: "Côte d'Ivoire", dialCode: '+225', currency: 'XOF', rate: 605, decimals: 0 },
];

const EDUCATION_LEVELS = [
  'High School / Secondary',
  'Certificate / Trade Qualification',
  'Diploma / Associate Degree',
  "Bachelor's Degree",
  "Master's Degree",
  'Doctorate / PhD',
  'Other Qualification',
];

const EXPERIENCE_OPTIONS = [
  'Less than 1 year',
  '1–2 years',
  '3–5 years',
  '6–10 years',
  '10+ years',
];

const ROLE_CATEGORIES = [
  'Healthcare',
  'Tech',
  'Finance',
  'Hospitality',
  'Logistics',
  'Sales',
  'Admin',
  'Construction & Trades',
  'Education',
];

const MAX_CV_BYTES = 5 * 1024 * 1024;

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
  {
    id: 'chevening',
    title: 'Chevening Scholarships',
    provider: 'UK FCDO',
    country: 'United Kingdom',
    funding: 'Fully Funded',
    description: 'Postgraduate master’s scholarship covering tuition, living allowance, and return travel for emerging leaders.',
    requirements: 'Undergraduate degree, at least 2 years of work experience, and readiness to pursue a one-year master’s program in the UK.',
  },
  {
    id: 'commonwealth',
    title: 'Commonwealth Scholarships',
    provider: 'CSC (UK)',
    country: 'United Kingdom',
    funding: 'Fully Funded',
    description: 'Funded master’s and doctoral study opportunities for candidates from eligible Commonwealth countries.',
    requirements: 'Strong academic record, relevant degree, and demonstrated potential to contribute to national development.',
  },
  {
    id: 'daad',
    title: 'DAAD International Scholarships',
    provider: 'DAAD Germany',
    country: 'Germany',
    funding: 'Varies',
    description: 'Study and research awards supporting international graduates across engineering, health, science, and public policy.',
    requirements: 'Recognized bachelor’s degree, clear study proposal, and English or German proficiency depending on the program.',
  },
  {
    id: 'erasmus',
    title: 'Erasmus Mundus Joint Masters',
    provider: 'European Union',
    country: 'Europe',
    funding: 'Fully Funded',
    description: 'Multi-country European master’s programs offering full scholarships, tuition waivers, and monthly stipends.',
    requirements: 'Completed bachelor’s degree, academic transcripts, recommendation letters, and motivation statement.',
  },
  {
    id: 'fulbright',
    title: 'Fulbright Foreign Student Program',
    provider: 'U.S. Department of State',
    country: 'United States',
    funding: 'Varies',
    description: 'Graduate study and research fellowship for international students, professionals, and scholars in the United States.',
    requirements: 'Bachelor’s degree or equivalent, strong English proficiency, and leadership commitment.',
  },
  {
    id: 'australia-awards',
    title: 'Australia Awards Scholarships',
    provider: 'Australian DFAT',
    country: 'Australia',
    funding: 'Fully Funded',
    description: 'Long-term development awards covering full tuition, travel, accommodation allowance, and academic support.',
    requirements: 'Meets partner-country eligibility criteria, relevant academic background, and work experience.',
  },
  {
    id: 'ireland',
    title: 'Government of Ireland Scholarships',
    provider: 'HEA Ireland',
    country: 'Ireland',
    funding: 'Partially Funded',
    description: 'Merit-based scholarships supporting one year of full-time study at eligible Irish higher education institutions.',
    requirements: 'High academic achievement, personal statement, and readiness to begin study in Ireland.',
  },
  {
    id: 'vanier',
    title: 'Vanier Canada Graduate Scholarships',
    provider: 'Government of Canada',
    country: 'Canada',
    funding: 'Fully Funded',
    description: 'Prestigious doctoral fellowship supporting world-class research in health, natural sciences, and social sciences.',
    requirements: 'Academic excellence, strong research potential, and demonstrated leadership.',
  },
];

const VISA_GUIDES = [
  { short: 'UK', full: 'United Kingdom', pathway: 'Skilled Worker / Health & Care Worker Visa', points: ['Valid job offer and Certificate of Sponsorship from a licensed UK sponsor.', 'Approved English proof where required.', 'Salary threshold and TB test for listed countries.'] },
  { short: 'USA', full: 'United States', pathway: 'H-1B / H-2B / EB-3 Pathways', points: ['Employer petition filed with USCIS before interview.', 'Degree equivalency or verified work experience.', 'Annual caps apply to categories such as H-1B.'] },
  { short: 'Canada', full: 'Canada', pathway: 'Express Entry / PNP / Work Permit', points: ['Language results and credential assessment.', 'Employer permits typically require an LMIA.', 'Proof of funds and police clearance.'] },
  { short: 'Australia', full: 'Australia', pathway: 'Skills in Demand (Subclass 482) / 189 / 190', points: ['Eligible skilled occupation listing.', 'Skills assessment and employer nomination.', 'Health and character clearances.'] },
  { short: 'Germany', full: 'Germany', pathway: 'EU Blue Card / Opportunity Card', points: ['Recognized degree or vocational qualification.', 'Employment contract meeting salary threshold.', 'Health insurance proof required.'] },
  { short: 'Ireland', full: 'Ireland', pathway: 'Critical Skills / General Employment Permit', points: ['Job offer from an Irish-registered employer.', 'Permit approved prior to entry visa if needed.', 'Registration required for regulated roles.'] },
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

const APP_RECORDS_KEY = 'tsc_app_records_v1';

const state = {
  route: readRouteFromPath(),
  portalTab: 'home', // home | jobs | scholarships | visa | profile
  jobs: [],
  countries: DEFAULT_COUNTRIES,
  loading: true,
  authChecking: true,
  authBusy: false,
  authGeneration: 0,
  pendingRoute: null,
  pendingPortalTab: null,
  filters: { q: '', country: 'All', group: 'All' },
  page: 1,
  visaGuide: 'UK',
  employerSubmitted: false,
  authMode: 'signin', // signin | register
  authCountry: 'Kenya',
  authError: '',
  pendingApplyJobId: null,
  pendingApplyItem: null, // { type: 'job'|'scholarship'|'visa', id, title, provider, country }
  profileCountry: 'Kenya',
  profileNotice: '',
  profileError: '',
  paymentCountry: 'Kenya',
  paymentBusy: false,
  paymentError: '',
  paymentMessage: '',
  paymentConfig: { feeUsd: AGENCY_FEE_USD, paymentMethod: 'whatsapp_manual', manualApprovalRequired: true, loaded: false },
  // Verified solely by /api/auth/me (never hydrated from stale localStorage)
  user: null,
  payment: { status: 'unpaid', paidAt: null, method: 'whatsapp_manual', reference: null, currency: 'USD', amountLocal: null },
  savedIds: loadJson(SAVED_KEY, []),
  applications: loadJson(APPLICATIONS_KEY, []),
  appRecords: loadJson(APP_RECORDS_KEY, []),
  submissions: loadJson(SUBMISSIONS_KEY, []),
  notifications: loadJson(NOTIFS_KEY, defaultNotifs),
  // Admin auth state kept strictly in JS memory (plus HttpOnly session cookie on server)
  adminToken: null,
  adminAuthenticated: false,
  adminSessionChecked: false,
  adminEmail: '',
  adminError: '',
  adminBusy: false,
  adminUsers: [],
  adminUsersLoading: false,
  adminUsersError: '',
  adminUserBusyKey: '',
  adminUserFilter: '',
};

function getUserRole() {
  if (!state.user) return null;
  return state.user.role === 'hirer' ? 'hirer' : 'job_seeker';
}

function getOwnHomeRoute() {
  const role = getUserRole();
  if (role === 'hirer') return 'employer';
  if (role === 'job_seeker') return 'portal';
  return 'home';
}

function goToOwnHome(push = true) {
  const role = getUserRole();
  if (role === 'hirer') {
    state.employerSubmitted = false;
    navigate('employer', push);
  } else if (role === 'job_seeker') {
    state.portalTab = 'home';
    navigate('portal', push);
  } else {
    navigate('home', push);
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

function isProtectedRoute(route) {
  return route === 'portal' || route === 'payment';
}

function ensureSafeStateArrays() {
  if (!Array.isArray(state.jobs)) state.jobs = [];
  if (!Array.isArray(state.countries)) state.countries = DEFAULT_COUNTRIES.slice();
  if (!Array.isArray(state.savedIds)) state.savedIds = [];
  if (!Array.isArray(state.applications)) state.applications = [];
  if (!Array.isArray(state.appRecords)) state.appRecords = [];
  if (!Array.isArray(state.submissions)) state.submissions = [];
  if (!Array.isArray(state.notifications)) state.notifications = defaultNotifs.slice();
  if (!Array.isArray(state.adminUsers)) state.adminUsers = [];
  if (!state.payment || typeof state.payment !== 'object') {
    state.payment = { status: 'unpaid', paidAt: null, method: 'whatsapp_manual', reference: null, currency: 'USD', amountLocal: null };
  }
  if (!state.paymentConfig || typeof state.paymentConfig !== 'object') {
    state.paymentConfig = { feeUsd: AGENCY_FEE_USD, paymentMethod: 'whatsapp_manual', manualApprovalRequired: true, loaded: false };
  }
}

function extractAuthenticatedUser(payload) {
  if (!payload || typeof payload !== 'object') return null;
  const candidate =
    (payload.user && typeof payload.user === 'object' ? payload.user : null) ||
    (payload.data && payload.data.user && typeof payload.data.user === 'object' ? payload.data.user : null) ||
    (payload.profile && typeof payload.profile === 'object' ? payload.profile : null) ||
    (payload.account && typeof payload.account === 'object' ? payload.account : null) ||
    payload;
  if (!candidate || typeof candidate !== 'object') return null;
  if (candidate.authenticated === false || payload.authenticated === false) return null;
  const email = String(candidate.email || '').trim().toLowerCase();
  const id = candidate.id || candidate.userId || candidate._id || '';
  if (!email && !id) return null;
  const rawName = String(candidate.fullName || candidate.name || '').trim();
  const derivedName = rawName || (email ? email.split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) : 'Member');
  const country = String(candidate.country || 'Kenya').trim() || 'Kenya';
  const dialCode = String(candidate.dialCode || getDialCode(country)).trim() || '+254';
  const phone = String(candidate.phone || '').trim();
  return {
    ...candidate,
    id: id || email,
    email,
    role: candidate.role === 'hirer' ? 'hirer' : 'job_seeker',
    fullName: derivedName,
    firstName: String(candidate.firstName || derivedName.split(/\s+/)[0] || 'there').trim() || 'there',
    country,
    dialCode,
    phone,
  };
}

function applyAuthenticatedUser(user) {
  ensureSafeStateArrays();
  if (!user || typeof user !== 'object') return;
  const normalized = extractAuthenticatedUser(user) || {
    ...user,
    id: user.id || user.email || 'member',
    email: String(user.email || '').trim().toLowerCase(),
    role: user.role === 'hirer' ? 'hirer' : 'job_seeker',
    fullName: String(user.fullName || user.name || 'Member').trim() || 'Member',
    firstName: String(user.firstName || 'there').trim() || 'there',
    country: String(user.country || 'Kenya').trim() || 'Kenya',
    dialCode: String(user.dialCode || getDialCode(user.country || 'Kenya')).trim() || '+254',
    phone: String(user.phone || '').trim(),
  };
  state.user = normalized;
  state.profileCountry = normalized.country || 'Kenya';
  state.paymentCountry = normalized.country || 'Kenya';
  state.authCountry = normalized.country || 'Kenya';
  const serverStatus = getUserPaymentStatus(normalized);
  const serverApproved = serverStatus === 'paid';
  state.payment = {
    status: serverApproved ? 'paid' : serverStatus === 'pending' ? 'pending_verification' : 'unpaid',
    paidAt: serverApproved ? (normalized.paymentApprovedAt || normalized.payment?.paidAt || null) : null,
    method: 'whatsapp_manual',
    reference: serverApproved ? (normalized.payment?.reference || 'ADMIN-APPROVED') : null,
    currency: 'USD',
    amountLocal: null,
  };
  saveJson(PAYMENT_KEY, state.payment);
}

function clearAuthenticatedUser() {
  state.authGeneration += 1;
  state.user = null;
  try { localStorage.removeItem(USER_KEY); } catch { /* ignore */ }
}

async function revalidateSessionAfterAuth() {
  const gen = state.authGeneration;
  try {
    const res = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (gen !== state.authGeneration) return;
    if (res.status === 401 || res.status === 403) {
      clearAuthenticatedUser();
      state.authError = 'Your session expired. Please sign in again.';
      state.route = 'auth';
      state.authMode = 'signin';
      if (window.location.pathname !== '/auth') {
        window.history.replaceState({}, '', '/auth');
      }
      updateChrome();
      render();
      return;
    }
    if (!res.ok) return;
    const data = await res.json().catch(() => null);
    if (gen !== state.authGeneration) return;
    const verified = extractAuthenticatedUser(data);
    if (!verified) return;
    const prev = state.user;
    const changed = !prev ||
      prev.email !== verified.email ||
      prev.fullName !== verified.fullName ||
      prev.role !== verified.role ||
      prev.country !== verified.country ||
      prev.phone !== verified.phone ||
      getUserPaymentStatus(prev) !== getUserPaymentStatus(verified);
    applyAuthenticatedUser(verified);
    updateChrome();
    if (changed) render();
  } catch {
    // Do not wipe a fresh login on a transient network hiccup during background re-check
  }
}

async function verifySession() {
  const gen = state.authGeneration;
  state.authChecking = true;
  if (isProtectedRoute(state.route)) {
    render();
  }
  try {
    const res = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (gen !== state.authGeneration) return;
    if (!res.ok) {
      clearAuthenticatedUser();
    } else {
      const data = await res.json().catch(() => null);
      if (gen !== state.authGeneration) return;
      const verified = extractAuthenticatedUser(data);
      if (verified) {
        applyAuthenticatedUser(verified);
      } else {
        clearAuthenticatedUser();
      }
    }
  } catch {
    if (gen !== state.authGeneration) return;
    // Strictly unauthenticated on network error — never fall back to localStorage/guest
    clearAuthenticatedUser();
  } finally {
    state.authChecking = false;
  }

  if (gen !== state.authGeneration && !state.user) return;
  if (state.user) {
    if (state.route === 'home' || state.route === 'auth') {
      goToOwnHome(false);
    } else {
      updateChrome();
      render();
    }
  } else if (isProtectedRoute(state.route)) {
    state.pendingRoute = state.route;
    state.pendingPortalTab = state.route === 'portal' ? state.portalTab : null;
    state.authMode = 'signin';
    state.authError = '';
    state.route = 'auth';
    if (window.location.pathname !== '/auth') {
      window.history.replaceState({}, '', '/auth');
    }
    updateChrome();
    render();
  } else {
    updateChrome();
    render();
  }
}

function isPortalLayout() {
  return Boolean(state.user) && (state.route === 'portal' || state.route === 'payment');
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
  ensureSafeStateArrays();
  const signedIn = Boolean(state.user);
  const portal = isPortalLayout();
  document.body.classList.toggle('portal-mode', portal);

  const authActions = document.getElementById('headerAuthActions');
  if (authActions) authActions.hidden = signedIn;

  const navDesktop = document.getElementById('navDesktop');
  if (navDesktop) navDesktop.hidden = !signedIn;

  const menuToggle = document.getElementById('menuToggleBtn');
  if (menuToggle) menuToggle.hidden = !signedIn;
  if (!signedIn) closeMobileMenu();

  const bottomNav = document.getElementById('portalBottomNav');
  if (bottomNav) {
    bottomNav.hidden = false;
    const activeTab = state.route === 'portal'
      ? state.portalTab
      : state.route === 'home'
        ? 'home'
        : state.route === 'scholarships'
          ? 'scholarships'
          : state.route === 'visa'
            ? 'visa'
            : (state.route === 'auth' || state.route === 'payment')
              ? 'profile'
              : '';
    bottomNav.querySelectorAll('.bottom-nav-item').forEach((btn) => {
      btn.classList.toggle('active', Boolean(activeTab) && btn.dataset.portalTab === activeTab);
    });
  }

  const bell = document.getElementById('notifBellBtn');
  const badge = document.getElementById('notifBadge');
  const unread = state.notifications.filter((n) => n && !n.read).length;
  if (bell) bell.hidden = !signedIn;
  if (badge) {
    badge.hidden = unread === 0;
    badge.textContent = unread > 9 ? '9+' : String(unread);
  }

  const mobileAuthBtn = document.getElementById('mobileAuthBtn');
  if (mobileAuthBtn) {
    mobileAuthBtn.textContent = signedIn ? 'My Profile' : 'Sign In / Register';
    mobileAuthBtn.dataset.nav = signedIn ? 'portal' : 'auth';
  }

  const brandLink = document.querySelector('.brand');
  if (brandLink) {
    const homeRoute = getOwnHomeRoute();
    brandLink.setAttribute('href', homeRoute === 'home' ? '/' : `/${homeRoute}`);
  }

  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((btn) => {
    const target = btn.dataset.nav;
    const isActive = state.route === target ||
      (state.route === 'portal' && state.portalTab === 'jobs' && target === 'portal') ||
      (state.route === 'portal' && state.portalTab === target);
    btn.classList.toggle('active', isActive);
  });
}

function navigate(route, push = true) {
  let effectiveRoute = route;

  // Keep logged-in users inside their own portal — never redirect to public landing page
  if (state.user && effectiveRoute === 'home') {
    effectiveRoute = getOwnHomeRoute();
    if (effectiveRoute === 'portal') state.portalTab = 'home';
  }

  // Strictly block unauthenticated access to protected routes once session check completes
  if (!state.authChecking && !state.user && isProtectedRoute(effectiveRoute)) {
    state.pendingRoute = effectiveRoute;
    state.pendingPortalTab = effectiveRoute === 'portal' ? state.portalTab : null;
    state.authMode = 'signin';
    state.authError = '';
    effectiveRoute = 'auth';
  }

  state.route = effectiveRoute;
  const path = effectiveRoute === 'home' ? '/' : `/${effectiveRoute}`;
  if (push && window.location.pathname !== path) {
    window.history.pushState({}, '', path);
  }
  closeMobileMenu();
  updateChrome();
  render();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function navigatePortalTab(tab) {
  if (!state.user) {
    if (tab === 'home') {
      navigate('home');
      return;
    }
    if (tab === 'jobs') {
      navigate('home');
      setTimeout(() => {
        document.getElementById('job-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    if (tab === 'scholarships') {
      navigate('scholarships');
      return;
    }
    if (tab === 'visa') {
      navigate('visa');
      return;
    }
    if (!state.authChecking) {
      state.pendingRoute = 'portal';
      state.pendingPortalTab = tab;
      state.authMode = 'signin';
      state.authError = '';
      navigate('auth');
      return;
    }
  }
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
  const safeAttrs = attrs && typeof attrs === 'object' ? attrs : {};
  for (const [k, v] of Object.entries(safeAttrs)) {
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
  const appendSafeChild = (child) => {
    if (child == null || child === false || child === true) return;
    if (Array.isArray(child)) {
      for (const item of child) appendSafeChild(item);
      return;
    }
    if (typeof child === 'string' || typeof child === 'number') {
      node.appendChild(document.createTextNode(String(child)));
      return;
    }
    if (typeof Node !== 'undefined' && child instanceof Node) {
      node.appendChild(child);
    }
  };
  for (const child of children) appendSafeChild(child);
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

const capIcon = (size = 20) => svgIcon([
  { tag: 'path', attrs: { d: 'M22 10L12 5 2 10l10 5 10-5z' } },
  { tag: 'path', attrs: { d: 'M6 12v5c3 3 9 3 12 0v-5' } },
], size);

function filledIcon(paths, size = 24, viewBox = '0 0 24 24') {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', String(size));
  svg.setAttribute('height', String(size));
  svg.setAttribute('viewBox', viewBox);
  svg.setAttribute('fill', 'currentColor');
  svg.setAttribute('aria-hidden', 'true');
  for (const spec of paths) {
    const child = document.createElementNS(ns, spec.tag);
    for (const [k, v] of Object.entries(spec.attrs)) child.setAttribute(k, String(v));
    svg.appendChild(child);
  }
  return svg;
}

const userIconFilled = (size = 24) => filledIcon([
  { tag: 'circle', attrs: { cx: 12, cy: 8, r: 4.2 } },
  { tag: 'path', attrs: { d: 'M4 20.2c0-3.8 3.6-6.2 8-6.2s8 2.4 8 6.2c0 .6-.4 1-1 1H5c-.6 0-1-.4-1-1z' } },
], size);

const briefcaseIconFilled = (size = 24) => filledIcon([
  { tag: 'path', attrs: { d: 'M9 5.5A2.5 2.5 0 0 1 11.5 3h1A2.5 2.5 0 0 1 15 5.5V7h3.5A2.5 2.5 0 0 1 21 9.5v2.2l-9 2.4-9-2.4V9.5A2.5 2.5 0 0 1 5.5 7H9V5.5zm2 0V7h2V5.5a.5.5 0 0 0-.5-.5h-1a.5.5 0 0 0-.5.5z' } },
  { tag: 'path', attrs: { d: 'M3 13.4V18a3 3 0 0 0 3 3h12a3 3 0 0 0 3-3v-4.6l-8.4 2.24a2.2 2.2 0 0 1-1.2 0L3 13.4z' } },
], size);

const capIconFilled = (size = 24) => filledIcon([
  { tag: 'path', attrs: { d: 'M12 3.5L1.5 9 12 14.5 20.5 10v6.2a1 1 0 1 0 2 0V9L12 3.5z' } },
  { tag: 'path', attrs: { d: 'M5.5 12.8v4.3c0 1.9 2.9 3.4 6.5 3.4s6.5-1.5 6.5-3.4v-4.3l-6.5 3.4-6.5-3.4z' } },
], size);

const buildingIconFilled = (size = 24) => filledIcon([
  { tag: 'path', attrs: { d: 'M4 21V5a2 2 0 0 1 2-2h7a2 2 0 0 1 2 2v3h3a2 2 0 0 1 2 2v11h-5v-4h-2v4H4zm3-14v2h2V7H7zm4 0v2h2V7h-2zm-4 4v2h2v-2H7zm4 0v2h2v-2h-2zm-4 4v2h2v-2H7zm10-3v2h2v-2h-2zm0 4v2h2v-2h-2z' } },
], size);

const chevronRightIcon = (size = 14) => svgIcon([
  { tag: 'polyline', attrs: { points: '9 18 15 12 9 6' } },
], size);

function createHeroBackdropSvg() {
  const ns = 'http://www.w3.org/2000/svg';
  const make = (tag, attrs = {}) => {
    const node = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, String(v));
    return node;
  };
  const svg = make('svg', {
    class: 'portal-hero-art',
    viewBox: '0 0 760 280',
    preserveAspectRatio: 'xMaxYMid slice',
    'aria-hidden': 'true',
  });
  const defs = make('defs');

  // Soft sky fade from left white to pale ice blue
  const fadeMaskGrad = make('linearGradient', { id: 'skyFadeX', x1: '0%', y1: '0%', x2: '100%', y2: '0%' });
  fadeMaskGrad.append(
    make('stop', { offset: '0%', 'stop-color': '#FFFFFF', 'stop-opacity': '0' }),
    make('stop', { offset: '36%', 'stop-color': '#FFFFFF', 'stop-opacity': '0.18' }),
    make('stop', { offset: '62%', 'stop-color': '#FFFFFF', 'stop-opacity': '0.88' }),
    make('stop', { offset: '100%', 'stop-color': '#FFFFFF', 'stop-opacity': '1' })
  );
  const fadeMask = make('mask', { id: 'cityFadeMask' });
  fadeMask.append(make('rect', { x: 0, y: 0, width: 760, height: 280, fill: 'url(#skyFadeX)' }));

  const towerDark = make('linearGradient', { id: 'towerDarkGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
  towerDark.append(make('stop', { offset: '0%', 'stop-color': '#4F77AC' }), make('stop', { offset: '100%', 'stop-color': '#183B70' }));

  const towerMid = make('linearGradient', { id: 'towerMidGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
  towerMid.append(make('stop', { offset: '0%', 'stop-color': '#7FA4D1' }), make('stop', { offset: '100%', 'stop-color': '#2E588F' }));

  const towerLight = make('linearGradient', { id: 'towerLightGrad', x1: '0%', y1: '0%', x2: '100%', y2: '100%' });
  towerLight.append(make('stop', { offset: '0%', 'stop-color': '#BED3EC' }), make('stop', { offset: '100%', 'stop-color': '#6F95C4' }));

  const waveNavy = make('linearGradient', { id: 'heroNavyCurve', x1: '0%', y1: '100%', x2: '100%', y2: '0%' });
  waveNavy.append(make('stop', { offset: '0%', 'stop-color': '#0A2557' }), make('stop', { offset: '100%', 'stop-color': '#061A3E' }));

  defs.append(fadeMaskGrad, fadeMask, towerDark, towerMid, towerLight, waveNavy);
  svg.appendChild(defs);

  // Architectural glass office skyline on right side (fades gently toward headline)
  const skyline = make('g', { mask: 'url(#cityFadeMask)', opacity: '0.88' });

  // Soft atmospheric diagonal light beams
  skyline.append(make('path', { d: 'M180 0 L420 0 L240 280 L60 280 Z', fill: '#E3EEF9', opacity: '0.55' }));
  skyline.append(make('path', { d: 'M360 0 L560 0 L390 280 L220 280 Z', fill: '#DCE9F8', opacity: '0.45' }));

  // Distant left tower
  skyline.append(make('polygon', { points: '425,112 490,94 490,248 425,248', fill: 'url(#towerLightGrad)', opacity: '0.72' }));

  // Middle glass tower
  skyline.append(make('polygon', { points: '496,68 576,40 576,248 496,248', fill: 'url(#towerMidGrad)', opacity: '0.85' }));
  skyline.append(make('polygon', { points: '478,78 496,68 496,248 478,248', fill: '#A8C5E5', opacity: '0.75' }));

  // Tall right hero glass facade
  skyline.append(make('polygon', { points: '586,28 770,-28 770,256 586,256', fill: 'url(#towerDarkGrad)' }));
  skyline.append(make('polygon', { points: '558,42 586,28 586,256 558,256', fill: '#C5D8EE', opacity: '0.9' }));

  // Crisp glass curtain-wall window grid lines on main right tower
  const grid = make('g', { stroke: '#DCEBFF', 'stroke-width': '1.2', opacity: '0.52' });
  for (let i = 0; i <= 7; i++) {
    const x = 592 + i * 24;
    grid.append(make('line', { x1: x, y1: 28 - i * 7, x2: x, y2: 256 }));
  }
  for (let j = 0; j < 9; j++) {
    const yLeft = 40 + j * 24;
    const yRight = -16 + j * 24;
    grid.append(make('line', { x1: 586, y1: yLeft, x2: 770, y2: yRight }));
  }
  skyline.append(grid);

  // Subtle window grid lines on middle tower
  const gridMid = make('g', { stroke: '#E9F2FC', 'stroke-width': '1', opacity: '0.52' });
  for (let i = 1; i <= 4; i++) {
    const x = 496 + i * 16;
    gridMid.append(make('line', { x1: x, y1: 68 - i * 5.6, x2: x, y2: 248 }));
  }
  for (let j = 1; j < 7; j++) {
    gridMid.append(make('line', { x1: 496, y1: 70 + j * 24, x2: 576, y2: 42 + j * 24 }));
  }
  skyline.append(gridMid);

  // Glossy glass highlight reflection band
  skyline.append(make('polygon', { points: '615,20 676,2 624,250 586,250', fill: '#FFFFFF', opacity: '0.16' }));

  svg.appendChild(skyline);

  // Soft steel-blue sweeping accent behind main deep navy curve
  svg.append(make('path', { d: 'M320 282 Q560 250 765 162 L765 290 L320 290 Z', fill: '#D0DDF0', opacity: '0.9' }));
  // Signature deep navy bottom-right curved ribbon
  svg.append(make('path', { d: 'M250 286 Q530 256 765 186 L765 292 L250 292 Z', fill: 'url(#heroNavyCurve)' }));

  return svg;
}

function toast(message) {
  const t = document.getElementById('toastRoot');
  if (!t) return;
  t.textContent = String(message || '');
  t.hidden = false;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { t.hidden = true; }, 3000);
}

function addNotification(title, message) {
  ensureSafeStateArrays();
  state.notifications.unshift({
    id: `n_${Date.now()}`,
    title: String(title || 'Update'),
    message: String(message || ''),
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

function getCountryEntry(name) {
  return SEEKER_COUNTRIES.find((c) => c.name === name) || SEEKER_COUNTRIES[0];
}

function getDialCode(name) {
  return getCountryEntry(name).dialCode;
}

function formatFullPhone(user) {
  if (!user || !user.phone) return 'Not provided';
  const raw = String(user.phone).trim();
  if (raw.startsWith('+')) return raw;
  const dial = user.dialCode || getDialCode(user.country);
  return `${dial} ${raw}`.trim();
}

function formatFileSize(bytes) {
  const b = Number(bytes) || 0;
  if (b >= 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(1)} MB`;
  if (b >= 1024) return `${Math.round(b / 1024)} KB`;
  return `${b} B`;
}

function getUserPaymentStatus(user) {
  if (!user || typeof user !== 'object') return 'unpaid';
  const rawStatus = String(user.paymentStatus || user.payment?.status || '').trim().toLowerCase();
  if (user.paymentApproved === true || rawStatus === 'paid' || rawStatus === 'approved') {
    return 'paid';
  }
  if (rawStatus === 'pending' || rawStatus === 'pending_verification') {
    return 'pending';
  }
  return 'unpaid';
}

function isUserPaymentApproved(user = state.user) {
  return getUserPaymentStatus(user) === 'paid';
}

function buildWhatsAppPaymentUrl(pendingItem) {
  const u = state.user || {};
  const country = u.country || state.paymentCountry || 'International';
  const provider = pendingItem ? (pendingItem.provider || pendingItem.companyName || '') : '';
  const roleLabel = pendingItem ? `${pendingItem.title}${provider ? ` (${provider})` : ''}` : '';
  const lines = [
    `I would like to pay the USD ${AGENCY_FEE_USD} agency fee for ${APP_NAME}.`,
    `Full Name: ${u.fullName || 'Not provided'}`,
    `Email: ${u.email || 'Not provided'}`,
    `Country: ${country}`,
    `Phone Number: ${formatFullPhone(u)}`,
  ];
  if (roleLabel) {
    lines.push(`Selected Role: ${roleLabel}`);
  }
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
}

async function fetchPaymentConfig() {
  try {
    const res = await fetch('/api/payments/config', { cache: 'no-store' });
    if (!res.ok) return;
    const data = await res.json();
    state.paymentConfig = {
      feeUsd: Number(data.feeUsd) || AGENCY_FEE_USD,
      paymentMethod: 'whatsapp_manual',
      manualApprovalRequired: true,
      loaded: true,
    };
    if (state.route === 'payment') render();
  } catch {
    state.paymentConfig = { ...state.paymentConfig, loaded: true };
  }
}

async function refreshCurrentUserStatus() {
  try {
    const res = await fetch('/api/auth/me', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: { Accept: 'application/json' },
    });
    if (!res.ok) {
      toast('Could not refresh status. Please sign in again.');
      return false;
    }
    const data = await res.json().catch(() => null);
    const verified = extractAuthenticatedUser(data);
    if (!verified) return false;
    applyAuthenticatedUser(verified);
    updateChrome();
    render();
    if (isFeePaid()) {
      toast('Payment approved! You can now apply for jobs.');
    } else {
      toast('Still pending verification — please wait for admin approval.');
    }
    return isFeePaid();
  } catch {
    toast('Unable to check status right now.');
    return false;
  }
}

function isFeePaid() {
  // Strictly gated on admin-approved status on the verified user record
  return isUserPaymentApproved(state.user);
}

function isFeePendingVerification() {
  if (isFeePaid()) return false;
  const s = getUserPaymentStatus(state.user);
  return s === 'pending' || Boolean(state.payment && state.payment.status === 'pending_verification');
}

function isJobDetailsComplete() {
  const u = state.user;
  if (!u) return false;
  return Boolean(
    String(u.education || '').trim() &&
    String(u.experience || '').trim() &&
    String(u.preferredRole || '').trim() &&
    String(u.bio || '').trim().length >= 10 &&
    u.cvMeta && u.cvMeta.name
  );
}

function missingJobDetailsItems() {
  const u = state.user || {};
  const missing = [];
  if (!String(u.education || '').trim()) missing.push('highest education');
  if (!String(u.experience || '').trim()) missing.push('years of experience');
  if (!String(u.preferredRole || '').trim()) missing.push('preferred role');
  if (String(u.bio || '').trim().length < 10) missing.push('short bio');
  if (!u.cvMeta || !u.cvMeta.name) missing.push('CV upload');
  return missing;
}

function jobGroup(job) {
  return CATEGORY_TO_GROUP[job.category] || 'Admin';
}

function getJobCompany(j) {
  return String(j?.companyName || j?.company || '').trim();
}

function getJobCountry(j) {
  return String(j?.destinationCountry || j?.country || '').trim();
}

function getJobCity(j) {
  return String(j?.city || j?.location || '').trim();
}

function closeSearchPreviews() {
  document.querySelectorAll('.search-preview-dropdown').forEach((node) => {
    node.hidden = true;
  });
}

function updateSearchPreviewDropdown(dropdownEl, queryRaw, country, group) {
  const q = String(queryRaw || '').trim();
  if (!q) {
    dropdownEl.hidden = true;
    dropdownEl.replaceChildren();
    return;
  }

  if (state.loading) {
    dropdownEl.hidden = false;
    dropdownEl.replaceChildren(
      el('div', { className: 'search-preview-empty' }, 'Loading matching roles…')
    );
    return;
  }

  const matches = filterJobsList(q, country, group).slice(0, 6);
  if (matches.length === 0) {
    dropdownEl.hidden = false;
    dropdownEl.replaceChildren(
      el('div', { className: 'search-preview-empty' }, 'No matching roles found')
    );
    return;
  }

  dropdownEl.hidden = false;
  dropdownEl.replaceChildren(
    ...matches.map((job) => {
      const company = getJobCompany(job);
      const loc = getJobCountry(job) || getJobCity(job) || 'International';
      const meta = [company, loc].filter(Boolean).join(' · ');
      return el('button', {
        type: 'button',
        className: 'search-preview-item',
        onClick: () => {
          closeSearchPreviews();
          openJobDrawer(job);
        },
      },
        el('span', { className: 'search-preview-title' }, job.title || 'Open Role'),
        el('span', { className: 'search-preview-meta' }, meta)
      );
    })
  );
}

function filterJobsList(qRaw = state.filters.q, country = state.filters.country, group = state.filters.group) {
  const q = String(qRaw || '').trim().toLowerCase();
  const countryNorm = String(country || 'All').trim().toLowerCase();
  const tokens = q ? q.split(/\s+/).filter(Boolean) : [];
  return state.jobs.filter((j) => {
    if (!j || typeof j !== 'object') return false;
    if (countryNorm && countryNorm !== 'all') {
      const jobCountry = getJobCountry(j).toLowerCase();
      if (jobCountry !== countryNorm) return false;
    }
    if (group && group !== 'All' && jobGroup(j) !== group) return false;
    if (tokens.length > 0) {
      const hay = [
        j.title,
        j.companyName,
        j.company,
        j.destinationCountry,
        j.country,
        j.city,
        j.location,
        j.category,
        j.industry,
        j.employmentType,
        j.workMode,
        j.description,
        j.shortDescription,
        j.qualifications,
        j.responsibilities,
      ].filter(Boolean).join(' ').toLowerCase();
      if (!tokens.every((tok) => hay.includes(tok))) return false;
    }
    return true;
  });
}

function filteredJobs() {
  return filterJobsList(state.filters.q, state.filters.country, state.filters.group);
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

function normalizeApplyItem(item) {
  if (!item) return null;
  if (item.type === 'scholarship' || item.type === 'visa' || item.type === 'job') return item;
  return {
    type: 'job',
    id: item.id,
    title: item.title || 'Open Role',
    provider: item.companyName || 'Employer',
    country: item.destinationCountry || 'International',
  };
}

function getPendingApplyItem() {
  if (state.pendingApplyItem) return state.pendingApplyItem;
  if (state.pendingApplyJobId) {
    const found = state.jobs.find((j) => j.id === state.pendingApplyJobId);
    if (found) return normalizeApplyItem(found);
  }
  return null;
}

function completeApplication(item) {
  const target = normalizeApplyItem(item);
  if (!target) return;
  if (!state.applications.includes(target.id)) {
    state.applications.push(target.id);
    saveJson(APPLICATIONS_KEY, state.applications);
    state.appRecords.unshift({
      id: target.id,
      type: target.type,
      title: target.title,
      provider: target.provider,
      country: target.country,
      appliedAt: new Date().toISOString().slice(0, 10),
    });
    saveJson(APP_RECORDS_KEY, state.appRecords);
    addNotification('Application submitted', `You applied for ${target.title} (${target.provider}).`);
  }
  state.pendingApplyJobId = null;
  state.pendingApplyItem = null;
  toast(`Applied to ${target.title}!`);
  closeDrawer();
  if (state.user) {
    state.portalTab = 'profile';
    navigate('portal');
  } else {
    render();
  }
}

function handleApplyClick(item) {
  const target = normalizeApplyItem(item);
  if (!target) return;

  // 1. Not signed in → remember item and go directly to Sign In / Register
  if (!state.user) {
    state.pendingApplyItem = target;
    state.pendingApplyJobId = target.type === 'job' ? target.id : null;
    state.authMode = 'signin';
    state.authError = '';
    closeDrawer();
    toast('Sign in or register to continue applying.');
    navigate('auth');
    return;
  }

  // 2. Signed in & NOT manually approved by admin → show ONLY the unified WhatsApp PAY NOW window
  if (!isFeePaid()) {
    state.pendingApplyItem = target;
    state.pendingApplyJobId = target.type === 'job' ? target.id : null;
    state.paymentError = '';
    state.paymentMessage = '';
    closeDrawer();
    toast('Pending verification — complete payment on WhatsApp and wait for admin approval.');
    navigate('payment');
    return;
  }

  // 3. Signed in and admin-approved → submit in-app application
  completeApplication(target);
}

function openScholarshipDrawer(scholarship) {
  const root = document.getElementById('drawerRoot');
  const item = {
    type: 'scholarship',
    id: `sch_${scholarship.id}`,
    title: scholarship.title,
    provider: scholarship.provider,
    country: scholarship.country,
  };
  const applied = state.applications.includes(item.id);

  const backdrop = el('div', {
    className: 'drawer-backdrop',
    onClick: (e) => { if (e.target === backdrop) closeDrawer(); },
  },
    el('aside', { className: 'drawer-panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': scholarship.title },
      el('div', { className: 'drawer-head' },
        el('div', {},
          el('h2', { className: 'drawer-title' }, scholarship.title),
          el('p', { className: 'drawer-company' }, `${scholarship.provider} · ${scholarship.country}`)
        ),
        el('button', { type: 'button', className: 'drawer-close', 'aria-label': 'Close', onClick: closeDrawer }, '×')
      ),
      el('div', { className: 'drawer-facts' },
        el('div', { className: 'drawer-fact' },
          el('span', {}, 'Funding'),
          el('strong', {}, scholarship.funding)
        ),
        el('div', { className: 'drawer-fact' },
          el('span', {}, 'Destination'),
          el('strong', {}, scholarship.country)
        )
      ),
      el('div', { className: 'drawer-section' },
        el('h3', {}, 'Program Overview'),
        el('p', {}, scholarship.description)
      ),
      el('div', { className: 'drawer-section' },
        el('h3', {}, 'Key Eligibility'),
        el('p', {}, scholarship.requirements)
      ),
      !isFeePaid() && !applied
        ? el('div', { className: 'banner banner-info' }, 'All scholarship applications are handled inside TimeStamp Careers. A one-time USD 10 agency fee applies.')
        : null,
      el('div', { className: 'drawer-footer' },
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          style: 'width:100%;',
          disabled: applied,
          onClick: () => handleApplyClick(item),
        }, applied ? 'Applied' : 'APPLY NOW'),
        el('div', { className: 'drawer-secondary-row' },
          el('button', {
            type: 'button',
            className: 'clear-link',
            onClick: () => shareBrand(`${scholarship.title} — ${APP_NAME}`, `${scholarship.title} (${scholarship.country}) on ${APP_NAME}`),
          }, 'Share')
        )
      )
    )
  );

  root.replaceChildren(backdrop);
}

function openJobDrawer(job) {
  const root = document.getElementById('drawerRoot');
  const salary = cleanSalary(job.salaryLabel);
  const applied = state.applications.includes(job.id);
  const saved = state.savedIds.includes(job.id);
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
        ? el('div', { className: 'banner banner-info' }, 'All applications are handled inside TimeStamp Careers. A one-time USD 10 agency fee applies.')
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
          }, 'Share')
        )
      )
    )
  );

  root.replaceChildren(backdrop);
}

function buildJobRow(job) {
  if (!job || typeof job !== 'object') return null;
  ensureSafeStateArrays();
  const salary = cleanSalary(job.salaryLabel);
  const jobType = formatJobType(job);
  const applied = state.applications.includes(job.id);
  const locationText = [job.city, getJobCountry(job)].filter(Boolean).join(', ') || job.location || 'International';
  const sub = [getJobCompany(job), locationText].filter(Boolean).join(' · ');

  return el('button', {
    type: 'button',
    className: 'job-row',
    onClick: () => openJobDrawer(job),
  },
    el('span', { className: 'job-row-icon', 'aria-hidden': 'true' }, buildingIconFilled(24)),
    el('div', { className: 'job-row-main' },
      el('div', { className: 'job-row-title' }, job.title || 'Open Role'),
      el('div', { className: 'job-row-sub' }, sub),
      el('div', { className: 'job-row-badges' },
        el('span', { className: 'job-row-type' }, jobType),
        salary ? el('span', { className: 'job-row-salary' }, salary) : null
      )
    ),
    el('div', { className: 'job-row-side' },
      el('span', { className: `job-row-action ${applied ? 'applied' : ''}` },
        applied ? 'Applied' : 'More Details',
        applied ? null : chevronRightIcon(13)
      )
    )
  );
}

function renderJobBrowser(root, showIntro = true) {
  const resultsAnchor = el('div', { id: 'job-results', className: 'list-meta' });
  const countSpan = el('span', { id: 'browserResultsCount' });
  const clearBtn = el('button', {
    type: 'button',
    id: 'browserClearBtn',
    className: 'clear-link',
    hidden: true,
    onClick: () => {
      state.filters = { q: '', country: 'All', group: 'All' };
      state.page = 1;
      searchInput.value = '';
      countrySelect.value = 'All';
      filterRow.querySelectorAll('.filter-chip').forEach((chip) => {
        chip.classList.toggle('active', chip.dataset.group === 'All');
      });
      closeSearchPreviews();
      updateBrowserResults();
      searchInput.focus();
    },
  }, 'Clear search');
  resultsAnchor.append(countSpan, clearBtn);

  const previewDropdown = el('div', {
    className: 'search-preview-dropdown',
    role: 'listbox',
    'aria-label': 'Matching jobs preview',
    hidden: true,
  });

  const listContainer = el('section', { id: 'browserJobsContainer', className: 'job-list', 'aria-label': 'Open roles' });
  const loadMoreWrap = el('div', { id: 'browserLoadMoreWrap', className: 'load-more-wrap' });

  function updateBrowserResults() {
    const list = filteredJobs();
    const shown = list.slice(0, state.page * JOBS_PER_PAGE);
    const hasFilters = Boolean(state.filters.q.trim() || state.filters.country !== 'All' || state.filters.group !== 'All');

    if (state.loading) {
      countSpan.textContent = 'Loading roles…';
    } else if (hasFilters) {
      countSpan.textContent = list.length === 0
        ? 'No matching roles found'
        : `${list.length.toLocaleString('en-US')} matching ${list.length === 1 ? 'role' : 'roles'}`;
    } else {
      countSpan.textContent = `${list.length.toLocaleString('en-US')} open ${list.length === 1 ? 'role' : 'roles'}`;
    }

    clearBtn.hidden = !hasFilters;
    clearBtn.textContent = (state.filters.country !== 'All' || state.filters.group !== 'All') && !state.filters.q.trim()
      ? 'Clear filters'
      : 'Clear search';

    if (state.loading) {
      listContainer.replaceChildren(el('div', { className: 'empty-state' }, 'Loading open roles…'));
      loadMoreWrap.replaceChildren();
      return;
    }

    if (shown.length === 0) {
      listContainer.replaceChildren(
        el('div', { className: 'empty-state' },
          el('p', {}, 'No matching roles found'),
          el('div', { className: 'empty-state-actions' },
            el('button', {
              type: 'button',
              className: 'btn btn-outline btn-sm',
              onClick: () => clearBtn.click(),
            }, 'Clear search')
          )
        )
      );
      loadMoreWrap.replaceChildren();
      return;
    }

    listContainer.replaceChildren(...shown.map(buildJobRow));

    if (shown.length < list.length) {
      loadMoreWrap.replaceChildren(
        el('button', {
          type: 'button',
          className: 'btn btn-outline',
          onClick: () => {
            state.page++;
            updateBrowserResults();
          },
        }, `Show more (${(list.length - shown.length).toLocaleString('en-US')} remaining)`)
      );
    } else {
      loadMoreWrap.replaceChildren();
    }
  }

  function handleSearch(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    state.filters.q = searchInput.value;
    state.filters.country = countrySelect.value;
    state.page = 1;
    closeSearchPreviews();
    updateBrowserResults();
    document.getElementById('job-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const searchInput = el('input', {
    className: 'search-input',
    type: 'search',
    value: state.filters.q,
    placeholder: 'Search 2000+ vacancies...',
    'aria-label': 'Search 2000+ vacancies',
    autocomplete: 'off',
    onInput: (e) => {
      state.filters.q = e.target.value;
      state.page = 1;
      updateBrowserResults();
      updateSearchPreviewDropdown(previewDropdown, state.filters.q, state.filters.country, state.filters.group);
    },
    onFocus: () => {
      if (state.filters.q.trim().length > 0) {
        updateSearchPreviewDropdown(previewDropdown, state.filters.q, state.filters.country, state.filters.group);
      }
    },
  });

  const countrySelect = el('select', {
    className: 'search-select',
    'aria-label': 'Country',
    onChange: (e) => {
      state.filters.country = e.target.value;
      state.page = 1;
      updateBrowserResults();
      if (state.filters.q.trim().length > 0) {
        updateSearchPreviewDropdown(previewDropdown, state.filters.q, state.filters.country, state.filters.group);
      }
    },
  },
    ...['All', ...state.countries].map((c) =>
      el('option', { value: c, selected: state.filters.country === c }, c === 'All' ? 'All countries' : c)
    )
  );

  const heroSection = el('section', { className: 'intro-section' },
    showIntro
      ? el('h1', { className: 'intro-title' }, 'Find your next opportunity')
      : el('h1', { className: 'intro-title', style: 'font-size:24px;' }, 'Browse Jobs'),
    showIntro
      ? el('p', { className: 'intro-subtitle' }, 'Verified jobs, scholarships, and visa pathways processed inside TimeStamp Careers.')
      : null,
    el('form', {
      className: 'search-bar',
      onSubmit: handleSearch,
    },
      el('div', { className: 'search-field' },
        el('button', {
          type: 'button',
          className: 'search-icon search-icon-btn',
          'aria-label': 'Search vacancies',
          onClick: handleSearch,
        }, searchIcon(17)),
        searchInput
      ),
      el('div', { className: 'search-select-wrap' }, countrySelect),
      el('button', { type: 'submit', className: 'search-submit' }, 'Search')
    )
  );

  root.appendChild(el('div', { className: 'search-hero-wrap' }, heroSection, previewDropdown));

  const filterRow = el('div', { className: 'filter-row', role: 'group', 'aria-label': 'Filter by category' },
    ...QUICK_FILTERS.map((f) => el('button', {
      type: 'button',
      'data-group': f.id,
      className: `filter-chip ${state.filters.group === f.id ? 'active' : ''}`,
      onClick: () => {
        state.filters.group = f.id;
        state.page = 1;
        filterRow.querySelectorAll('.filter-chip').forEach((chip) => {
          chip.classList.toggle('active', chip.dataset.group === f.id);
        });
        updateBrowserResults();
        if (state.filters.q.trim().length > 0) {
          updateSearchPreviewDropdown(previewDropdown, state.filters.q, state.filters.country, state.filters.group);
        }
      },
    }, f.label))
  );
  root.appendChild(filterRow);
  root.appendChild(resultsAnchor);
  root.appendChild(listContainer);
  root.appendChild(loadMoreWrap);

  updateBrowserResults();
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
  ensureSafeStateArrays();
  const user = state.user || {};
  const firstName = String(user.firstName || (user.fullName || '').split(/\s+/)[0] || 'there').trim() || 'there';
  const wrap = el('div', { className: 'portal-wrap' });

  const sectionHeading = el('h2', { id: 'portalSectionTitle' }, 'Top opportunities');
  const sectionAction = el('button', {
    type: 'button',
    id: 'portalExploreBtn',
    className: 'portal-explore-btn',
    onClick: () => {
      if (state.filters.q.trim()) {
        state.filters.q = '';
        portalSearchInput.value = '';
        closeSearchPreviews();
        updatePortalResults();
        portalSearchInput.focus();
      } else {
        navigatePortalTab('jobs');
      }
    },
  }, 'Explore >');
  const countMeta = el('div', { id: 'portalSearchCount', className: 'list-meta', hidden: true });
  const resultsContainer = el('div', { id: 'portalJobsContainer', className: 'job-list' });
  const sectionHead = el('div', { id: 'job-results', className: 'portal-section-head' }, sectionHeading, sectionAction);

  const previewDropdown = el('div', {
    className: 'search-preview-dropdown',
    role: 'listbox',
    'aria-label': 'Matching jobs preview',
    hidden: true,
  });

  function updatePortalResults() {
    const q = state.filters.q.trim();
    if (state.loading) {
      sectionHeading.textContent = q ? 'Search results' : 'Top opportunities';
      sectionAction.textContent = q ? 'Clear search' : 'Explore >';
      countMeta.hidden = true;
      resultsContainer.replaceChildren(el('div', { className: 'empty-state' }, 'Loading opportunities…'));
      return;
    }

    if (!q) {
      sectionHeading.textContent = 'Top opportunities';
      sectionAction.textContent = 'Explore >';
      countMeta.hidden = true;
      const topJobs = state.jobs.slice(0, 8);
      resultsContainer.replaceChildren(...topJobs.map(buildJobRow));
      return;
    }

    const matches = filterJobsList(q, state.filters.country, 'All');
    sectionHeading.textContent = 'Search results';
    sectionAction.textContent = 'Clear search';
    countMeta.hidden = false;
    countMeta.textContent = matches.length === 0
      ? 'No matching roles found'
      : `${matches.length.toLocaleString('en-US')} matching ${matches.length === 1 ? 'role' : 'roles'}`;

    if (matches.length === 0) {
      resultsContainer.replaceChildren(
        el('div', { className: 'empty-state' },
          el('p', {}, 'No matching roles found'),
          el('div', { className: 'empty-state-actions' },
            el('button', {
              type: 'button',
              className: 'btn btn-outline btn-sm',
              onClick: () => {
                state.filters.q = '';
                portalSearchInput.value = '';
                closeSearchPreviews();
                updatePortalResults();
                portalSearchInput.focus();
              },
            }, 'Clear search')
          )
        )
      );
      return;
    }

    resultsContainer.replaceChildren(...matches.slice(0, 25).map(buildJobRow));
  }

  function handlePortalSearch(e) {
    if (e && typeof e.preventDefault === 'function') e.preventDefault();
    state.filters.q = portalSearchInput.value;
    closeSearchPreviews();
    updatePortalResults();
    document.getElementById('job-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  const portalSearchInput = el('input', {
    type: 'search',
    value: state.filters.q,
    placeholder: 'Search 2000+ vacancies...',
    'aria-label': 'Search 2000+ vacancies',
    autocomplete: 'off',
    onInput: (e) => {
      state.filters.q = e.target.value;
      updatePortalResults();
      updateSearchPreviewDropdown(previewDropdown, state.filters.q, state.filters.country, 'All');
    },
    onFocus: () => {
      if (state.filters.q.trim().length > 0) {
        updateSearchPreviewDropdown(previewDropdown, state.filters.q, state.filters.country, 'All');
      }
    },
  });

  // Greeting Card + floating preview dropdown wrapper (avoids overflow:hidden clipping)
  const greetingCard = el('section', { className: 'portal-greeting-card' },
    createHeroBackdropSvg(),
    el('h1', { className: 'portal-greeting-title' }, 'Hello, ', el('span', { className: 'greeting-name' }, firstName)),
    el('p', { className: 'portal-greeting-sub' }, 'Find your next opportunity.'),
    el('form', {
      className: 'portal-search-pill',
      onSubmit: handlePortalSearch,
    },
      el('button', {
        type: 'button',
        className: 'search-icon search-icon-btn',
        'aria-label': 'Search vacancies',
        onClick: handlePortalSearch,
      }, searchIcon(19)),
      portalSearchInput,
      el('button', { type: 'submit', className: 'portal-search-btn' }, 'Search')
    )
  );

  wrap.appendChild(el('div', { className: 'search-hero-wrap' }, greetingCard, previewDropdown));

  // 2×2 Quick-Action Tile Grid: 1. My Profile, 2. My Applications, 3. Scholarships, 4. Open Jobs
  wrap.appendChild(el('section', { className: 'portal-grid', 'aria-label': 'Quick actions' },
    el('button', {
      type: 'button',
      className: 'portal-tile portal-tile-profile',
      onClick: () => navigatePortalTab('profile'),
    },
      el('span', { className: 'portal-tile-icon' }, userIconFilled(24)),
      el('div', { className: 'portal-tile-text' },
        el('strong', {}, 'My Profile'),
        el('span', {}, isJobDetailsComplete() ? 'Profile complete' : 'Finish profile')
      ),
      el('span', { className: 'portal-tile-chevron', 'aria-hidden': 'true' }, chevronRightIcon(14))
    ),
    el('button', {
      type: 'button',
      className: 'portal-tile portal-tile-apps',
      onClick: () => navigatePortalTab('profile'),
    },
      el('span', { className: 'portal-tile-icon' }, briefcaseIconFilled(24)),
      el('div', { className: 'portal-tile-text' },
        el('strong', {}, 'My Applications'),
        el('span', {}, `${Array.isArray(state.applications) ? state.applications.length : 0} submitted`)
      ),
      el('span', { className: 'portal-tile-chevron', 'aria-hidden': 'true' }, chevronRightIcon(14))
    ),
    el('button', {
      type: 'button',
      className: 'portal-tile portal-tile-scholarships',
      onClick: () => navigatePortalTab('scholarships'),
    },
      el('span', { className: 'portal-tile-icon' }, capIconFilled(24)),
      el('div', { className: 'portal-tile-text' },
        el('strong', {}, 'Scholarships'),
        el('span', {}, 'Apply in app')
      ),
      el('span', { className: 'portal-tile-chevron', 'aria-hidden': 'true' }, chevronRightIcon(14))
    ),
    el('button', {
      type: 'button',
      className: 'portal-tile portal-tile-jobs',
      onClick: () => navigatePortalTab('jobs'),
    },
      el('span', { className: 'portal-tile-icon' }, briefcaseIconFilled(24)),
      el('div', { className: 'portal-tile-text' },
        el('strong', {}, 'Open Jobs'),
        el('span', {}, '2000+ vacancies')
      ),
      el('span', { className: 'portal-tile-chevron', 'aria-hidden': 'true' }, chevronRightIcon(14))
    )
  ));

  // Top opportunities / live search results section
  wrap.appendChild(el('section', { className: 'stack' },
    sectionHead,
    countMeta,
    resultsContainer
  ));

  updatePortalResults();
  root.appendChild(wrap);
}

function renderPortalProfile(root) {
  const wrap = el('div', { className: 'portal-wrap' });
  const paid = isFeePaid();
  const awaitingVerification = isFeePendingVerification();
  const detailsDone = isJobDetailsComplete();
  const pendingJob = state.pendingApplyJobId ? state.jobs.find((j) => j.id === state.pendingApplyJobId) : null;

  if (!state.user) {
    wrap.appendChild(el('section', { className: 'panel' },
      el('h1', { style: 'font-size:22px;' }, 'Job Seeker Profile'),
      el('p', { className: 'muted' }, 'Sign in or create an account to save your profile, pay the agency fee, and track applications.'),
      el('button', { type: 'button', className: 'btn btn-primary', onClick: () => navigate('auth') }, 'Sign In / Register')
    ));
    root.appendChild(wrap);
    return;
  }

  ensureSafeStateArrays();
  const activeCountry = state.profileCountry || state.user?.country || 'Kenya';
  const activeDial = getDialCode(activeCountry);
  const cvMeta = state.user?.cvMeta && typeof state.user.cvMeta === 'object' ? state.user.cvMeta : null;
  const feeBannerText = paid
    ? 'Payment Status: Approved (Paid)'
    : 'Payment Status: Pending verification — complete payment on WhatsApp and wait for admin approval.';

  wrap.appendChild(el('section', { className: 'panel' },
    el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
      el('div', {},
        el('h1', { style: 'font-size:22px;' }, state.user?.fullName || state.user?.firstName || 'My Profile'),
        el('p', { className: 'muted' }, `${state.user?.email || 'No email'} · ${state.user?.country || 'Kenya'} (${state.user?.dialCode || activeDial})`)
      ),
      el('button', {
        type: 'button',
        className: 'btn btn-outline btn-sm',
        onClick: async () => {
          try {
            await fetch('/api/auth/logout', {
              method: 'POST',
              credentials: 'include',
              headers: { 'X-Requested-With': 'fetch' },
            });
          } catch { /* ignore network errors during sign out */ }
          clearAuthenticatedUser();
          state.profileNotice = '';
          state.pendingRoute = null;
          state.pendingPortalTab = null;
          toast('Signed out.');
          navigate('home');
        },
      }, 'Sign Out')
    ),
    state.profileNotice
      ? el('div', { className: 'banner banner-warn', role: 'status' }, state.profileNotice)
      : null,
    state.profileError
      ? el('div', { className: 'banner banner-err', role: 'alert' }, state.profileError)
      : null,
    el('div', { className: `banner ${paid ? 'banner-ok' : 'banner-warn'} row-wrap`, style: 'justify-content:space-between;gap:10px;' },
      el('span', {}, feeBannerText),
      !paid
        ? el('div', { className: 'row-wrap', style: 'gap:8px;' },
            el('button', {
              type: 'button',
              className: 'btn btn-outline btn-sm',
              onClick: () => refreshCurrentUserStatus(),
            }, 'Refresh Status'),
            el('button', {
              type: 'button',
              className: 'btn btn-primary btn-sm',
              onClick: () => {
                state.paymentCountry = state.user.country || 'Kenya';
                state.paymentError = '';
                state.paymentMessage = '';
                navigate('payment');
              },
            }, 'PAY NOW')
          )
        : null
    ),
    el('h2', { style: 'font-size:16px;margin-top:4px;' }, 'Personal Details'),
    el('form', {
      className: 'form-grid',
      onSubmit: (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const fullName = String(fd.get('fullName') || '').trim();
        const country = String(fd.get('country') || activeCountry).trim();
        const dialCode = getDialCode(country);
        const phone = String(fd.get('phone') || '').trim();
        state.user = {
          ...state.user,
          fullName: fullName || state.user.fullName,
          firstName: (fullName || state.user.firstName || 'there').split(/\s+/)[0],
          country,
          dialCode,
          phone,
        };
        state.profileCountry = country;
        state.paymentCountry = country;
        saveJson(USER_KEY, state.user);
        state.profileError = '';
        toast('Personal details saved.');
        render();
      },
    },
      el('div', { className: 'field' },
        el('label', { for: 'profFullName' }, 'Full name'),
        el('input', { id: 'profFullName', name: 'fullName', className: 'input', value: state.user.fullName || '', required: true })
      ),
      el('div', { className: 'field' },
        el('label', { for: 'profCountry' }, 'Country'),
        el('select', {
          id: 'profCountry',
          name: 'country',
          className: 'select',
          onChange: (e) => {
            state.profileCountry = e.target.value;
            const chip = document.getElementById('profDialChip');
            if (chip) chip.textContent = getDialCode(e.target.value);
          },
        }, ...SEEKER_COUNTRIES.map((c) => el('option', { value: c.name, selected: activeCountry === c.name }, `${c.name} (${c.dialCode})`)))
      ),
      el('div', { className: 'field field-full' },
        el('label', { for: 'profPhone' }, 'Phone number'),
        el('div', { className: 'phone-row' },
          el('span', { id: 'profDialChip', className: 'dial-code-chip' }, activeDial),
          el('input', { id: 'profPhone', name: 'phone', type: 'tel', className: 'input', value: state.user.phone || '', placeholder: '712 345 678' })
        )
      ),
      el('div', { className: 'field field-full' },
        el('button', { type: 'submit', className: 'btn btn-outline', style: 'width:100%;' }, 'Save Personal Details')
      )
    ),
    el('hr', { className: 'section-divider' }),
    el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
      el('div', {},
        el('h2', { style: 'font-size:16px;' }, 'Job Details'),
        el('p', { className: 'muted' }, 'Complete your details and upload your CV anytime (before or after fee payment).')
      ),
      el('span', { className: `pill ${detailsDone ? 'pill-ok' : 'pill-warn'}` }, detailsDone ? 'Complete' : 'Incomplete')
    ),
    el('form', {
      className: 'form-grid',
      onSubmit: (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const education = String(fd.get('education') || '').trim();
        const experience = String(fd.get('experience') || '').trim();
        const preferredRole = String(fd.get('preferredRole') || '').trim();
        const bio = String(fd.get('bio') || '').trim();

        if (!education || !experience || !preferredRole || bio.length < 10) {
          state.profileError = 'Please complete education, experience, preferred role, and a short bio (at least 10 characters).';
          render();
          return;
        }
        state.user = {
          ...state.user,
          education,
          experience,
          preferredRole,
          profession: preferredRole,
          bio,
        };
        saveJson(USER_KEY, state.user);
        state.profileError = '';
        if (isJobDetailsComplete()) {
          state.profileNotice = '';
          toast('Job Details & CV saved!');
          if (pendingJob) {
            openJobDrawer(pendingJob);
          }
        } else {
          toast('Job Details saved. Upload your CV to finish.');
        }
        render();
      },
    },
      el('div', { className: 'field' },
        el('label', { for: 'profEducation' }, 'Highest education / qualification *'),
        el('select', { id: 'profEducation', name: 'education', className: 'select', required: true },
          el('option', { value: '', selected: !state.user.education }, 'Select qualification'),
          ...EDUCATION_LEVELS.map((lvl) => el('option', { value: lvl, selected: state.user.education === lvl }, lvl))
        )
      ),
      el('div', { className: 'field' },
        el('label', { for: 'profExperience' }, 'Years of experience *'),
        el('select', { id: 'profExperience', name: 'experience', className: 'select', required: true },
          el('option', { value: '', selected: !state.user.experience }, 'Select experience'),
          ...EXPERIENCE_OPTIONS.map((exp) => el('option', { value: exp, selected: state.user.experience === exp }, exp))
        )
      ),
      el('div', { className: 'field field-full' },
        el('label', { for: 'profPreferredRole' }, 'Preferred role / category *'),
        el('select', { id: 'profPreferredRole', name: 'preferredRole', className: 'select', required: true },
          el('option', { value: '', selected: !state.user.preferredRole }, 'Select category'),
          ...ROLE_CATEGORIES.map((cat) => el('option', { value: cat, selected: state.user.preferredRole === cat }, cat))
        )
      ),
      el('div', { className: 'field field-full' },
        el('label', { for: 'profBio' }, 'Short bio / summary *'),
        el('textarea', {
          id: 'profBio',
          name: 'bio',
          rows: '3',
          className: 'textarea',
          required: true,
          placeholder: 'Briefly describe your skills, certifications, and availability.',
        }, state.user.bio || '')
      ),
      el('div', { className: 'field field-full' },
        el('label', { for: 'profCvUpload' }, 'CV upload (PDF, DOC, or DOCX, max 5 MB) *'),
        el('input', {
          id: 'profCvUpload',
          name: 'cvFile',
          type: 'file',
          accept: '.pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          className: 'file-input',
          onChange: (e) => {
            const file = e.target.files && e.target.files[0];
            const slot = document.getElementById('cvStatusSlot');
            if (!file) return;
            const okExt = /\.(pdf|doc|docx)$/i.test(file.name);
            if (!okExt) {
              toast('Please upload a PDF, DOC, or DOCX file.');
              e.target.value = '';
              return;
            }
            if (file.size > MAX_CV_BYTES) {
              toast('CV file must be 5 MB or smaller.');
              e.target.value = '';
              return;
            }
            const nextCv = {
              name: file.name,
              size: file.size,
              type: file.type || 'application/octet-stream',
              uploadedAt: new Date().toISOString().slice(0, 10),
            };
            state.user = { ...state.user, cvMeta: nextCv };
            saveJson(USER_KEY, state.user);
            state.profileError = '';
            if (slot) {
              slot.replaceChildren(
                el('div', { className: 'file-meta', style: 'margin-top:6px;' },
                  el('span', {}, `Attached: ${nextCv.name} (${formatFileSize(nextCv.size)})`),
                  el('button', {
                    type: 'button',
                    className: 'clear-link',
                    style: 'color:inherit;',
                    onClick: () => {
                      state.user = { ...state.user, cvMeta: null };
                      saveJson(USER_KEY, state.user);
                      slot.replaceChildren(el('span', { className: 'muted', style: 'margin-top:2px;' }, 'No CV uploaded yet.'));
                    },
                  }, 'Remove')
                )
              );
            }
            toast(`CV attached: ${file.name}`);
          },
        }),
        el('div', { id: 'cvStatusSlot' },
          cvMeta
            ? el('div', { className: 'file-meta', style: 'margin-top:6px;' },
                el('span', {}, `Attached: ${cvMeta.name} (${formatFileSize(cvMeta.size)})`),
                el('button', {
                  type: 'button',
                  className: 'clear-link',
                  style: 'color:inherit;',
                  onClick: () => {
                    state.user = { ...state.user, cvMeta: null };
                    saveJson(USER_KEY, state.user);
                    const slot = document.getElementById('cvStatusSlot');
                    if (slot) slot.replaceChildren(el('span', { className: 'muted', style: 'margin-top:2px;' }, 'No CV uploaded yet.'));
                  },
                }, 'Remove')
              )
            : el('span', { className: 'muted', style: 'margin-top:2px;' }, 'No CV uploaded yet.')
        )
      ),
      el('div', { className: 'field field-full' },
        el('button', { type: 'submit', className: 'btn btn-primary', style: 'width:100%;' }, 'Save Job Details')
      )
    ),
    pendingJob && detailsDone
      ? el('div', { className: 'banner banner-ok row-wrap', style: 'justify-content:space-between;' },
          el('span', {}, `Ready to apply for ${pendingJob.title}.`),
          el('button', {
            type: 'button',
            className: 'btn btn-primary btn-sm',
            onClick: () => handleApplyClick(pendingJob),
          }, 'Continue Application')
        )
      : null
  ));

  ensureSafeStateArrays();
  const appliedJobs = state.jobs.filter((j) => j && state.applications.includes(j.id));
  const extraRecords = state.appRecords.filter((r) => r && r.type !== 'job' && state.applications.includes(r.id));
  const totalApps = appliedJobs.length + extraRecords.length;
  wrap.appendChild(el('section', { className: 'stack' },
    el('h2', { style: 'font-size:17px;' }, `My Applications (${totalApps})`),
    totalApps === 0
      ? el('div', { className: 'job-list' }, el('div', { className: 'empty-state' }, '0 submitted yet.'))
      : el('div', { className: 'job-list' },
          ...extraRecords.map((rec) => el('div', { className: 'job-row', style: 'cursor:default;' },
            el('div', { className: 'job-row-main' },
              el('div', { className: 'job-row-title' }, rec.title || 'Application'),
              el('div', { className: 'job-row-sub' }, `${rec.provider || APP_NAME} · ${rec.country || 'International'}`)
            ),
            el('div', { className: 'job-row-side' },
              el('span', { className: 'job-row-type' }, rec.type === 'scholarship' ? 'Scholarship' : 'Visa'),
              el('span', { className: 'job-row-action applied' }, 'Applied')
            )
          )),
          ...appliedJobs.map(buildJobRow)
        )
  ));

  const savedJobs = state.jobs.filter((j) => j && state.savedIds.includes(j.id));
  wrap.appendChild(el('section', { className: 'stack' },
    el('h2', { style: 'font-size:17px;' }, `Saved Roles (${savedJobs.length})`),
    savedJobs.length === 0
      ? el('div', { className: 'job-list' }, el('div', { className: 'empty-state' }, 'No saved roles yet.'))
      : el('div', { className: 'job-list' }, ...savedJobs.map(buildJobRow))
  ));

  root.appendChild(wrap);
}

function renderPortal(root) {
  try {
    ensureSafeStateArrays();
    if (state.authChecking) {
      renderSessionChecking(root);
      return;
    }
    if (!state.user) {
      renderAuth(root);
      return;
    }
    if (state.portalTab === 'jobs') renderJobBrowser(root, false);
    else if (state.portalTab === 'scholarships') renderScholarships(root);
    else if (state.portalTab === 'visa') renderVisa(root);
    else if (state.portalTab === 'profile') renderPortalProfile(root);
    else renderPortalHome(root);
  } catch (err) {
    renderErrorBoundary(root, err, 'Dashboard Error');
  }
}

function renderAuth(root) {
  const isReg = state.authMode === 'register';
  const pendingItem = getPendingApplyItem();
  const selectedCountry = state.authCountry || 'Kenya';
  const selectedDial = getDialCode(selectedCountry);

  const authErrorText = typeof state.authError === 'string'
    ? state.authError.trim()
    : state.authError && typeof state.authError === 'object'
      ? String(state.authError.message || state.authError.error || '').trim()
      : state.authError
        ? String(state.authError).trim()
        : '';
  const pendingTitle = pendingItem && pendingItem.title ? String(pendingItem.title) : '';
  const pendingProvider = pendingItem && pendingItem.provider ? String(pendingItem.provider) : '';

  root.appendChild(el('section', { className: 'auth-card' },
    el('div', {},
      el('h1', { style: 'font-size:22px;' }, isReg ? 'Create Account' : 'Sign In'),
      el('p', { className: 'muted', style: 'margin-top:4px;' },
        pendingTitle
          ? `Continue to apply for ${pendingTitle}${pendingProvider ? ` (${pendingProvider})` : ''}.`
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
    authErrorText ? el('div', { className: 'banner banner-err', role: 'alert' }, authErrorText) : null,
    el('form', {
      className: 'stack',
      onSubmit: async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const fullName = String(fd.get('fullName') || '').trim();
        const country = String(fd.get('country') || selectedCountry).trim();
        const dialCode = getDialCode(country);
        const phone = String(fd.get('phone') || '').trim();
        const email = String(fd.get('email') || '').trim().toLowerCase();
        const password = String(fd.get('password') || '');
        const confirmPassword = String(fd.get('confirmPassword') || '');

        if (isReg && fullName.length < 2) {
          state.authError = 'Please enter your full name.';
          render();
          return;
        }
        if (isReg && !country) {
          state.authError = 'Please select your country.';
          render();
          return;
        }
        if (isReg && phone.replace(/\D/g, '').length < 6) {
          state.authError = 'Please enter a valid phone number.';
          render();
          return;
        }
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
        if (isReg && password !== confirmPassword) {
          state.authError = 'Passwords do not match.';
          render();
          return;
        }

        state.authBusy = true;
        state.authError = '';
        render();

        let verified = null;
        try {
          const endpoint = isReg ? '/api/auth/register' : '/api/auth/login';
          const payload = isReg
            ? { fullName, name: fullName, country, dialCode, phone, email, password, confirmPassword }
            : { email, password };

          const res = await fetch(endpoint, {
            method: 'POST',
            credentials: 'include',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
              'X-Requested-With': 'fetch',
            },
            body: JSON.stringify(payload),
          });
          const data = await res.json().catch(() => ({}));
          if (!res.ok) {
            const rawErr = data?.error ?? data?.message;
            state.authError = typeof rawErr === 'string' && rawErr.trim()
              ? rawErr.trim()
              : rawErr && typeof rawErr === 'object'
                ? String(rawErr.message || rawErr.code || (isReg ? 'Could not create your account. Please try again.' : 'Invalid email or password.')).trim()
                : (isReg ? 'Could not create your account. Please try again.' : 'Invalid email or password.');
            return;
          }

          verified = extractAuthenticatedUser(data);
          if (!verified) {
            // Confirm server session cookie via /api/auth/me when auth response omits user object
            const meRes = await fetch('/api/auth/me', {
              method: 'GET',
              credentials: 'include',
              cache: 'no-store',
              headers: { Accept: 'application/json' },
            });
            if (meRes.ok) {
              const meData = await meRes.json().catch(() => null);
              verified = extractAuthenticatedUser(meData);
            }
          }

          if (!verified) {
            state.authError = 'Session could not be verified. Please sign in again.';
            return;
          }
        } catch {
          state.authError = 'Unable to reach the authentication server right now. Please try again.';
          return;
        } finally {
          state.authBusy = false;
          if (!verified) render();
        }

        // Separate post-auth hydration & navigation from network try/catch so UI errors surface visibly
        try {
          state.authGeneration += 1;
          state.authChecking = false;
          applyAuthenticatedUser(verified);
          state.authError = '';
          updateChrome();
          toast(`Welcome, ${state.user?.firstName || 'there'}!`);

          const pendingTarget = getPendingApplyItem();
          const targetRoute = state.pendingRoute;
          const targetTab = state.pendingPortalTab;
          state.pendingRoute = null;
          state.pendingPortalTab = null;

          if (pendingTarget) {
            if (!isFeePaid()) {
              state.paymentError = '';
              state.paymentMessage = '';
              navigate('payment');
            } else {
              completeApplication(pendingTarget);
            }
          } else if (targetRoute === 'payment') {
            navigate('payment');
          } else if (targetRoute === 'portal') {
            state.portalTab = targetTab || 'home';
            navigate('portal');
          } else {
            goToOwnHome();
          }
        } catch (uiErr) {
          const appRoot = document.getElementById('app');
          if (appRoot) renderErrorBoundary(appRoot, uiErr, 'Dashboard Error');
        }

        // Re-check /api/auth/me with credentials: 'include' to stay synced with server cookie state
        revalidateSessionAfterAuth();
      },
    },
      isReg
        ? el('div', { className: 'field' },
            el('label', { for: 'authFullName' }, 'Full name *'),
            el('input', { id: 'authFullName', name: 'fullName', className: 'input', autocomplete: 'name', required: true, placeholder: 'Jane Mwangi' })
          )
        : null,
      isReg
        ? el('div', { className: 'field' },
            el('label', { for: 'authCountry' }, 'Country *'),
            el('select', {
              id: 'authCountry',
              name: 'country',
              className: 'select',
              required: true,
              onChange: (e) => {
                state.authCountry = e.target.value;
                const chip = document.getElementById('authDialChip');
                if (chip) chip.textContent = getDialCode(e.target.value);
              },
            }, ...SEEKER_COUNTRIES.map((c) => el('option', { value: c.name, selected: c.name === selectedCountry }, `${c.name} (${c.dialCode})`)))
          )
        : null,
      isReg
        ? el('div', { className: 'field' },
            el('label', { for: 'authPhone' }, 'Phone number *'),
            el('div', { className: 'phone-row' },
              el('span', { id: 'authDialChip', className: 'dial-code-chip' }, selectedDial),
              el('input', { id: 'authPhone', name: 'phone', type: 'tel', className: 'input', autocomplete: 'tel-national', required: true, placeholder: '712 345 678' })
            )
          )
        : null,
      el('div', { className: 'field' },
        el('label', { for: 'authEmail' }, 'Email *'),
        el('input', { id: 'authEmail', name: 'email', type: 'email', className: 'input', autocomplete: 'email', required: true, placeholder: 'you@example.com' })
      ),
      el('div', { className: 'field' },
        el('label', { for: 'authPassword' }, 'Password *'),
        el('input', { id: 'authPassword', name: 'password', type: 'password', className: 'input', autocomplete: isReg ? 'new-password' : 'current-password', required: true, placeholder: 'At least 6 characters' })
      ),
      isReg
        ? el('div', { className: 'field' },
            el('label', { for: 'authConfirmPassword' }, 'Confirm password *'),
            el('input', { id: 'authConfirmPassword', name: 'confirmPassword', type: 'password', className: 'input', autocomplete: 'new-password', required: true, placeholder: 'Re-enter your password' })
          )
        : null,
      el('button', { type: 'submit', className: 'btn btn-primary', style: 'width:100%;', disabled: state.authBusy },
        state.authBusy ? (isReg ? 'Creating Account…' : 'Signing In…') : (isReg ? 'Create Account & Continue' : 'Sign In & Continue')
      )
    ),
    el('button', { type: 'button', className: 'clear-link', style: 'align-self:center;', onClick: () => navigate('home') }, '← Back to Browse Jobs')
  ));
}

function renderPayment(root) {
  ensureSafeStateArrays();
  const paid = isFeePaid();
  const activeCountryName = state.user?.country || state.paymentCountry || 'Kenya';
  const countryCfg = getCountryEntry(activeCountryName);
  const pendingItem = getPendingApplyItem();
  const wrap = el('div', { className: 'portal-wrap' });
  const statusPillClass = paid ? 'pill-ok' : 'pill-warn';
  const statusPillText = paid ? 'Approved (Paid)' : 'Pending verification';
  const localFeeLabel = formatLocalFee(countryCfg);

  // Unified manual WhatsApp payment window for ALL countries (including Kenya +254)
  wrap.appendChild(el('section', { className: 'panel' },
    el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
      el('div', {},
        el('h1', { style: 'font-size:22px;' }, 'Agency Fee Payment'),
        el('p', { className: 'muted' },
          pendingItem
            ? `One-time fee to continue applying for ${pendingItem.title}.`
            : 'One-time agency fee for jobs, scholarships, and visa applications.'
        )
      ),
      el('span', { className: `pill ${statusPillClass}` }, statusPillText)
    ),
    el('div', { className: 'fee-summary' },
      el('div', {},
        el('span', { className: 'muted' }, `One-time fee (${countryCfg.name})`),
        el('div', { className: 'fee-amount' }, `USD ${AGENCY_FEE_USD}.00`)
      ),
      el('div', { style: 'text-align:right;' },
        el('span', { className: 'muted' }, 'Estimated local amount'),
        el('strong', { style: 'display:block;font-size:16px;' }, localFeeLabel)
      )
    ),
    state.paymentError ? el('div', { className: 'banner banner-err', role: 'alert' }, state.paymentError) : null,
    state.paymentMessage ? el('div', { className: 'banner banner-info', role: 'status' }, state.paymentMessage) : null,
    paid
      ? el('div', { className: 'stack' },
          el('div', { className: 'banner banner-ok', role: 'status' },
            el('strong', {}, 'Approved — '),
            'your USD 10 agency fee has been verified. You can now submit job applications inside TimeStamp Careers.'
          ),
          pendingItem
            ? el('button', {
                type: 'button',
                className: 'btn btn-primary',
                style: 'width:100%;',
                onClick: () => completeApplication(pendingItem),
              }, `Continue Applying for ${pendingItem.title}`)
            : null
        )
      : el('div', { className: 'stack' },
          el('div', { className: 'banner banner-warn', role: 'status' },
            'Pending verification — complete payment on WhatsApp and wait for admin approval.'
          ),
          el('div', { className: 'field' },
            el('label', { for: 'payCountrySelect' }, 'Your country'),
            el('select', {
              id: 'payCountrySelect',
              className: 'select',
              onChange: (e) => {
                const next = e.target.value;
                const nextDial = getDialCode(next);
                state.paymentCountry = next;
                state.paymentError = '';
                state.paymentMessage = '';
                if (state.user) {
                  state.user = { ...state.user, country: next, dialCode: nextDial };
                  saveJson(USER_KEY, state.user);
                }
                render();
              },
            }, ...SEEKER_COUNTRIES.map((c) => el('option', { value: c.name, selected: c.name === countryCfg.name }, `${c.name} (${c.dialCode})`)))
          ),
          el('div', { className: 'payment-method-card' },
            el('h2', { style: 'font-size:16px;' }, `Manual WhatsApp Payment (${countryCfg.name})`),
            el('p', { className: 'muted' },
              `Click PAY NOW to open WhatsApp with your details pre-filled for the USD ${AGENCY_FEE_USD} agency fee. Once our team verifies your payment and approves your account in Admin, you can submit applications.`
            ),
            el('div', { className: 'stack', style: 'gap:8px;' },
              el('a', {
                href: buildWhatsAppPaymentUrl(pendingItem),
                target: '_blank',
                rel: 'noopener noreferrer',
                className: 'btn btn-whatsapp',
                style: 'width:100%;',
                onClick: () => {
                  // Never auto-mark as paid; keep status pending until admin approves in /admin
                  state.paymentMessage = 'Pending verification — complete payment on WhatsApp and wait for admin approval.';
                  addNotification('Payment pending verification', 'Complete your USD 10 payment on WhatsApp and wait for admin approval.');
                  setTimeout(() => { if (state.route === 'payment') render(); }, 100);
                },
              }, 'PAY NOW'),
              el('button', {
                type: 'button',
                className: 'btn btn-outline',
                style: 'width:100%;',
                onClick: () => refreshCurrentUserStatus(),
              }, 'Refresh Approval Status')
            )
          )
        ),
    el('button', {
      type: 'button',
      className: 'btn btn-outline',
      style: 'align-self:flex-start;',
      onClick: () => goToOwnHome(),
    }, '← Back to Portal')
  ));

  root.appendChild(wrap);
}

function renderEmployer(root) {
  if (state.employerSubmitted) {
    root.appendChild(el('section', { className: 'panel', style: 'max-width:560px;width:100%;margin:24px auto;text-align:center;align-items:center;' },
      el('div', {
        style: 'width:52px;height:52px;border-radius:50%;background:var(--ok-bg);color:var(--ok-ink);border:1px solid var(--ok-border);display:inline-flex;align-items:center;justify-content:center;font-size:22px;font-weight:700;',
        'aria-hidden': 'true',
      }, '✓'),
      el('h1', { style: 'font-size:22px;' }, 'Submission Received'),
      el('p', { style: 'font-size:15px;color:var(--ink);max-width:440px;' },
        'Successfully submitted for review. The team is reviewing your submission—please wait for feedback.'
      ),
      el('button', {
        type: 'button',
        className: 'btn btn-primary',
        style: 'margin-top:8px;',
        onClick: () => {
          state.employerSubmitted = false;
          goToOwnHome();
        },
      }, state.user ? 'Return to Portal' : 'Back to Home')
    ));
    return;
  }

  root.appendChild(el('section', { className: 'panel', style: 'max-width:680px;width:100%;margin:0 auto;' },
    el('div', {},
      el('h1', { style: 'font-size:24px;' }, 'Post a Job'),
      el('p', { className: 'muted', style: 'margin-top:4px;' }, 'Submit your company details for review.')
    ),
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
        toast('Successfully submitted for review.');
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
      el('div', { className: 'field field-full' }, el('button', { type: 'submit', className: 'btn btn-primary', style: 'width:100%;' }, 'Submit for review'))
    )
  ));
}

function renderScholarships(root) {
  root.appendChild(el('section', { className: 'intro-section' },
    el('h1', { className: 'intro-title' }, 'Scholarships'),
    el('p', { className: 'intro-subtitle' }, 'Apply to international scholarships directly inside TimeStamp Careers.')
  ));

  root.appendChild(el('section', { className: 'job-list' },
    ...SCHOLARSHIPS.map((s) => {
      const applied = state.applications.includes(`sch_${s.id}`);
      return el('button', {
        type: 'button',
        className: 'job-row',
        onClick: () => openScholarshipDrawer(s),
      },
        el('span', { className: 'job-row-icon scholarship-icon', 'aria-hidden': 'true' }, capIconFilled(23)),
        el('div', { className: 'job-row-main' },
          el('div', { className: 'job-row-title' }, s.title),
          el('div', { className: 'job-row-sub' }, `${s.provider} · ${s.country}`),
          el('div', { className: 'job-row-badges' },
            el('span', { className: 'job-row-type' }, s.funding)
          )
        ),
        el('div', { className: 'job-row-side' },
          el('span', { className: `job-row-action ${applied ? 'applied' : ''}` },
            applied ? 'Applied' : 'More Details',
            applied ? null : chevronRightIcon(13)
          )
        )
      );
    })
  ));
}

function renderVisa(root) {
  const active = VISA_GUIDES.find((g) => g.short === state.visaGuide) || VISA_GUIDES[0];
  const visaItem = {
    type: 'visa',
    id: `visa_${active.short.toLowerCase()}`,
    title: `${active.full} Visa Application`,
    provider: active.pathway,
    country: active.full,
  };
  const applied = state.applications.includes(visaItem.id);

  root.appendChild(el('section', { className: 'intro-section' },
    el('h1', { className: 'intro-title' }, 'Visa Guide'),
    el('p', { className: 'intro-subtitle' }, 'Explore work permit pathways and apply inside TimeStamp Careers.')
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
    !isFeePaid() && !applied
      ? el('div', { className: 'banner banner-info' }, 'All visa applications are processed inside TimeStamp Careers. A one-time USD 10 agency fee applies.')
      : null,
    el('button', {
      type: 'button',
      className: 'btn btn-primary',
      style: 'align-self:flex-start;',
      disabled: applied,
      onClick: () => handleApplyClick(visaItem),
    }, applied ? 'Applied' : 'APPLY NOW')
  ));
}

function getAdminHeaders(includeJson = false) {
  const headers = { Accept: 'application/json', 'X-Requested-With': 'fetch' };
  if (includeJson) headers['Content-Type'] = 'application/json';
  if (state.adminToken) headers.Authorization = `Bearer ${state.adminToken}`;
  return headers;
}

async function checkAdminSession() {
  state.adminSessionChecked = true;
  try {
    const res = await fetch('/api/admin/session', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: getAdminHeaders(false),
    });
    if (!res.ok) {
      state.adminAuthenticated = false;
      state.adminToken = null;
      return;
    }
    const data = await res.json().catch(() => ({}));
    if (data && data.authenticated) {
      state.adminAuthenticated = true;
      state.adminEmail = data.email || state.adminEmail || 'Admin';
      await fetchAdminUsers();
    }
  } catch {
    state.adminAuthenticated = false;
  } finally {
    if (state.route === 'admin') render();
  }
}

async function fetchAdminUsers() {
  state.adminUsersLoading = true;
  state.adminUsersError = '';
  if (state.route === 'admin') render();
  try {
    const res = await fetch('/api/auth/users', {
      method: 'GET',
      credentials: 'include',
      cache: 'no-store',
      headers: getAdminHeaders(false),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      state.adminUsersError = data?.error || data?.message || `Could not load users (HTTP ${res.status}).`;
      state.adminUsers = [];
      return;
    }
    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.users)
        ? data.users
        : Array.isArray(data?.data)
          ? data.data
          : [];
    state.adminUsers = list.filter((u) => u && typeof u === 'object');
  } catch {
    state.adminUsersError = 'Unable to reach /api/auth/users right now.';
    state.adminUsers = [];
  } finally {
    state.adminUsersLoading = false;
    if (state.route === 'admin') render();
  }
}

async function handleAdminPaymentToggle(user, approve) {
  const userId = String(user?.id || user?.userId || user?._id || '').trim();
  const email = String(user?.email || '').trim().toLowerCase();
  const busyKey = userId || email;
  if (!busyKey) return;

  state.adminUserBusyKey = busyKey;
  state.adminUsersError = '';
  render();

  try {
    const res = await fetch('/api/admin/approve-payment', {
      method: 'POST',
      credentials: 'include',
      headers: getAdminHeaders(true),
      body: JSON.stringify({
        userId,
        email,
        approved: Boolean(approve),
        paymentApproved: Boolean(approve),
        paymentStatus: approve ? 'paid' : 'unpaid',
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      state.adminUsersError = data?.error || data?.message || 'Failed to update payment status.';
      return;
    }
    const updatedUser = data?.user && typeof data.user === 'object' ? data.user : null;
    state.adminUsers = state.adminUsers.map((entry) => {
      const eId = String(entry?.id || entry?.userId || entry?._id || '').trim();
      const eEmail = String(entry?.email || '').trim().toLowerCase();
      if ((userId && eId === userId) || (email && eEmail === email)) {
        return updatedUser || {
          ...entry,
          paymentApproved: Boolean(approve),
          paymentStatus: approve ? 'paid' : 'unpaid',
        };
      }
      return entry;
    });
    if (state.user && ((userId && state.user.id === userId) || (email && state.user.email === email))) {
      applyAuthenticatedUser({
        ...state.user,
        paymentApproved: Boolean(approve),
        paymentStatus: approve ? 'paid' : 'unpaid',
      });
    }
    toast(approve ? `Payment approved for ${email || busyKey}.` : `Payment revoked for ${email || busyKey}.`);
  } catch {
    state.adminUsersError = 'Unable to reach /api/admin/approve-payment right now.';
  } finally {
    state.adminUserBusyKey = '';
    render();
  }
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
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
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
    state.adminAuthenticated = true;
    state.adminSessionChecked = true;
    state.adminEmail = data.email || email;
    state.adminError = '';
    toast('Signed in.');
    fetchAdminUsers();
  } catch {
    state.adminError = 'Unable to reach the sign-in service. Please try again.';
  } finally {
    state.adminBusy = false;
    render();
  }
}

async function handleAdminSignOut() {
  state.adminToken = null;
  state.adminAuthenticated = false;
  state.adminEmail = '';
  state.adminError = '';
  state.adminUsers = [];
  state.adminUsersError = '';
  try {
    await fetch('/api/admin/logout', {
      method: 'POST',
      credentials: 'include',
      headers: { 'X-Requested-With': 'fetch' },
    });
  } catch { /* ignore */ }
  toast('Signed out.');
  render();
}

function renderAdmin(root) {
  if (!state.adminSessionChecked && !state.adminAuthenticated && !state.adminToken) {
    checkAdminSession();
  }

  if (!state.adminAuthenticated && !state.adminToken) {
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

  ensureSafeStateArrays();
  const userListContainer = el('div', { className: 'admin-user-list' });
  const emptyUsersMsg = el('p', { className: 'muted' });

  function renderAdminUsersList() {
    const q = String(state.adminUserFilter || '').trim().toLowerCase();
    const list = q
      ? state.adminUsers.filter((u) => {
          const hay = [u.fullName, u.name, u.email, u.country, u.phone, getUserPaymentStatus(u)]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          return hay.includes(q);
        })
      : state.adminUsers;

    if (state.adminUsersLoading && state.adminUsers.length === 0) {
      emptyUsersMsg.hidden = false;
      emptyUsersMsg.textContent = 'Loading users from /api/auth/users…';
      userListContainer.hidden = true;
      userListContainer.replaceChildren();
      return;
    }

    if (list.length === 0) {
      emptyUsersMsg.hidden = false;
      emptyUsersMsg.textContent = state.adminUsers.length === 0
        ? 'No registered users loaded yet.'
        : 'No users match your filter.';
      userListContainer.hidden = true;
      userListContainer.replaceChildren();
      return;
    }

    emptyUsersMsg.hidden = true;
    userListContainer.hidden = false;
    userListContainer.replaceChildren(
      ...list.map((u) => {
        const status = getUserPaymentStatus(u);
        const approved = status === 'paid';
        const busyKey = String(u.id || u.userId || u._id || u.email || '').trim();
        const isBusy = Boolean(busyKey && state.adminUserBusyKey === busyKey);
        const pillClass = approved ? 'pill-ok' : status === 'pending' ? 'pill-warn' : 'pill-err';
        const pillLabel = approved ? 'Approved (Paid)' : status === 'pending' ? 'Pending' : 'Unpaid';
        const phoneLabel = formatFullPhone(u);
        return el('article', { className: 'admin-user-row' },
          el('div', { className: 'admin-user-info' },
            el('strong', {}, u.fullName || u.name || u.email || 'Member'),
            el('span', { className: 'muted', style: 'font-size:13px;' }, u.email || 'No email'),
            el('span', { className: 'muted', style: 'font-size:12.5px;' }, `${u.country || 'Country not set'} · ${phoneLabel}`)
          ),
          el('div', { className: 'admin-user-actions' },
            el('span', { className: `pill ${pillClass}` }, pillLabel),
            approved
              ? el('button', {
                  type: 'button',
                  className: 'btn btn-danger btn-sm',
                  disabled: isBusy,
                  onClick: () => handleAdminPaymentToggle(u, false),
                }, isBusy ? 'Updating…' : 'Revoke / Mark Unpaid')
              : el('button', {
                  type: 'button',
                  className: 'btn btn-primary btn-sm',
                  disabled: isBusy,
                  onClick: () => handleAdminPaymentToggle(u, true),
                }, isBusy ? 'Updating…' : 'Approve Payment')
          )
        );
      })
    );
  }

  const wrap = el('div', { className: 'portal-wrap' });

  wrap.appendChild(el('section', { className: 'panel' },
    el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
      el('div', {},
        el('h1', { style: 'font-size:22px;' }, `User Payment Approvals (${state.adminUsers.length})`),
        el('p', { className: 'muted' }, `Signed in as ${state.adminEmail || 'Admin'} · Manual WhatsApp USD ${AGENCY_FEE_USD} fee verification`)
      ),
      el('div', { className: 'row-wrap', style: 'gap:8px;' },
        el('button', {
          type: 'button',
          className: 'btn btn-outline btn-sm',
          disabled: state.adminUsersLoading,
          onClick: () => fetchAdminUsers(),
        }, state.adminUsersLoading ? 'Loading…' : 'Refresh Users'),
        el('button', { type: 'button', className: 'btn btn-outline btn-sm', onClick: handleAdminSignOut }, 'Sign Out')
      )
    ),
    el('input', {
      type: 'search',
      className: 'input',
      value: state.adminUserFilter,
      placeholder: 'Filter users by name, email, country, or status…',
      'aria-label': 'Filter users',
      onInput: (e) => {
        state.adminUserFilter = e.target.value;
        renderAdminUsersList();
      },
    }),
    state.adminUsersError
      ? el('div', { className: 'banner banner-err', role: 'alert' }, state.adminUsersError)
      : null,
    emptyUsersMsg,
    userListContainer
  ));

  renderAdminUsersList();

  wrap.appendChild(el('section', { className: 'panel' },
    el('div', { className: 'row-wrap', style: 'justify-content:space-between;' },
      el('div', {},
        el('h2', { style: 'font-size:19px;' }, `Employer Approvals (${state.submissions.length})`),
        el('p', { className: 'muted' }, 'Review employer job submissions.')
      )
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

  root.appendChild(wrap);
}

function renderSessionChecking(root) {
  root.replaceChildren(
    el('section', { className: 'session-check-card', role: 'status', 'aria-live': 'polite' },
      el('div', { className: 'session-spinner', 'aria-hidden': 'true' }),
      el('h1', { style: 'font-size:20px;' }, 'Checking session…'),
      el('p', { className: 'muted' }, 'Verifying your TimeStamp Careers account before opening this page.')
    )
  );
}

function renderErrorBoundary(root, err, label = 'Application Error') {
  const target = root || document.getElementById('app');
  if (!target) return;
  const rawMessage = err && typeof err === 'object'
    ? (err.message || String(err))
    : String(err || 'An unexpected rendering error occurred.');
  const stackLine = err && typeof err === 'object' && typeof err.stack === 'string'
    ? err.stack.split('\n').slice(0, 3).join('\n')
    : '';
  const detailText = stackLine && !stackLine.includes(rawMessage)
    ? `${rawMessage}\n${stackLine}`
    : (stackLine || rawMessage);

  console.error(`[${label}]`, err);

  target.replaceChildren(
    el('section', { className: 'error-boundary-card', role: 'alert' },
      el('h1', {}, label),
      el('p', { className: 'muted' }, 'Something prevented this view from displaying. Your account data is safe.'),
      el('pre', { className: 'error-boundary-detail' }, detailText),
      el('div', { className: 'error-boundary-actions' },
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          onClick: () => window.location.reload(),
        }, 'Reload'),
        el('button', {
          type: 'button',
          className: 'btn btn-outline',
          onClick: () => {
            state.authError = '';
            state.authBusy = false;
            state.authMode = 'signin';
            state.route = 'auth';
            if (window.location.pathname !== '/auth') {
              window.history.replaceState({}, '', '/auth');
            }
            updateChrome();
            render();
          },
        }, 'Return to Sign In')
      )
    )
  );
}

function render() {
  const root = document.getElementById('app');
  if (!root) return;

  try {
    ensureSafeStateArrays();
    root.replaceChildren();
    updateChrome();

    // Never flash protected portal UI before /api/auth/me confirms an authenticated session
    if (isProtectedRoute(state.route)) {
      if (state.authChecking) {
        renderSessionChecking(root);
        return;
      }
      if (!state.user) {
        state.pendingRoute = state.route;
        state.pendingPortalTab = state.route === 'portal' ? state.portalTab : null;
        state.route = 'auth';
        state.authMode = 'signin';
        if (window.location.pathname !== '/auth') {
          window.history.replaceState({}, '', '/auth');
        }
        updateChrome();
        renderAuth(root);
        return;
      }
    }

    if (state.route === 'portal') renderPortal(root);
    else if (state.route === 'auth') renderAuth(root);
    else if (state.route === 'payment') renderPayment(root);
    else if (state.route === 'employer') renderEmployer(root);
    else if (state.route === 'scholarships') renderScholarships(root);
    else if (state.route === 'visa') renderVisa(root);
    else if (state.route === 'admin') renderAdmin(root);
    else renderHome(root);

    // Guarantee #app is never left blank white under any circumstance
    if (root.childNodes.length === 0) {
      if (state.authChecking) renderSessionChecking(root);
      else if (!state.user) renderAuth(root);
      else renderErrorBoundary(root, new Error(`Empty view rendered for route "${state.route}" (${state.portalTab}).`), 'View Error');
    }
  } catch (err) {
    renderErrorBoundary(root, err, 'Application Error');
  }
}

async function init() {
  ensureSafeStateArrays();

  window.addEventListener('error', (event) => {
    const appRoot = document.getElementById('app');
    if (appRoot && appRoot.childNodes.length === 0) {
      renderErrorBoundary(appRoot, event.error || event.message || 'Uncaught script error', 'Application Error');
    }
  });

  window.addEventListener('unhandledrejection', (event) => {
    const appRoot = document.getElementById('app');
    if (appRoot && appRoot.childNodes.length === 0) {
      renderErrorBoundary(appRoot, event.reason || 'Unhandled promise rejection', 'Application Error');
    }
  });

  document.querySelectorAll('[data-nav]').forEach((node) => {
    node.addEventListener('click', (e) => {
      e.preventDefault();
      const target = node.dataset.nav;
      if (target === 'home') {
        goToOwnHome();
        return;
      }
      if (target === 'portal') {
        if (getUserRole() === 'hirer') {
          navigate('employer');
        } else {
          state.portalTab = 'home';
          navigate('portal');
        }
        return;
      }
      if (state.user && getUserRole() === 'job_seeker' && (target === 'scholarships' || target === 'visa')) {
        navigatePortalTab(target);
        return;
      }
      if (target === 'employer') state.employerSubmitted = false;
      navigate(target);
    });
  });

  document.querySelectorAll('[data-auth-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.authMode = btn.dataset.authMode === 'register' ? 'register' : 'signin';
      state.authError = '';
      navigate('auth');
    });
  });

  document.querySelectorAll('[data-portal-tab]').forEach((btn) => {
    btn.addEventListener('click', () => navigatePortalTab(btn.dataset.portalTab));
  });

  document.getElementById('footerShareBtn')?.addEventListener('click', () => shareBrand());
  document.getElementById('notifBellBtn')?.addEventListener('click', openNotificationsDrawer);
  document.getElementById('menuToggleBtn')?.addEventListener('click', toggleMobileMenu);

  document.addEventListener('click', (e) => {
    const header = document.getElementById('siteHeader');
    const drawer = document.getElementById('mobileNav');
    if (drawer && !drawer.hidden && header && !header.contains(e.target)) closeMobileMenu();
    if (!e.target.closest?.('.search-hero-wrap')) closeSearchPreviews();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeMobileMenu();
      closeDrawer();
      closeSearchPreviews();
    }
  });

  window.addEventListener('popstate', () => navigate(readRouteFromPath(), false));
  navigate(state.route, false);

  // Verify session via /api/auth/me with credentials: 'include' in parallel with loading jobs
  verifySession();
  fetchPaymentConfig();

  try {
    const res = await fetch('/data/jobs-seed.json', { cache: 'force-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const jobs = Array.isArray(data.jobs) ? data.jobs : [];
    state.jobs = jobs;
    const countrySet = new Set(jobs.map(getJobCountry).filter(Boolean));
    state.countries = Array.from(countrySet).sort((a, b) => a.localeCompare(b));
  } catch (err) {
    console.warn('Could not load jobs-seed.json:', err);
  } finally {
    state.loading = false;
    render();
  }
}

init();
