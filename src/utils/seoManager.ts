import type { JobListing, PortalPageView } from '../types/portal';
import {
  buildSpecialtyFaqSchema,
  SPECIALTY_PAGES,
  SpecialtyPageId,
} from '../constants/specialtyLandingData';
import {
  BRAND_NAME,
  buildJobPath,
  buildJobPostingSchema,
  PAGE_SEO_MAP,
  SEO_ROBOTS_CONTENT,
  SITE_ORIGIN,
} from './jobSeo';

function upsertMetaTag(
  selector: string,
  attrName: 'name' | 'property',
  attrValue: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let el = document.head.querySelector<HTMLMetaElement>(selector);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonicalLink(href: string): void {
  if (typeof document === 'undefined') return;
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

export function updateSeoForRoute(options: {
  page: PortalPageView;
  selectedJob?: JobListing | null;
  approvedJobs?: JobListing[];
}): void {
  if (typeof document === 'undefined') return;
  const { page, selectedJob, approvedJobs = [] } = options;
  const baseConfig = PAGE_SEO_MAP[page] || PAGE_SEO_MAP.home;

  let title = baseConfig.title;
  let description = baseConfig.description;
  let canonicalPath = baseConfig.path;

  if (page === 'job-details' && selectedJob) {
    title = `${selectedJob.title} Job in ${selectedJob.location || 'India'} | Jobsnia.com`;
    description = `Apply free for ${selectedJob.title} (${selectedJob.experience || 'Open Experience'}, ${selectedJob.salary || 'Competitive Salary'}) in ${selectedJob.location || 'India'} on Jobsnia.com — Vardhman Consultancy Services.`;
    canonicalPath = buildJobPath(selectedJob, approvedJobs);
  }

  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  document.title = title;

  upsertCanonicalLink(canonicalUrl);
  upsertMetaTag('meta[name="description"]', 'name', 'description', description);
  upsertMetaTag('meta[name="robots"]', 'name', 'robots', SEO_ROBOTS_CONTENT);
  upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', BRAND_NAME);
  upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);

  // Inject Schema.org JobPosting or FAQPage structured data
  const existingScript = document.getElementById('jobsnia-dynamic-jsonld');

  if (page === 'job-details' && selectedJob) {
    const schema = buildJobPostingSchema(selectedJob, approvedJobs);
    const scriptEl = existingScript || document.createElement('script');
    scriptEl.id = 'jobsnia-dynamic-jsonld';
    scriptEl.setAttribute('type', 'application/ld+json');
    scriptEl.textContent = JSON.stringify(schema);
    if (!existingScript) {
      document.head.appendChild(scriptEl);
    }
  } else if (page in SPECIALTY_PAGES) {
    const schema = buildSpecialtyFaqSchema(page as SpecialtyPageId);
    const scriptEl = existingScript || document.createElement('script');
    scriptEl.id = 'jobsnia-dynamic-jsonld';
    scriptEl.setAttribute('type', 'application/ld+json');
    scriptEl.textContent = JSON.stringify(schema);
    if (!existingScript) {
      document.head.appendChild(scriptEl);
    }
  } else if (existingScript) {
    existingScript.remove();
  }
}
