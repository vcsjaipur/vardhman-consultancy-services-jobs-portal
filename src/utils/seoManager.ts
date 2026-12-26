import type { JobListing, PortalPageView } from '../types/portal';
import {
  buildSpecialtyFaqSchema,
  filterJobsForSpecialtyPage,
  SPECIALTY_PAGES,
  SpecialtyPageId,
} from '../constants/specialtyLandingData';
import {
  buildSeoHubFaqSchema,
  filterJobsForSeoHub,
  isSeoHubPageId,
  SEO_HUB_PAGES,
} from '../constants/seoHubPagesData';
import {
  BRAND_NAME,
  buildJobBreadcrumbSchema,
  buildJobListSchema,
  buildJobPath,
  buildJobPostingSchema,
  buildPageBreadcrumbSchema,
  NOINDEX_PORTAL_PAGES,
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

function stripContext(node: Record<string, unknown>): Record<string, unknown> {
  const { ['@context']: _ignored, ...rest } = node;
  return rest;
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
  let robotsContent = NOINDEX_PORTAL_PAGES.has(page)
    ? 'noindex, nofollow'
    : SEO_ROBOTS_CONTENT;

  if (page === 'job-details') {
    if (selectedJob) {
      title = `${selectedJob.title} Job in ${selectedJob.location || 'India'} | Jobsnia.com`;
      description = `Apply free for ${selectedJob.title} (${selectedJob.experience || 'Open Experience'}, ${selectedJob.salary || 'Competitive Salary'}) in ${selectedJob.location || 'India'} on Jobsnia.com — Vardhman Consultancy Services.`;
      canonicalPath = buildJobPath(selectedJob, approvedJobs);
    } else if (approvedJobs.length > 0) {
      title = 'Job Closed or Not Available | Jobsnia.com';
      description =
        'This job opening is closed or no longer available. Explore active doctor, pharmaceutical, healthcare, and corporate jobs across India on Jobsnia.com.';
      robotsContent = 'noindex, follow';
    }
  }

  const canonicalUrl = `${SITE_ORIGIN}${canonicalPath}`;
  document.title = title;

  upsertCanonicalLink(canonicalUrl);
  upsertMetaTag('meta[name="description"]', 'name', 'description', description);
  upsertMetaTag('meta[name="robots"]', 'name', 'robots', robotsContent);
  upsertMetaTag('meta[property="og:title"]', 'property', 'og:title', title);
  upsertMetaTag('meta[property="og:description"]', 'property', 'og:description', description);
  upsertMetaTag('meta[property="og:url"]', 'property', 'og:url', canonicalUrl);
  upsertMetaTag('meta[property="og:site_name"]', 'property', 'og:site_name', BRAND_NAME);
  upsertMetaTag('meta[name="twitter:title"]', 'name', 'twitter:title', title);
  upsertMetaTag('meta[name="twitter:description"]', 'name', 'twitter:description', description);

  let schemaPayload: Record<string, unknown> | null = null;
  const pageBreadcrumb = buildPageBreadcrumbSchema(page);

  if (page === 'job-details' && selectedJob) {
    schemaPayload = {
      '@context': 'https://schema.org',
      '@graph': [
        stripContext(buildJobPostingSchema(selectedJob, approvedJobs)),
        stripContext(buildJobBreadcrumbSchema(selectedJob, approvedJobs)),
      ],
    };
  } else if (page in SPECIALTY_PAGES) {
    const specialtyId = page as SpecialtyPageId;
    const nodes: Array<Record<string, unknown>> = [
      stripContext(buildSpecialtyFaqSchema(specialtyId)),
    ];
    if (
      specialtyId === 'doctor-jobs-india' ||
      specialtyId === 'pharmaceutical-jobs-india' ||
      specialtyId === 'healthcare-jobs-india'
    ) {
      const matchedJobs = filterJobsForSpecialtyPage(approvedJobs, specialtyId);
      if (matchedJobs.length > 0) {
        nodes.push(
          stripContext(
            buildJobListSchema(matchedJobs, approvedJobs, SPECIALTY_PAGES[specialtyId].h1)
          )
        );
      }
    }
    if (pageBreadcrumb) {
      nodes.push(stripContext(pageBreadcrumb));
    }
    schemaPayload = {
      '@context': 'https://schema.org',
      '@graph': nodes,
    };
  } else if (isSeoHubPageId(page)) {
    const hubCfg = SEO_HUB_PAGES[page];
    const nodes: Array<Record<string, unknown>> = [
      stripContext(buildSeoHubFaqSchema(page)),
    ];
    const matchedJobs = filterJobsForSeoHub(approvedJobs, page);
    if (matchedJobs.length > 0) {
      nodes.push(stripContext(buildJobListSchema(matchedJobs, approvedJobs, hubCfg.h1)));
    }
    if (hubCfg.parentCategoryId && hubCfg.parentCategoryId in SEO_HUB_PAGES) {
      const parentCfg = SEO_HUB_PAGES[hubCfg.parentCategoryId];
      nodes.push({
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_ORIGIN}/` },
          {
            '@type': 'ListItem',
            position: 2,
            name: parentCfg.label,
            item: `${SITE_ORIGIN}${parentCfg.path}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: hubCfg.label,
            item: `${SITE_ORIGIN}${hubCfg.path}`,
          },
        ],
      });
    } else if (pageBreadcrumb) {
      nodes.push(stripContext(pageBreadcrumb));
    }
    schemaPayload = {
      '@context': 'https://schema.org',
      '@graph': nodes,
    };
  } else if (page === 'search-jobs') {
    const nodes: Array<Record<string, unknown>> = [];
    if (approvedJobs.length > 0) {
      nodes.push(
        stripContext(
          buildJobListSchema(
            approvedJobs,
            approvedJobs,
            'Verified Jobs Across India — Jobsnia.com'
          )
        )
      );
    }
    if (pageBreadcrumb) {
      nodes.push(stripContext(pageBreadcrumb));
    }
    if (nodes.length > 0) {
      schemaPayload = {
        '@context': 'https://schema.org',
        '@graph': nodes,
      };
    }
  } else if (pageBreadcrumb) {
    schemaPayload = pageBreadcrumb;
  }

  const existingScript = document.getElementById('jobsnia-dynamic-jsonld');
  if (schemaPayload) {
    const scriptEl = existingScript || document.createElement('script');
    scriptEl.id = 'jobsnia-dynamic-jsonld';
    scriptEl.setAttribute('type', 'application/ld+json');
    scriptEl.textContent = JSON.stringify(schemaPayload);
    if (!existingScript) {
      document.head.appendChild(scriptEl);
    }
  } else if (existingScript) {
    existingScript.remove();
  }
}
