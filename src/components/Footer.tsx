import { useEffect, useState } from 'react';
import { ExternalLink, Eye, FileUp, Globe, Linkedin, Loader2, Mail } from 'lucide-react';
import {
  FOOTER_SOCIAL_LINKS,
  OFFICIAL_EMAIL,
} from '../utils/jobHelpers';
import {
  applyWebsiteLanguage,
  getSavedLanguage,
  stopLanguageObserver,
  SUPPORTED_LANGUAGES,
} from '../utils/languageTranslator';
import { getOrCreateVisitorId } from '../utils/candidateApi';
import {
  getCachedVisitorStats,
  getIstDateKey,
  recordCumulativeVisitorHitInFirestore,
  saveCachedVisitorStats,
  SiteVisitorStats,
  subscribeCumulativeVisitorsFromFirestore,
} from '../utils/firestorePortal';
import { SpecialtyPageId } from '../constants/specialtyLandingData';
import { PORTAL_BRAND_LOGO_SRC } from './Header';

interface FooterProps {
  onNavigateHome: () => void;
  onNavigateAbout?: () => void;
  onNavigateSearchJobs: () => void;
  onNavigateVcsInsights: () => void;
  onNavigateBuildResume: () => void;
  onNavigateInterviewTips: () => void;
  onNavigateJobSeekerTerms: () => void;
  onNavigateContactUs: () => void;
  onNavigateReferAndEarn?: () => void;
  onNavigateSpecialtyPage?: (pageId: SpecialtyPageId) => void;
  onSubmitResume?: () => void;
}

export function Footer({
  onNavigateHome,
  onNavigateAbout,
  onNavigateSearchJobs,
  onNavigateVcsInsights,
  onNavigateBuildResume,
  onNavigateInterviewTips,
  onNavigateJobSeekerTerms,
  onNavigateContactUs,
  onNavigateReferAndEarn,
  onNavigateSpecialtyPage,
  onSubmitResume,
}: FooterProps) {
  const [logoError, setLogoError] = useState(false);
  const [selectedLang, setSelectedLang] = useState<string>(() => getSavedLanguage());
  const [isTranslating, setIsTranslating] = useState(false);
  const [visitorStats, setVisitorStats] = useState<SiteVisitorStats | null>(() =>
    getCachedVisitorStats()
  );
  const [todayKey, setTodayKey] = useState<string>(() => getIstDateKey());
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    const initialLang = getSavedLanguage();
    if (initialLang && initialLang !== 'en') {
      setIsTranslating(true);
      void applyWebsiteLanguage(initialLang).finally(() => {
        setIsTranslating(false);
      });
    }
    return () => {
      stopLanguageObserver();
    };
  }, []);

  useEffect(() => {
    const checkDateRollover = () => {
      const nextKey = getIstDateKey();
      setTodayKey((prev) => (prev === nextKey ? prev : nextKey));
    };

    const intervalId = window.setInterval(checkDateRollover, 30000);
    window.addEventListener('focus', checkDateRollover);
    const handleVisibility = () => {
      if (document.visibilityState === 'visible') {
        checkDateRollover();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', checkDateRollover);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, []);

  useEffect(() => {
    let active = true;
    const visitorId = getOrCreateVisitorId();
    const trackedSessionKey = `vcs_cumulative_visit_firestore_${todayKey}`;
    const alreadyTracked =
      typeof window !== 'undefined' &&
      window.sessionStorage?.getItem(trackedSessionKey) === '1';

    let receivedFirestoreUpdate = false;

    const syncBackendFallback = async (recordHit: boolean) => {
      try {
        const res = recordHit
          ? await fetch('/api/public/daily-visitors/hit', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'X-Visitor-Id': visitorId,
              },
              body: JSON.stringify({ visitorId }),
            })
          : await fetch('/api/public/daily-visitors');
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) return;
        const data = (await res.json()) as {
          dailyVisitors?: number;
          totalVisitors?: number;
        };
        const total =
          typeof data.totalVisitors === 'number'
            ? data.totalVisitors
            : data.dailyVisitors;
        if (active && !receivedFirestoreUpdate && typeof total === 'number') {
          setVisitorStats((prev) => {
            const nextTotal = Math.max(prev?.totalCount ?? 0, total);
            const nextToday = typeof data.dailyVisitors === 'number' ? data.dailyVisitors : 0;
            const merged = {
              totalCount: nextTotal,
              todayCount: nextToday,
              todayDate: todayKey,
            };
            if (nextTotal > 0) {
              saveCachedVisitorStats(merged);
            }
            return merged;
          });
        }
      } catch {
        // Ignore when running on static Firebase Hosting without /api backend
      }
    };

    const unsubscribe = subscribeCumulativeVisitorsFromFirestore(
      (stats) => {
        if (!active) return;
        receivedFirestoreUpdate = true;
        setVisitorStats((prev) => {
          if (stats.totalCount === 0 && prev && prev.totalCount > 0) {
            return prev;
          }
          return stats;
        });
      },
      () => {
        void syncBackendFallback(!alreadyTracked);
      }
    );

    if (!alreadyTracked) {
      void recordCumulativeVisitorHitInFirestore(visitorId, todayKey).then((nextStats) => {
        if (!active) return;
        if (nextStats) {
          try {
            window.sessionStorage?.setItem(trackedSessionKey, '1');
          } catch {
            // Ignore sessionStorage errors
          }
          setVisitorStats((prev) => ({
            totalCount: Math.max(prev?.totalCount ?? 0, nextStats.totalCount),
            todayCount: Math.max(prev?.todayCount ?? 0, nextStats.todayCount),
            todayDate: nextStats.todayDate,
          }));
        } else {
          void syncBackendFallback(true);
        }
      });
    }

    return () => {
      active = false;
      unsubscribe();
    };
  }, [todayKey]);

  const handleLanguageChange = async (nextLang: string) => {
    setSelectedLang(nextLang);
    setIsTranslating(true);
    try {
      await applyWebsiteLanguage(nextLang);
    } finally {
      setIsTranslating(false);
    }
  };

  const quickLinks = [
    { label: 'Home', action: onNavigateHome },
    { label: 'Jobs', action: onNavigateSearchJobs },
    { label: 'Refer & Earn ₹500', action: onNavigateReferAndEarn || onNavigateSearchJobs },
    { label: 'About Us', action: onNavigateAbout || onNavigateHome },
    { label: 'Build Resume', action: onNavigateBuildResume },
    { label: 'Interview Tips', action: onNavigateInterviewTips },
    { label: 'VCS Insights', action: onNavigateVcsInsights },
    { label: 'Terms & Conditions', action: onNavigateJobSeekerTerms },
    { label: 'Contact Us', action: onNavigateContactUs },
  ];

  return (
    <footer className="bg-[#041C3F] text-slate-200 border-t-2 border-[#D4AF37]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 pb-8 border-b border-white/12">
          {/* Brand + Core CTA: Submit Resume | info@vardhmanconsultancy.com */}
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            <a
              href="#top"
              onClick={(e) => {
                e.preventDefault();
                onNavigateHome();
              }}
              className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-sm w-fit focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]"
            >
              {!logoError ? (
                <img
                  src={PORTAL_BRAND_LOGO_SRC}
                  alt="JobsNia.com — Jobs With Purpose"
                  referrerPolicy="no-referrer"
                  decoding="sync"
                  onError={() => setLogoError(true)}
                  className="h-20 sm:h-24 w-auto object-contain select-none"
                />
              ) : (
                <span className="font-display font-bold text-base text-[#062856]">
                  JobsNia.com
                </span>
              )}
            </a>

            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <button
                type="button"
                onClick={onSubmitResume || onNavigateBuildResume}
                className="min-h-[42px] px-4 py-2 rounded-lg bg-[#D4AF37] hover:bg-[#C39E27] text-[#041C3F] font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors whitespace-nowrap cursor-pointer"
              >
                <FileUp className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Submit Resume</span>
              </button>

              <a
                href={`mailto:${OFFICIAL_EMAIL}`}
                className="min-h-[42px] px-3.5 py-2 rounded-lg border border-white/20 hover:border-[#D4AF37] text-white hover:text-[#F6D574] text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-colors whitespace-nowrap"
              >
                <Mail className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span>{OFFICIAL_EMAIL}</span>
              </a>
            </div>
          </div>

          {/* Clickable Social Link */}
          <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
            <a
              href={FOOTER_SOCIAL_LINKS.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[40px] px-3.5 py-2 rounded-lg bg-white/8 hover:bg-white/15 border border-white/15 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-2 transition-colors whitespace-nowrap"
            >
              <Linkedin className="w-4 h-4 text-[#F6D574] shrink-0" aria-hidden="true" />
              <span>LinkedIn</span>
              <ExternalLink className="w-3 h-3 text-slate-400" aria-hidden="true" />
            </a>
          </div>
        </div>

        {/* About, Quick Links & Contact Structured Columns */}
        <div className="py-8 grid grid-cols-1 md:grid-cols-12 gap-8 border-b border-white/12 text-xs sm:text-sm">
          <div className="md:col-span-5 space-y-2.5">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#F6D574]">
              About JobsNia.com
            </h2>
            <p className="text-slate-300 leading-relaxed max-w-md">
              JobsNia.com is a venture of Vardhman Consultancy Services (VCS) - a professionally managed recruitment &amp; placement consultant from Jaipur, Rajasthan. Founded in 2012, headed by Mr. Vikas Jain. We help you find the Right People for the Right Jobs on the Right Time. Whatever we do, we do 100%
            </p>
            <p className="text-slate-300 leading-relaxed flex flex-col items-start gap-1">
              <a
                href="https://jobsnia.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-[#F6D574] font-semibold underline underline-offset-2 transition-colors"
              >
                jobsnia.com
              </a>
              <a
                href="https://www.vardhmanconsultancy.com/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-white hover:text-[#F6D574] font-semibold underline underline-offset-2 transition-colors"
              >
                www.vardhmanconsultancy.com
              </a>
            </p>
          </div>

          <div className="md:col-span-4 space-y-2.5">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#F6D574]">
              Quick Links
            </h2>
            <div className="grid grid-cols-2 gap-x-4 gap-y-2">
              {quickLinks.map((item) => (
                <button
                  key={item.label}
                  type="button"
                  onClick={item.action}
                  className="text-left text-slate-300 hover:text-[#F6D574] font-medium transition-colors cursor-pointer"
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:col-span-3 space-y-2.5">
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-[#F6D574]">
              Contact Desk
            </h2>
            <p className="text-slate-300">
              Official Email:{' '}
              <a
                href={`mailto:${OFFICIAL_EMAIL}`}
                className="text-white hover:text-[#F6D574] font-semibold underline-offset-2 hover:underline"
              >
                {OFFICIAL_EMAIL}
              </a>
            </p>
            <p className="text-slate-300">
              All inquiries, applications &amp; hiring mandates are processed securely through the portal.
            </p>
            <button
              type="button"
              onClick={onNavigateContactUs}
              className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#F6D574] hover:underline cursor-pointer"
            >
              <span>Open Inquiry Form</span>
            </button>
          </div>
        </div>

        {/* Specialized Hiring & Job Pages Strip */}
        {onNavigateSpecialtyPage && (
          <div className="py-4 border-b border-white/12 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm">
            <span className="font-display font-bold uppercase tracking-wider text-[#F6D574] text-xs">
              Specialized Sectors:
            </span>
            <a
              href="/doctor-jobs-india"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSpecialtyPage('doctor-jobs-india');
              }}
              className="text-slate-300 hover:text-[#F6D574] font-medium transition-colors"
            >
              Doctor Jobs in India
            </a>
            <a
              href="/pharmaceutical-jobs-india"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSpecialtyPage('pharmaceutical-jobs-india');
              }}
              className="text-slate-300 hover:text-[#F6D574] font-medium transition-colors"
            >
              Pharmaceutical Jobs in India
            </a>
            <a
              href="/healthcare-jobs-india"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSpecialtyPage('healthcare-jobs-india');
              }}
              className="text-slate-300 hover:text-[#F6D574] font-medium transition-colors"
            >
              Healthcare &amp; Hospital Jobs in India
            </a>
            <a
              href="/hire-doctors-and-healthcare-staff"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSpecialtyPage('hire-doctors-and-healthcare-staff');
              }}
              className="text-slate-300 hover:text-[#F6D574] font-medium transition-colors"
            >
              Hire Doctors &amp; Healthcare Staff
            </a>
            <a
              href="/pharma-recruitment-and-executive-search"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSpecialtyPage('pharma-recruitment-and-executive-search');
              }}
              className="text-slate-300 hover:text-[#F6D574] font-medium transition-colors"
            >
              Pharma Recruitment &amp; Executive Search
            </a>
          </div>
        )}

        {/* Popular Categories & Cities SEO Internal Links */}
        <div className="py-4 border-b border-white/12 space-y-2 text-xs">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="font-display font-bold uppercase tracking-wider text-[#F6D574]">
              Categories:
            </span>
            <a href="/doctor-jobs" className="text-slate-300 hover:text-[#F6D574] transition-colors">Doctor Jobs</a>
            <a href="/nurse-jobs" className="text-slate-300 hover:text-[#F6D574] transition-colors">Nurse Jobs</a>
            <a href="/pharma-jobs" className="text-slate-300 hover:text-[#F6D574] transition-colors">Pharma Jobs</a>
            <a href="/mr-jobs" className="text-slate-300 hover:text-[#F6D574] transition-colors">MR Jobs</a>
            <a href="/fresher-jobs" className="text-slate-300 hover:text-[#F6D574] transition-colors">Fresher Jobs</a>
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            <span className="font-display font-bold uppercase tracking-wider text-[#F6D574]">
              Top Cities:
            </span>
            <a href="/jobs-in-jaipur" className="text-slate-300 hover:text-[#F6D574] transition-colors">Jaipur</a>
            <a href="/jobs-in-delhi" className="text-slate-300 hover:text-[#F6D574] transition-colors">Delhi</a>
            <a href="/jobs-in-mumbai" className="text-slate-300 hover:text-[#F6D574] transition-colors">Mumbai</a>
            <a href="/jobs-in-bangalore" className="text-slate-300 hover:text-[#F6D574] transition-colors">Bangalore</a>
            <a href="/jobs-in-hyderabad" className="text-slate-300 hover:text-[#F6D574] transition-colors">Hyderabad</a>
            <a href="/jobs-in-pune" className="text-slate-300 hover:text-[#F6D574] transition-colors">Pune</a>
            <a href="/jobs-in-ahmedabad" className="text-slate-300 hover:text-[#F6D574] transition-colors">Ahmedabad</a>
            <a href="/jobs-in-lucknow" className="text-slate-300 hover:text-[#F6D574] transition-colors">Lucknow</a>
            <a href="/jobs-in-india" className="text-slate-300 hover:text-[#F6D574] transition-colors">All India</a>
          </div>
        </div>

        {/* Footer Bottom Row: Copyright + Language Converter + Cumulative Visitor Counter */}
        <div className="pt-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 text-xs text-slate-400">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
            <p>
              © JobsNia.com - A unit of Vardhman Consultancy Services, Jaipur
            </p>
            <span className="hidden sm:inline text-slate-600" aria-hidden="true">
              |
            </span>
            <p className="text-slate-400">
              100% Free Placement Services for Every Candidate · Est. 2012
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {/* Cumulative Website Visitor Counter (Footer Bottom Only) */}
            <div
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/8 border border-white/15 text-slate-200"
              title={
                visitorStats
                  ? `Cumulative Website Visitors: ${visitorStats.totalCount.toLocaleString('en-IN')} (+${visitorStats.todayCount.toLocaleString('en-IN')} today)`
                  : 'Cumulative Website Visitors'
              }
            >
              <Eye className="w-3.5 h-3.5 text-[#F6D574] shrink-0" aria-hidden="true" />
              <span className="text-slate-300">Total Visitors:</span>
              <span className="font-bold text-white tabular-nums">
                {visitorStats !== null
                  ? visitorStats.totalCount.toLocaleString('en-IN')
                  : '—'}
              </span>
            </div>

            {/* Language Converter (Footer Bottom Only) */}
            <div
              data-no-translate="true"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/8 border border-white/15 text-slate-200"
            >
              {isTranslating ? (
                <Loader2 className="w-3.5 h-3.5 text-[#F6D574] animate-spin shrink-0" aria-hidden="true" />
              ) : (
                <Globe className="w-3.5 h-3.5 text-[#F6D574] shrink-0" aria-hidden="true" />
              )}
              <label htmlFor="footer-language-converter" className="sr-only">
                Language Converter
              </label>
              <select
                id="footer-language-converter"
                value={selectedLang}
                disabled={isTranslating}
                onChange={(e) => void handleLanguageChange(e.target.value)}
                aria-label="Language Converter"
                className="bg-transparent text-xs font-semibold text-white focus:outline-none cursor-pointer pr-1"
              >
                {SUPPORTED_LANGUAGES.map((lang) => (
                  <option
                    key={lang.code}
                    value={lang.code}
                    className="bg-[#041C3F] text-white"
                  >
                    {lang.nativeLabel}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
