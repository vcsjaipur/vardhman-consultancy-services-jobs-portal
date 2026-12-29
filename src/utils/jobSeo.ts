import type { JobListing, PortalPageView } from '../types/portal';

export const SITE_ORIGIN = 'https://jobsnia.com';
export const BRAND_NAME = 'JobsNia.com — Vardhman Consultancy Services';
export const DEFAULT_SOCIAL_IMAGE = `${SITE_ORIGIN}/assets/aistudio/JobsNia._com_Vardhman_Consulting_86d1bef6.jpg`;
export const BRAND_LOGO_IMAGE = `${SITE_ORIGIN}/assets/aistudio/IMG-20261121-WA1566_67b18474.jpg`;
export const SEO_ROBOTS_CONTENT =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export const HOMEPAGE_SEO_TITLE =
  'JobsNia.com by Vardhman Consultancy Services | Doctor, Pharma, Hospital & Nurse Jobs India';
export const HOMEPAGE_SEO_DESCRIPTION =
  'JobsNia.com by Vardhman Consultancy Services, Jaipur — India\'s healthcare jobs portal for Doctor, MBBS, MD, MS, Pharma, MR, Nurse, Diagnostics, Ayurveda, Dental & Hospital jobs. No charges for candidates.';

export interface SeoPageConfig {
  title: string;
  description: string;
  path: string;
}

export const PAGE_SEO_MAP: Record<PortalPageView, SeoPageConfig> = {
  home: {
    title: HOMEPAGE_SEO_TITLE,
    description: HOMEPAGE_SEO_DESCRIPTION,
    path: '/',
  },
  'search-jobs': {
    title: 'Search Latest Jobs in India — Pharma, Healthcare, IT & Non-IT | Jobsnia.com',
    description:
      'Browse active verified job openings across Jaipur, Rajasthan & Pan India on Jobsnia.com. Apply directly with 100% free candidate placement.',
    path: '/search-jobs',
  },
  'job-details': {
    title: 'Job Opening Details | Jobsnia.com — Vardhman Consultancy Services',
    description:
      'View full job description, salary package, required skills, and apply online free on Jobsnia.com.',
    path: '/search-jobs',
  },
  'about-us': {
    title: 'About Jobsnia.com & Vardhman Consultancy Services (Est. 2012, Jaipur)',
    description:
      'Learn about Jobsnia.com, a venture of Vardhman Consultancy Services (VCS) founded by Mr. Vikas Jain in 2012 in Jaipur — delivering 100% free placement for candidates.',
    path: '/about-us',
  },
  'build-resume': {
    title: 'Free Resume Builder & ATS CV Maker | Jobsnia.com',
    description:
      'Create a professional ATS-friendly resume PDF for free on Jobsnia.com and get noticed by top Pharmaceutical, Healthcare, and IT employers.',
    path: '/build-resume',
  },
  'interview-tips': {
    title: 'Interview Preparation Tips & Career Guide | Jobsnia.com',
    description:
      'Expert HR interview tips, salary negotiation advice, and career guidance from Vardhman Consultancy Services recruiters on Jobsnia.com.',
    path: '/interview-tips',
  },
  'vcs-insights': {
    title: 'VCS Insights — Hiring Trends, Recruitment News & Career Updates | Jobsnia.com',
    description:
      'Read verified hiring market updates, pharma & healthcare industry insights, and career advice published by Vardhman Consultancy Services on Jobsnia.com.',
    path: '/vcs-insights',
  },
  'contact-us': {
    title: 'Contact Jobsnia.com & Vardhman Consultancy Services — Jaipur, India',
    description:
      'Contact Vardhman Consultancy Services (Jobsnia.com) for hiring mandates, candidate placement inquiries, and career support at info@vardhmanconsultancy.com.',
    path: '/contact-us',
  },
  'post-job': {
    title: 'Post a Job Opening & Hire Verified Talent | Jobsnia.com Employer Desk',
    description:
      'Submit company hiring requirements on Jobsnia.com Employer Desk and reach pre-screened Pharmaceutical, Healthcare, IT, and Non-IT professionals across India.',
    path: '/post-job',
  },
  'job-seeker-terms': {
    title: 'Job Seeker Terms & 100% Free Placement Policy | Jobsnia.com',
    description:
      'Read Jobsnia.com and Vardhman Consultancy Services transparent terms ensuring 100% free recruitment services for job seekers.',
    path: '/job-seeker-terms',
  },
  'privacy-policy': {
    title: 'Privacy Policy & OAuth Data Notice | Jobsnia.com — Vardhman Consultancy Services',
    description:
      'Read how Jobsnia.com (Vardhman Consultancy Services) protects candidate resumes, employer mandates, Google OAuth sign-in data, and passwordless email sign-in details.',
    path: '/privacy-policy',
  },
  login: {
    title: 'Candidate & Employer Login | Jobsnia.com',
    description:
      'Sign in to your Jobsnia.com account to manage job applications, resumes, and employer mandates.',
    path: '/login',
  },
  register: {
    title: 'Create Free Job Seeker or Employer Account | Jobsnia.com',
    description:
      'Register free on Jobsnia.com to upload your resume, apply to verified jobs, or post hiring requirements.',
    path: '/register',
  },
  dashboard: {
    title: 'Candidate Dashboard | Jobsnia.com',
    description:
      'Track your job applications, resume profile, and smart job matches on Jobsnia.com.',
    path: '/dashboard',
  },
  'employer-dashboard': {
    title: 'Employer Dashboard | Jobsnia.com',
    description: 'Manage company job postings and candidate applications on Jobsnia.com.',
    path: '/employer-dashboard',
  },
  'admin-dashboard': {
    title: 'Admin Console | Jobsnia.com',
    description: 'Jobsnia.com portal administration and mandate management console.',
    path: '/admin-dashboard',
  },
  congratulations: {
    title: 'Application Submitted Successfully | Jobsnia.com',
    description:
      'Your submission on Jobsnia.com was received by Vardhman Consultancy Services.',
    path: '/congratulations',
  },
  'refer-and-earn': {
    title: 'Refer & Earn Rs. 500 | Candidate Referral Program — Jobsnia.com',
    description:
      'Refer qualified Healthcare Pharma, Hospitals, Doctor, Nursing, or Corporate professionals to Vardhman Consultancy Services on Jobsnia.com and earn Rs. 500 upon their successful placement.',
    path: '/refer-and-earn',
  },
  'doctor-jobs-india': {
    title: 'Doctor Jobs in India | MBBS & Specialist Vacancies - JobsNia',
    description:
      'Doctor jobs across India: MBBS, MD, MS, cardiologist, oncologist, surgeons, specialists and consultants. No charges for candidates.',
    path: '/doctor-jobs-india',
  },
  'pharmaceutical-jobs-india': {
    title: 'Pharmaceutical Jobs in India | Pharma Vacancies - JobsNia',
    description:
      'Pharma jobs across India: medical representative, product manager, QA, QC, regulatory, R&D, plant head, GM, VP. No charges for candidates.',
    path: '/pharmaceutical-jobs-india',
  },
  'healthcare-jobs-india': {
    title: 'Healthcare & Hospital Jobs in India - JobsNia',
    description:
      'Hospital jobs across India: nursing, nursing in-charge, oncology nursing, ICU nursing, hospital administration, clinical staff. No charges for candidates.',
    path: '/healthcare-jobs-india',
  },
  'hire-doctors-and-healthcare-staff': {
    title: 'Hire Doctors & Healthcare Staff in India - JobsNia',
    description:
      'Hire doctors, specialists, nursing and hospital staff anywhere in India. Vardhman Consultancy Services, Jaipur, since 2012.',
    path: '/hire-doctors-and-healthcare-staff',
  },
  'pharma-recruitment-and-executive-search': {
    title: 'Pharma Recruitment & Executive Search India - JobsNia',
    description:
      'Pharmaceutical recruitment and confidential executive search for GM, VP and leadership roles across India. Vardhman Consultancy Services.',
    path: '/pharma-recruitment-and-executive-search',
  },
  'doctor-jobs': {
    title: 'Doctor Jobs in India | MBBS, MD, MS, DNB, DM, MCh - JobsNia.com by Vardhman Consultancy Services',
    description:
      'Verified Doctor jobs across India for MBBS, MD, MS, DNB, DM, MCh, RMO, CMO, Cardiologist, Orthopedic, Gynecologist, Radiologist & Consultant Doctors on JobsNia.com by Vardhman Consultancy Services. No charges for candidates.',
    path: '/doctor-jobs',
  },
  'nurse-jobs': {
    title: 'Nurse & Hospital Jobs in India | GNM, ANM, BSc Nursing, ICU - JobsNia.com by Vardhman Consultancy Services',
    description:
      'Staff Nurse, GNM, ANM, BSc Nursing, ICU Nurse, OT Technician, Lab Tech (DMLT), Radiographer, Pharmacist & Hospital Admin jobs across India on JobsNia.com by Vardhman Consultancy Services.',
    path: '/nurse-jobs',
  },
  'pharma-jobs': {
    title: 'Pharma Jobs in India | QA, QC, Production, R&D, RA, Sales - JobsNia.com by Vardhman Consultancy Services',
    description:
      'Pharmaceutical jobs across India: MR, ASM, RSM, ZSM, Product Manager, QA, QC, Production, R&D, Regulatory Affairs, Pharmacovigilance & Clinical Research on JobsNia.com by Vardhman Consultancy Services.',
    path: '/pharma-jobs',
  },
  'mr-jobs': {
    title: 'MR Jobs in India | Medical Representative, OTC, Ayurveda, Nutraceutical - JobsNia.com',
    description:
      'Latest Medical Representative (MR), Pharma Sales Executive, ASM, RSM, OTC, Ayurveda & Nutraceutical sales jobs across India on JobsNia.com by Vardhman Consultancy Services.',
    path: '/mr-jobs',
  },
  'fresher-jobs': {
    title: 'Fresher Jobs in Healthcare & Pharma India | 10th, 12th, Graduate, B.Pharm - JobsNia.com',
    description:
      'Entry-level & fresher jobs in Pharma, Hospitals, Nursing, Diagnostics, MR, Pharmacy, Billing, HR & Accounts for 10th, 12th, Diploma, Graduate, B.Pharm & MBA freshers on JobsNia.com by Vardhman Consultancy Services.',
    path: '/fresher-jobs',
  },
  'jobs-in-jaipur': {
    title: 'Doctor, Pharma, Nurse & Hospital Jobs in Jaipur | JobsNia.com by Vardhman Consultancy Services',
    description:
      'Verified Doctor, Staff Nurse, Pharma, MR, Lab Technician, Pharmacist & Hospital jobs in Jaipur, Rajasthan from Vardhman Consultancy Services (Est. 2012) on JobsNia.com.',
    path: '/jobs-in-jaipur',
  },
  'jobs-in-delhi': {
    title: 'Doctor, Pharma, Nurse & Hospital Jobs in Delhi NCR | JobsNia.com by Vardhman Consultancy Services',
    description:
      'Latest Healthcare, Doctor, Cardiologist, Staff Nurse, Pharma Sales & Hospital Admin jobs in Delhi, New Delhi, Noida & Gurugram on JobsNia.com by Vardhman Consultancy Services.',
    path: '/jobs-in-delhi',
  },
  'jobs-in-mumbai': {
    title: 'Pharma, Doctor, Nurse & Hospital Jobs in Mumbai | JobsNia.com by Vardhman Consultancy Services',
    description:
      'Verified Pharmaceutical, Product Manager, Regulatory Affairs, Doctor, Staff Nurse & Hospital jobs in Mumbai, Navi Mumbai & Thane on JobsNia.com by Vardhman Consultancy Services.',
    path: '/jobs-in-mumbai',
  },
  'jobs-in-bangalore': {
    title: 'Doctor, Pharma, Nurse & Hospital Jobs in Bangalore | JobsNia.com by Vardhman Consultancy Services',
    description:
      'Active Doctor, Specialist, ICU Nurse, Clinical Research, R&D, Biotech & Hospital jobs in Bangalore (Bengaluru) on JobsNia.com by Vardhman Consultancy Services.',
    path: '/jobs-in-bangalore',
  },
  'jobs-in-hyderabad': {
    title: 'Pharma, Doctor, Nurse & Hospital Jobs in Hyderabad | JobsNia.com by Vardhman Consultancy Services',
    description:
      'Verified Pharma QA, QC, Production, R&D, RA, Doctor, Staff Nurse & Hospital jobs in Hyderabad, Telangana on JobsNia.com by Vardhman Consultancy Services.',
    path: '/jobs-in-hyderabad',
  },
  'jobs-in-pune': {
    title: 'Pharma, Doctor, Nurse & Hospital Jobs in Pune | JobsNia.com by Vardhman Consultancy Services',
    description:
      'Latest Pharmaceutical, MR, Clinical Research, Doctor, Nurse & Hospital openings in Pune, Maharashtra on JobsNia.com by Vardhman Consultancy Services.',
    path: '/jobs-in-pune',
  },
  'jobs-in-ahmedabad': {
    title: 'Pharma, Doctor, Nurse & Hospital Jobs in Ahmedabad | JobsNia.com by Vardhman Consultancy Services',
    description:
      'Verified Pharma Manufacturing, QA, QC, Production, MR, Doctor & Hospital jobs in Ahmedabad, Gujarat on JobsNia.com by Vardhman Consultancy Services.',
    path: '/jobs-in-ahmedabad',
  },
  'jobs-in-lucknow': {
    title: 'Doctor, Pharma, MR & Hospital Jobs in Lucknow | JobsNia.com by Vardhman Consultancy Services',
    description:
      'Latest Doctor, MBBS, MD, Staff Nurse, Medical Representative & Hospital jobs in Lucknow, Uttar Pradesh on JobsNia.com by Vardhman Consultancy Services.',
    path: '/jobs-in-lucknow',
  },
  'jobs-in-india': {
    title: 'All India Doctor, Pharma, Nurse & Hospital Jobs | JobsNia.com by Vardhman Consultancy Services',
    description:
      'Pan India healthcare recruitment across all states & pharma hubs — Doctor, Nurse, MR, QA/QC, Production, R&D, Diagnostics & Ayurveda jobs on JobsNia.com by Vardhman Consultancy Services.',
    path: '/jobs-in-india',
  },
  'cardiologist-jobs-in-delhi': {
    title: 'Cardiologist Jobs in Delhi NCR | DM / DNB / Interventional - JobsNia.com',
    description:
      'Verified Cardiologist, Interventional Cardiologist & Cardiac Specialist jobs in Delhi NCR multi-specialty hospitals on JobsNia.com by Vardhman Consultancy Services.',
    path: '/cardiologist-jobs-in-delhi',
  },
  'mr-jobs-in-jaipur': {
    title: 'MR Jobs in Jaipur | Medical Representative & Pharma Sales - JobsNia.com',
    description:
      'Latest Medical Representative (MR), Pharma Sales Officer, OTC, Ayurveda & Nutraceutical sales jobs in Jaipur, Rajasthan on JobsNia.com by Vardhman Consultancy Services.',
    path: '/mr-jobs-in-jaipur',
  },
  'pharma-jobs-in-mumbai': {
    title: 'Pharma Jobs in Mumbai | PMT, RA, QA, QC, Sales & Marketing - JobsNia.com',
    description:
      'Top Pharmaceutical jobs in Mumbai for Product Manager, Brand Manager, Regulatory Affairs, PV, QA/QC & Sales roles on JobsNia.com by Vardhman Consultancy Services.',
    path: '/pharma-jobs-in-mumbai',
  },
  'doctor-jobs-in-jaipur': {
    title: 'Doctor Jobs in Jaipur | MBBS, MD, MS, RMO & Consultants - JobsNia.com',
    description:
      'Verified Doctor vacancies in Jaipur hospitals for MBBS, RMO, CMO, MD, MS, DNB & Super-Specialist consultants on JobsNia.com by Vardhman Consultancy Services.',
    path: '/doctor-jobs-in-jaipur',
  },
  'nurse-jobs-in-delhi': {
    title: 'Nurse Jobs in Delhi NCR | Staff Nurse, ICU, OT, GNM, BSc Nursing - JobsNia.com',
    description:
      'Active Staff Nurse, ICU Nurse, NICU, OT & Nursing Supervisor jobs in Delhi NCR hospitals on JobsNia.com by Vardhman Consultancy Services.',
    path: '/nurse-jobs-in-delhi',
  },
  'pharma-jobs-in-ahmedabad': {
    title: 'Pharma Jobs in Ahmedabad | QA, QC, Production, R&D, MR - JobsNia.com',
    description:
      'Latest Pharma QA, QC, Production, Formulation R&D, Analytical, Regulatory & MR jobs in Ahmedabad & Gujarat pharma hubs on JobsNia.com by Vardhman Consultancy Services.',
    path: '/pharma-jobs-in-ahmedabad',
  },
  'hospital-jobs-in-hyderabad': {
    title: 'Hospital Jobs in Hyderabad | Doctor, Nurse, Admin, Billing, Tech - JobsNia.com',
    description:
      'Verified Hospital jobs in Hyderabad for Doctors, Staff Nurses, ICU, Lab Tech, Radiographers, Pharmacists, TPA & Admin on JobsNia.com by Vardhman Consultancy Services.',
    path: '/hospital-jobs-in-hyderabad',
  },
  'staff-nurse-jobs-in-jaipur': {
    title: 'Staff Nurse Jobs in Jaipur | GNM, ANM, BSc Nursing, ICU - JobsNia.com',
    description:
      'Latest verified Staff Nurse (GNM, ANM, BSc Nursing), ICU Nurse, OT Nurse, NICU & Nursing In-Charge jobs in Jaipur, Rajasthan on JobsNia.com by Vardhman Consultancy Services.',
    path: '/staff-nurse-jobs-in-jaipur',
  },
};

export type JobSlugInput = Pick<JobListing, 'id' | 'title' | 'location'> & {
  createdAt?: string;
  postedAt?: string;
};

export function slugifySegment(raw: string): string {
  return String(raw || '')
    .toLowerCase()
    .replace(/&/g, ' ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .replace(/-{2,}/g, '-');
}

function extractPrimaryLocationSlug(rawLocation: string): string {
  const firstSegment = String(rawLocation || '')
    .split(/[,|/;]+/)
    .map((part) => part.trim())
    .find(Boolean);
  return slugifySegment(firstSegment || '');
}

function getShortIdSuffix(jobId: string): string {
  const alnum = String(jobId || '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
  if (!alnum) return 'job';
  return alnum.slice(-6);
}

export function buildBaseJobSlug(
  job: Pick<JobListing, 'title' | 'location'>
): string {
  const titleSlug = slugifySegment(job.title || '') || 'job-opening';
  const citySlug = extractPrimaryLocationSlug(job.location || '');

  let combined = titleSlug;
  if (
    citySlug &&
    titleSlug !== citySlug &&
    !titleSlug.endsWith(`-${citySlug}`)
  ) {
    combined = `${titleSlug}-${citySlug}`;
  }

  if (combined.length > 100) {
    const trimmed = combined.slice(0, 100);
    const lastDash = trimmed.lastIndexOf('-');
    combined = lastDash > 40 ? trimmed.slice(0, lastDash) : trimmed;
  }

  return combined.replace(/^-+|-+$/g, '') || 'job-opening';
}

function parseJobDateMs(job: { createdAt?: string; postedAt?: string }): number {
  const raw = job.createdAt || job.postedAt || '';
  const ms = Date.parse(raw);
  return Number.isNaN(ms) ? Number.MAX_SAFE_INTEGER : ms;
}

export function buildJobSlugMap<T extends JobSlugInput>(
  jobs: readonly T[]
): Map<string, string> {
  const slugMap = new Map<string, string>();
  const groups = new Map<string, T[]>();

  for (const job of jobs) {
    if (!job || !job.id) continue;
    const base = buildBaseJobSlug(job);
    const bucket = groups.get(base);
    if (bucket) {
      bucket.push(job);
    } else {
      groups.set(base, [job]);
    }
  }

  const usedSlugs = new Set<string>();

  for (const [base, bucket] of groups.entries()) {
    if (bucket.length === 1) {
      const only = bucket[0];
      let candidate = base;
      if (usedSlugs.has(candidate)) {
        candidate = `${base}-${getShortIdSuffix(only.id)}`;
      }
      usedSlugs.add(candidate);
      slugMap.set(only.id, candidate);
      continue;
    }

    const sorted = [...bucket].sort((a, b) => {
      const diff = parseJobDateMs(a) - parseJobDateMs(b);
      if (diff !== 0) return diff;
      return a.id.localeCompare(b.id);
    });

    sorted.forEach((job, index) => {
      let candidate = index === 0 ? base : `${base}-${getShortIdSuffix(job.id)}`;
      if (usedSlugs.has(candidate)) {
        candidate = `${base}-${slugifySegment(job.id) || index + 1}`;
      }
      usedSlugs.add(candidate);
      slugMap.set(job.id, candidate);
    });
  }

  return slugMap;
}

export function getJobSlug(
  job: JobSlugInput,
  allJobs?: readonly JobSlugInput[]
): string {
  if (allJobs && allJobs.length > 0) {
    const slugMap = buildJobSlugMap(allJobs);
    const mapped = slugMap.get(job.id);
    if (mapped) return mapped;
  }
  return buildBaseJobSlug(job);
}

export function buildJobPath(
  job: JobSlugInput,
  allJobs?: readonly JobSlugInput[]
): string {
  return `/jobs/${encodeURIComponent(getJobSlug(job, allJobs))}`;
}

export function buildJobCanonicalUrl(
  job: JobSlugInput,
  allJobs?: readonly JobSlugInput[]
): string {
  return `${SITE_ORIGIN}${buildJobPath(job, allJobs)}`;
}

export function findJobBySlugOrId<T extends JobSlugInput>(
  jobs: readonly T[],
  rawSlugOrId: string
): T | null {
  let decoded = String(rawSlugOrId || '').trim();
  try {
    decoded = decodeURIComponent(decoded);
  } catch {
    // Keep raw string if malformed URI sequence
  }
  const clean = decoded.replace(/^\/+|\/+$/g, '');
  if (!clean) return null;
  const cleanLower = clean.toLowerCase();

  // 1. Direct ID match (supports legacy /job/:id or /jobs/:id links)
  const byId = jobs.find((j) => j.id === clean || j.id.toLowerCase() === cleanLower);
  if (byId) return byId;

  // 2. Exact unique SEO slug match
  const slugMap = buildJobSlugMap(jobs);
  for (const job of jobs) {
    const slug = slugMap.get(job.id);
    if (slug && slug.toLowerCase() === cleanLower) {
      return job;
    }
  }

  // 3. Base slug + short ID suffix match
  for (const job of jobs) {
    const suffix = getShortIdSuffix(job.id);
    const base = buildBaseJobSlug(job);
    if (cleanLower === `${base}-${suffix}`) {
      return job;
    }
  }

  // 4. Base slug match fallback
  const byBase = jobs.find((j) => buildBaseJobSlug(j) === cleanLower);
  if (byBase) return byBase;

  return null;
}

function toIsoDateOrToday(raw?: string): string {
  const todayIso = new Date().toISOString().split('T')[0];
  if (raw) {
    const parsed = Date.parse(raw);
    if (!Number.isNaN(parsed)) {
      const iso = new Date(parsed).toISOString().split('T')[0];
      return iso > todayIso ? todayIso : iso;
    }
  }
  return todayIso;
}

function mapEmploymentType(jobType?: string): string {
  const normalized = String(jobType || '').toLowerCase();
  if (normalized.includes('part')) return 'PART_TIME';
  if (normalized.includes('contract')) return 'CONTRACTOR';
  if (normalized.includes('intern')) return 'INTERN';
  if (normalized.includes('temp')) return 'TEMPORARY';
  return 'FULL_TIME';
}

const CITY_TO_INDIAN_STATE: Record<string, string> = {
  jaipur: 'Rajasthan',
  udaipur: 'Rajasthan',
  jodhpur: 'Rajasthan',
  kota: 'Rajasthan',
  ajmer: 'Rajasthan',
  bikaner: 'Rajasthan',
  alwar: 'Rajasthan',
  bhilwara: 'Rajasthan',
  sikar: 'Rajasthan',
  'sri ganganagar': 'Rajasthan',
  sriganganagar: 'Rajasthan',
  pali: 'Rajasthan',
  bharatpur: 'Rajasthan',
  chittorgarh: 'Rajasthan',
  barmer: 'Rajasthan',
  nagaur: 'Rajasthan',
  hanumangarh: 'Rajasthan',
  jhunjhunu: 'Rajasthan',
  beawar: 'Rajasthan',
  kishangarh: 'Rajasthan',
  tonk: 'Rajasthan',
  churu: 'Rajasthan',
  'sawai madhopur': 'Rajasthan',
  bundi: 'Rajasthan',
  jhalawar: 'Rajasthan',
  banswara: 'Rajasthan',
  dungarpur: 'Rajasthan',
  rajsamand: 'Rajasthan',
  dausa: 'Rajasthan',
  baran: 'Rajasthan',
  karauli: 'Rajasthan',
  dholpur: 'Rajasthan',
  jalore: 'Rajasthan',
  sirohi: 'Rajasthan',
  pratapgarh: 'Rajasthan',
  jaisalmer: 'Rajasthan',
  mumbai: 'Maharashtra',
  pune: 'Maharashtra',
  nagpur: 'Maharashtra',
  thane: 'Maharashtra',
  'navi mumbai': 'Maharashtra',
  nashik: 'Maharashtra',
  aurangabad: 'Maharashtra',
  kolhapur: 'Maharashtra',
  ahmedabad: 'Gujarat',
  vadodara: 'Gujarat',
  baroda: 'Gujarat',
  surat: 'Gujarat',
  rajkot: 'Gujarat',
  ankleshwar: 'Gujarat',
  vapi: 'Gujarat',
  gandhinagar: 'Gujarat',
  delhi: 'Delhi',
  'new delhi': 'Delhi',
  'delhi ncr': 'Delhi',
  gurugram: 'Haryana',
  gurgaon: 'Haryana',
  faridabad: 'Haryana',
  ambala: 'Haryana',
  panchkula: 'Haryana',
  hisar: 'Haryana',
  rohtak: 'Haryana',
  noida: 'Uttar Pradesh',
  'greater noida': 'Uttar Pradesh',
  ghaziabad: 'Uttar Pradesh',
  lucknow: 'Uttar Pradesh',
  kanpur: 'Uttar Pradesh',
  agra: 'Uttar Pradesh',
  varanasi: 'Uttar Pradesh',
  meerut: 'Uttar Pradesh',
  prayagraj: 'Uttar Pradesh',
  bengaluru: 'Karnataka',
  bangalore: 'Karnataka',
  mysuru: 'Karnataka',
  mysore: 'Karnataka',
  mangaluru: 'Karnataka',
  mangalore: 'Karnataka',
  hubli: 'Karnataka',
  hyderabad: 'Telangana',
  secunderabad: 'Telangana',
  warangal: 'Telangana',
  chennai: 'Tamil Nadu',
  coimbatore: 'Tamil Nadu',
  madurai: 'Tamil Nadu',
  salem: 'Tamil Nadu',
  trichy: 'Tamil Nadu',
  kolkata: 'West Bengal',
  siliguri: 'West Bengal',
  durgapur: 'West Bengal',
  baddi: 'Himachal Pradesh',
  solan: 'Himachal Pradesh',
  shimla: 'Himachal Pradesh',
  'paonta sahib': 'Himachal Pradesh',
  indore: 'Madhya Pradesh',
  bhopal: 'Madhya Pradesh',
  gwalior: 'Madhya Pradesh',
  jabalpur: 'Madhya Pradesh',
  chandigarh: 'Chandigarh',
  mohali: 'Punjab',
  ludhiana: 'Punjab',
  amritsar: 'Punjab',
  jalandhar: 'Punjab',
  patiala: 'Punjab',
  dehradun: 'Uttarakhand',
  haridwar: 'Uttarakhand',
  roorkee: 'Uttarakhand',
  rudrapur: 'Uttarakhand',
  sikkim: 'Sikkim',
  gangtok: 'Sikkim',
  goa: 'Goa',
  panaji: 'Goa',
  kochi: 'Kerala',
  ernakulam: 'Kerala',
  thiruvananthapuram: 'Kerala',
  kozhikode: 'Kerala',
  bhubaneswar: 'Odisha',
  cuttack: 'Odisha',
  patna: 'Bihar',
  ranchi: 'Jharkhand',
  jamshedpur: 'Jharkhand',
  raipur: 'Chhattisgarh',
  bilaspur: 'Chhattisgarh',
  guwahati: 'Assam',
  visakhapatnam: 'Andhra Pradesh',
  vijayawada: 'Andhra Pradesh',
  tirupati: 'Andhra Pradesh',
  jammu: 'Jammu and Kashmir',
  srinagar: 'Jammu and Kashmir',
  bhiwadi: 'Rajasthan',
  neemrana: 'Rajasthan',
  behror: 'Rajasthan',
  pithampur: 'Madhya Pradesh',
  dewas: 'Madhya Pradesh',
  satna: 'Madhya Pradesh',
  dahej: 'Gujarat',
  bharuch: 'Gujarat',
  mehsana: 'Gujarat',
  kadi: 'Gujarat',
  silvassa: 'Dadra and Nagar Haveli and Daman and Diu',
  daman: 'Dadra and Nagar Haveli and Daman and Diu',
  tarapur: 'Maharashtra',
  boisar: 'Maharashtra',
  kurkumbh: 'Maharashtra',
  ranjangaon: 'Maharashtra',
  waluj: 'Maharashtra',
  'chhatrapati sambhajinagar': 'Maharashtra',
  selaqui: 'Uttarakhand',
  pantnagar: 'Uttarakhand',
  kashipur: 'Uttarakhand',
  'kala amb': 'Himachal Pradesh',
  nalagarh: 'Himachal Pradesh',
  parwanoo: 'Himachal Pradesh',
  zirakpur: 'Punjab',
  'dera bassi': 'Punjab',
  rangpo: 'Sikkim',
  namchi: 'Sikkim',
  vizag: 'Andhra Pradesh',
  nellore: 'Andhra Pradesh',
  kurnool: 'Andhra Pradesh',
  medak: 'Telangana',
  sangareddy: 'Telangana',
  pashamylaram: 'Telangana',
  patancheru: 'Telangana',
  jeedimetla: 'Telangana',
  hosur: 'Tamil Nadu',
  oragadam: 'Tamil Nadu',
  puducherry: 'Puducherry',
  pondicherry: 'Puducherry',
  hubballi: 'Karnataka',
};

const ALL_INDIAN_STATES_AND_UTS = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Delhi',
  'Chandigarh',
  'Jammu and Kashmir',
  'Ladakh',
  'Puducherry',
  'Dadra and Nagar Haveli and Daman and Diu',
];

const INDIAN_STATE_CANONICAL_MAP = new Map(
  ALL_INDIAN_STATES_AND_UTS.map((s) => [s.toLowerCase(), s])
);
const INDIAN_STATE_NAMES = new Set(INDIAN_STATE_CANONICAL_MAP.keys());

function parseJobLocations(rawLocation?: string): {
  places: Array<Record<string, unknown>>;
  isRemote: boolean;
  isPanIndia: boolean;
} {
  const cleanLocation = String(rawLocation || 'Jaipur, Rajasthan').trim();
  const lower = cleanLocation.toLowerCase();
  const isRemote =
    lower.includes('remote') ||
    lower.includes('work from home') ||
    lower.includes('wfh');
  const isPanIndia =
    lower.includes('pan india') ||
    lower.includes('all india') ||
    lower.includes('all over india') ||
    lower.includes('across india') ||
    lower.includes('anywhere in india') ||
    lower === 'anywhere';

  const rawSegments = cleanLocation
    .split(/[,|/;]+/)
    .map((s) => s.trim())
    .filter((seg) => {
      if (!seg) return false;
      const l = seg.toLowerCase();
      if (
        l === 'india' ||
        l === 'pan india' ||
        l === 'all india' ||
        l === 'all over india' ||
        l === 'across india' ||
        l === 'anywhere in india' ||
        l === 'anywhere'
      ) {
        return false;
      }
      return true;
    });

  let explicitState: string | undefined;
  const uniqueCities: string[] = [];
  for (const seg of rawSegments) {
    const norm = seg.toLowerCase();
    if (INDIAN_STATE_NAMES.has(norm) && rawSegments.length > 1) {
      if (!explicitState) {
        explicitState = INDIAN_STATE_CANONICAL_MAP.get(norm);
      }
      continue;
    }
    if (!uniqueCities.some((c) => c.toLowerCase() === norm)) {
      uniqueCities.push(seg);
    }
  }

  const citiesToEmit = uniqueCities.slice(0, 5);
  if (citiesToEmit.length === 0) {
    citiesToEmit.push('Jaipur');
  }

  const places = citiesToEmit.map((city) => {
    const mappedState = CITY_TO_INDIAN_STATE[city.toLowerCase()];
    const state = mappedState || explicitState;
    const address: Record<string, string> = {
      '@type': 'PostalAddress',
      addressLocality: city,
      addressCountry: 'IN',
    };
    if (state) {
      address.addressRegion = state;
    }
    return {
      '@type': 'Place',
      address,
    };
  });

  return { places, isRemote, isPanIndia };
}

function parseBaseSalarySchema(
  rawSalary?: string
): Record<string, unknown> | undefined {
  const text = String(rawSalary || '').trim();
  if (!text) return undefined;
  const lower = text.toLowerCase();
  if (
    lower.includes('negotiable') ||
    lower.includes('as per') ||
    lower.includes('competitive') ||
    lower.includes('not disclosed')
  ) {
    return undefined;
  }

  // Strip thousand/lakh grouping commas (e.g., "1,20,000" -> "120000") using ES5-safe regex (no lookbehind)
  let normalizedDigits = text;
  while (/(\d),(\d)/.test(normalizedDigits)) {
    normalizedDigits = normalizedDigits.replace(/(\d),(\d)/g, '$1$2');
  }
  const matches = normalizedDigits.match(/\d+(?:\.\d+)?/g);
  if (!matches || matches.length === 0) return undefined;

  const numbers = matches
    .map((m) => Number(m))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (numbers.length === 0) return undefined;

  let multiplier = 1;
  let unitText = 'YEAR';

  if (lower.includes('lpa') || lower.includes('lakh') || lower.includes('lac')) {
    multiplier = 100000;
    unitText = 'YEAR';
  } else if (
    lower.includes('month') ||
    lower.includes('/mo') ||
    lower.includes('/m') ||
    lower.includes('p.m') ||
    lower.includes('p m') ||
    lower.includes('pm')
  ) {
    multiplier = lower.includes('k') ? 1000 : 1;
    unitText = 'MONTH';
  } else if (lower.includes('k')) {
    multiplier = 1000;
    unitText = numbers[0] <= 200 ? 'MONTH' : 'YEAR';
  } else if (numbers[0] < 100) {
    multiplier = 100000;
    unitText = 'YEAR';
  } else if (numbers[0] < 300000) {
    unitText = 'MONTH';
  }

  const minValue = Math.round(numbers[0] * multiplier);
  const maxValue =
    numbers.length > 1
      ? Math.round(Math.max(numbers[0], numbers[1]) * multiplier)
      : undefined;

  if (minValue <= 0) return undefined;

  return {
    '@type': 'MonetaryAmount',
    currency: 'INR',
    value: maxValue
      ? {
          '@type': 'QuantitativeValue',
          minValue,
          maxValue,
          unitText,
        }
      : {
          '@type': 'QuantitativeValue',
          value: minValue,
          unitText,
        },
  };
}

function escapeHtmlForSchema(raw: string): string {
  return String(raw || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function buildHtmlJobDescription(job: JobListing, cleanLocation: string): string {
  const baseDesc = (job.description || job.jobDescription || '').trim();
  const paragraphs = (
    baseDesc ||
    `${job.title} opening (${job.experience || 'Relevant Experience'}) in ${cleanLocation}.`
  )
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => `<p>${escapeHtmlForSchema(p).replace(/\n/g, '<br />')}</p>`);

  const bulletItems: string[] = [];
  if (job.designation && job.designation !== job.title) {
    bulletItems.push(`<li><strong>Designation:</strong> ${escapeHtmlForSchema(job.designation)}</li>`);
  }
  bulletItems.push(`<li><strong>Location:</strong> ${escapeHtmlForSchema(cleanLocation)}</li>`);
  if (job.qualification && job.qualification.trim()) {
    bulletItems.push(
      `<li><strong>Qualification:</strong> ${escapeHtmlForSchema(job.qualification.trim())}</li>`
    );
  }
  if (job.experience && job.experience.trim()) {
    bulletItems.push(
      `<li><strong>Experience Required:</strong> ${escapeHtmlForSchema(job.experience.trim())}</li>`
    );
  }
  if (job.salary && job.salary.trim()) {
    bulletItems.push(
      `<li><strong>Salary / CTC:</strong> ${escapeHtmlForSchema(job.salary.trim())}</li>`
    );
  }
  if (Array.isArray(job.skills) && job.skills.length > 0) {
    bulletItems.push(
      `<li><strong>Key Skills:</strong> ${escapeHtmlForSchema(job.skills.join(', '))}</li>`
    );
  }

  return [
    ...paragraphs,
    `<ul>${bulletItems.join('')}</ul>`,
    '<p><strong>100% Free Placement:</strong> No charges for candidates. Apply online directly through JobsNia.com.</p>',
    '<p>Posted by Vardhman Consultancy Services via JobsNia.com.</p>',
  ].join('');
}

function parseExperienceRequirements(
  rawExperience?: string
): Record<string, unknown> | undefined {
  const text = String(rawExperience || '').trim();
  if (!text) return undefined;
  const lower = text.toLowerCase();
  if (lower.includes('fresher') && !/[1-9]/.test(lower)) {
    return {
      '@type': 'OccupationalExperienceRequirements',
      monthsOfExperience: 0,
    };
  }
  const match = text.match(/\d+(?:\.\d+)?/);
  if (!match) return undefined;
  const val = Number(match[0]);
  if (!Number.isFinite(val) || val < 0) return undefined;
  const months = lower.includes('month') ? Math.round(val) : Math.round(val * 12);
  return {
    '@type': 'OccupationalExperienceRequirements',
    monthsOfExperience: months,
  };
}

function parseEducationRequirements(
  rawQualification?: string
): Record<string, unknown> | undefined {
  const text = String(rawQualification || '').trim();
  if (!text) return undefined;
  const lower = text.toLowerCase();

  let credentialCategory = '';
  if (
    /(m\.?\s*pharm|pharm\.?\s*d|m\.?\s*sc|m\.?\s*tech|m\.?\s*com|mba|md\b|ms\b|dnb|phd|pgdm|post\s*grad|chartered\s*accountant|\bca\b)/i.test(
      lower
    )
  ) {
    credentialCategory = 'postgraduate degree';
  } else if (
    /(b\.?\s*pharm|b\.?\s*sc|b\.?\s*tech|b\.?\s*e\b|bachelor|graduate|mbbs|bds|bams|bhms|bba|b\.?\s*com|bmlt|bott)/i.test(
      lower
    )
  ) {
    credentialCategory = 'bachelor degree';
  } else if (/(d\.?\s*pharm|diploma|gnm|anm|dmlt|drt|dot\b|associate)/i.test(lower)) {
    credentialCategory = 'associate degree';
  } else if (/(12th|10th|high\s*school|higher\s*secondary|gda\b)/i.test(lower)) {
    credentialCategory = 'high school';
  }

  if (!credentialCategory) return undefined;
  return {
    '@type': 'EducationalOccupationalCredential',
    credentialCategory,
  };
}

function inferJobIndustry(job: JobListing): string {
  const text = `${job.title} ${job.designation} ${job.qualification} ${job.skills.join(' ')} ${job.description}`.toLowerCase();
  if (/(doctor|mbbs|md |ms |dnb|cardiolog|oncolog|radiolog|patholog|surgeon|physician|bams|bhms|dentist)/.test(text)) {
    return 'Medical & Healthcare';
  }
  if (/(nurse|nursing|gnm|anm|hospital|icu|nic|picu|ot tech|paramedical|dmlt|bmlt|drt|x-ray|radiograph|medical coding|home care|patient care|gda|ward boy|nabh|pharmacist|physiotherap)/.test(text)) {
    return 'Hospital & Healthcare Services';
  }
  if (
    /(pharma|medical rep|\bmr\b|area sales|regional sales|zonal sales|national sales|sales officer|product manager|group product|brand manager|marketing manager|production officer|production manager|production chemist|plant manager|plant head|\bqc\b|\bqa\b|quality assurance|quality control|r&d|r and d|formulation|analytical development|analytical chemist|regulatory affairs|pharmacovigilance|drug safety|clinical research|clinical trial|medical advisor|medical affairs|packaging officer|warehouse officer|store officer|dispatch officer|purchase officer|supply chain|documentation officer|validation officer|microbiolog|biotech|gmp|b\.?\s*pharm|m\.?\s*pharm|pharm\.?\s*d|d\.?\s*pharm|b\.?\s*sc chemistry|m\.?\s*sc chemistry|b\.?\s*tech biotech)/i.test(
      text
    )
  ) {
    return 'Pharmaceuticals & Life Sciences';
  }
  return 'Executive Recruitment & Corporate';
}

export function buildJobPostingSchema(
  job: JobListing,
  allJobs?: readonly JobListing[]
): Record<string, unknown> {
  const datePosted = toIsoDateOrToday(job.createdAt || job.postedAt);
  const postedMs = Date.parse(datePosted);
  const fallbackExpiryMs = postedMs + 30 * 24 * 60 * 60 * 1000;
  const fallbackValidThroughDate = new Date(fallbackExpiryMs).toISOString().split('T')[0];

  const parsedLastDate =
    job.lastDateToApply && !Number.isNaN(Date.parse(job.lastDateToApply))
      ? new Date(Date.parse(job.lastDateToApply)).toISOString().split('T')[0]
      : '';
  const validThroughDate =
    parsedLastDate && Date.parse(parsedLastDate) >= postedMs
      ? parsedLastDate
      : fallbackValidThroughDate;
  const validThrough = `${validThroughDate}T23:59:59+05:30`;

  const cleanLocation = (job.location || 'Jaipur, Rajasthan').trim();
  const { places, isRemote, isPanIndia } = parseJobLocations(cleanLocation);
  const canonicalUrl = buildJobCanonicalUrl(job, allJobs);
  const openingsCount = Math.max(1, Number(job.openings ?? job.openingsCount ?? 1) || 1);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: buildHtmlJobDescription(job, cleanLocation),
    identifier: {
      '@type': 'PropertyValue',
      name: 'Jobsnia.com',
      value: job.id,
    },
    datePosted,
    validThrough,
    employmentType: mapEmploymentType(job.jobType),
    industry: inferJobIndustry(job),
    totalJobOpenings: openingsCount,
    directApply: true,
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Vardhman Consultancy Services',
      sameAs: 'https://www.vardhmanconsultancy.com/',
      logo: BRAND_LOGO_IMAGE,
      email: 'info@vardhmanconsultancy.com',
      parentOrganization: {
        '@type': 'Organization',
        name: 'Vardhman Consultancy Services',
        url: 'https://www.vardhmanconsultancy.com/',
      },
      address: {
        '@type': 'PostalAddress',
        addressLocality: 'Jaipur',
        addressRegion: 'Rajasthan',
        addressCountry: 'IN',
      },
    },
    jobLocation: places.length === 1 ? places[0] : places,
    url: canonicalUrl,
  };

  if (isRemote) {
    schema.jobLocationType = 'TELECOMMUTE';
  }
  if (isRemote || isPanIndia) {
    schema.applicantLocationRequirements = {
      '@type': 'Country',
      name: 'India',
    };
  }

  const baseSalary = parseBaseSalarySchema(job.salary);
  if (baseSalary) {
    schema.baseSalary = baseSalary;
  }

  if (Array.isArray(job.skills) && job.skills.length > 0) {
    schema.skills = job.skills.join(', ');
  }

  if (job.qualification && job.qualification.trim()) {
    schema.qualifications = job.qualification.trim();
    const eduReq = parseEducationRequirements(job.qualification);
    if (eduReq) {
      schema.educationRequirements = eduReq;
    }
  }

  const expReq = parseExperienceRequirements(job.experience);
  if (expReq) {
    schema.experienceRequirements = expReq;
  }

  return schema;
}

export function buildJobBreadcrumbSchema(
  job: JobListing,
  allJobs?: readonly JobListing[]
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_ORIGIN}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Search Jobs',
        item: `${SITE_ORIGIN}/search-jobs`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: job.title,
        item: buildJobCanonicalUrl(job, allJobs),
      },
    ],
  };
}

export function buildJobListSchema(
  jobs: readonly JobListing[],
  allJobs: readonly JobListing[] = jobs,
  listName = 'Verified Jobs in India — Jobsnia.com'
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: listName,
    numberOfItems: jobs.length,
    itemListElement: jobs.slice(0, 50).map((job, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: `${job.title} — ${job.location || 'India'}`,
      url: buildJobCanonicalUrl(job, allJobs),
    })),
  };
}

export const NOINDEX_PORTAL_PAGES = new Set<PortalPageView>([
  'dashboard',
  'employer-dashboard',
  'admin-dashboard',
  'congratulations',
  'login',
]);

const PAGE_BREADCRUMB_LABELS: Partial<Record<PortalPageView, string>> = {
  'search-jobs': 'Search Jobs in India',
  'about-us': 'About Us',
  'build-resume': 'Free Resume Builder',
  'interview-tips': 'Interview Tips',
  'vcs-insights': 'VCS Insights',
  'post-job': 'Post a Job',
  'refer-and-earn': 'Refer & Earn',
  'contact-us': 'Contact Us',
  'job-seeker-terms': 'Job Seeker Terms',
  'privacy-policy': 'Privacy Policy',
  'doctor-jobs-india': 'Doctor Jobs in India',
  'pharmaceutical-jobs-india': 'Pharmaceutical Jobs in India',
  'healthcare-jobs-india': 'Healthcare & Hospital Jobs in India',
  'hire-doctors-and-healthcare-staff': 'Hire Doctors & Healthcare Staff',
  'pharma-recruitment-and-executive-search': 'Pharma Recruitment & Executive Search',
  'doctor-jobs': 'Doctor Jobs in India',
  'nurse-jobs': 'Nurse & Hospital Jobs in India',
  'pharma-jobs': 'Pharma Jobs in India',
  'mr-jobs': 'MR Jobs in India',
  'fresher-jobs': 'Fresher Healthcare & Pharma Jobs',
  'jobs-in-jaipur': 'Jobs in Jaipur',
  'jobs-in-delhi': 'Jobs in Delhi NCR',
  'jobs-in-mumbai': 'Jobs in Mumbai',
  'jobs-in-bangalore': 'Jobs in Bangalore',
  'jobs-in-hyderabad': 'Jobs in Hyderabad',
  'jobs-in-pune': 'Jobs in Pune',
  'jobs-in-ahmedabad': 'Jobs in Ahmedabad',
  'jobs-in-lucknow': 'Jobs in Lucknow',
  'jobs-in-india': 'Jobs in India',
  'cardiologist-jobs-in-delhi': 'Cardiologist Jobs in Delhi',
  'mr-jobs-in-jaipur': 'MR Jobs in Jaipur',
  'pharma-jobs-in-mumbai': 'Pharma Jobs in Mumbai',
  'doctor-jobs-in-jaipur': 'Doctor Jobs in Jaipur',
  'nurse-jobs-in-delhi': 'Nurse Jobs in Delhi',
  'pharma-jobs-in-ahmedabad': 'Pharma Jobs in Ahmedabad',
  'hospital-jobs-in-hyderabad': 'Hospital Jobs in Hyderabad',
  'staff-nurse-jobs-in-jaipur': 'Staff Nurse Jobs in Jaipur',
};

export function buildPageBreadcrumbSchema(
  page: PortalPageView
): Record<string, unknown> | null {
  const label = PAGE_BREADCRUMB_LABELS[page];
  const cfg = PAGE_SEO_MAP[page];
  if (!label || !cfg || cfg.path === '/') return null;

  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: `${SITE_ORIGIN}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: label,
        item: `${SITE_ORIGIN}${cfg.path}`,
      },
    ],
  };
}
