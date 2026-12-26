import { ArrowRight, Briefcase, Building2, CheckCircle2, HelpCircle, IndianRupee, MapPin } from 'lucide-react';
import {
  filterJobsForSeoHub,
  SEO_HUB_PAGES,
  type SeoHubPageId,
} from '../constants/seoHubPagesData';
import type { JobListing } from '../types/portal';
import { buildJobPath } from '../utils/jobSeo';

interface SeoHubPageProps {
  pageId: SeoHubPageId;
  jobs: JobListing[];
  onNavigateHome: () => void;
  onNavigateSearchJobs: () => void;
  onNavigateHub: (pageId: SeoHubPageId) => void;
  onOpenJob: (job: JobListing) => void;
  onNavigatePostJob: () => void;
}

const CATEGORY_LINKS: SeoHubPageId[] = [
  'doctor-jobs',
  'nurse-jobs',
  'pharma-jobs',
  'mr-jobs',
  'fresher-jobs',
];

const CITY_LINKS: SeoHubPageId[] = [
  'jobs-in-jaipur',
  'jobs-in-delhi',
  'jobs-in-mumbai',
  'jobs-in-bangalore',
  'jobs-in-hyderabad',
  'jobs-in-pune',
  'jobs-in-ahmedabad',
  'jobs-in-lucknow',
  'jobs-in-india',
];

const COMBO_LINKS: SeoHubPageId[] = [
  'cardiologist-jobs-in-delhi',
  'mr-jobs-in-jaipur',
  'doctor-jobs-in-jaipur',
  'staff-nurse-jobs-in-jaipur',
  'nurse-jobs-in-delhi',
  'pharma-jobs-in-mumbai',
  'pharma-jobs-in-ahmedabad',
  'hospital-jobs-in-hyderabad',
];

export function SeoHubPage({
  pageId,
  jobs,
  onNavigateHome,
  onNavigateSearchJobs,
  onNavigateHub,
  onOpenJob,
  onNavigatePostJob,
}: SeoHubPageProps) {
  const cfg = SEO_HUB_PAGES[pageId];
  const matchedJobs = filterJobsForSeoHub(jobs, pageId);
  const displayJobs = matchedJobs.length > 0 ? matchedJobs : jobs.slice(0, 6);
  const parentCfg = cfg.parentCategoryId ? SEO_HUB_PAGES[cfg.parentCategoryId] : null;

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-5rem)] border-b border-slate-200">
      {/* Hero with Single H1 & AEO/GEO Direct Answer */}
      <section className="bg-gradient-to-br from-[#041C3F] via-[#062856] to-[#083B7E] text-white border-b-2 border-[#D4AF37]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <nav aria-label="Breadcrumb" className="text-xs text-slate-300 flex flex-wrap items-center gap-1.5 mb-4">
            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="hover:text-[#F6D574] transition-colors"
            >
              Home
            </a>
            <span aria-hidden="true">/</span>
            {parentCfg && (
              <>
                <a
                  href={parentCfg.path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHub(parentCfg.id);
                  }}
                  className="hover:text-[#F6D574] transition-colors"
                >
                  {parentCfg.label}
                </a>
                <span aria-hidden="true">/</span>
              </>
            )}
            <span className="text-[#F6D574] font-semibold">{cfg.label}</span>
          </nav>

          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F6D574]">
            {cfg.badge}
          </p>
          <h1 className="mt-2 font-display text-2xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight max-w-4xl">
            {cfg.h1}
          </h1>

          {/* AEO / GEO 40-50 word Direct Answer Box for AI Search */}
          <div className="mt-5 max-w-4xl rounded-xl bg-white/10 border border-[#D4AF37]/50 p-4 sm:p-5">
            <p className="text-sm sm:text-base text-white leading-relaxed font-medium">
              {cfg.aeoAnswer}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <a
              href="/search-jobs"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSearchJobs();
              }}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#C39E27] text-[#041C3F] font-bold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <span>Browse All Verified Jobs</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </a>
            <a
              href="/post-job"
              onClick={(e) => {
                e.preventDefault();
                onNavigatePostJob();
              }}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-sm inline-flex items-center gap-2 transition-colors"
            >
              <Building2 className="w-4 h-4 text-[#F6D574]" aria-hidden="true" />
              <span>Hire via VCS</span>
            </a>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        {/* Live Matching Job Listings */}
        <section aria-labelledby="hub-jobs-heading">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-5">
            <div>
              <h2 id="hub-jobs-heading" className="font-display text-xl sm:text-2xl font-bold text-[#062856]">
                {matchedJobs.length > 0
                  ? `Active ${cfg.label} Openings (${matchedJobs.length})`
                  : `Latest Verified Jobs on JobsNia.com`}
              </h2>
              <p className="text-sm text-slate-600 mt-1">
                {matchedJobs.length > 0
                  ? 'No charges for candidates. Posted by Vardhman Consultancy Services via JobsNia.com.'
                  : 'No exact match is open right now—browse these latest verified opportunities or register free for alerts.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {displayJobs.slice(0, 9).map((job) => {
              const href = buildJobPath(job, jobs);
              return (
                <article
                  key={job.id}
                  className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs hover:shadow-md hover:border-[#062856]/40 transition-all flex flex-col justify-between gap-4"
                >
                  <div>
                    <h3 className="font-display text-base font-bold text-[#062856] leading-snug">
                      <a
                        href={href}
                        onClick={(e) => {
                          e.preventDefault();
                          onOpenJob(job);
                        }}
                        className="hover:text-[#9A6F04] transition-colors"
                      >
                        {job.title}
                      </a>
                    </h3>
                    <div className="mt-2.5 space-y-1.5 text-xs text-slate-600">
                      <p className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#9A6F04] shrink-0" aria-hidden="true" />
                        <span>{job.location || 'Pan India'}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <Briefcase className="w-3.5 h-3.5 text-[#062856] shrink-0" aria-hidden="true" />
                        <span>{job.experience || 'Open Experience'}</span>
                      </p>
                      <p className="flex items-center gap-1.5">
                        <IndianRupee className="w-3.5 h-3.5 text-[#0A8E43] shrink-0" aria-hidden="true" />
                        <span>{job.salary || 'Competitive Salary'}</span>
                      </p>
                    </div>
                  </div>
                  <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
                    <span className="text-slate-500 truncate">Vardhman Consultancy Services</span>
                    <a
                      href={href}
                      onClick={(e) => {
                        e.preventDefault();
                        onOpenJob(job);
                      }}
                      className="font-bold text-[#062856] hover:text-[#9A6F04] whitespace-nowrap"
                    >
                      View &amp; Apply →
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Rich SEO Career Guide */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm space-y-5">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#062856]">
            Career Guide: {cfg.label} — Vardhman Consultancy Services
          </h2>
          <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
            {cfg.overviewParagraphs.map((para, idx) => (
              <p key={idx}>{para}</p>
            ))}
          </div>
          <p className="text-sm font-semibold text-[#065F2C]">
            No charges for candidates. Posted by Vardhman Consultancy Services via JobsNia.com.
          </p>
        </section>

        {/* Salary Ranges */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#062856] mb-4">
            Typical Salary Ranges in India
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm border-collapse">
              <thead>
                <tr className="border-b-2 border-[#062856]/15 text-[#062856]">
                  <th className="py-2.5 pr-4 font-bold">Role / Specialization</th>
                  <th className="py-2.5 pr-4 font-bold">Typical Salary (INR)</th>
                  <th className="py-2.5 font-bold">Qualification</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {cfg.salaryBands.map((row) => (
                  <tr key={row.role}>
                    <td className="py-3 pr-4 font-semibold text-[#062856]">{row.role}</td>
                    <td className="py-3 pr-4">{row.range}</td>
                    <td className="py-3">{row.qualification}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Branches & Qualifications Covered */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
            <h2 className="font-display text-lg sm:text-xl font-bold text-[#062856] mb-3">
              Positions &amp; Branches Covered
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm text-slate-700">
              {cfg.branchesCovered.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#0A8E43] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#062856] mb-3">
                Eligible Qualifications
              </h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                {cfg.qualificationsCovered.join(' · ')}
              </p>
            </div>
            <div>
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#062856] mb-3">
                How to Apply Free
              </h2>
              <ol className="list-decimal list-inside space-y-2 text-sm text-slate-700 leading-relaxed">
                {cfg.howToApplySteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            </div>
          </section>
        </div>

        {/* FAQs */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-sm">
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#062856] flex items-center gap-2 mb-5">
            <HelpCircle className="w-5 h-5 text-[#9A6F04]" aria-hidden="true" />
            <span>Frequently Asked Questions</span>
          </h2>
          <div className="space-y-4">
            {cfg.faqs.map((faq) => (
              <div key={faq.question} className="border-b border-slate-100 pb-4 last:border-b-0 last:pb-0">
                <h3 className="font-display text-sm sm:text-base font-bold text-[#062856]">
                  {faq.question}
                </h3>
                <p className="mt-1.5 text-sm text-slate-700 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Internal Linking Matrix: Homepage > Category > Location > Combos */}
        <section className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4 text-sm">
          <h2 className="font-display text-lg font-bold text-[#062856]">
            Explore More Healthcare &amp; Pharma Jobs
          </h2>
          <div className="space-y-2">
            <p className="font-semibold text-[#9A6F04] text-xs uppercase tracking-wider">Categories</p>
            <div className="flex flex-wrap gap-2">
              {CATEGORY_LINKS.map((id) => (
                <a
                  key={id}
                  href={SEO_HUB_PAGES[id].path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHub(id);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[#062856] hover:border-[#062856] text-xs font-semibold transition-colors"
                >
                  {SEO_HUB_PAGES[id].label}
                </a>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-[#9A6F04] text-xs uppercase tracking-wider">Locations</p>
            <div className="flex flex-wrap gap-2">
              {CITY_LINKS.map((id) => (
                <a
                  key={id}
                  href={SEO_HUB_PAGES[id].path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHub(id);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[#062856] hover:border-[#062856] text-xs font-semibold transition-colors"
                >
                  {SEO_HUB_PAGES[id].label}
                </a>
              ))}
            </div>
          </div>
          <div className="space-y-2">
            <p className="font-semibold text-[#9A6F04] text-xs uppercase tracking-wider">Popular Searches</p>
            <div className="flex flex-wrap gap-2">
              {COMBO_LINKS.map((id) => (
                <a
                  key={id}
                  href={SEO_HUB_PAGES[id].path}
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigateHub(id);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-[#062856] hover:border-[#062856] text-xs font-semibold transition-colors"
                >
                  {SEO_HUB_PAGES[id].label}
                </a>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
