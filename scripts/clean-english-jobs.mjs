import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const SEED_PATH = path.resolve(__dirname, '..', 'public', 'data', 'jobs-seed.json');

const PHRASE_REPLACEMENTS = [
  // Strip foreign gender & contract tags (parenthesized and bare)
  [/\s*[\(\[]\s*(?:m|f|w|d|x|h|nb|n|all|gn|a)(?:\s*[\/\-,|]\s*(?:m|f|w|d|x|h|nb|n|all|gn|\*))+\s*[\)\]]/gi, ''],
  [/\s*[-–—|\/]?\s*\b(?:h\/f\/x|f\/h\/x|h\/f\/nb|f\/h\/nb|h\/f\/n|f\/h\/n|h\/f|f\/h|m\/w\/d|w\/m\/d|m\/f\/d|f\/m\/d|m\/w|w\/m)\b\s*/gi, ' '],
  [/\s*\(\s*(?:a|all genders|mwd|fmd|wmd|hf|fh)\s*\)/gi, ''],
  [/\s*[-–—]\s*(?:cdi|cdd)\b/gi, ''],
  [/\b(?:cdi|cdd)\b/gi, ''],
  [/\bd'equipe\b/gi, 'Team'],
  [/\bd'exploitation\b/gi, 'Operations'],
  [/\bd'affaires\b/gi, 'Business'],
  [/\bd'études\b|\bd'etudes\b/gi, 'Engineering'],
  [/\bassainissement\b/gi, 'Sanitation'],
  [/\bbiologiste medical\b|\bbiologiste médical\b/gi, 'Medical Laboratory Technologist'],
  [/\bvins & spiritueux\b/gi, 'Wine & Spirits'],
  [/\bservice client\b/gi, 'Customer Service'],
  [/\blaboratoire\b/gi, 'Laboratory'],
  [/\bnord\b/gi, 'North'],
  [/\bsud\b/gi, 'South'],
  [/\bouest\b/gi, 'West'],
  [/\best\b/gi, 'East'],
  [/\bou\b/gi, 'or'],
  [/\*in\b|·ère\b|·e\b|\(e\)|\(s\)|\(es\)/gi, ''],
  [/\btélétravail complet possible\b/gi, 'Full Remote Possible'],
  [/\btélétravail complet\b/gi, 'Full Remote'],
  [/\btélétravail\b/gi, 'Remote'],
  [/\bvollzeit\b/gi, 'Full-Time'],
  [/\bteilzeit\b/gi, 'Part-Time'],
  [/\btemps plein\b/gi, 'Full-Time'],
  [/\btemps partiel\b/gi, 'Part-Time'],
  [/\bquereinstieg in der tourismusbranche\b/gi, 'Career Entry in Tourism & Hospitality'],
  [/\bquereinstieg\b/gi, 'Career Entry'],
  [/\bexpert support technique et comptable\b/gi, 'Technical & Accounting Support Specialist'],
  [/\btechnicien itinérant réseaux et télécoms\b/gi, 'Field Network & Telecom Technician'],
  [/\bresponsable financier\b/gi, 'Finance Manager'],
  [/\bfullstack entwickler\b/gi, 'Full-Stack Developer'],
  [/\banwendungsentwickler\b/gi, 'Application Developer'],
  [/\bsoftwareentwickler\b/gi, 'Software Developer'],
  [/\bernährungsberater\b/gi, 'Nutritionist'],
  [/\bpraktikum\b/gi, 'Internship'],
  [/\bwerkstudent\b/gi, 'Working Student'],
  [/\bausbildung\b/gi, 'Apprenticeship'],
  [/\balternance\b/gi, 'Apprenticeship'],
  [/\bstage\b/gi, 'Internship'],
  // French titles
  [/\bdéveloppeur\b/gi, 'Developer'],
  [/\bingénieur\b/gi, 'Engineer'],
  [/\btechnicien(?:ne)?\b/gi, 'Technician'],
  [/\bresponsable\b/gi, 'Manager'],
  [/\bdirecteur\b|\bdirectrice\b/gi, 'Director'],
  [/\bchef de projet\b/gi, 'Project Manager'],
  [/\bchef de rang\b/gi, 'Senior Waiter'],
  [/\bchef de partie\b/gi, 'Line Chef'],
  [/\bchef de cuisine\b/gi, 'Head Chef'],
  [/\bcuisinier\b|\bcuisinière\b/gi, 'Cook'],
  [/\bcommis de cuisine\b/gi, 'Kitchen Assistant'],
  [/\bplongeur\b|\bplongeuse\b/gi, 'Dishwasher'],
  [/\bserveur\b|\bserveuse\b/gi, 'Waiter / Waitress'],
  [/\bréceptionniste\b/gi, 'Receptionist'],
  [/\bfemme de chambre\b|\bvalet de chambre\b/gi, 'Housekeeper'],
  [/\bgouvernant(?:e)?\b/gi, 'Housekeeping Supervisor'],
  [/\bagent de sécurité\b/gi, 'Security Guard'],
  [/\bagent d'entretien\b|\bagent de propreté\b/gi, 'Cleaner'],
  [/\bagent d'exploitation\b/gi, 'Operations Staff'],
  [/\bchauffeur\b|\bconducteur\b|\bconductrice\b/gi, 'Driver'],
  [/\blivreur\b|\blivreuse\b/gi, 'Delivery Driver'],
  [/\bcariste\b/gi, 'Forklift Operator'],
  [/\bmagasinier\b|\bpréparateur de commandes\b/gi, 'Warehouse Worker'],
  [/\bmanutentionnaire\b/gi, 'General Worker'],
  [/\bouvrier\b/gi, 'General Labourer'],
  [/\binfirmier\b|\binfirmière\b/gi, 'Registered Nurse'],
  [/\baide-soignant(?:e)?\b/gi, 'Nursing Assistant'],
  [/\bmédecin\b/gi, 'Doctor'],
  [/\bélectricien\b/gi, 'Electrician'],
  [/\bplombier\b/gi, 'Plumber'],
  [/\bsoudeur\b/gi, 'Welder'],
  [/\bmécanicien\b/gi, 'Mechanic'],
  [/\bcomptable\b/gi, 'Accountant'],
  [/\bassistant(?:e)?\b/gi, 'Assistant'],
  [/\bsecrétaire\b/gi, 'Administrative Assistant'],
  [/\bconseiller\b|\bconseillère\b/gi, 'Advisor'],
  [/\bchargé(?:e)? de\b/gi, 'Officer -'],
  [/\bcommercial(?:e)?\b/gi, 'Sales Representative'],
  [/\bvendeur\b|\bvendeuse\b/gi, 'Sales Assistant'],
  [/\bgestionnaire\b/gi, 'Coordinator'],
  [/\bopérateur\b|\bopératrice\b/gi, 'Operator'],
  [/\benseignant(?:e)?\b/gi, 'Teacher'],
  [/\bformateur\b|\bformatrice\b/gi, 'Trainer'],
  [/\bsécurité\b/gi, 'Security'],
  [/\bnettoyage\b/gi, 'Cleaning'],
  [/\bqualité\b/gi, 'Quality'],
  [/\bproduction\b/gi, 'Production'],
  [/\blogistique\b/gi, 'Logistics'],
  [/\bmaintenance\b/gi, 'Maintenance'],
  [/\bclientèle\b/gi, 'Customer Service'],
  [/\baccueil\b/gi, 'Reception'],
  [/\bhôtellerie\b/gi, 'Hospitality'],
  [/\brestauration\b/gi, 'Food Service'],
  [/\bprojet\b/gi, 'Project'],
  [/\bbureau d'études\b/gi, 'Design Office'],
  [/\bchantier\b/gi, 'Site'],
  [/\bet\b/gi, '&'],
  [/\bde la\b|\bdu\b|\bdes\b|\bde\b/gi, 'of'],
  // German titles
  [/\bentwickler\b/gi, 'Developer'],
  [/\bprojektleiter\b/gi, 'Project Manager'],
  [/\bteamleiter\b/gi, 'Team Leader'],
  [/\bproduktmanager\b/gi, 'Product Manager'],
  [/\bsachbearbeiter\b/gi, 'Administrative Clerk'],
  [/\bmitarbeiter\b/gi, 'Staff Member'],
  [/\bfachkraft\b/gi, 'Specialist'],
  [/\bberater\b/gi, 'Consultant'],
  [/\bbuchhalter\b/gi, 'Accountant'],
  [/\bingenier\b|\bingenieur\b/gi, 'Engineer'],
  [/\bpflegefachkraft\b|\bpflegekraft\b|\bgesundheits- und krankenpfleger\b/gi, 'Registered Nurse'],
  [/\baltenpfleger\b/gi, 'Elderly Care Worker'],
  [/\bpflegehelfer\b/gi, 'Caregiver'],
  [/\barzt\b/gi, 'Doctor'],
  [/\bkoch\b|\bköchin\b/gi, 'Chef'],
  [/\bservicekraft\b/gi, 'Waiter / Waitress'],
  [/\bküchenhilfe\b/gi, 'Kitchen Assistant'],
  [/\breinigungskraft\b/gi, 'Cleaner'],
  [/\bhaushaltshilfe\b/gi, 'Housekeeper'],
  [/\blagerist\b|\blagermitarbeiter\b|\bkommissionierer\b/gi, 'Warehouse Worker'],
  [/\bproduktionshelfer\b|\bproduktionsmitarbeiter\b/gi, 'Factory Worker'],
  [/\bkraftfahrer\b|\blkw-fahrer\b|\blkw fahrer\b/gi, 'Truck Driver'],
  [/\bfahrer\b|\bzusteller\b/gi, 'Delivery Driver'],
  [/\bstaplerfahrer\b/gi, 'Forklift Operator'],
  [/\bsicherheitsmitarbeiter\b/gi, 'Security Guard'],
  [/\belektriker\b|\belektrotechniker\b/gi, 'Electrician'],
  [/\bklempner\b|\binstallateur\b/gi, 'Plumber'],
  [/\bschweißer\b|\bschweisser\b/gi, 'Welder'],
  [/\bmechaniker\b|\bkfz-mechatroniker\b/gi, 'Mechanic'],
  [/\bhausmeister\b/gi, 'Maintenance Worker'],
  [/\bverkäufer\b|\bverkäuferin\b/gi, 'Sales Assistant'],
  [/\bkundenservice\b|\bkundenberater\b/gi, 'Customer Service Representative'],
  [/\bvertrieb\b/gi, 'Sales'],
  [/\beinkauf\b/gi, 'Procurement'],
  [/\bpersonalreferent\b/gi, 'HR Specialist'],
  [/\bgeschäftsführer\b/gi, 'Managing Director'],
  [/\bassistenz\b/gi, 'Assistant'],
  [/\bfür\b/gi, 'for'],
  [/\bund\b/gi, '&'],
  [/\bmit\b/gi, 'with'],
  [/\bbei\b/gi, 'at'],
  [/\bim\b|\bin der\b/gi, 'in'],
  [/\bref\.?\s*nr\.?:?\s*[0-9]+/gi, ''],
  [/\bstandort\b/gi, 'Location'],
  // Cleanup extra spaces & punctuation
  [/\s*[-–—|\/]\s*$/g, ''],
  [/^\s*[-–—|\/]\s*/g, ''],
  [/\(\s*\)/g, ''],
  [/\s{2,}/g, ' '],
];

const STRICT_FOREIGN_WORDS =
  /\b(für|und|oder|nicht|wir|suchen|ihre|ihnen|über|durch|sowie|werden|aufgaben|profil|wir bieten|unser|unsere|bereich|erfahrung|kenntnisse|ausbildung|studium|bewerbung|arbeitsort|ab sofort|zeitnah|verantwortung|entwickeln|betreuen|unterstützen|für unser|nous|vous|votre|vos|avec|dans|pour|être|avoir|sont|faites|mission|missions|recherché|rejoignez|expérience|poste|télétravail|rémunération|avantages|entreprise|secteur|travail|équipe|compétences|souhaité|maîtrise|environnement|produit|chaine|trame|femme|homme|enfant|assembleur|conseil|gestion|commerciale|achats|comptabilite|comptabilité|paie|juridique|immobilier|batiment|bâtiment|travaux|exploitation|reseaux|réseaux|telecoms|télécoms|accueil|magasin|caisse|ventes|facturation|qualite|securite|sante|santé|proprete|hygiene|entrepot|transporteur|conducteur|chauffeurs|livraison|trabajo|empleo|requisitos|funciones|ofrecemos|empresa|equipo|experiencia|contrato|vaga|trabalho|benefícios|responsabilidades|sobre a empresa|och|med|att|för|som|till|är|vi söker|erfarenhet|ansök|kunskap|van|het|een|voor|met|zijn|wij zoeken|ervaring|functie|wat bieden|profiel|aanbod|kandidaat|työ|ja|sekä|kanssa|tarjoamme|odotamme|tehtävä|hakemus)\b/i;

const FOREIGN_CHARS = /[äöüßÄÖÜéèêëàâùûîïôçÉÈÊËÀÂÙÛÎÏÔÇñÑõãåøæÅØÆ]/;

function toEnglishTitle(rawTitle, category) {
  if (!rawTitle) return category || 'General Position';
  let t = String(rawTitle).trim();

  // Apply replacements cleanly
  for (const [pattern, replacement] of PHRASE_REPLACEMENTS) {
    t = t.replace(pattern, replacement);
  }

  t = t
    .replace(/\bof\s+of\b/gi, 'of')
    .replace(/\s*,\s*$/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();

  // If still looks heavily German/French/Dutch/Swedish/Finnish/Spanish/Portuguese
  if (
    STRICT_FOREIGN_WORDS.test(t) ||
    /\b(technisch|logistiek|medewerker|chauffeur|schoonmaak|verpleegkundige|klantenservice|administratief|beheerder|beveiliging|adviseur|onderhoud|monteur|verkoper|inkoop|hôtelière|maître|ménage|préparateur|approvisionnement|carrossier|charpentier|peintre|serrurier|frigoriste|chaudronnier|tuyauteur|maçon|menuisier|jardinier|fleuriste|boulanger|pâtissier|boucher|poissonnier|caissier|animateur|éducateur|psychologue|pharmacien|kinésithérapeute|sag|sach|leitung|kraft|wesen|dienst|pfleg|baustell|werkstatt|lager|fahrer|küche|zimmer|verkauf|beratung|einstieg|abteilung|steuer|recht|personal|entwicklung|qualitätssicherung|arbeitsvorbereitung|betrieb|anlage|maschinen|fertigung|produktion|lieferant|kundendienst|schüler|student)\b/i.test(
      t
    )
  ) {
    return null; // Mark for removal so ZERO foreign-language titles remain
  }

  // Replace minor accented place/loan words (e.g. Montréal -> Montreal, café -> cafe, résumé -> resume)
  t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/ß/g, 'ss');

  // Fix awkward leading/trailing separators created by translation
  t = t.replace(/\s*[-–—|&\/:]\s*$/g, '').replace(/^\s*[-–—|&\/:]\s*/g, '').replace(/\s{2,}/g, ' ').trim();

  if (t.length < 3) return null;
  return t;
}

function isNonEnglishText(text) {
  if (!text) return false;
  const matches = String(text).match(new RegExp(STRICT_FOREIGN_WORDS.source, 'gi'));
  if (matches && matches.length >= 2) return true;
  if (FOREIGN_CHARS.test(String(text)) && matches && matches.length >= 1) return true;
  return false;
}

function buildEnglishShortDescription(job) {
  const locationText = job.location || job.destinationCountry;
  const modeText = job.workMode === 'remote' ? 'Remote' : job.workMode === 'hybrid' ? 'Hybrid' : 'On-site';
  const sponsorshipText =
    job.sponsorshipStatus === 'confirmed' || job.visaSponsorship
      ? 'Employer indicates visa sponsorship may be available.'
      : job.sponsorshipStatus === 'subject_to_eligibility'
      ? 'Visa sponsorship subject to candidate eligibility.'
      : 'Visa sponsorship is not confirmed.';
  return `${job.employmentType} ${modeText} ${job.title} role at ${job.companyName} in ${locationText}. ${sponsorshipText}`.slice(0, 260);
}

function buildEnglishDescription(job) {
  const locationText = job.location || job.destinationCountry;
  const sponsorshipText =
    job.sponsorshipStatus === 'confirmed' || job.visaSponsorship
      ? 'The listing indicates employer visa sponsorship may be available for qualified candidates.'
      : job.sponsorshipStatus === 'subject_to_eligibility'
      ? 'Visa sponsorship is subject to candidate eligibility and employer assessment.'
      : 'Visa sponsorship is not confirmed in this listing. Candidates should verify work authorization requirements during screening.';
  return [
    `${job.companyName} is hiring a ${job.title} in ${locationText} (${job.destinationCountry}).`,
    `Category: ${job.category}. Employment Type: ${job.employmentType}. Experience Level: ${job.experienceLevel}.`,
    job.salaryLabel ? `Compensation: ${job.salaryLabel}.` : '',
    sponsorshipText,
    'Submit your application directly through Terralink Careers. All applications are processed on-site for premium members.',
  ]
    .filter(Boolean)
    .join('\n\n')
    .slice(0, 2800);
}

function main() {
  const raw = fs.readFileSync(SEED_PATH, 'utf8');
  const dataset = JSON.parse(raw);
  const originalCount = dataset.jobs.length;

  let translatedTitles = 0;
  let cleanedDescriptions = 0;
  let removedNonEnglish = 0;

  const cleanedJobs = [];
  for (const job of dataset.jobs) {
    const newTitle = toEnglishTitle(job.title, job.category);
    if (!newTitle) {
      removedNonEnglish++;
      continue;
    }
    if (newTitle !== job.title) translatedTitles++;

    const updated = {
      ...job,
      title: newTitle,
      location: String(job.location || job.destinationCountry || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ß/g, 'ss'),
      companyName: String(job.companyName || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ß/g, 'ss'),
    };

    if (isNonEnglishText(job.shortDescription)) {
      updated.shortDescription = buildEnglishShortDescription(updated);
      cleanedDescriptions++;
    } else if (updated.shortDescription) {
      updated.shortDescription = String(updated.shortDescription)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ß/g, 'ss');
    }

    if (isNonEnglishText(job.description)) {
      updated.description = buildEnglishDescription(updated);
      cleanedDescriptions++;
    } else if (updated.description) {
      updated.description = String(updated.description)
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/ß/g, 'ss');
    }

    if (isNonEnglishText(job.companyDescription)) {
      updated.companyDescription = `${updated.companyName} is an employer listed in the Terralink Careers international directory operating in ${updated.destinationCountry}.`;
    }
    if (isNonEnglishText(job.qualifications)) {
      updated.qualifications = 'Relevant experience, valid identification, and ability to meet employer screening requirements.';
    }
    if (isNonEnglishText(job.responsibilities)) {
      updated.responsibilities = `Perform core ${updated.title} duties in accordance with ${updated.companyName} safety and quality standards.`;
    }
    if (isNonEnglishText(job.benefits)) {
      updated.benefits = 'See employer offer terms during the selection process.';
    }

    cleanedJobs.push(updated);
  }

  // Recompute real stats
  const countries = new Set();
  const companies = new Set();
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
  ]);
  let totalVisaSponsored = 0;
  let totalCasualJobs = 0;
  let totalProfessionalJobs = 0;
  let totalRemoteJobs = 0;

  for (const j of cleanedJobs) {
    if (j.destinationCountry) countries.add(j.destinationCountry);
    if (j.companyName) companies.add(j.companyName.toLowerCase());
    if (j.sourceName) sources.add(j.sourceName);
    if (j.visaSponsorship || j.sponsorshipStatus === 'confirmed' || j.sponsorshipStatus === 'subject_to_eligibility') {
      totalVisaSponsored++;
    }
    if (j.workMode === 'remote') totalRemoteJobs++;
    if (CASUAL.has(j.category)) totalCasualJobs++;
    else totalProfessionalJobs++;
  }

  dataset.jobs = cleanedJobs;
  dataset.stats = {
    totalJobs: cleanedJobs.length,
    totalCountries: countries.size,
    totalCompanies: companies.size,
    totalVisaSponsored,
    totalCasualJobs,
    totalProfessionalJobs,
    totalRemoteJobs,
    connectedSources: sources.size,
  };

  fs.writeFileSync(SEED_PATH, JSON.stringify(dataset), 'utf8');

  console.log(
    JSON.stringify(
      {
        originalCount,
        finalCount: cleanedJobs.length,
        translatedTitles,
        cleanedDescriptions,
        removedNonEnglish,
        stats: dataset.stats,
      },
      null,
      2
    )
  );
}

main();
