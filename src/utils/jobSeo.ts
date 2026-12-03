import type { JobListing, PortalPageView } from '../types/portal';

export const SITE_ORIGIN = 'https://www.jobsnia.com';
export const BRAND_NAME = 'Jobsnia.com — Vardhman Consultancy Services';
export const DEFAULT_SOCIAL_IMAGE = `${SITE_ORIGIN}/assets/aistudio/JobsNia._com_Vardhman_Consulting_86d1bef6.jpg`;
export const BRAND_LOGO_IMAGE = `${SITE_ORIGIN}/assets/aistudio/IMG-20261121-WA1566_67b18474.jpg`;
export const SEO_ROBOTS_CONTENT =
  'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1';

export const HOMEPAGE_SEO_TITLE =
  'Jobsnia.com - Pharma, Hospital, Doctor, Nurse & Healthcare Jobs in India';
export const HOMEPAGE_SEO_DESCRIPTION =
  'Find verified Pharma, Hospital, Doctor, Nurse, Paramedical, IT & Non-IT jobs in India. Post jobs and hire talent with Jobsnia by Vardhman Consultancy Services, Est. 2012.';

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
  if (raw) {
    const parsed = Date.parse(raw);
    if (!Number.isNaN(parsed)) {
      return new Date(parsed).toISOString().split('T')[0];
    }
  }
  return new Date().toISOString().split('T')[0];
}

function mapEmploymentType(jobType?: string): string {
  const normalized = String(jobType || '').toLowerCase();
  if (normalized.includes('part')) return 'PART_TIME';
  if (normalized.includes('contract')) return 'CONTRACTOR';
  if (normalized.includes('intern')) return 'INTERN';
  if (normalized.includes('temp')) return 'TEMPORARY';
  return 'FULL_TIME';
}

function parseJobLocations(rawLocation?: string): {
  places: Array<Record<string, unknown>>;
  isRemote: boolean;
} {
  const cleanLocation = String(rawLocation || 'Jaipur, Rajasthan').trim();
  const lower = cleanLocation.toLowerCase();
  const isRemote =
    lower.includes('remote') ||
    lower.includes('work from home') ||
    lower.includes('wfh');

  const rawSegments = cleanLocation
    .split(/[,|/;]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const uniqueCities: string[] = [];
  for (const seg of rawSegments) {
    const norm = seg.toLowerCase();
    if (!uniqueCities.some((c) => c.toLowerCase() === norm)) {
      uniqueCities.push(seg);
    }
  }

  const citiesToEmit = uniqueCities.slice(0, 5);
  if (citiesToEmit.length === 0) {
    citiesToEmit.push('Jaipur');
  }

  const places = citiesToEmit.map((city) => ({
    '@type': 'Place',
    address: {
      '@type': 'PostalAddress',
      addressLocality: city,
      addressRegion: 'India',
      addressCountry: 'IN',
    },
  }));

  return { places, isRemote };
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

  const matches = text.match(/\d+(?:[.,]\d+)?/g);
  if (!matches || matches.length === 0) return undefined;

  const numbers = matches
    .map((m) => Number(m.replace(/,/g, '')))
    .filter((n) => Number.isFinite(n) && n > 0);
  if (numbers.length === 0) return undefined;

  let multiplier = 1;
  let unitText = 'YEAR';

  if (lower.includes('lpa') || lower.includes('lakh') || lower.includes('lac')) {
    multiplier = 100000;
    unitText = 'YEAR';
  } else if (
    lower.includes('month') ||
    lower.includes('/m') ||
    lower.includes('p.m') ||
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

export function buildJobPostingSchema(
  job: JobListing,
  allJobs?: readonly JobListing[]
): Record<string, unknown> {
  const datePosted = toIsoDateOrToday(job.createdAt || job.postedAt);
  const postedMs = Date.parse(datePosted);
  const fallbackExpiryMs = Math.max(postedMs, Date.now()) + 60 * 24 * 60 * 60 * 1000;
  const fallbackValidThrough = new Date(fallbackExpiryMs).toISOString().split('T')[0];

  const parsedLastDate =
    job.lastDateToApply && !Number.isNaN(Date.parse(job.lastDateToApply))
      ? toIsoDateOrToday(job.lastDateToApply)
      : '';
  const validThrough =
    parsedLastDate && Date.parse(parsedLastDate) >= postedMs
      ? parsedLastDate
      : fallbackValidThrough;

  const cleanLocation = (job.location || 'Jaipur, Rajasthan').trim();
  const { places, isRemote } = parseJobLocations(cleanLocation);
  const canonicalUrl = buildJobCanonicalUrl(job, allJobs);

  const baseDesc = (job.description || job.jobDescription || '').trim();
  const detailParts = [
    baseDesc ||
      `${job.title} opening (${job.experience || 'Relevant Experience'}) in ${cleanLocation}.`,
    job.qualification ? `Qualification: ${job.qualification}` : '',
    job.experience ? `Experience Required: ${job.experience}` : '',
    job.salary ? `Salary / CTC: ${job.salary}` : '',
    Array.isArray(job.skills) && job.skills.length > 0
      ? `Key Skills: ${job.skills.join(', ')}`
      : '',
    'Apply 100% free online through Jobsnia.com — Vardhman Consultancy Services (Est. 2012).',
  ].filter(Boolean);

  const schema: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'JobPosting',
    title: job.title,
    description: detailParts.join('\n\n'),
    identifier: {
      '@type': 'PropertyValue',
      name: 'Jobsnia.com',
      value: job.id,
    },
    datePosted,
    validThrough,
    employmentType: mapEmploymentType(job.jobType),
    directApply: true,
    hiringOrganization: {
      '@type': 'Organization',
      name: 'Vardhman Consultancy Services (Jobsnia.com)',
      sameAs: SITE_ORIGIN,
      logo: BRAND_LOGO_IMAGE,
    },
    jobLocation: places.length === 1 ? places[0] : places,
    url: canonicalUrl,
  };

  if (isRemote) {
    schema.jobLocationType = 'TELECOMMUTE';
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
  }

  if (job.experience && job.experience.trim()) {
    schema.experienceRequirements = job.experience.trim();
  }

  return schema;
}
