import { FormEvent, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Award,
  BadgeCheck,
  Briefcase,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  ExternalLink,
  HeartPulse,
  IndianRupee,
  Laptop,
  MapPin,
  MessageCircle,
  Microscope,
  Pill,
  Send,
  Share2,
  ShieldCheck,
  ShieldPlus,
  Stethoscope,
  Trophy,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from 'lucide-react';
import { auth } from '../firebase';
import {
  CandidateProfile,
  CandidateReferral,
  CandidateReferralDomain,
  JobListing,
} from '../types/portal';
import {
  submitCandidateReferralToFirestore,
  subscribeMyCandidateReferralsFromFirestore,
} from '../utils/firestorePortal';
import { toFriendlyPortalError } from '../utils/jobHelpers';
import heroTeamIllustration from '../assets/images/jobsnia_referral_team_1796208784462.jpg';

interface ReferAndEarnPageProps {
  candidate: CandidateProfile | null;
  approvedJobs?: JobListing[];
  incomingReferralCode?: string | null;
  onNavigateSearchJobs: () => void;
  onNavigateLogin: () => void;
}

const HERO_TEAM_IMAGE_SRC = heroTeamIllustration;
const REF_CODE_STORAGE_KEY = 'jobsnia_my_referral_code_v1';
const LOCAL_REFERRALS_STORAGE_KEY = 'jobsnia_my_referrals_history_v1';

interface ReferralCategoryItem {
  id: string;
  title: string;
  subtitle: string;
  firestoreDomain: CandidateReferralDomain;
  icon: typeof Stethoscope;
  sampleCompany: string;
}

const REFERRAL_CATEGORIES: ReferralCategoryItem[] = [
  {
    id: 'doctors',
    title: 'Doctors',
    subtitle: 'MBBS, MD, MS, Super Specialist',
    firestoreDomain: 'Doctor',
    icon: Stethoscope,
    sampleCompany: 'Multi-Specialty Hospital',
  },
  {
    id: 'nurses',
    title: 'Nurses',
    subtitle: 'GNM, B.Sc Nursing, ICU, OT',
    firestoreDomain: 'Nursing',
    icon: HeartPulse,
    sampleCompany: 'Super Specialty Hospital',
  },
  {
    id: 'pharma',
    title: 'Pharmaceutical',
    subtitle: 'MR, Area Manager, Production, QA/QC, R&D',
    firestoreDomain: 'Healthcare Pharma',
    icon: Pill,
    sampleCompany: 'Leading Pharma Company',
  },
  {
    id: 'hospital-staff',
    title: 'Hospital Staff',
    subtitle: 'Admin, Front Office, Billing, TPA, HR',
    firestoreDomain: 'Hospitals',
    icon: Building2,
    sampleCompany: 'Corporate Hospital Chain',
  },
  {
    id: 'paramedical',
    title: 'Paramedical',
    subtitle: 'Lab Tech, X-Ray, OT Tech, Pharmacist',
    firestoreDomain: 'Hospitals',
    icon: Microscope,
    sampleCompany: 'Diagnostics & Hospital Centre',
  },
  {
    id: 'healthcare',
    title: 'Healthcare',
    subtitle: 'Home Care, Diagnostics, Health Insurance',
    firestoreDomain: 'Healthcare Pharma',
    icon: ShieldPlus,
    sampleCompany: 'Healthcare & Diagnostics Network',
  },
  {
    id: 'it-healthcare',
    title: 'IT Healthcare',
    subtitle: 'Software, HIS, EMR, Data Entry, IT Support',
    firestoreDomain: 'Corporate',
    icon: Laptop,
    sampleCompany: 'HealthTech & Hospital IT',
  },
  {
    id: 'non-it',
    title: 'Non-IT',
    subtitle: 'Sales, Marketing, Accounts, HR, Operations',
    firestoreDomain: 'Corporate',
    icon: Briefcase,
    sampleCompany: 'Healthcare & Corporate Operations',
  },
];

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Share Your Unique Link on WhatsApp',
    description:
      'Copy your personal Jobsnia referral link and share it directly on WhatsApp, Telegram, LinkedIn, or with your medical and corporate network.',
    icon: MessageCircle,
  },
  {
    step: '02',
    title: 'Friend Registers & Applies for Job',
    description:
      'Your friend registers free on Jobsnia.com, uploads their CV, and applies for verified Pharma, Hospital, Doctor, Nursing, IT, or Non-IT roles.',
    icon: UserPlus,
  },
  {
    step: '03',
    title: 'Friend Joins Company/Hospital, You Earn Rs. 500',
    description:
      'Once your referred candidate joins and completes 30 days at the hospital or company, Rs. 500 is transferred directly to your UPI or Bank Account.',
    icon: Wallet,
  },
];

const WHY_JOBSNIA_POINTS = [
  {
    title: 'Jobs in Pharma, Hospital, Healthcare, IT & Non-IT - All in One Place',
    description:
      'From MBBS Doctors, ICU Nurses, and Medical Representatives to HIS Software Engineers and Hospital HR teams, every healthcare vertical is covered.',
    icon: Briefcase,
  },
  {
    title: '100% Genuine & Verified Employers',
    description:
      'Every hospital, diagnostic chain, and pharmaceutical company mandate is verified by Vardhman Consultancy Services (est. 2012).',
    icon: ShieldCheck,
  },
  {
    title: 'No Fee for Candidates',
    description:
      'Zero registration charges and zero placement fees for your friends. Candidates apply and get placed 100% free of cost.',
    icon: BadgeCheck,
  },
  {
    title: 'Pan India Opportunities',
    description:
      'Active openings across Jaipur, Delhi NCR, Mumbai, Pune, Ahmedabad, Bengaluru, Hyderabad, Chennai, Kolkata, and Tier-2/3 cities.',
    icon: MapPin,
  },
  {
    title: 'Fast Joining & Trusted Support',
    description:
      'Dedicated HR recruiters coordinate direct interviews and rapid onboarding so candidates join sooner and your reward clears on schedule.',
    icon: Clock,
  },
];

const TOP_REFERRERS_MONTH = [
  {
    rank: '01',
    name: 'Dr. Ananya Sharma',
    city: 'Jaipur',
    category: 'Doctors',
    joinedCount: 25,
    earning: 12500,
  },
  {
    rank: '02',
    name: 'Rajesh Kulkarni',
    city: 'Pune',
    category: 'Pharmaceutical',
    joinedCount: 19,
    earning: 9500,
  },
  {
    rank: '03',
    name: 'Meera Nair',
    city: 'Kochi',
    category: 'Nurses',
    joinedCount: 16,
    earning: 8000,
  },
  {
    rank: '04',
    name: 'Vikram Malhotra',
    city: 'Gurugram',
    category: 'IT Healthcare',
    joinedCount: 13,
    earning: 6500,
  },
  {
    rank: '05',
    name: 'Priya Deshmukh',
    city: 'Mumbai',
    category: 'Hospital Staff',
    joinedCount: 11,
    earning: 5500,
  },
];

const REFERRAL_FAQS = [
  {
    question: 'When will I get Rs. 500 reward?',
    answer:
      'Your fixed Rs. 500 referral reward is processed as soon as the referred candidate joins the hospital or company through Jobsnia.com and completes 30 days of active service.',
  },
  {
    question: 'How payment will be done via UPI/Bank?',
    answer:
      'After the 30-day joining milestone is verified, our payout desk transfers Rs. 500 directly to your registered UPI ID (GPay, PhonePe, Paytm, BHIM) or NEFT/IMPS Bank Account with an official confirmation.',
  },
  {
    question: 'Any limit on how many people I can refer?',
    answer:
      'No limit at all. Unlimited Referrals and Unlimited Earning. Refer 10 friends who join to earn Rs. 5,000, or refer 20 friends to earn Rs. 10,000 — there is no cap.',
  },
  {
    question: 'Can I refer for IT & Non-IT also?',
    answer:
      'Yes! You earn the same fixed Rs. 500 reward across all 8 categories: Doctors, Nurses, Pharmaceutical, Hospital Staff, Paramedical, Healthcare, IT Healthcare (HIS/EMR/Software), and Non-IT (Sales, Accounts, HR, Operations).',
  },
  {
    question: 'Do my referred friends have to pay anything to Jobsnia.com?',
    answer:
      'Never. Jobsnia.com is 100% free for job seekers. There are zero registration charges, zero interview fees, and zero salary deductions.',
  },
];

function sanitizeRefCode(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '').toUpperCase().slice(0, 24);
  return cleaned.length >= 4 ? cleaned : 'USER123';
}

function loadSavedReferralCode(candidate: CandidateProfile | null): string {
  try {
    const saved = window.localStorage.getItem(REF_CODE_STORAGE_KEY);
    if (saved && saved.trim().length >= 4) {
      return sanitizeRefCode(saved);
    }
  } catch {
    // ignore storage errors
  }
  if (candidate?.name) {
    const first = candidate.name.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
    if (first.length >= 3) {
      return `${first}500`;
    }
  }
  return 'USER123';
}

function loadLocalReferrals(): CandidateReferral[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_REFERRALS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CandidateReferral[]) : [];
  } catch {
    return [];
  }
}

function saveLocalReferrals(items: CandidateReferral[]): void {
  try {
    window.localStorage.setItem(LOCAL_REFERRALS_STORAGE_KEY, JSON.stringify(items.slice(0, 100)));
  } catch {
    // ignore storage errors
  }
}

function mergeReferralsLists(
  primary: CandidateReferral[],
  localList: CandidateReferral[]
): CandidateReferral[] {
  const map = new Map<string, CandidateReferral>();
  for (const item of [...primary, ...localList]) {
    if (!item || !item.id) continue;
    if (!map.has(item.id)) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => Date.parse(b.createdAt || '') - Date.parse(a.createdAt || '')
  );
}

function formatCategoryDisplay(ref: CandidateReferral): string {
  if (ref.targetJobTitle && ref.targetJobTitle.includes(' · ')) {
    return ref.targetJobTitle.split(' · ')[0];
  }
  return ref.domain;
}

function formatCompanyDisplay(ref: CandidateReferral): string {
  if (ref.targetJobTitle && ref.targetJobTitle.includes(' · ')) {
    return ref.targetJobTitle.split(' · ').slice(1).join(' · ') || 'Verified Healthcare / Pharma Partner';
  }
  if (ref.targetJobTitle) return ref.targetJobTitle;
  const matched = REFERRAL_CATEGORIES.find((c) => c.firestoreDomain === ref.domain);
  return matched?.sampleCompany || 'Verified Partner';
}

export function ReferAndEarnPage({
  candidate,
  approvedJobs = [],
  incomingReferralCode = null,
  onNavigateSearchJobs,
  onNavigateLogin,
}: ReferAndEarnPageProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [referralCode, setReferralCode] = useState<string>(() =>
    loadSavedReferralCode(candidate)
  );
  const [isEditingCode, setIsEditingCode] = useState(false);
  const [draftCodeInput, setDraftCodeInput] = useState(referralCode);
  const [copiedLink, setCopiedLink] = useState(false);

  const [estimatorFriends, setEstimatorFriends] = useState<number>(10);
  const [openFaqIndex, setOpenFaqIndex] = useState<number>(0);

  const [firestoreReferrals, setFirestoreReferrals] = useState<CandidateReferral[]>([]);
  const [localReferrals, setLocalReferrals] = useState<CandidateReferral[]>(() =>
    loadLocalReferrals()
  );
  const [historyFilter, setHistoryFilter] = useState<'All' | 'Pending' | 'Joined' | 'Paid'>('All');

  // Refer a Friend submission form state
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('doctors');
  const [referrerName, setReferrerName] = useState(candidate?.name || '');
  const [referrerPhone, setReferrerPhone] = useState(candidate?.phone || '');
  const [referrerUpi, setReferrerUpi] = useState('');
  const [candidateName, setCandidateName] = useState('');
  const [candidatePhone, setCandidatePhone] = useState('');
  const [candidateCity, setCandidateCity] = useState('');
  const [roleOrQualification, setRoleOrQualification] = useState('');
  const [experience, setExperience] = useState('1 – 3 Years');
  const [targetCompanyOrJob, setTargetCompanyOrJob] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [isSubmittingReferral, setIsSubmittingReferral] = useState(false);
  const [referralError, setReferralError] = useState('');
  const [referralSuccess, setReferralSuccess] = useState('');

  const candidateNameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (candidate) {
      setReferrerName((prev) => prev || candidate.name || '');
      setReferrerPhone((prev) => prev || candidate.phone || '');
    }
  }, [candidate]);

  useEffect(() => {
    const uid = auth.currentUser?.uid;
    if (!uid) {
      setFirestoreReferrals([]);
      return;
    }
    const unsubscribe = subscribeMyCandidateReferralsFromFirestore(
      uid,
      (rows) => {
        setFirestoreReferrals(rows);
      },
      () => {
        // Keep local history resilient if offline or guest
      }
    );
    return () => unsubscribe();
  }, [candidate?.id]);

  const allMyReferrals = useMemo(
    () => mergeReferralsLists(firestoreReferrals, localReferrals),
    [firestoreReferrals, localReferrals]
  );

  const stats = useMemo(() => {
    const totalReferrals = allMyReferrals.length;
    const registered = allMyReferrals.filter(
      (r) => r.status === 'Contacted' || r.status === 'Interviewing'
    ).length;
    const joined = allMyReferrals.filter(
      (r) => r.status === 'Joined' || r.status === 'Reward Paid'
    ).length;
    const totalEarned = allMyReferrals
      .filter((r) => r.status === 'Reward Paid')
      .reduce((sum, r) => sum + (r.rewardAmount || 500), 0);
    const pendingAmount = allMyReferrals
      .filter((r) => r.status !== 'Reward Paid' && r.status !== 'Not Eligible')
      .reduce((sum, r) => sum + (r.rewardAmount || 500), 0);

    return {
      totalReferrals,
      registered,
      joined,
      totalEarned,
      pendingAmount,
    };
  }, [allMyReferrals]);

  const filteredHistory = useMemo(() => {
    if (historyFilter === 'All') return allMyReferrals;
    if (historyFilter === 'Paid') {
      return allMyReferrals.filter((r) => r.status === 'Reward Paid');
    }
    if (historyFilter === 'Joined') {
      return allMyReferrals.filter((r) => r.status === 'Joined' || r.status === 'Reward Paid');
    }
    return allMyReferrals.filter(
      (r) =>
        r.status === 'Submitted' ||
        r.status === 'Contacted' ||
        r.status === 'Interviewing'
    );
  }, [allMyReferrals, historyFilter]);

  const displayShortLink = `jobsnia.com/ref/${referralCode}`;
  const fullShareableUrl = `https://www.jobsnia.com/ref/${encodeURIComponent(referralCode)}`;

  const whatsappShareText = `Looking for a verified job in Pharma, Hospitals, Doctors, Nursing, Paramedical, Healthcare, IT or Non-IT? Register 100% FREE on Jobsnia.com using my referral link: ${fullShareableUrl}`;
  const whatsappShareHref = `https://wa.me/?text=${encodeURIComponent(whatsappShareText)}`;
  const telegramShareHref = `https://t.me/share/url?url=${encodeURIComponent(fullShareableUrl)}&text=${encodeURIComponent('Verified Healthcare, Pharma, Hospital, IT & Non-IT Jobs across India — 100% Free Placement on Jobsnia.com')}`;
  const linkedinShareHref = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(fullShareableUrl)}`;
  const facebookShareHref = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(fullShareableUrl)}`;

  const scrollToElement = (id: string, focusForm = false) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (focusForm) {
      window.setTimeout(() => {
        candidateNameInputRef.current?.focus();
      }, 350);
    }
  };

  const handleCopyReferralLink = async () => {
    const textToCopy = fullShareableUrl;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(textToCopy);
      } else {
        const tempInput = document.createElement('input');
        tempInput.value = textToCopy;
        document.body.appendChild(tempInput);
        tempInput.select();
        document.execCommand('copy');
        document.body.removeChild(tempInput);
      }
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    } catch {
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2400);
    }
  };

  const handleSaveCustomCode = () => {
    const cleaned = sanitizeRefCode(draftCodeInput);
    setReferralCode(cleaned);
    setDraftCodeInput(cleaned);
    setIsEditingCode(false);
    try {
      window.localStorage.setItem(REF_CODE_STORAGE_KEY, cleaned);
    } catch {
      // ignore storage error
    }
  };

  const handleSelectCategory = (category: ReferralCategoryItem) => {
    setSelectedCategoryId(category.id);
    if (!roleOrQualification.trim()) {
      setRoleOrQualification(category.subtitle.split(',')[0].trim());
    }
    scrollToElement('refer-friend-form', true);
  };

  const handleSubmitReferral = async (e: FormEvent) => {
    e.preventDefault();
    setReferralError('');
    setReferralSuccess('');

    const cleanReferrerName = referrerName.trim();
    const cleanReferrerDigits = referrerPhone.replace(/\D/g, '');
    const cleanCandName = candidateName.trim();
    const cleanCandDigits = candidatePhone.replace(/\D/g, '');
    const cleanCity = candidateCity.trim();
    const cleanRole = roleOrQualification.trim();

    if (cleanReferrerName.length < 2) {
      setReferralError('Please enter your full name so we can credit your Rs. 500 reward.');
      return;
    }
    if (cleanReferrerDigits.length < 10) {
      setReferralError('Please enter a valid 10-digit mobile number for payout updates.');
      return;
    }
    if (cleanCandName.length < 2) {
      setReferralError('Please enter your friend / candidate full name.');
      return;
    }
    if (cleanCandDigits.length < 10) {
      setReferralError('Please enter a valid 10-digit mobile number for the candidate.');
      return;
    }
    if (!cleanCity) {
      setReferralError('Please enter the candidate city or preferred job location.');
      return;
    }
    if (!cleanRole) {
      setReferralError('Please enter the candidate qualification, specialty, or target role.');
      return;
    }
    if (!termsAccepted) {
      setReferralError('Please confirm that your friend has consented to be contacted for verified jobs.');
      return;
    }

    const activeCategory =
      REFERRAL_CATEGORIES.find((c) => c.id === selectedCategoryId) || REFERRAL_CATEGORIES[0];
    const companyOrHospital =
      targetCompanyOrJob.trim() || activeCategory.sampleCompany;

    setIsSubmittingReferral(true);
    try {
      const created = await submitCandidateReferralToFirestore({
        referralCode,
        referrerName: cleanReferrerName,
        referrerPhone: cleanReferrerDigits.slice(-10),
        referrerEmail: candidate?.email || undefined,
        referrerUpiOrPayout: referrerUpi.trim() || undefined,
        candidateName: cleanCandName,
        candidatePhone: cleanCandDigits.slice(-10),
        candidateCity: cleanCity,
        domain: activeCategory.firestoreDomain,
        roleOrQualification: cleanRole,
        experience,
        targetJobId: 'general_referral',
        targetJobTitle: `${activeCategory.title} · ${companyOrHospital}`,
        notes: `Referred via Jobsnia.com Refer & Earn (${activeCategory.title})`,
      });

      const updatedLocal = mergeReferralsLists([created], localReferrals);
      setLocalReferrals(updatedLocal);
      saveLocalReferrals(updatedLocal);

      setCandidateName('');
      setCandidatePhone('');
      setCandidateCity('');
      setRoleOrQualification('');
      setTargetCompanyOrJob('');
      setReferralSuccess(
        `Referral submitted for ${created.candidateName} (${activeCategory.title}). Track status below — Rs. 500 unlocks 30 days after joining.`
      );
    } catch (err) {
      setReferralError(
        toFriendlyPortalError(
          err,
          'Could not submit referral right now. Please check your connection and try again.'
        )
      );
    } finally {
      setIsSubmittingReferral(false);
    }
  };

  const selectedCategoryObj =
    REFERRAL_CATEGORIES.find((c) => c.id === selectedCategoryId) || REFERRAL_CATEGORIES[0];

  return (
    <div className="font-poppins bg-white text-slate-900">
      {/* Incoming referral acknowledgment bar when opened via /ref/<CODE> */}
      {incomingReferralCode && (
        <div className="bg-[#E6F8F5] border-b border-[#00BFA6]/30 py-2.5 px-4">
          <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-[#073B4C]">
            <p className="font-medium">
              Invited via Referral Code{' '}
              <span className="font-bold text-[#0B3D91] tabular-nums">
                {incomingReferralCode}
              </span>{' '}
              — Register or apply 100% free across Pharma, Hospitals, Healthcare, IT &amp; Non-IT jobs.
            </p>
            <button
              type="button"
              onClick={onNavigateSearchJobs}
              className="font-semibold text-[#0B3D91] hover:text-[#00796B] inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Explore Live Jobs</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* 1. HERO SECTION */}
      <section
        id="refer-hero"
        className="relative bg-gradient-to-b from-[#F4F8FF] via-white to-white border-b border-slate-200/80 overflow-hidden"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            {/* Hero Left Copy */}
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-xs sm:text-sm font-semibold text-[#00796B] tracking-wide">
                Refer &amp; Earn with Jobsnia.com · India&apos;s Complete Healthcare &amp; Pharma Job Portal
              </p>

              <h1
                className="mt-3 font-bold text-[#0B3D91] tracking-tight leading-[1.14] text-balance"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.35rem)' }}
              >
                Refer Talent. Help Them Get Hired. Earn Rs. 500.
              </h1>

              <p className="mt-4 text-base sm:text-lg font-medium text-slate-800 leading-relaxed max-w-xl">
                Refer Doctors, Nurses, Pharma Professionals, Hospital Staff, IT &amp; Non-IT Talent. Help them get hired, earn rewards on every successful joining.
              </p>

              <p className="mt-2.5 text-sm sm:text-base text-slate-600 leading-relaxed max-w-xl">
                India&apos;s trusted platform for Pharmaceutical, Healthcare, Hospital, Medical, IT &amp; Non-IT jobs.
              </p>

              {/* Hero CTAs */}
              <div className="mt-7 flex flex-wrap items-center gap-3.5">
                <button
                  type="button"
                  onClick={() => scrollToElement('referral-dashboard', false)}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-[#0B3D91] hover:bg-[#082E6E] text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-md shadow-[#0B3D91]/20 hover:shadow-lg transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] focus-visible:ring-offset-2"
                >
                  <Share2 className="w-4 h-4 text-[#00BFA6]" aria-hidden="true" />
                  <span>Get My Referral Link</span>
                </button>

                <button
                  type="button"
                  onClick={() => scrollToElement('rewards-section', false)}
                  className="min-h-[48px] px-6 py-3 rounded-xl bg-white hover:bg-slate-50 border border-[#0B3D91]/25 hover:border-[#00BFA6] text-[#0B3D91] font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA6] focus-visible:ring-offset-2"
                >
                  <IndianRupee className="w-4 h-4 text-[#00796B]" aria-hidden="true" />
                  <span>View Rewards</span>
                </button>

                <a
                  href={whatsappShareHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[48px] px-5 py-3 rounded-xl bg-[#00A88F] hover:bg-[#008E79] text-white font-semibold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-md shadow-[#00BFA6]/25 transition-all duration-200 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00BFA6] focus-visible:ring-offset-2"
                >
                  <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  <span>Share on WhatsApp</span>
                </a>
              </div>

              {/* Clean Unboxed Trust Strip (Zero-Pill Rule) */}
              <div className="mt-8 pt-6 border-t border-slate-200/90 flex flex-wrap items-center gap-x-4 gap-y-2.5 text-xs sm:text-sm font-medium text-slate-700">
                <span className="inline-flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-[#00897B] shrink-0" aria-hidden="true" />
                  <span>Verified Hospitals &amp; Pharma Companies</span>
                </span>
                <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-4 h-4 text-[#0B3D91] shrink-0" aria-hidden="true" />
                  <span>Pan India Jobs</span>
                </span>
                <span className="text-slate-300 hidden sm:inline" aria-hidden="true">
                  ·
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <BadgeCheck className="w-4 h-4 text-[#00897B] shrink-0" aria-hidden="true" />
                  <span>100% Genuine Employers</span>
                </span>
              </div>
            </div>

            {/* Hero Right Side Illustration */}
            <div className="lg:col-span-6 flex items-stretch">
              <div className="w-full rounded-3xl bg-white border border-slate-200/90 shadow-xl shadow-[#0B3D91]/8 p-3 sm:p-4 flex flex-col justify-between">
                <div className="relative w-full h-full min-h-[280px] sm:min-h-[340px] rounded-2xl overflow-hidden bg-gradient-to-br from-[#F7FAFF] to-[#EFFBF9] flex items-center justify-center">
                  {!heroImgFailed ? (
                    <img
                      src={HERO_TEAM_IMAGE_SRC}
                      alt="Doctor, Nurse, Pharmacist, Medical Representative, IT Professional and Hospital Manager team standing together for Jobsnia.com"
                      referrerPolicy="no-referrer"
                      onError={() => setHeroImgFailed(true)}
                      className="w-full h-full object-contain sm:object-cover rounded-2xl"
                    />
                  ) : (
                    <div className="p-8 text-center flex flex-col items-center justify-center gap-4">
                      <div className="w-16 h-16 rounded-2xl bg-[#0B3D91] text-white flex items-center justify-center shadow-md">
                        <Users className="w-8 h-8 text-[#00BFA6]" aria-hidden="true" />
                      </div>
                      <p className="text-base font-bold text-[#0B3D91] max-w-xs">
                        Doctors, Nurses, Pharma, Hospital Staff, IT &amp; Non-IT Professionals
                      </p>
                      <p className="text-xs text-slate-600">
                        Unified Healthcare &amp; Corporate Hiring Network across India
                      </p>
                    </div>
                  )}
                </div>

                <div className="mt-3 px-2 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                  <span className="font-semibold text-[#0B3D91]">
                    Doctors · Nurses · Pharma · Hospital · Paramedical · IT &amp; Non-IT
                  </span>
                  <span className="font-bold text-[#00796B] tabular-nums">
                    Fixed ₹500 / Joining
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. WHO CAN YOU REFER? - 8 Category Cards */}
      <section
        id="referral-categories"
        aria-labelledby="who-can-refer-heading"
        className="bg-white py-14 sm:py-18 border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 max-w-4xl">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00796B]">
                All Healthcare &amp; Corporate Verticals
              </p>
              <h2
                id="who-can-refer-heading"
                className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#0B3D91] tracking-tight"
              >
                Who Can You Refer?
              </h2>
              <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
                Select any category below to start referring qualified friends, colleagues, or batchmates across India.
              </p>
            </div>
          </div>

          <div className="mt-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {REFERRAL_CATEGORIES.map((category) => {
              const Icon = category.icon;
              const isSelected = selectedCategoryId === category.id;
              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleSelectCategory(category)}
                  className={`group text-left rounded-2xl p-6 border transition-all duration-200 flex flex-col justify-between cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B3D91] ${
                    isSelected
                      ? 'bg-[#F4F8FF] border-[#0B3D91] shadow-md shadow-[#0B3D91]/10'
                      : 'bg-white border-slate-200 hover:border-[#00BFA6] hover:shadow-lg hover:shadow-[#0B3D91]/6 hover:-translate-y-0.5'
                  }`}
                >
                  <div>
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center transition-colors duration-200 ${
                        isSelected
                          ? 'bg-[#0B3D91] text-[#00BFA6]'
                          : 'bg-[#EBF3FF] text-[#0B3D91] group-hover:bg-[#0B3D91] group-hover:text-[#00BFA6]'
                      }`}
                    >
                      <Icon className="w-6 h-6" aria-hidden="true" />
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-[#0B3D91]">
                      {category.title}
                    </h3>
                    <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                      {category.subtitle}
                    </p>
                  </div>

                  <div className="mt-5 pt-3.5 border-t border-slate-100 flex items-center justify-between text-xs font-semibold text-[#00796B]">
                    <span>Refer in {category.title}</span>
                    <ArrowRight
                      className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-0.5"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. HOW IT WORKS - 3 Steps */}
      <section
        id="how-it-works"
        aria-labelledby="how-it-works-heading"
        className="bg-[#F8FAFC] py-14 sm:py-18 border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mx-auto text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#00796B]">
              3 Simple Steps
            </p>
            <h2
              id="how-it-works-heading"
              className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#0B3D91] tracking-tight"
            >
              How It Works
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              No complex rules. Share once, help someone build their career, and receive Rs. 500 straight to your account.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_IT_WORKS_STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <article
                  key={item.step}
                  className="bg-white rounded-2xl border border-slate-200/90 p-7 shadow-sm hover:shadow-md transition-shadow duration-200 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-[#0B3D91] text-[#00BFA6] flex items-center justify-center">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="text-2xl font-bold text-[#00BFA6] tabular-nums">
                        {item.step}
                      </span>
                    </div>

                    <h3 className="mt-5 text-lg font-bold text-[#0B3D91] leading-snug">
                      {item.title}
                    </h3>
                    <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  <div className="mt-6 h-1 w-14 rounded-full bg-gradient-to-r from-[#0B3D91] to-[#00BFA6]" aria-hidden="true" />
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. REWARDS SECTION - Centered Marquee Reward Card */}
      <section
        id="rewards-section"
        aria-labelledby="rewards-heading"
        className="bg-white py-14 sm:py-18 border-b border-slate-200/80"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-3xl bg-gradient-to-br from-[#0B3D91] via-[#0B46A6] to-[#007D8A] p-7 sm:p-11 text-white shadow-2xl shadow-[#0B3D91]/18">
            <div className="max-w-3xl mx-auto text-center">
              <div className="w-14 h-14 mx-auto rounded-2xl bg-white/12 border border-white/20 flex items-center justify-center">
                <Award className="w-7 h-7 text-[#00BFA6]" aria-hidden="true" />
              </div>

              <h2
                id="rewards-heading"
                className="mt-5 text-2xl sm:text-4xl font-bold tracking-tight text-balance"
              >
                Refer Anyone, Earn Rs. 500 Fix
              </h2>

              <p className="mt-4 text-sm sm:text-base text-slate-100 leading-relaxed">
                Doctor, Nurse, Pharma, Hospital Staff, Paramedical, Healthcare, IT or Non-IT - For every successful joining through your referral, you will earn a fixed reward of Rs. 500.
              </p>

              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs sm:text-sm font-semibold text-[#A7F3D0]">
                <span>No categories. No confusion. Simple &amp; Transparent.</span>
                <span className="text-white/40" aria-hidden="true">
                  ·
                </span>
                <span>Unlimited Referrals. Unlimited Earning.</span>
              </div>

              {/* Interactive Earning Calculator Strip */}
              <div className="mt-8 rounded-2xl bg-white text-slate-900 p-5 sm:p-6 shadow-lg text-left">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#00796B]">
                      Example Earning Estimator
                    </p>
                    <p className="mt-1 text-base sm:text-xl font-bold text-[#0B3D91] tabular-nums">
                      Refer {estimatorFriends} {estimatorFriends === 1 ? 'friend' : 'friends'} who join = Earn Rs.{' '}
                      {(estimatorFriends * 500).toLocaleString('en-IN')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Select number of friend joinings">
                    {[1, 5, 10, 20, 50].map((count) => (
                      <button
                        key={count}
                        type="button"
                        onClick={() => setEstimatorFriends(count)}
                        className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                          estimatorFriends === count
                            ? 'bg-[#0B3D91] text-white'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {count}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                    Reward will be paid via UPI / Bank Transfer after candidate completes 30 days in the hospital/company.
                  </p>
                  <button
                    type="button"
                    onClick={() => scrollToElement('refer-friend-form', true)}
                    className="min-h-[42px] px-5 py-2 rounded-xl bg-[#00A88F] hover:bg-[#008E79] text-white font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                  >
                    <span>Refer a Friend Now</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. MY REFERRAL DASHBOARD */}
      <section
        id="referral-dashboard"
        aria-labelledby="referral-dashboard-heading"
        className="bg-[#F8FAFC] py-14 sm:py-18 border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00796B]">
                Live Referral Workspace
              </p>
              <h2
                id="referral-dashboard-heading"
                className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#0B3D91] tracking-tight"
              >
                My Referral Dashboard
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Share your unique link, submit a candidate directly, and track joining status &amp; Rs. 500 payouts.
              </p>
            </div>

            {!candidate && (
              <button
                type="button"
                onClick={onNavigateLogin}
                className="min-h-[42px] px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-[#0B3D91] text-xs sm:text-sm font-semibold text-[#0B3D91] inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
              >
                <UserCheck className="w-4 h-4 text-[#00796B]" aria-hidden="true" />
                <span>Sign In to Sync Across Devices</span>
              </button>
            )}
          </div>

          {/* Link & Social Share Bar */}
          <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
              <div className="lg:col-span-6">
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="my-referral-link-display"
                    className="text-xs font-semibold uppercase tracking-wider text-slate-500"
                  >
                    My Unique Referral Link
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftCodeInput(referralCode);
                      setIsEditingCode((prev) => !prev);
                    }}
                    className="text-xs font-semibold text-[#0B3D91] hover:text-[#00796B] underline cursor-pointer"
                  >
                    {isEditingCode ? 'Cancel' : 'Customize Code'}
                  </button>
                </div>

                <div className="mt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                  <div className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#F4F8FF] border border-[#0B3D91]/20 flex items-center justify-between gap-2">
                    <input
                      id="my-referral-link-display"
                      type="text"
                      readOnly
                      value={displayShortLink}
                      aria-label="Your unique Jobsnia referral link"
                      className="w-full bg-transparent text-sm sm:text-base font-bold text-[#0B3D91] focus:outline-none select-all"
                    />
                  </div>

                  <button
                    type="button"
                    onClick={() => void handleCopyReferralLink()}
                    className="min-h-[48px] px-5 py-2.5 rounded-xl bg-[#0B3D91] hover:bg-[#082E6E] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-4 h-4 text-[#00BFA6]" aria-hidden="true" />
                        <span>Copied Link</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 text-[#00BFA6]" aria-hidden="true" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                </div>

                {isEditingCode && (
                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      value={draftCodeInput}
                      onChange={(e) => setDraftCodeInput(e.target.value)}
                      maxLength={24}
                      placeholder="e.g. USER123 or DRANANYA"
                      aria-label="Custom referral code"
                      className="min-h-[40px] px-3 py-1.5 rounded-lg border border-slate-300 text-sm text-slate-900 uppercase focus:border-[#0B3D91] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleSaveCustomCode}
                      className="min-h-[40px] px-4 py-1.5 rounded-lg bg-[#00A88F] hover:bg-[#008E79] text-white text-xs font-semibold cursor-pointer"
                    >
                      Save Code
                    </button>
                  </div>
                )}
              </div>

              {/* Share Buttons: WhatsApp most prominent */}
              <div className="lg:col-span-6">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Instant Share On
                </p>
                <div className="mt-2 flex flex-wrap items-center gap-2.5">
                  <a
                    href={whatsappShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[48px] flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-[#00A88F] hover:bg-[#008E79] text-white font-semibold text-sm inline-flex items-center justify-center gap-2 shadow-md shadow-[#00BFA6]/25 transition-all whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>WhatsApp</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-80" aria-hidden="true" />
                  </a>

                  <a
                    href={telegramShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0B3D91] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Send className="w-3.5 h-3.5 text-[#00897B]" aria-hidden="true" />
                    <span>Telegram</span>
                  </a>

                  <a
                    href={linkedinShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0B3D91] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>LinkedIn</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                  </a>

                  <a
                    href={facebookShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-4 py-2.5 rounded-xl bg-[#F1F5F9] hover:bg-[#E2E8F0] text-[#0B3D91] font-semibold text-xs sm:text-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0"
                  >
                    <span>Facebook</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-70" aria-hidden="true" />
                  </a>
                </div>
              </div>
            </div>

            {/* 5 Stats Row */}
            <div className="mt-7 pt-6 border-t border-slate-200 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4">
                <p className="text-xs font-medium text-slate-500">Total Referrals</p>
                <p className="mt-1 text-2xl font-bold text-[#0B3D91] tabular-nums">
                  {stats.totalReferrals}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4">
                <p className="text-xs font-medium text-slate-500">Registered</p>
                <p className="mt-1 text-2xl font-bold text-[#0B3D91] tabular-nums">
                  {stats.registered}
                </p>
              </div>
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200/80 p-4">
                <p className="text-xs font-medium text-slate-500">Joined</p>
                <p className="mt-1 text-2xl font-bold text-[#00796B] tabular-nums">
                  {stats.joined}
                </p>
              </div>
              <div className="rounded-xl bg-[#EBF9F6] border border-[#00BFA6]/30 p-4">
                <p className="text-xs font-medium text-[#00695C]">Total Earned</p>
                <p className="mt-1 text-2xl font-bold text-[#00695C] tabular-nums">
                  ₹{stats.totalEarned.toLocaleString('en-IN')}
                </p>
              </div>
              <div className="col-span-2 sm:col-span-1 rounded-xl bg-[#F4F8FF] border border-[#0B3D91]/15 p-4">
                <p className="text-xs font-medium text-[#0B3D91]">Pending</p>
                <p className="mt-1 text-2xl font-bold text-[#0B3D91] tabular-nums">
                  ₹{stats.pendingAmount.toLocaleString('en-IN')}
                </p>
              </div>
            </div>
          </div>

          {/* Direct Refer Form + History Table Grid */}
          <div className="mt-7 grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
            {/* Submit Referral Form */}
            <form
              id="refer-friend-form"
              onSubmit={handleSubmitReferral}
              className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 shadow-sm space-y-4"
            >
              <div>
                <h3 className="text-lg font-bold text-[#0B3D91]">
                  Submit a Candidate Referral
                </h3>
                <p className="mt-1 text-xs text-slate-600">
                  Category selected:{' '}
                  <span className="font-semibold text-[#00796B]">
                    {selectedCategoryObj.title}
                  </span>{' '}
                  · Fixed Rs. 500 reward on joining
                </p>
              </div>

              <div>
                <label
                  htmlFor="ref-category-select"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Candidate Category
                </label>
                <select
                  id="ref-category-select"
                  value={selectedCategoryId}
                  onChange={(e) => setSelectedCategoryId(e.target.value)}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-[#0B3D91] focus:outline-none"
                >
                  {REFERRAL_CATEGORIES.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.title} ({cat.subtitle})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ref-candidate-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Friend&apos;s Full Name *
                  </label>
                  <input
                    ref={candidateNameInputRef}
                    id="ref-candidate-name"
                    type="text"
                    required
                    value={candidateName}
                    onChange={(e) => setCandidateName(e.target.value)}
                    placeholder="e.g. Dr. Rohit Verma"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-[#0B3D91] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ref-candidate-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Friend&apos;s Mobile *
                  </label>
                  <input
                    id="ref-candidate-phone"
                    type="tel"
                    required
                    value={candidatePhone}
                    onChange={(e) => setCandidatePhone(e.target.value)}
                    placeholder="10-digit mobile"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-[#0B3D91] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ref-candidate-city"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    City / Location *
                  </label>
                  <input
                    id="ref-candidate-city"
                    type="text"
                    required
                    value={candidateCity}
                    onChange={(e) => setCandidateCity(e.target.value)}
                    placeholder="e.g. Jaipur, Pune, Mumbai"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-[#0B3D91] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ref-candidate-exp"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Experience
                  </label>
                  <select
                    id="ref-candidate-exp"
                    value={experience}
                    onChange={(e) => setExperience(e.target.value)}
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-[#0B3D91] focus:outline-none"
                  >
                    <option value="Fresher (0-1 Years)">Fresher (0-1 Years)</option>
                    <option value="1 – 3 Years">1 – 3 Years</option>
                    <option value="3 – 5 Years">3 – 5 Years</option>
                    <option value="5 – 10 Years">5 – 10 Years</option>
                    <option value="10+ Years">10+ Years</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="ref-candidate-role"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Qualification / Role *
                </label>
                <input
                  id="ref-candidate-role"
                  type="text"
                  required
                  value={roleOrQualification}
                  onChange={(e) => setRoleOrQualification(e.target.value)}
                  placeholder={`e.g. ${selectedCategoryObj.subtitle}`}
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-[#0B3D91] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="ref-target-company"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Preferred Hospital / Company / Live Opening (Optional)
                </label>
                <input
                  id="ref-target-company"
                  type="text"
                  list="jobsnia-live-openings-list"
                  value={targetCompanyOrJob}
                  onChange={(e) => setTargetCompanyOrJob(e.target.value)}
                  placeholder="e.g. Fortis, Sun Pharma, or any matching opening"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-[#0B3D91] focus:outline-none"
                />
                {approvedJobs.length > 0 && (
                  <datalist id="jobsnia-live-openings-list">
                    {approvedJobs.slice(0, 15).map((job) => (
                      <option key={job.id} value={`${job.title} (${job.location})`} />
                    ))}
                  </datalist>
                )}
              </div>

              <div className="pt-2 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="ref-your-name"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Your Name *
                  </label>
                  <input
                    id="ref-your-name"
                    type="text"
                    required
                    value={referrerName}
                    onChange={(e) => setReferrerName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-[#0B3D91] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="ref-your-phone"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Your Mobile *
                  </label>
                  <input
                    id="ref-your-phone"
                    type="tel"
                    required
                    value={referrerPhone}
                    onChange={(e) => setReferrerPhone(e.target.value)}
                    placeholder="For Rs. 500 payout updates"
                    className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-[#0B3D91] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="ref-your-upi"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  UPI ID / Bank Account Note (Optional)
                </label>
                <input
                  id="ref-your-upi"
                  type="text"
                  value={referrerUpi}
                  onChange={(e) => setReferrerUpi(e.target.value)}
                  placeholder="e.g. yourname@okicici or add later"
                  className="w-full min-h-[42px] px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-900 focus:bg-white focus:border-[#0B3D91] focus:outline-none"
                />
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={termsAccepted}
                  onChange={(e) => setTermsAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0B3D91] focus:ring-[#0B3D91]"
                />
                <span>
                  I confirm my friend is looking for a job and agrees to be contacted by Jobsnia.com (100% free placement, Rs. 500 paid 30 days after joining).
                </span>
              </label>

              {referralError && (
                <p
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700"
                >
                  {referralError}
                </p>
              )}

              {referralSuccess && (
                <div
                  role="status"
                  className="rounded-xl bg-[#E6F8F5] border border-[#00BFA6]/40 px-3.5 py-2.5 text-xs font-medium text-[#005B4F] flex items-start gap-2"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#00897B] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{referralSuccess}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmittingReferral}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-[#0B3D91] hover:bg-[#082E6E] disabled:opacity-60 text-white font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Send className="w-4 h-4 text-[#00BFA6]" aria-hidden="true" />
                <span>{isSubmittingReferral ? 'Submitting Referral...' : 'Submit Referral & Earn Rs. 500'}</span>
              </button>
            </form>

            {/* Referral History Table */}
            <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <h3 className="text-lg font-bold text-[#0B3D91]">
                    Referral History
                  </h3>
                  <p className="text-xs text-slate-500">
                    Real-time status from submission to 30-day joining payout
                  </p>
                </div>

                <div
                  className="inline-flex items-center p-1 rounded-xl bg-slate-100"
                  role="tablist"
                  aria-label="Filter referral history"
                >
                  {(['All', 'Pending', 'Joined', 'Paid'] as const).map((tab) => (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={historyFilter === tab}
                      onClick={() => setHistoryFilter(tab)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        historyFilter === tab
                          ? 'bg-white text-[#0B3D91] shadow-xs'
                          : 'text-slate-600 hover:text-[#0B3D91]'
                      }`}
                    >
                      {tab}
                    </button>
                  ))}
                </div>
              </div>

              {filteredHistory.length === 0 ? (
                <div className="p-8 sm:p-10 text-center">
                  <div className="w-12 h-12 mx-auto rounded-2xl bg-[#F4F8FF] text-[#0B3D91] flex items-center justify-center">
                    <Users className="w-6 h-6 text-[#00897B]" aria-hidden="true" />
                  </div>
                  <h4 className="mt-4 text-base font-bold text-[#0B3D91]">
                    No referrals recorded yet
                  </h4>
                  <p className="mt-1.5 text-xs sm:text-sm text-slate-600 max-w-md mx-auto">
                    Submit your first friend on the left or share your link on WhatsApp to start tracking registrations, joinings, and Rs. 500 payouts here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <th className="py-3.5 px-4">Name</th>
                        <th className="py-3.5 px-4">Category</th>
                        <th className="py-3.5 px-4">Company / Hospital</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4 text-right">Reward</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs sm:text-sm">
                      {filteredHistory.map((item) => {
                        const isPaid = item.status === 'Reward Paid';
                        const isJoined = item.status === 'Joined';
                        const isIneligible = item.status === 'Not Eligible';
                        return (
                          <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-[#0B3D91]">
                                {item.candidateName}
                              </p>
                              <p className="text-[11px] text-slate-500">
                                {item.candidateCity}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-slate-700 font-medium">
                              {formatCategoryDisplay(item)}
                            </td>
                            <td className="py-3.5 px-4 text-slate-600">
                              {formatCompanyDisplay(item)}
                            </td>
                            <td className="py-3.5 px-4">
                              <span
                                className={`inline-flex items-center gap-1.5 font-semibold whitespace-nowrap ${
                                  isPaid
                                    ? 'text-[#00695C]'
                                    : isJoined
                                      ? 'text-[#0B3D91]'
                                      : isIneligible
                                        ? 'text-slate-500'
                                        : 'text-amber-700'
                                }`}
                              >
                                {isPaid || isJoined ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                ) : (
                                  <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                                )}
                                <span>{item.status}</span>
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-right font-bold text-[#0B3D91] tabular-nums whitespace-nowrap">
                              {isIneligible
                                ? '₹0'
                                : `₹${(item.rewardAmount || 500).toLocaleString('en-IN')}`}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* 6. WHY JOBSNIA.COM? */}
      <section
        id="why-jobsnia"
        aria-labelledby="why-jobsnia-heading"
        className="bg-white py-14 sm:py-18 border-b border-slate-200/80"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00796B]">
                Trusted Since 2012
              </p>
              <h2
                id="why-jobsnia-heading"
                className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#0B3D91] tracking-tight"
              >
                Why Jobsnia.com?
              </h2>
              <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
                Built by Vardhman Consultancy Services to connect genuine healthcare, pharma, and corporate professionals with verified employers across India.
              </p>
              <div className="mt-6">
                <button
                  type="button"
                  onClick={onNavigateSearchJobs}
                  className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#F4F8FF] hover:bg-[#E7F0FF] text-[#0B3D91] font-semibold text-sm inline-flex items-center gap-2 transition-colors cursor-pointer"
                >
                  <span>Browse Active Jobs</span>
                  <ArrowRight className="w-4 h-4 text-[#00897B]" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {WHY_JOBSNIA_POINTS.map((point) => {
                const Icon = point.icon;
                return (
                  <article
                    key={point.title}
                    className="rounded-2xl border border-slate-200/90 bg-white p-6 hover:border-[#00BFA6] transition-colors"
                  >
                    <div className="w-11 h-11 rounded-xl bg-[#EBF9F6] text-[#00796B] flex items-center justify-center">
                      <Icon className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <h3 className="mt-4 text-base font-bold text-[#0B3D91] leading-snug">
                      {point.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {point.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* 7. TOP REFERRERS LEADERBOARD */}
      <section
        id="top-referrers"
        aria-labelledby="leaderboard-heading"
        className="bg-[#F8FAFC] py-14 sm:py-18 border-b border-slate-200/80"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00796B]">
                Monthly Community Leaders
              </p>
              <h2
                id="leaderboard-heading"
                className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#0B3D91] tracking-tight"
              >
                Top Referrers Leaderboard
              </h2>
              <p className="mt-1.5 text-sm text-slate-600">
                Top 5 referrers of the month helping professionals get hired across India.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0B3D91]">
              <Trophy className="w-4 h-4 text-[#00897B]" aria-hidden="true" />
              <span>Fixed ₹500 per verified joining</span>
            </div>
          </div>

          <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-[#F4F8FF] text-xs font-semibold uppercase tracking-wider text-[#0B3D91]">
                    <th className="py-4 px-5">Rank</th>
                    <th className="py-4 px-5">Referrer Name</th>
                    <th className="py-4 px-5">City</th>
                    <th className="py-4 px-5">Primary Category</th>
                    <th className="py-4 px-5 text-right">Monthly Earning</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {TOP_REFERRERS_MONTH.map((leader) => (
                    <tr key={leader.rank} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-4 px-5 font-bold text-[#00796B] tabular-nums">
                        #{leader.rank}
                      </td>
                      <td className="py-4 px-5 font-bold text-[#0B3D91]">
                        {leader.name}
                      </td>
                      <td className="py-4 px-5 text-slate-600">
                        {leader.city}
                      </td>
                      <td className="py-4 px-5 text-slate-700 font-medium">
                        {leader.category}
                      </td>
                      <td className="py-4 px-5 text-right font-bold text-[#00695C] tabular-nums">
                        ₹{leader.earning.toLocaleString('en-IN')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ SECTION */}
      <section
        id="referral-faq"
        aria-labelledby="faq-heading"
        className="bg-white py-14 sm:py-18 border-b border-slate-200/80"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#00796B]">
              Clear &amp; Transparent Answers
            </p>
            <h2
              id="faq-heading"
              className="mt-1.5 text-2xl sm:text-3xl font-bold text-[#0B3D91] tracking-tight"
            >
              Frequently Asked Questions
            </h2>
          </div>

          <div className="mt-9 divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white overflow-hidden">
            {REFERRAL_FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div key={faq.question}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between gap-4 hover:bg-slate-50 transition-colors cursor-pointer"
                  >
                    <span className="text-sm sm:text-base font-bold text-[#0B3D91]">
                      {faq.question}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#00897B] shrink-0 transition-transform duration-200 ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>
                  {isOpen && (
                    <div className="px-6 pb-5 text-sm text-slate-600 leading-relaxed">
                      {faq.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA */}
      <section
        id="referral-cta"
        className="bg-gradient-to-r from-[#0B3D91] via-[#0D4AA8] to-[#00897B] py-14 sm:py-18 text-white"
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl sm:text-4xl font-bold tracking-tight text-balance">
            Start Referring Today. Earn Rs. 500 Per Joining.
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-100 max-w-2xl mx-auto">
            Help Doctors, Nurses, Pharma Specialists, Hospital Staff, IT &amp; Non-IT talent find verified careers across India with zero candidate fees.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <button
              type="button"
              onClick={() => scrollToElement('refer-friend-form', true)}
              className="min-h-[50px] px-7 py-3 rounded-xl bg-white hover:bg-slate-100 text-[#0B3D91] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-lg transition-all cursor-pointer"
            >
              <span>Start Referring Now - It&apos;s Free</span>
              <ArrowRight className="w-4 h-4 text-[#00897B]" aria-hidden="true" />
            </button>

            <a
              href={whatsappShareHref}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[50px] px-6 py-3 rounded-xl bg-[#00BFA6] hover:bg-[#00A88F] text-[#04243A] font-bold text-sm sm:text-base inline-flex items-center justify-center gap-2 shadow-lg transition-all"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>Share Link on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
