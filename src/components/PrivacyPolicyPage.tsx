import {
  ArrowLeft,
  CheckCircle2,
  Database,
  Eye,
  FileText,
  KeyRound,
  Lock,
  Mail,
  Search,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { OAUTH_CONSENT_CONFIG } from '../firebase';
import { OFFICIAL_EMAIL } from '../utils/jobHelpers';

interface PrivacyPolicyPageProps {
  onBackHome: () => void;
  onGoToSearchJobs: () => void;
  onGoToTerms: () => void;
}

const PRIVACY_SECTIONS = [
  {
    number: 1,
    icon: ShieldCheck,
    title: 'About JobsNia.com & Data Controller',
    body: 'JobsNia.com ("Portal") is operated by Vardhman Consultancy Services (VCS), Jaipur, Rajasthan, India (established 2012, headed by Mr. Vikas Jain). We are committed to protecting the privacy, personal records, resumes, and corporate hiring information of every Job Seeker and Employer Partner using our platform.',
  },
  {
    number: 2,
    icon: Database,
    title: 'Information We Collect',
    body: 'Depending on how you use JobsNia.com, we collect only the information needed for recruitment and account security: (a) Account & Sign-In details such as your full name, email address, 10-digit mobile number, city, and optional 4-digit quick PIN or password; (b) Candidate profile details including resumes (PDF/DOC/DOCX), passport photo or live verification selfie, qualifications, experience, skills, and applications; and (c) Employer details such as company name, office address, official email, contact person, and hiring mandates.',
  },
  {
    number: 3,
    icon: KeyRound,
    title: 'Google OAuth & Third-Party Sign-In Disclosure',
    body: `When you choose "Continue with Google", ${OAUTH_CONSENT_CONFIG.shortName} requests only minimal Google OAuth scopes (${OAUTH_CONSENT_CONFIG.requestedScopes.join(', ')}) strictly to verify your email address, display name, and profile photo. We never request access to your Gmail messages, Google Drive, Calendar, or Contacts, and we never sell or rent Google user data to third parties.`,
  },
  {
    number: 4,
    icon: Mail,
    title: 'Passwordless Email-Only Sign-In & OTP Verification',
    body: 'When you sign in using Email-Only Sign-In (One-Click Email Sign-In Link or 6-Digit Email Verification Code), your email address is used solely to deliver a time-bound verification link or one-time code and establish your authenticated portal session.',
  },
  {
    number: 5,
    icon: Sparkles,
    title: 'AI Career Tools & Smart Job Matching',
    body: 'JobsNia.com provides optional AI-assisted tools (AI Job Finder Copilot, Resume Summary Assistant, AI Interview Coach, Skill Tests, and Cover Note Drafter). Prompts, job preferences, and career summaries submitted to these tools are processed solely to generate real-time career guidance and job matches for you—never to expose private credentials.',
  },
  {
    number: 6,
    icon: Eye,
    title: 'How Your Information Is Used & Shared',
    body: 'Candidate profiles and resumes are shared exclusively with verified hiring teams and recruiters at Vardhman Consultancy Services for matching live job mandates. Client company identities on public listings may remain confidential until interview shortlisting. We do not charge placement fees from job seekers and never sell contact lists to spammers or data brokers.',
  },
  {
    number: 7,
    icon: Lock,
    title: 'Data Storage, Offline Cache & Security Safeguards',
    body: 'Account passwords and PINs are cryptographically hashed on the server, authenticated sessions use signed tokens or verified Firebase Auth credentials, and database access is enforced by role-based security rules. Local browser storage is used strictly for keeping your session active, saving unfinished form drafts, and caching active job listings for offline browsing.',
  },
  {
    number: 8,
    icon: UserCheck,
    title: 'Your Rights, Updates & Account Deletion',
    body: `You may review, edit, or update your profile, resume, photo, and job-alert preferences anytime inside your Dashboard. To request account deletion, data export, or withdrawal of consent, please write to us from your registered email address at ${OFFICIAL_EMAIL}.`,
  },
];

export function PrivacyPolicyPage({
  onBackHome,
  onGoToSearchJobs,
  onGoToTerms,
}: PrivacyPolicyPageProps) {
  return (
    <div className="bg-gradient-to-br from-slate-100 via-[#F4F7FB] to-[#E6EEF8] min-h-[calc(100vh-5rem)] border-b border-slate-200">
      <div className="bg-gradient-to-br from-[#063B7A] via-[#053166] to-[#042147] text-white">
        <div className="grid grid-cols-3 h-1 w-full" aria-hidden="true">
          <div className="bg-[#063B7A]" />
          <div className="bg-[#F58220]" />
          <div className="bg-[#0A8E43]" />
        </div>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-sm font-semibold text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>Back to Home</span>
          </button>

          <div className="mt-4">
            <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#F58220]">
              JobsNia.com — Vardhman Consultancy Services (Est. 2012)
            </p>
            <h1 className="mt-1 font-display text-xl sm:text-2xl lg:text-3xl font-extrabold text-white tracking-tight text-balance">
              Privacy Policy &amp; OAuth Data Protection Notice
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm text-slate-200">
              <a
                href={`mailto:${OFFICIAL_EMAIL}`}
                className="inline-flex items-center gap-1.5 font-semibold text-white hover:text-[#F6D574] transition-colors"
              >
                <Mail className="w-4 h-4 text-[#F58220] shrink-0" aria-hidden="true" />
                <span>{OFFICIAL_EMAIL}</span>
              </a>
              <span className="text-slate-300">·</span>
              <span>Effective Date: November 2026</span>
              <span className="text-slate-300">·</span>
              <span>Jaipur, Rajasthan, India</span>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <section
          aria-label="Privacy Policy Details"
          className="bg-white border border-slate-200/90 rounded-2xl shadow-lg overflow-hidden"
        >
          <div className="px-5 sm:px-7 py-4 bg-slate-50/90 border-b border-slate-200 flex items-center gap-2.5">
            <Lock className="w-5 h-5 text-[#0A8E43] shrink-0" aria-hidden="true" />
            <p className="text-sm sm:text-base font-semibold text-[#063B7A]">
              Transparent privacy protection for candidates, corporate employers, and Google Sign-In users on www.jobsnia.com.
            </p>
          </div>

          <div className="divide-y divide-slate-100">
            {PRIVACY_SECTIONS.map((section) => {
              const Icon = section.icon;
              return (
                <div
                  key={section.number}
                  className="px-5 sm:px-7 py-4 sm:py-5 flex items-start gap-3 sm:gap-4"
                >
                  <span className="mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[#063B7A]/8 text-[#063B7A] shrink-0">
                    <Icon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="font-display text-sm sm:text-base font-bold text-[#063B7A]">
                      {section.number}. {section.title}
                    </h2>
                    <p className="mt-1 text-sm sm:text-[15px] text-slate-700 leading-relaxed">
                      {section.body}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="px-5 sm:px-7 py-4 sm:py-5 bg-[#0A8E43]/8 border-t border-[#0A8E43]/25">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="w-5 h-5 text-[#0A8E43] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <p className="text-sm sm:text-[15px] text-slate-800 leading-relaxed font-medium">
                <strong className="font-bold text-[#063B7A]">100% Free &amp; Ethical Recruitment Guarantee:</strong>{' '}
                JobsNia.com and Vardhman Consultancy Services never charge registration or placement fees from job seekers and never sell personal resume data to third-party marketing networks.
              </p>
            </div>
          </div>
        </section>

        <div className="mt-6 bg-white border border-slate-200/90 rounded-2xl shadow-sm p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-bold text-[#063B7A]">
              Privacy &amp; Data Protection Desk
            </h2>
            <p className="mt-0.5 text-xs sm:text-sm text-slate-600">
              Questions or data deletion requests:{' '}
              <a
                href={`mailto:${OFFICIAL_EMAIL}`}
                className="font-semibold text-[#063B7A] hover:text-[#D96B0C] underline"
              >
                {OFFICIAL_EMAIL}
              </a>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onGoToTerms}
              className="min-h-[44px] px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-[#063B7A] text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-4 h-4" aria-hidden="true" />
              <span>Terms &amp; Conditions</span>
            </button>

            <button
              type="button"
              onClick={onGoToSearchJobs}
              className="min-h-[44px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#F58220] to-[#D96B0C] hover:from-[#e07214] hover:to-[#c25d09] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md shadow-[#F58220]/25 transition-all whitespace-nowrap cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
              <span>Search Jobs</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
