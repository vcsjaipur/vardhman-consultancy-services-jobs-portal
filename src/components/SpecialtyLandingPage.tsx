import { FormEvent, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  FileUp,
  HelpCircle,
  IndianRupee,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  PlusCircle,
  Search,
  Send,
  ShieldCheck,
  User,
} from 'lucide-react';
import {
  filterJobsForSpecialtyPage,
  SPECIALTY_PAGES,
  SpecialtyPageId,
} from '../constants/specialtyLandingData';
import { submitClientQueryToOpsPortal } from '../lib/opsPortalBridge';
import { CandidateProfile, JobListing, PortalModalType } from '../types/portal';
import { submitContactInquiry } from '../utils/candidateApi';
import {
  buildJobShareUrl,
  maskCompanyName,
  OFFICIAL_EMAIL,
  toFriendlyPortalError,
} from '../utils/jobHelpers';
import { buildJobPath } from '../utils/jobSeo';
import { submitClientQueryToSharedPortal } from '../utils/sharedPortalFirestore';
import { computeSmartMatch } from '../utils/smartMatch';
import { JobCardSkeleton } from './SkeletonLoaders';
import { SocialShareMenu } from './SocialShareMenu';

interface SpecialtyLandingPageProps {
  pageId: SpecialtyPageId;
  jobs: JobListing[];
  isLoadingJobs?: boolean;
  candidate?: CandidateProfile | null;
  savedJobIds?: string[];
  onToggleSaveJob?: (jobId: string) => void;
  onSelectJob: (jobId: string) => void;
  onApplyJob: (job: JobListing) => void;
  onFilterByKeyword: (keyword: string) => void;
  onNavigateSearchJobs: () => void;
  onPostJobAction: () => void;
  onEmployerLogin: () => void;
  onOpenModal: (modal: PortalModalType) => void;
  onBackHome: () => void;
}

export function SpecialtyLandingPage({
  pageId,
  jobs,
  isLoadingJobs = false,
  candidate = null,
  savedJobIds = [],
  onToggleSaveJob,
  onSelectJob,
  onApplyJob,
  onFilterByKeyword,
  onNavigateSearchJobs,
  onPostJobAction,
  onEmployerLogin,
  onOpenModal,
  onBackHome,
}: SpecialtyLandingPageProps) {
  const config = SPECIALTY_PAGES[pageId];

  const matchingJobs = useMemo(() => {
    if (
      pageId === 'doctor-jobs-india' ||
      pageId === 'pharmaceutical-jobs-india' ||
      pageId === 'healthcare-jobs-india'
    ) {
      return filterJobsForSpecialtyPage(jobs, pageId);
    }
    return [];
  }, [jobs, pageId]);

  const [contactName, setContactName] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactEmail, setContactEmail] = useState('');
  const [contactCompany, setContactCompany] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactError, setContactError] = useState('');
  const [isSubmittingContact, setIsSubmittingContact] = useState(false);
  const [submittedByName, setSubmittedByName] = useState<string | null>(null);

  const handleEmployerInquirySubmit = async (e: FormEvent) => {
    e.preventDefault();
    setContactError('');

    if (!contactName.trim()) {
      setContactError('Please enter your full name.');
      return;
    }
    if (contactPhone.replace(/\D/g, '').length < 10) {
      setContactError('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (contactEmail.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactEmail.trim())) {
      setContactError('Please enter a valid email address.');
      return;
    }
    if (!contactMessage.trim()) {
      setContactError('Please share the roles or hiring requirements you need.');
      return;
    }

    setIsSubmittingContact(true);
    try {
      const subjectLabel = config.defaultInquirySubject || 'Employer Hiring Requirement';
      const composedMessage = [
        `[${subjectLabel}]`,
        contactMessage.trim(),
        contactCompany.trim() ? `Organization: ${contactCompany.trim()}` : '',
        contactEmail.trim() ? `Email: ${contactEmail.trim()}` : '',
      ]
        .filter(Boolean)
        .join('\n');

      await submitClientQueryToSharedPortal({
        name: contactName.trim(),
        phone: contactPhone.trim(),
        message: composedMessage,
      });

      await submitClientQueryToOpsPortal({
        companyName: contactCompany.trim() || subjectLabel,
        contactPerson: contactName.trim(),
        mobile: contactPhone.trim(),
        email: contactEmail.trim() || undefined,
        positionRequired: subjectLabel,
        message: contactMessage.trim(),
      }).catch(() => null);

      void submitContactInquiry({
        name: contactName.trim(),
        email: contactEmail.trim() || undefined,
        phone: contactPhone.trim(),
        companyName: contactCompany.trim() || undefined,
        message: `[${subjectLabel}] ${contactMessage.trim()}`,
      }).catch(() => null);

      setSubmittedByName(contactName.trim());
      setContactName('');
      setContactPhone('');
      setContactEmail('');
      setContactCompany('');
      setContactMessage('');
    } catch (err) {
      setContactError(
        toFriendlyPortalError(err, 'Something went wrong, please try again.')
      );
    } finally {
      setIsSubmittingContact(false);
    }
  };

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-5rem)] border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
        <div>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 min-h-[42px] px-4 rounded-xl bg-white border border-slate-200 shadow-xs text-sm font-semibold text-[#062856] hover:border-[#062856] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>
        </div>

        {/* Hero Section with Single Page H1 */}
        <section className="bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-br from-[#041C3F] via-[#062856] to-[#083B7E] px-6 sm:px-10 py-8 sm:py-10 text-white border-b-2 border-[#D4AF37]">
            <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F6D574]">
              {config.heroBadge}
            </p>
            <h1 className="mt-2 font-display text-2xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight">
              {config.h1}
            </h1>
            <p className="mt-2.5 text-sm sm:text-base text-slate-200 leading-relaxed max-w-4xl">
              {config.heroSubtitle}
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#0A8E43]/20 border border-[#0A8E43]/50 text-xs sm:text-sm font-bold text-white">
                <ShieldCheck className="w-4 h-4 text-[#7CF0A8] shrink-0" aria-hidden="true" />
                <span>No charges for candidates · Pan-India Services · Since 2012</span>
              </span>

              {config.audience === 'candidate' ? (
                <>
                  <button
                    type="button"
                    onClick={() => onOpenModal('upload-resume')}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#C39E27] text-[#041C3F] font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                  >
                    <FileUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Submit Resume Free</span>
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateSearchJobs}
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                  >
                    <Search className="w-4 h-4 text-[#F6D574] shrink-0" aria-hidden="true" />
                    <span>Search All Jobs</span>
                  </button>
                </>
              ) : (
                <>
                  {candidate?.role !== 'candidate' && (
                    <button
                      type="button"
                      onClick={onPostJobAction}
                      className="min-h-[42px] px-5 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#C39E27] text-[#041C3F] font-bold text-xs sm:text-sm inline-flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      <PlusCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Post A Job</span>
                    </button>
                  )}
                  <a
                    href="#employer-contact-section"
                    className="min-h-[42px] px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/25 text-white font-semibold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
                  >
                    <MessageSquare className="w-4 h-4 text-[#F6D574] shrink-0" aria-hidden="true" />
                    <span>Share Hiring Requirement</span>
                  </a>
                </>
              )}
            </div>
          </div>

          {/* 300-Word Overview Content */}
          <div className="p-6 sm:p-10 space-y-4">
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#062856]">
              {config.overviewHeading}
            </h2>
            <div className="space-y-4 text-sm sm:text-base text-slate-700 leading-relaxed">
              {config.overviewParagraphs.map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
            <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs sm:text-sm font-semibold text-[#062856]">
              <span className="inline-flex items-center gap-1.5">
                <BadgeCheck className="w-4 h-4 text-[#0A8E43]" aria-hidden="true" />
                <span>Based in Jaipur · Established 2012 · Working All Over India</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#9A6F04]" aria-hidden="true" />
                <span>Serving Both Clients &amp; Job Seekers · No Charges for Candidates</span>
              </span>
            </div>
          </div>
        </section>

        {/* Candidate Pages: Existing Verified Job Listings */}
        {config.audience === 'candidate' && (
          <section className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
              <div>
                <p className="text-xs font-bold tracking-wider uppercase text-[#9A6F04]">
                  Verified Openings · No Charges for Candidates
                </p>
                <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#062856]">
                  {config.jobsSectionHeading}
                </h2>
                {config.jobsSectionSubheading && (
                  <p className="mt-1.5 text-sm text-slate-600">
                    {config.jobsSectionSubheading}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={onNavigateSearchJobs}
                className="min-h-[40px] px-4 py-2 rounded-xl border border-[#062856]/30 hover:border-[#062856] text-[#062856] text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Browse All Verified Jobs</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            {isLoadingJobs && jobs.length === 0 ? (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array.from({ length: 3 }).map((_, idx) => (
                  <JobCardSkeleton key={idx} />
                ))}
              </div>
            ) : matchingJobs.length === 0 ? (
              <div className="mt-6 bg-slate-50 border border-slate-200 rounded-2xl px-6 py-10 text-center">
                <div className="w-12 h-12 mx-auto rounded-xl bg-[#062856] text-[#F6D574] flex items-center justify-center">
                  <Briefcase className="w-6 h-6" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-bold text-[#062856]">
                  Submit Your CV for Upcoming Openings
                </h3>
                <p className="mt-2 text-sm text-slate-600 max-w-xl mx-auto leading-relaxed">
                  {config.jobsEmptyHint}
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => onOpenModal('upload-resume')}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#C39E27] text-[#041C3F] text-sm font-bold transition-colors cursor-pointer"
                  >
                    Submit Resume Free
                  </button>
                  <button
                    type="button"
                    onClick={onNavigateSearchJobs}
                    className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#062856] hover:bg-[#041C3F] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    View All Verified Jobs
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {matchingJobs.map((job) => {
                  const isSaved = savedJobIds.includes(job.id);
                  const orgLabel = maskCompanyName(job.company, job.companyMasked);
                  const smartMatch = computeSmartMatch(job, candidate);
                  const jobPath = buildJobPath(job, jobs);
                  const shareUrl = buildJobShareUrl(job, jobs);
                  const shareText = `${job.title} (${job.location} · ${job.salary}) via Vardhman Consultancy Services`;

                  return (
                    <article
                      key={job.id}
                      role="button"
                      tabIndex={0}
                      onClick={() => onSelectJob(job.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onSelectJob(job.id);
                        }
                      }}
                      aria-label={`View details for ${job.title} in ${job.location}`}
                      className="group bg-white border border-slate-200 hover:border-[#062856] rounded-2xl shadow-xs hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200 p-5 sm:p-6 flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#062856]"
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 space-y-1">
                            <p className="text-xs font-semibold text-[#9A6F04] flex items-center gap-1.5 min-w-0">
                              <Building2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              <span className="truncate">{orgLabel}</span>
                            </p>
                            {smartMatch && (
                              <span
                                className={`inline-flex items-center px-2 py-0.5 rounded-md text-[11px] font-bold tabular-nums ${
                                  smartMatch.score >= 80
                                    ? 'bg-[#0A8E43]/15 text-[#0A8E43]'
                                    : 'bg-[#062856]/10 text-[#062856]'
                                }`}
                              >
                                {smartMatch.score}% Smart Match
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            {onToggleSaveJob && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleSaveJob(job.id);
                                }}
                                aria-label={isSaved ? `Unsave ${job.title}` : `Save ${job.title}`}
                                aria-pressed={isSaved}
                                title={isSaved ? 'Saved' : 'Save Job'}
                                className={`w-8 h-8 rounded-lg border flex items-center justify-center transition-colors cursor-pointer ${
                                  isSaved
                                    ? 'bg-[#FBF4DC] border-[#D4AF37] text-[#9A6F04]'
                                    : 'bg-slate-50 border-slate-200 text-slate-500 hover:text-[#062856] hover:border-[#062856]'
                                }`}
                              >
                                <Bookmark
                                  className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`}
                                  aria-hidden="true"
                                />
                              </button>
                            )}

                            <SocialShareMenu
                              title={job.title}
                              text={shareText}
                              url={shareUrl}
                              variant="icon"
                            />
                          </div>
                        </div>

                        <h3 className="mt-2.5 font-display text-lg sm:text-xl font-bold text-[#062856] group-hover:text-[#9A6F04] transition-colors leading-snug">
                          {job.title}
                        </h3>

                        {job.designation && job.designation !== job.title && (
                          <p className="mt-1.5 text-xs sm:text-sm text-slate-600 line-clamp-2 leading-relaxed">
                            {job.designation}
                          </p>
                        )}

                        <div className="mt-4 space-y-2 text-sm text-slate-700">
                          <p className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-[#062856] shrink-0 mt-0.5" aria-hidden="true" />
                            <span>{job.location}</span>
                          </p>

                          <p className="flex items-center gap-2 font-bold text-[#062856] tabular-nums">
                            <IndianRupee className="w-4 h-4 text-[#9A6F04] shrink-0" aria-hidden="true" />
                            <span>{job.salary}</span>
                          </p>

                          <p className="flex items-center gap-2 text-slate-600 tabular-nums">
                            <Briefcase className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
                            <span>{job.experience}</span>
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 pt-4 border-t border-slate-100 flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onApplyJob(job);
                          }}
                          className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-[#062856] hover:bg-[#041C3F] text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                        >
                          <Send className="w-3.5 h-3.5 text-[#F6D574]" aria-hidden="true" />
                          <span>Apply Now</span>
                        </button>

                        <SocialShareMenu
                          title={job.title}
                          text={shareText}
                          url={shareUrl}
                          variant="button"
                          label="Share Job"
                          className="min-h-[42px] px-3"
                        />

                        <a
                          href={jobPath}
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            onSelectJob(job.id);
                          }}
                          className="min-h-[42px] px-3 py-2 rounded-xl border border-[#D4AF37]/60 bg-[#FBF4DC]/60 group-hover:bg-[#D4AF37] text-[#062856] font-bold text-xs sm:text-sm inline-flex items-center justify-center transition-colors whitespace-nowrap"
                        >
                          Details
                        </a>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* Complete "Positions We Hire For" Section */}
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-10 space-y-6">
          <div className="border-b border-slate-200 pb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9A6F04]">
              Junior, Middle &amp; Senior Level Recruitment · All Over India
            </p>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#062856]">
              Positions We Hire For
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-700 leading-relaxed">
              {config.positionsIntro}
            </p>
          </div>

          <div className="space-y-6">
            {config.positionGroups.map((group) => (
              <div
                key={group.id}
                className="bg-slate-50/70 border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-3"
              >
                <h3 className="font-display text-lg font-bold text-[#062856]">
                  {group.heading}
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">
                  {group.introSentence}
                </p>
                <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2 pt-1 list-disc pl-5 text-sm text-slate-800">
                  {group.items.map((roleName) => (
                    <li key={`${group.id}-${roleName}`} className="leading-relaxed">
                      {config.audience === 'candidate' ? (
                        <button
                          type="button"
                          onClick={() => onFilterByKeyword(roleName)}
                          className="text-left hover:text-[#062856] hover:underline font-medium cursor-pointer"
                        >
                          {roleName}
                        </button>
                      ) : (
                        <span className="font-medium">{roleName}</span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* Employer Pages: Dedicated Contact Section */}
        {config.audience === 'employer' && config.contactHeading && (
          <section
            id="employer-contact-section"
            className="bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden"
          >
            <div className="bg-[#062856] px-6 sm:px-8 py-6 text-white border-b-2 border-[#D4AF37]">
              <p className="text-xs font-bold uppercase tracking-wider text-[#F6D574]">
                Client-Wise · Confidential · All Over India
              </p>
              <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-white">
                {config.contactHeading}
              </h2>
              {config.contactSubheading && (
                <p className="mt-1.5 text-sm text-slate-200 leading-relaxed max-w-3xl">
                  {config.contactSubheading}
                </p>
              )}
            </div>

            <div className="p-6 sm:p-8">
              {submittedByName ? (
                <div className="p-6 sm:p-8 rounded-2xl bg-[#0A8E43]/8 border border-[#0A8E43]/30 text-center">
                  <div className="w-12 h-12 mx-auto rounded-xl bg-white border border-[#0A8E43]/30 text-[#0A8E43] flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold text-[#062856]">
                    Thank You, {submittedByName}! Your Hiring Inquiry Is Received.
                  </h3>
                  <p className="mt-2 text-sm text-slate-700 max-w-lg mx-auto">
                    Our Vardhman Consultancy Services recruitment team in Jaipur will reach out shortly to discuss your pan-India hiring mandate.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmittedByName(null)}
                    className="mt-5 min-h-[42px] px-5 py-2 rounded-xl bg-[#062856] hover:bg-[#041C3F] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    Submit Another Requirement
                  </button>
                </div>
              ) : (
                <form onSubmit={handleEmployerInquirySubmit} className="space-y-4" noValidate>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor={`${pageId}-contact-name`}
                        className="block text-xs font-semibold text-[#062856] mb-1.5"
                      >
                        Your Name *
                      </label>
                      <div className="relative flex items-center">
                        <User
                          className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id={`${pageId}-contact-name`}
                          type="text"
                          required
                          value={contactName}
                          onChange={(e) => setContactName(e.target.value)}
                          placeholder="HR / Director / Hiring Manager Name"
                          className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#062856] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${pageId}-contact-phone`}
                        className="block text-xs font-semibold text-[#062856] mb-1.5"
                      >
                        Mobile Number *
                      </label>
                      <div className="relative flex items-center">
                        <Phone
                          className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id={`${pageId}-contact-phone`}
                          type="tel"
                          required
                          value={contactPhone}
                          onChange={(e) => setContactPhone(e.target.value)}
                          placeholder="10-digit mobile number"
                          className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#062856] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${pageId}-contact-email`}
                        className="block text-xs font-semibold text-[#062856] mb-1.5"
                      >
                        Official Email ID
                      </label>
                      <div className="relative flex items-center">
                        <Mail
                          className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id={`${pageId}-contact-email`}
                          type="email"
                          value={contactEmail}
                          onChange={(e) => setContactEmail(e.target.value)}
                          placeholder="hr@organization.com"
                          className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#062856] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor={`${pageId}-contact-company`}
                        className="block text-xs font-semibold text-[#062856] mb-1.5"
                      >
                        Hospital / Company Name
                      </label>
                      <div className="relative flex items-center">
                        <Building2
                          className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id={`${pageId}-contact-company`}
                          type="text"
                          value={contactCompany}
                          onChange={(e) => setContactCompany(e.target.value)}
                          placeholder="Hospital, Healthcare Group or Pharma Company"
                          className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#062856] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor={`${pageId}-contact-message`}
                      className="block text-xs font-semibold text-[#062856] mb-1.5"
                    >
                      Positions &amp; Locations Required *
                    </label>
                    <div className="relative">
                      <MessageSquare
                        className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none"
                        aria-hidden="true"
                      />
                      <textarea
                        id={`${pageId}-contact-message`}
                        rows={4}
                        required
                        value={contactMessage}
                        onChange={(e) => setContactMessage(e.target.value)}
                        placeholder="Share the roles, experience level, city/location, and any confidentiality instructions..."
                        className="w-full pl-10 pr-3.5 py-3 text-sm text-slate-900 placeholder:text-slate-400 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#062856] focus:outline-none"
                      />
                    </div>
                  </div>

                  {contactError && (
                    <p
                      className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
                      role="alert"
                    >
                      {contactError}
                    </p>
                  )}

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex flex-wrap items-center gap-4">
                      <a
                        href={`mailto:${OFFICIAL_EMAIL}`}
                        className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#062856] hover:text-[#9A6F04] transition-colors"
                      >
                        <Mail className="w-4 h-4 text-[#9A6F04] shrink-0" aria-hidden="true" />
                        <span>{OFFICIAL_EMAIL}</span>
                      </a>
                      {!candidate && (
                        <button
                          type="button"
                          onClick={onEmployerLogin}
                          className="text-xs sm:text-sm font-semibold text-[#062856] hover:underline cursor-pointer"
                        >
                          Employer Login →
                        </button>
                      )}
                    </div>

                    <button
                      type="submit"
                      disabled={isSubmittingContact}
                      className="w-full sm:w-auto min-h-[46px] px-7 py-2.5 rounded-xl bg-[#062856] hover:bg-[#041C3F] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
                    >
                      <Send className="w-4 h-4 text-[#F6D574]" aria-hidden="true" />
                      <span>{isSubmittingContact ? 'Sending...' : 'Send Hiring Inquiry'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </section>
        )}

        {/* 5 FAQs Section */}
        <section className="bg-white border border-slate-200 rounded-2xl shadow-sm p-6 sm:p-10 space-y-5">
          <div className="border-b border-slate-200 pb-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#9A6F04] flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span>Common Questions · No Charges for Candidates</span>
            </p>
            <h2 className="mt-1 font-display text-xl sm:text-2xl font-extrabold text-[#062856]">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {config.faqs.map((faq, idx) => (
              <article
                key={faq.question}
                className="bg-slate-50/80 border border-slate-200 rounded-2xl p-5 space-y-2"
              >
                <h3 className="font-display text-base sm:text-lg font-bold text-[#062856]">
                  {idx + 1}. {faq.question}
                </h3>
                <p className="text-sm sm:text-base text-slate-700 leading-relaxed">
                  {faq.answer}
                </p>
              </article>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
