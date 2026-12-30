const APP_NAME = 'Terralink Careers';
const CONTACT_EMAIL = 'support@terralinkcareers.com';
const JOBS_PER_PAGE = 25;

const SAVED_KEY = 'tlc_saved_jobs_v1';
const SUBMISSIONS_KEY = 'tlc_employer_submissions_v1';
const APPLICATIONS_KEY = 'tlc_applications_v1';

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

const state = {
  route: readRouteFromPath(),
  jobs: [],
  countries: DEFAULT_COUNTRIES,
  loading: true,
  filters: { q: '', country: 'All', group: 'All' },
  page: 1,
  visaGuide: 'UK',
  employerSubmitted: false,
  savedIds: loadJson(SAVED_KEY, []),
  applications: loadJson(APPLICATIONS_KEY, []),
  submissions: loadJson(SUBMISSIONS_KEY, []),
  // Admin auth state kept strictly in JS memory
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
  if (p.startsWith('/scholarships')) return 'scholarships';
  if (p.startsWith('/visa')) return 'visa';
  if (p.startsWith('/employer')) return 'employer';
  if (p.startsWith('/dashboard')) return 'dashboard';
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
  document.querySelectorAll('.nav-link, .mobile-nav-link').forEach((btn) => {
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

function searchIcon() {
  const ns = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(ns, 'svg');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('fill', 'none');
  svg.setAttribute('stroke', 'currentColor');
  svg.setAttribute('stroke-width', '2');
  svg.setAttribute('stroke-linecap', 'round');
  svg.setAttribute('stroke-linejoin', 'round');
  svg.setAttribute('aria-hidden', 'true');
  const c = document.createElementNS(ns, 'circle');
  c.setAttribute('cx', '11'); c.setAttribute('cy', '11'); c.setAttribute('r', '8');
  const l = document.createElementNS(ns, 'line');
  l.setAttribute('x1', '21'); l.setAttribute('y1', '21'); l.setAttribute('x2', '16.65'); l.setAttribute('y2', '16.65');
  svg.appendChild(c);
  svg.appendChild(l);
  return svg;
}

function toast(message) {
  const t = document.getElementById('toastRoot');
  t.textContent = message;
  t.hidden = false;
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => { t.hidden = true; }, 2800);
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
        el('h3', {}, 'Overview'),
        el('p', {}, job.shortDescription || job.description || 'Review the full role details before submitting your application.')
      ),
      job.qualifications ? el('div', { className: 'drawer-section' },
        el('h3', {}, 'Requirements'),
        el('p', {}, job.qualifications)
      ) : null,
      el('div', { className: 'drawer-footer' },
        el('button', {
          type: 'button',
          className: 'btn btn-primary',
          style: 'width:100%;',
          disabled: applied,
          onClick: () => {
            state.applications.push(job.id);
            saveJson(APPLICATIONS_KEY, state.applications);
            toast('Application saved to your dashboard.');
            closeDrawer();
            render();
          },
        }, applied ? 'Applied' : 'Apply Now'),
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
                toast('Saved to dashboard.');
              }
              saveJson(SAVED_KEY, state.savedIds);
              openJobDrawer(job);
            },
          }, saved ? 'Remove saved' : 'Save role'),
          sourceHref
            ? el('a', { href: sourceHref, target: '_blank', rel: 'noopener noreferrer', className: 'muted' }, 'Original listing →')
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
      el('span', { className: `job-row-action ${applied ? 'applied' : ''}` }, applied ? 'Applied' : 'View')
    )
  );
}

function renderHome(root) {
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

  // Compact header + single-row search bar
  root.appendChild(el('section', { className: 'intro-section' },
    el('h1', { className: 'intro-title' }, 'Find your next role'),
    el('p', { className: 'intro-subtitle' }, 'Simple, verified listings from employers worldwide.'),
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
        el('span', { className: 'search-icon' }, searchIcon()),
        searchInput
      ),
      el('div', { className: 'search-select-wrap' }, countrySelect),
      el('button', { type: 'submit', className: 'search-submit' }, 'Search')
    )
  ));

  // Quick filter chips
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

  // Scannable vertical job list
  const list = filteredJobs();
  const shown = list.slice(0, state.page * JOBS_PER_PAGE);
  const hasFilters = Boolean(state.filters.q || state.filters.country !== 'All' || state.filters.group !== 'All');

  root.appendChild(el('div', { className: 'list-meta' },
    el('span', {}, state.loading ? 'Loading roles…' : `${list.length} open ${list.length === 1 ? 'role' : 'roles'}`),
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
    root.appendChild(el('div', { className: 'job-list' },
      el('div', { className: 'empty-state' }, 'Loading open roles…')
    ));
  } else if (shown.length === 0) {
    root.appendChild(el('div', { className: 'job-list' },
      el('div', { className: 'empty-state' }, 'No matching roles found. Try another keyword or country.')
    ));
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
      }, `Show more (${list.length - shown.length} remaining)`)
    ));
  }

  // Quiet bottom strip for employers
  root.appendChild(el('section', { className: 'hiring-strip' },
    el('span', {}, 'Hiring? Post a job in minutes'),
    el('button', {
      type: 'button',
      className: 'hiring-strip-link',
      onClick: () => { state.employerSubmitted = false; navigate('employer'); },
    }, 'Post a job →')
  ));
}

function renderDashboard(root) {
  const savedJobs = state.jobs.filter((j) => state.savedIds.includes(j.id));
  const appliedJobs = state.jobs.filter((j) => state.applications.includes(j.id));

  root.appendChild(el('section', { className: 'intro-section' },
    el('h1', { className: 'intro-title' }, 'Dashboard'),
    el('p', { className: 'intro-subtitle' }, 'Track saved roles and applications in this browser.')
  ));

  root.appendChild(el('section', { className: 'stack' },
    el('h2', { style: 'font-size:17px;' }, `Applied roles (${appliedJobs.length})`),
    appliedJobs.length === 0
      ? el('div', { className: 'job-list' }, el('div', { className: 'empty-state' }, 'No applications yet.'))
      : el('div', { className: 'job-list' }, ...appliedJobs.map(buildJobRow))
  ));

  root.appendChild(el('section', { className: 'stack' },
    el('h2', { style: 'font-size:17px;' }, `Saved roles (${savedJobs.length})`),
    savedJobs.length === 0
      ? el('div', { className: 'job-list' }, el('div', { className: 'empty-state' }, 'No saved roles yet.'))
      : el('div', { className: 'job-list' }, ...savedJobs.map(buildJobRow))
  ));

  root.appendChild(el('section', { className: 'hiring-strip' },
    el('span', {}, 'Posting a vacancy for your team?'),
    el('button', {
      type: 'button',
      className: 'hiring-strip-link',
      onClick: () => { state.employerSubmitted = false; navigate('employer'); },
    }, 'Post a job →')
  ));
}

function renderEmployer(root) {
  root.appendChild(el('section', { className: 'panel', style: 'max-width:680px;width:100%;margin:0 auto;' },
    el('div', {},
      el('h1', { style: 'font-size:24px;' }, 'Post a Job'),
      el('p', { className: 'muted', style: 'margin-top:4px;' }, 'Submit your company details for review.')
    ),
    state.employerSubmitted
      ? el('div', { className: 'banner banner-warn' },
          el('strong', {}, 'Your details have been submitted and are under review.')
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
  if (state.route === 'employer') renderEmployer(root);
  else if (state.route === 'dashboard') renderDashboard(root);
  else if (state.route === 'scholarships') renderScholarships(root);
  else if (state.route === 'visa') renderVisa(root);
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
