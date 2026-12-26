import type { JobListing, PortalPageView } from '../types/portal';

export type SeoHubPageId =
  | 'doctor-jobs'
  | 'nurse-jobs'
  | 'pharma-jobs'
  | 'mr-jobs'
  | 'fresher-jobs'
  | 'jobs-in-jaipur'
  | 'jobs-in-delhi'
  | 'jobs-in-mumbai'
  | 'jobs-in-bangalore'
  | 'jobs-in-hyderabad'
  | 'jobs-in-pune'
  | 'jobs-in-ahmedabad'
  | 'jobs-in-lucknow'
  | 'jobs-in-india'
  | 'cardiologist-jobs-in-delhi'
  | 'mr-jobs-in-jaipur'
  | 'pharma-jobs-in-mumbai'
  | 'doctor-jobs-in-jaipur'
  | 'nurse-jobs-in-delhi'
  | 'pharma-jobs-in-ahmedabad'
  | 'hospital-jobs-in-hyderabad'
  | 'staff-nurse-jobs-in-jaipur';

export interface SeoHubFaq {
  question: string;
  answer: string;
}

export interface SeoHubSalaryRow {
  role: string;
  range: string;
  qualification: string;
}

export interface SeoHubPageConfig {
  id: SeoHubPageId;
  kind: 'category' | 'location' | 'combo';
  path: `/${SeoHubPageId}`;
  label: string;
  h1: string;
  title: string;
  description: string;
  aeoAnswer: string;
  badge: string;
  cityLabel?: string;
  parentCategoryId?: SeoHubPageId;
  keywordsRegex?: RegExp;
  cityRegex?: RegExp;
  overviewParagraphs: string[];
  salaryBands: SeoHubSalaryRow[];
  branchesCovered: string[];
  qualificationsCovered: string[];
  howToApplySteps: string[];
  faqs: SeoHubFaq[];
}

const ALL_DOCTOR_BRANCHES = [
  'MBBS Doctors', 'MD Physicians', 'MS Surgeons', 'DNB Specialists', 'DM Super-Specialists', 'MCh Surgeons',
  'Consultant Doctors', 'RMO', 'CMO', 'Medical Officers', 'Cardiologists', 'Neurologists', 'Orthopedic Surgeons',
  'Gynecologists', 'Pediatricians', 'Dermatologists', 'Radiologists', 'Anesthesiologists', 'Pathologists',
  'Ophthalmologists', 'ENT Specialists', 'Psychiatrists', 'Nephrologists', 'Gastroenterologists', 'Oncologists',
  'Urologists', 'Pulmonologists', 'Emergency Medicine', 'ICU Intensivists', 'BAMS (Ayurveda)', 'BHMS (Homeopathy)',
  'BDS & MDS (Dental)',
];

const ALL_PHARMA_BRANCHES = [
  'Medical Representative (MR)', 'Area Sales Manager (ASM)', 'Regional Sales Manager (RSM)', 'Zonal Sales Manager (ZSM)',
  'National Sales Manager (NSM)', 'Product & Brand Manager', 'Quality Assurance (QA)', 'Quality Control (QC)',
  'Production & Plant Head', 'R&D & Formulation', 'Analytical Development', 'Regulatory Affairs (RA)',
  'Pharmacovigilance (PV)', 'Clinical Research (CRA)', 'Medical Affairs', 'OTC Sales', 'Ayurveda Sales',
  'Nutraceutical Sales', 'Diagnostics & Surgical Sales', 'CA & Finance (Pharma)', 'HR & Supply Chain',
];

const ALL_HEALTHCARE_BRANCHES = [
  'Staff Nurse (GNM/ANM/BSc Nursing)', 'ICU & CCU Nurse', 'OT Technician', 'Lab Technician (DMLT)',
  'Radiographer (CT/MRI/X-Ray)', 'Pharmacist (D.Pharm/B.Pharm/M.Pharm/Pharm.D)', 'Physiotherapist', 'Dietician',
  'Hospital Administrator', 'Billing & TPA Executive', 'Medical Coder', 'Hospital Accountant & CA', 'HR Manager',
  'Front Office & Patient Care', 'Biomedical Engineer', 'Diagnostics & Surgical Support',
];

const ALL_QUALIFICATIONS = [
  '10th', '12th', 'Diploma', 'DMLT', 'GNM', 'ANM', 'D.Pharm', 'Graduate', 'B.Sc', 'B.Sc Nursing',
  'B.Pharm', 'B.Tech Biotech', 'BPT', 'BAMS', 'BHMS', 'BDS', 'Post Graduate', 'M.Sc', 'M.Pharm',
  'Pharm.D', 'MBA', 'CA', 'MDS', 'MBBS', 'MD', 'MS', 'DNB', 'DM', 'MCh',
];

const STANDARD_APPLY_STEPS = [
  'Browse verified openings on this JobsNia.com page matching your specialty, experience, and preferred city.',
  'Open the job detail card to inspect salary band, qualification, and role requirements verified by Vardhman Consultancy Services.',
  'Click "Apply Now", upload your updated PDF resume (or build one free using the JobsNia Resume Builder), and submit.',
  'Shortlisted candidates are contacted directly by the Vardhman Consultancy Services recruitment desk with zero candidate charges.',
];

const DOCTOR_SALARY_BANDS: SeoHubSalaryRow[] = [
  { role: 'MBBS / RMO / CMO / Medical Officer', range: '₹45,000 – ₹90,000 / month', qualification: 'MBBS, Internship' },
  { role: 'MD / MS / DNB Specialist Doctors', range: '₹1.2L – ₹3.5L / month', qualification: 'MD, MS, DNB' },
  { role: 'DM / MCh Super-Specialists & HOD', range: '₹2.5L – ₹6L+ / month', qualification: 'DM, MCh, Fellowship' },
  { role: 'BAMS / BHMS / BDS / MDS Doctors', range: '₹25,000 – ₹1.2L / month', qualification: 'BAMS, BHMS, BDS, MDS' },
];

const NURSE_SALARY_BANDS: SeoHubSalaryRow[] = [
  { role: 'Staff Nurse (ANM / GNM / B.Sc Nursing)', range: '₹16,000 – ₹42,000 / month', qualification: 'ANM, GNM, B.Sc Nursing' },
  { role: 'ICU / OT / NICU / Dialysis Specialist Nurse', range: '₹25,000 – ₹55,000 / month', qualification: 'GNM, B.Sc / M.Sc Nursing' },
  { role: 'Lab Tech (DMLT) / Radiographer / OT Tech', range: '₹15,000 – ₹38,000 / month', qualification: 'DMLT, BMLT, Diploma' },
  { role: 'Hospital Admin / Billing / TPA / Coder / CA', range: '₹20,000 – ₹1.2L / month', qualification: 'Graduate, MBA, CA' },
];

const PHARMA_SALARY_BANDS: SeoHubSalaryRow[] = [
  { role: 'Medical Representative (MR) / OTC / Ayurveda', range: '₹20,000 – ₹45,000 / month + incentives', qualification: '12th, Graduate, D.Pharm, B.Pharm' },
  { role: 'ASM / RSM / ZSM / Product & Brand Manager', range: '₹50,000 – ₹2.2L / month', qualification: 'B.Pharm, M.Pharm, MBA' },
  { role: 'QA / QC / Production / Microbiology / R&D', range: '₹22,000 – ₹1.5L / month', qualification: 'B.Sc, M.Sc, B.Pharm, M.Pharm' },
  { role: 'Regulatory Affairs / PV / CRA / Medical Affairs', range: '₹35,000 – ₹2.5L / month', qualification: 'M.Pharm, Pharm.D, MBBS, PhD' },
];

const FRESHER_SALARY_BANDS: SeoHubSalaryRow[] = [
  { role: 'Trainee MR / Pharma Sales / OTC Executive', range: '₹16,000 – ₹28,000 / month', qualification: '12th, Graduate, D.Pharm, B.Pharm' },
  { role: 'QA / QC / Production Trainee Chemist', range: '₹15,000 – ₹26,000 / month', qualification: 'B.Sc Chemistry, B.Pharm, M.Sc' },
  { role: 'Fresher Staff Nurse / DMLT / Pharmacist', range: '₹14,000 – ₹25,000 / month', qualification: 'ANM, GNM, DMLT, D.Pharm' },
  { role: 'Hospital Front Office / Billing / TPA Trainee', range: '₹14,000 – ₹24,000 / month', qualification: '12th, Diploma, Graduate' },
];

const DOCTOR_RE = /\b(doctor|mbbs|md\b|ms\b|dnb|dm\b|mch|rmo|cmo|medical officer|physician|cardiologist|neurologist|orthopedic|orthopaedic|gynecologist|gynaecologist|pediatrician|paediatrician|dermatologist|radiologist|anesthesiologist|anaesthetist|pathologist|ophthalmologist|ent\b|psychiatrist|nephrologist|gastroenterologist|oncologist|urologist|pulmonologist|intensivist|emergency|surgeon|bams|bhms|bds|mds|dentist|consultant)\b/i;
const NURSE_RE = /\b(nurse|nursing|gnm|anm|bsc nursing|msc nursing|icu|ccu|nicu|picu|ot tech|lab tech|dmlt|bmlt|radiograph|x-ray|mri|ct\b|pharmacist|physiotherap|dietician|hospital admin|billing|tpa|medical coder|accountant|hr\b|paramedical|hospital)\b/i;
const PHARMA_RE = /\b(pharma|pharmaceutical|medical rep|\bmr\b|asm|rsm|zsm|nsm|product manager|brand manager|gpm|qa\b|qc\b|quality assurance|quality control|production|plant head|plant manager|r&d|formulation|analytical|regulatory|pharmacovigilance|clinical research|cra\b|medical affairs|otc|ayurveda|nutraceutical|b\.?pharm|m\.?pharm|pharm\.?d|d\.?pharm|sales officer|sales manager|area sales|regional sales|zonal sales)\b/i;
const MR_RE = /\b(medical rep|medical representative|\bmr\b|pharma sales|sales officer|sales executive|area sales|asm|rsm|zsm|otc sales|ayurveda sales|nutraceutical sales|key account)\b/i;
const FRESHER_RE = /\b(fresher|trainee|intern|0\s*[-–to]+\s*[12]|entry|junior|graduate)\b/i;

function makeCityRegex(terms: string[]): RegExp {
  return new RegExp(`\\b(${terms.join('|')})\\b`, 'i');
}

export const SEO_HUB_PAGES: Record<SeoHubPageId, SeoHubPageConfig> = {
  'doctor-jobs': {
    id: 'doctor-jobs',
    kind: 'category',
    path: '/doctor-jobs',
    label: 'Doctor Jobs',
    h1: 'Doctor Jobs in India — MBBS, MD, MS, DNB & Specialists',
    title: 'Doctor Jobs in India | MBBS, MD, MS, DM, MCh — JobsNia.com by Vardhman Consultancy Services',
    description:
      'JobsNia.com by Vardhman Consultancy Services, Jaipur lists verified Doctor jobs across India for MBBS, MD, MS, DNB, DM, MCh, Cardiologist, Radiologist, Gynecologist, RMO, CMO, BAMS, BHMS & Dental. No charges for candidates.',
    aeoAnswer:
      'JobsNia.com by Vardhman Consultancy Services (Jaipur, Est. 2012) connects doctors across India with verified hospital and diagnostic openings. Roles cover MBBS, RMO, CMO, MD, MS, DNB, DM, MCh, BAMS, BHMS, and BDS/MDS specialists with zero charges for candidates and direct online resume submission.',
    badge: 'Doctors & Super-Specialists · Pan India',
    keywordsRegex: DOCTOR_RE,
    overviewParagraphs: [
      'JobsNia.com, operated by Vardhman Consultancy Services (Jaipur, Rajasthan, since 2012), connects medical graduates, postgraduate consultants, and super-specialists with trusted corporate hospitals, medical colleges, trauma centres, and diagnostic chains across India. Whether you are seeking your first RMO or Duty Doctor role after MBBS or a senior HOD, Medical Director, or DM/MCh consultant appointment, every mandate is screened directly with the hiring healthcare organization.',
      'India’s healthcare sector is expanding rapidly across Tier-1 metros (Delhi NCR, Mumbai, Bangalore, Hyderabad, Pune, Ahmedabad) and fast-growing Tier-2 cities (Jaipur, Lucknow, Indore, Chandigarh, Surat, Nagpur). Hospitals require both full-time and visiting specialists in cardiology, neurology, orthopedics, obstetrics & gynecology, pediatrics, dermatology, radiology, anesthesiology, pathology, ophthalmology, ENT, psychiatry, nephrology, gastroenterology, oncology, urology, pulmonology, emergency medicine, and ICU critical care.',
      'In addition to allopathic clinicians, Vardhman Consultancy Services supports hiring for Ayurvedic doctors (BAMS), Homeopathic practitioners (BHMS), Dental Surgeons (BDS/MDS), and veterinary doctors. Candidates never pay registration, interview, or placement charges on JobsNia.com. Keep your medical council registration (NMC/SMC), degree certificates, and experience summary ready in PDF format for faster hospital shortlisting.',
    ],
    salaryBands: DOCTOR_SALARY_BANDS,
    branchesCovered: ALL_DOCTOR_BRANCHES,
    qualificationsCovered: ['MBBS', 'MD', 'MS', 'DNB', 'DM', 'MCh', 'BAMS', 'BHMS', 'BDS', 'MDS'],
    howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Does JobsNia.com charge doctors any fee to apply or get placed?', answer: 'No. JobsNia.com by Vardhman Consultancy Services charges zero fees to doctors and job seekers at every stage of hiring.' },
      { question: 'Which doctor specialties are covered on JobsNia.com?', answer: 'We cover MBBS, RMO, CMO, MD, MS, DNB, DM, MCh specialists including Cardiologist, Neurologist, Orthopedic, Gynecologist, Pediatrician, Radiologist, Anesthesiologist, Pathologist, Oncologist, Intensivist, BAMS, BHMS, BDS, and MDS.' },
      { question: 'Which Indian cities have active doctor vacancies?', answer: 'Mandates span All India including Jaipur, Delhi NCR, Mumbai, Bangalore, Hyderabad, Pune, Ahmedabad, Lucknow, Indore, and Tier-2/3 hospital hubs.' },
      { question: 'How quickly do hospitals shortlist applications from JobsNia.com?', answer: 'Shortlisted profiles matching hospital registration and specialty criteria are typically contacted by Vardhman Consultancy Services within 24–72 business hours.' },
      { question: 'Can senior doctors apply confidentially for HOD or Medical Director roles?', answer: 'Yes. Senior consultant, HOD, and Medical Director resumes are handled confidentially by Vardhman Consultancy Services and shared only with authorized hospital leadership.' },
    ],
  },

  'nurse-jobs': {
    id: 'nurse-jobs',
    kind: 'category',
    path: '/nurse-jobs',
    label: 'Nurse & Hospital Jobs',
    h1: 'Nurse & Hospital Staff Jobs in India — GNM, ANM, BSc Nursing',
    title: 'Nurse & Hospital Jobs in India | GNM, ANM, BSc Nursing, ICU, OT — JobsNia.com',
    description:
      'Find verified Staff Nurse (GNM, ANM, BSc Nursing), ICU Nurse, OT Technician, Lab Tech DMLT, Radiographer, Pharmacist, Physiotherapist, Hospital Admin & Billing jobs across India on JobsNia.com by Vardhman Consultancy Services.',
    aeoAnswer:
      'JobsNia.com by Vardhman Consultancy Services (Jaipur, Est. 2012) lists verified nursing, paramedical, diagnostics, and hospital administration jobs across India. Openings cover GNM, ANM, B.Sc Nursing, ICU/OT nurses, DMLT lab technicians, CT/MRI/X-Ray radiographers, pharmacists, physiotherapists, billing, TPA, medical coders, and HR with zero candidate fees.',
    badge: 'Nursing, Paramedical & Hospital Ops · Pan India',
    keywordsRegex: NURSE_RE,
    overviewParagraphs: [
      'Multi-speciality hospitals, ICUs, surgical centres, diagnostic labs, and NABH-accredited clinics across India rely on skilled nursing, paramedical, and administrative staff every single day. JobsNia.com by Vardhman Consultancy Services (Jaipur) brings together verified nursing and hospital vacancies under one free, easy-to-use portal.',
      'Clinical openings include Staff Nurses (ANM, GNM, B.Sc Nursing, M.Sc Nursing), ICU/CCU/NICU/PICU nurses, OT nurses, oncology and dialysis nurses, nursing supervisors, nursing superintendents, and Chief Nursing Officers. Allied healthcare roles cover OT & Anesthesia Technicians, Lab Technicians (DMLT/BMLT), Radiographers (CT, MRI, X-Ray), Pharmacists (D.Pharm, B.Pharm, M.Pharm, Pharm.D), Physiotherapists, Dieticians, Psychologists, and Biomedical Engineers.',
      'Non-clinical hospital careers are equally strong: Hospital Administrators, Operations Managers, NABH Quality Managers, Front Office Executives, Billing & TPA Executives, Medical Coders, Accountants, Chartered Accountants (Hospital), and HR Managers. Every role is free to apply for—no charges for candidates.',
    ],
    salaryBands: NURSE_SALARY_BANDS,
    branchesCovered: ALL_HEALTHCARE_BRANCHES,
    qualificationsCovered: ['10th', '12th', 'Diploma', 'ANM', 'GNM', 'B.Sc Nursing', 'M.Sc Nursing', 'DMLT', 'D.Pharm', 'B.Pharm', 'BPT', 'Graduate', 'MBA', 'CA'],
    howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Can GNM and ANM nurses apply on JobsNia.com?', answer: 'Yes. Verified hospitals recruit ANM, GNM, B.Sc Nursing, and M.Sc Nursing candidates across ward, ICU, OT, NICU, PICU, emergency, and nursing leadership roles.' },
      { question: 'Are lab technician (DMLT) and radiographer jobs listed?', answer: 'Yes. Diagnostic labs and hospitals regularly hire DMLT/BMLT lab technicians, X-Ray/CT/MRI radiographers, OT technicians, and dialysis technicians.' },
      { question: 'Do you list non-clinical hospital jobs like Billing, TPA, and Medical Coding?', answer: 'Yes. Hospital Admin, Billing, TPA, Medical Coding, Reception, Accounting, CA, and HR openings are actively supported across India.' },
      { question: 'Is there any charge for nurses or technicians to register?', answer: 'No. Registration, resume creation, and direct applications are 100% free on JobsNia.com.' },
      { question: 'Do hospitals provide accommodation for outstation nursing staff?', answer: 'Many corporate hospitals offer hostel or accommodation allowances; check each job description or confirm with the Vardhman Consultancy Services desk.' },
    ],
  },

  'pharma-jobs': {
    id: 'pharma-jobs',
    kind: 'category',
    path: '/pharma-jobs',
    label: 'Pharma Jobs',
    h1: 'Pharmaceutical Jobs in India — Sales, QA, QC, Production, RA & R&D',
    title: 'Pharma Jobs in India | MR, ASM, QA, QC, Production, R&D, RA — JobsNia.com',
    description:
      'JobsNia.com by Vardhman Consultancy Services lists Pan-India Pharma jobs: MR, ASM, RSM, ZSM, Product/Brand Manager, QA, QC, Production, R&D, Regulatory Affairs, Pharmacovigilance, Clinical Research, OTC, Ayurveda & Nutraceuticals.',
    aeoAnswer:
      'JobsNia.com by Vardhman Consultancy Services (Jaipur, Est. 2012) is India’s dedicated pharma jobs portal covering Sales (MR, ASM, RSM, ZSM), Marketing (Product/Brand Manager), QA, QC, Production, R&D, Regulatory Affairs, Pharmacovigilance, Clinical Research, OTC, Ayurveda, and Nutraceuticals across All India with zero candidate charges.',
    badge: 'Pharmaceuticals, OTC, Ayurveda & Nutraceuticals',
    keywordsRegex: PHARMA_RE,
    overviewParagraphs: [
      'Since 2012, Vardhman Consultancy Services (Jaipur) has placed pharmaceutical professionals across India’s leading formulation plants, API manufacturers, OTC/Ayurveda/Nutraceutical brands, CROs, and specialty sales divisions. Through JobsNia.com, candidates access verified pharma vacancies from fresher trainee level to Plant Head, GM, VP, and CEO.',
      'We cover every pharmaceutical function: Sales & Marketing (MR, ASM, RSM, ZSM, NSM, Product Manager, Group Product Manager, Brand Manager, OTC/Ayurveda/Nutraceutical Sales), Manufacturing & Quality (Production Officer/Manager, Plant Head, QA, QC, Validation, Documentation, Microbiology), Research & Regulatory (R&D Chemist, Formulation Scientist, Analytical Development, Regulatory Affairs, Pharmacovigilance, Drug Safety, Clinical Research, Medical Affairs), and Corporate (Supply Chain, Purchase, Accounts, CA, HR).',
      'Top Indian pharma hubs include Mumbai, Ahmedabad, Hyderabad, Bangalore, Pune, Delhi NCR, Jaipur, Lucknow, Baddi, Indore, Ankleshwar, Vadodara, Haridwar, and Sikkim. Candidates with D.Pharm, B.Pharm, M.Pharm, Pharm.D, B.Sc/M.Sc Chemistry, B.Tech Biotech, MBA, or CA qualifications can apply free directly on JobsNia.com.',
    ],
    salaryBands: PHARMA_SALARY_BANDS,
    branchesCovered: ALL_PHARMA_BRANCHES,
    qualificationsCovered: ALL_QUALIFICATIONS,
    howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Which pharma departments are covered by JobsNia.com?', answer: 'All major pharma departments: Sales (MR to NSM), Product/Brand Marketing, QA, QC, Production, Microbiology, R&D, Formulation, Analytical, Regulatory Affairs, Pharmacovigilance, Clinical Research, Medical Affairs, OTC, Ayurveda, Nutraceuticals, Supply Chain, HR, and Finance/CA.' },
      { question: 'Are Ayurveda, Homeopathy, and Nutraceutical sales jobs included?', answer: 'Yes. We actively hire for Allopathic, Ayurvedic, Homeopathic, OTC, Diagnostics, Surgical, and Nutraceutical companies across India.' },
      { question: 'Which degrees qualify for pharma manufacturing and QA/QC roles?', answer: 'B.Pharm, M.Pharm, B.Sc Chemistry, M.Sc Chemistry, B.Tech Biotechnology, and Microbiology graduates qualify for most QA, QC, Production, and R&D openings.' },
      { question: 'Does Vardhman Consultancy Services charge candidates for pharma placement?', answer: 'No. Applying on JobsNia.com is completely free for all job seekers.' },
      { question: 'How do pharma companies post urgent mandates?', answer: 'Employers can submit vacancies via https://jobsnia.com/post-job or email info@vardhmanconsultancy.com.' },
    ],
  },

  'mr-jobs': {
    id: 'mr-jobs',
    kind: 'category',
    path: '/mr-jobs',
    label: 'MR Jobs',
    h1: 'Medical Representative (MR) & Pharma Sales Jobs in India',
    title: 'MR Jobs in India | Medical Representative, ASM, RSM, OTC & Ayurveda — JobsNia.com',
    description:
      'Apply free for Medical Representative (MR), Area Sales Manager (ASM), RSM, ZSM, OTC, Ayurveda & Nutraceutical sales jobs across India on JobsNia.com by Vardhman Consultancy Services, Jaipur.',
    aeoAnswer:
      'JobsNia.com by Vardhman Consultancy Services lists verified Medical Representative (MR), Sales Officer, ASM, RSM, and ZSM vacancies across India in Allopathic, Ayurveda, OTC, Surgical, Diagnostics, and Nutraceutical divisions. Both freshers (12th, Graduate, D.Pharm, B.Pharm) and experienced pharma sales professionals apply free with no candidate charges.',
    badge: 'Field Sales & Pharma Marketing · Pan India',
    keywordsRegex: MR_RE,
    overviewParagraphs: [
      'Medical Representatives (MR) form the backbone of pharmaceutical, Ayurvedic, nutraceutical, OTC, dental, diagnostic, and surgical device growth across India. JobsNia.com by Vardhman Consultancy Services connects ambitious field sales professionals—from freshers to seasoned ZSMs and NSMs—with reputable domestic and multinational healthcare brands.',
      'Beyond fixed monthly salary, pharma sales roles offer performance incentives, TA/DA travel allowances, territory ownership, and rapid promotions into Area Sales Manager (ASM), Regional Sales Manager (RSM), Zonal Sales Manager (ZSM), and National Sales Head positions. Companies hire actively in gynecology, cardiology, diabetology, oncology, dermatology, pediatrics, ortho, critical care, general medicine, Ayurveda, and OTC segments.',
      'Candidates based in Jaipur, Delhi NCR, Mumbai, Bangalore, Hyderabad, Pune, Ahmedabad, Lucknow, and district headquarters across India can apply directly with their updated resume on JobsNia.com at zero cost.',
    ],
    salaryBands: PHARMA_SALARY_BANDS,
    branchesCovered: ['Medical Representative (MR)', 'Senior MR / Sales Officer', 'OTC Sales', 'Ayurveda Sales', 'Nutraceutical Sales', 'Diagnostics & Surgical Sales', 'Area Sales Manager (ASM)', 'Regional Sales Manager (RSM)', 'Zonal Sales Manager (ZSM)', 'Key Account Manager', 'Product / Brand Manager'],
    qualificationsCovered: ['12th', 'Diploma', 'D.Pharm', 'Graduate', 'B.Sc', 'B.Pharm', 'M.Pharm', 'MBA'],
    howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Can freshers apply for Medical Representative (MR) jobs on JobsNia.com?', answer: 'Yes. Many Allopathic, Ayurveda, OTC, and Nutraceutical companies hire freshers with 12th, Graduate, D.Pharm, B.Pharm, or B.Sc backgrounds.' },
      { question: 'What is the typical MR salary in India?', answer: 'Entry-level MR roles usually pay ₹16,000–₹28,000/month plus TA/DA and incentives, while experienced MRs and ASMs earn ₹35,000–₹80,000+/month.' },
      { question: 'Do you cover specialty divisions like Cardiac, Neuro, Oncology, and Gynae?', answer: 'Yes. Vardhman Consultancy Services hires for specialty and super-specialty pharma divisions across India.' },
      { question: 'Is there any fee to get MR interview calls?', answer: 'No. JobsNia.com charges zero fees to candidates.' },
      { question: 'What career growth follows Medical Representative?', answer: 'MR → Senior MR / Executive → Area Sales Manager (ASM) → Regional Sales Manager (RSM) → Zonal Sales Manager (ZSM) → National Sales Manager (NSM).' },
    ],
  },

  'fresher-jobs': {
    id: 'fresher-jobs',
    kind: 'category',
    path: '/fresher-jobs',
    label: 'Fresher Jobs',
    h1: 'Fresher Healthcare, Hospital & Pharma Jobs in India',
    title: 'Fresher Jobs in Healthcare & Pharma India | 10th, 12th, Diploma, Graduate — JobsNia.com',
    description:
      'Start your career with verified fresher jobs in Hospitals, Pharma, Nursing, Diagnostics, MR, Billing, QA/QC & Labs on JobsNia.com by Vardhman Consultancy Services. 10th, 12th, Diploma, Graduate, PG, B.Pharm & GNM eligible.',
    aeoAnswer:
      'JobsNia.com by Vardhman Consultancy Services (Jaipur) lists entry-level fresher jobs in Indian hospitals, pharma companies, diagnostic labs, and clinics. Eligible qualifications span 10th, 12th, Diploma, DMLT, ANM, GNM, D.Pharm, B.Pharm, B.Sc, Graduate, Post Graduate, MBA, and MBBS interns with zero candidate charges.',
    badge: 'Entry-Level & Trainees · Pan India',
    keywordsRegex: FRESHER_RE,
    overviewParagraphs: [
      'Breaking into the healthcare or pharmaceutical industry is straightforward when you apply to verified entry-level openings. JobsNia.com by Vardhman Consultancy Services helps freshers across India launch stable careers in hospitals, pharma sales, QA/QC labs, retail/hospital pharmacies, diagnostic centres, and corporate operations.',
      'We welcome applications across every education level: 10th and 12th pass candidates for ward/store/dispatch/reception support, Diploma/DMLT/ANM/GNM/D.Pharm graduates for clinical and lab technician trainees, B.Pharm/M.Pharm/B.Sc/M.Sc graduates for QA/QC/Production and MR roles, and Graduates/MBAs/CAs for hospital billing, TPA, HR, accounts, and patient care.',
      'No prior resume? Use the free ATS Resume Builder on JobsNia.com to download a clean PDF resume in minutes and apply directly—no charges for candidates.',
    ],
    salaryBands: FRESHER_SALARY_BANDS,
    branchesCovered: ['Trainee Medical Representative', 'QA/QC/Production Trainee', 'Fresher Staff Nurse (ANM/GNM/B.Sc)', 'Lab Tech (DMLT) Trainee', 'Junior Pharmacist', 'Hospital Reception & Front Office', 'Billing & TPA Trainee', 'Warehouse / Store / Dispatch', 'Intern / Duty Doctor', 'HR & Accounts Executive'],
    qualificationsCovered: ALL_QUALIFICATIONS,
    howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Can 10th and 12th pass freshers find jobs on JobsNia.com?', answer: 'Yes. Hospitals, diagnostic labs, and pharma warehouses hire 10th/12th pass candidates for front office, store, dispatch, ward support, and entry-level roles.' },
      { question: 'Which fresher pharma roles pay the fastest growth?', answer: 'Trainee MR, QA/QC Chemist, Production Officer, and Regulatory/PV Trainee roles offer strong starting packages and rapid career progression.' },
      { question: 'Do I need a paid course or registration fee to apply?', answer: 'No. Every candidate registers, builds a resume, and applies for free on JobsNia.com.' },
      { question: 'Can I make a professional resume on JobsNia.com?', answer: 'Yes. Visit https://jobsnia.com/build-resume to create an ATS-friendly PDF resume for free.' },
      { question: 'How should freshers prepare for healthcare interviews?', answer: 'Keep education certificates ready, know basic subject fundamentals (pharma/nursing/lab), and read our Interview Tips page.' },
    ],
  },

  'jobs-in-jaipur': {
    id: 'jobs-in-jaipur', kind: 'location', path: '/jobs-in-jaipur', label: 'Jaipur', cityLabel: 'Jaipur',
    h1: 'Doctor, Hospital, Nurse & Pharma Jobs in Jaipur',
    title: 'Jobs in Jaipur | Doctor, Nurse, Hospital & Pharma Vacancies — JobsNia.com by VCS',
    description: 'Latest verified Doctor, Nurse, Hospital, Lab Tech, MR & Pharma jobs in Jaipur, Rajasthan by Vardhman Consultancy Services (Est. 2012, Jaipur). No charges for candidates.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services is headquartered in Jaipur, Rajasthan (Est. 2012) and connects local candidates with verified Doctor, Nurse, Hospital, Diagnostic, MR, and Pharma jobs across Jaipur and Rajasthan with zero candidate fees.',
    badge: 'Headquarters City · Jaipur, Rajasthan',
    cityRegex: makeCityRegex(['jaipur', 'rajasthan', 'bhiwadi', 'ajmer', 'udaipur', 'kota', 'jodhpur', 'alwar', 'kishangarh']),
    overviewParagraphs: [
      'As the headquarters of Vardhman Consultancy Services since 2012, Jaipur is one of the strongest hiring markets on JobsNia.com. Leading multi-speciality hospitals, cancer centres, maternity clinics, diagnostic chains, Ayurvedic companies, and pharmaceutical sales teams across Malviya Nagar, Vaishali Nagar, Mansarovar, Tonk Road, C-Scheme, Vidhyadhar Nagar, and Sitapura Industrial Area hire regularly.',
      'Active Jaipur vacancies include MBBS/MD/MS Doctors, Consultant Specialists, Staff Nurses (GNM/B.Sc Nursing), ICU/OT Staff, DMLT Lab Technicians, Radiographers, Pharmacists, Medical Representatives (MR), Area Sales Managers, Hospital Admin, Billing, TPA, Accountants, CA, and HR professionals. All candidate applications are 100% free.',
    ],
    salaryBands: DOCTOR_SALARY_BANDS.slice(0, 2).concat(NURSE_SALARY_BANDS.slice(0, 1), PHARMA_SALARY_BANDS.slice(0, 1)),
    branchesCovered: [...ALL_DOCTOR_BRANCHES.slice(0, 12), ...ALL_PHARMA_BRANCHES.slice(0, 8), ...ALL_HEALTHCARE_BRANCHES.slice(0, 8)],
    qualificationsCovered: ALL_QUALIFICATIONS, howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Is Vardhman Consultancy Services based in Jaipur?', answer: 'Yes. Vardhman Consultancy Services operates from Jaipur, Rajasthan since 2012 and runs JobsNia.com.' },
      { question: 'What types of healthcare jobs are available in Jaipur?', answer: 'Doctors, Nurses, ICU/OT staff, Lab Technicians, Radiographers, Pharmacists, MR/Pharma Sales, Hospital Billing, TPA, Admin, Accounts, and Freshers.' },
      { question: 'Are there nearby Rajasthan openings like Bhiwadi, Ajmer, or Kota?', answer: 'Yes. JobsNia.com covers Jaipur along with Bhiwadi, Kishangarh, Ajmer, Udaipur, Jodhpur, Kota, and Alwar.' },
      { question: 'Is applying free for Jaipur job seekers?', answer: 'Yes. Zero charges for candidates on JobsNia.com.' },
      { question: 'How can Jaipur hospitals hire staff?', answer: 'Hospitals can post requirements at https://jobsnia.com/post-job or email info@vardhmanconsultancy.com.' },
    ],
  },

  'jobs-in-delhi': {
    id: 'jobs-in-delhi', kind: 'location', path: '/jobs-in-delhi', label: 'Delhi', cityLabel: 'Delhi NCR',
    h1: 'Doctor, Nurse, Hospital & Pharma Jobs in Delhi NCR',
    title: 'Jobs in Delhi NCR | Doctor, Cardiologist, Nurse & Pharma — JobsNia.com',
    description: 'Verified Doctor, Cardiologist, Specialist, Nurse, Hospital, MR & Pharma jobs in Delhi, Gurgaon, Noida, Faridabad & Ghaziabad on JobsNia.com by Vardhman Consultancy Services.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services lists verified Doctor, Specialist, Nurse, Hospital, Diagnostic, MR, and Pharma vacancies across Delhi, New Delhi, Noida, Gurugram, Faridabad, and Ghaziabad. Apply online free with no candidate charges.',
    badge: 'Delhi NCR · Healthcare & Pharma Hub',
    cityRegex: makeCityRegex(['delhi', 'ncr', 'noida', 'gurugram', 'gurgaon', 'faridabad', 'ghaziabad']),
    overviewParagraphs: [
      'Delhi NCR—covering New Delhi, Gurugram, Noida, Greater Noida, Faridabad, and Ghaziabad—is India’s largest hub for super-speciality corporate hospitals, research institutes, diagnostics, pharma regional offices, and health-tech companies.',
      'JobsNia.com by Vardhman Consultancy Services helps MBBS/MD/MS/DM/MCh doctors, ICU & staff nurses, OT/lab/radiology technicians, hospital administrators, medical coders, pharma MRs, ASMs, RSMs, product managers, and freshers connect with verified Delhi NCR employers free of charge.',
    ],
    salaryBands: DOCTOR_SALARY_BANDS.slice(0, 2).concat(NURSE_SALARY_BANDS.slice(0, 1), PHARMA_SALARY_BANDS.slice(0, 1)),
    branchesCovered: [...ALL_DOCTOR_BRANCHES.slice(0, 12), ...ALL_PHARMA_BRANCHES.slice(0, 8), ...ALL_HEALTHCARE_BRANCHES.slice(0, 8)],
    qualificationsCovered: ALL_QUALIFICATIONS, howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Does JobsNia.com cover Noida, Gurugram, Faridabad, and Ghaziabad?', answer: 'Yes. All Delhi NCR cities are covered alongside New Delhi.' },
      { question: 'Are super-specialist doctor jobs available in Delhi?', answer: 'Yes, including Cardiologist, Neurologist, Oncologist, Orthopedic, Gynecologist, Radiologist, and ICU Intensivist mandates.' },
      { question: 'Do Delhi NCR hospitals hire GNM and B.Sc Nursing freshers?', answer: 'Yes. Corporate hospitals actively recruit nursing freshers and experienced ICU/OT nurses.' },
      { question: 'Is there any candidate fee?', answer: 'No. Applying on JobsNia.com is 100% free.' },
      { question: 'How do I submit my resume for Delhi openings?', answer: 'Open any Delhi listing on JobsNia.com and click Apply Now to upload your PDF resume.' },
    ],
  },

  'jobs-in-mumbai': {
    id: 'jobs-in-mumbai', kind: 'location', path: '/jobs-in-mumbai', label: 'Mumbai', cityLabel: 'Mumbai',
    h1: 'Pharma, Doctor, Nurse & Hospital Jobs in Mumbai',
    title: 'Jobs in Mumbai | Pharma HQ, Product Manager, MR, Doctor & Nurse — JobsNia.com',
    description: 'Verified Pharma, Product Manager, Brand Manager, MR, QA/QC, Doctor, Hospital & Finance jobs in Mumbai, Thane & Navi Mumbai on JobsNia.com by Vardhman Consultancy Services.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services features verified Pharma HQ, Marketing, Product/Brand Manager, MR, Regulatory Affairs, CA/Finance, Doctor, and Hospital jobs across Mumbai, Thane, and Navi Mumbai with zero charges for candidates.',
    badge: 'Pharma Corporate Capital · Mumbai',
    cityRegex: makeCityRegex(['mumbai', 'maumbai', 'thane', 'navi mumbai', 'tarapur', 'boisar']),
    overviewParagraphs: [
      'Mumbai, Thane, and Navi Mumbai host the corporate headquarters of India’s largest pharmaceutical, OTC, nutraceutical, and diagnostic companies alongside premier tertiary-care hospitals.',
      'From National Sales Heads, Group Product Managers, Brand Managers, Key Account Managers, Regulatory Affairs, Pharmacovigilance, and CA/Finance leaders to Medical Representatives, Doctors, Nurses, and Hospital Administrators, JobsNia.com connects Mumbai talent with verified employers free of cost.',
    ],
    salaryBands: PHARMA_SALARY_BANDS.slice(0, 2).concat(DOCTOR_SALARY_BANDS.slice(0, 1), NURSE_SALARY_BANDS.slice(0, 1)),
    branchesCovered: [...ALL_PHARMA_BRANCHES.slice(0, 12), ...ALL_DOCTOR_BRANCHES.slice(0, 8), ...ALL_HEALTHCARE_BRANCHES.slice(0, 8)],
    qualificationsCovered: ALL_QUALIFICATIONS, howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Why is Mumbai strong for pharma jobs?', answer: 'Mumbai hosts most Indian and multinational pharma corporate headquarters for PMT, Brand Management, NSM/ZSM sales, RA, PV, and Finance/CA roles.' },
      { question: 'Are Thane and Navi Mumbai jobs included?', answer: 'Yes, along with industrial pharma belts like Tarapur and Boisar.' },
      { question: 'Does JobsNia.com list CA and Finance roles in pharma?', answer: 'Yes. AGM Finance, GST, Accounts, and Chartered Accountant openings for pharma and hospitals are actively posted.' },
      { question: 'Are candidate applications free?', answer: 'Yes. No charges for candidates.' },
      { question: 'How can companies hire in Mumbai?', answer: 'Submit hiring needs at https://jobsnia.com/post-job or email info@vardhmanconsultancy.com.' },
    ],
  },

  'jobs-in-bangalore': {
    id: 'jobs-in-bangalore', kind: 'location', path: '/jobs-in-bangalore', label: 'Bangalore', cityLabel: 'Bangalore',
    h1: 'Doctor, Nurse, Hospital & Pharma Jobs in Bangalore',
    title: 'Jobs in Bangalore | Doctor, Nurse, Biotech, Clinical Research & Pharma — JobsNia.com',
    description: 'Find verified Doctor, Nurse, Hospital, Biotech, Clinical Research, Pharmacovigilance, MR & Pharma Sales jobs in Bengaluru / Bangalore on JobsNia.com by Vardhman Consultancy Services.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services connects professionals in Bengaluru (Bangalore) with verified Doctor, Nurse, Hospital, Biotech, Clinical Research, Pharmacovigilance, Medical Coding, and Pharma Sales jobs across Karnataka with zero candidate charges.',
    badge: 'Biotech & Clinical Hub · Bengaluru',
    cityRegex: makeCityRegex(['bangalore', 'bengaluru', 'mysore', 'mysuru', 'karnataka', 'mangalore']),
    overviewParagraphs: [
      'Bengaluru combines leading quaternary-care hospitals with India’s biotech, clinical research (CRO), pharmacovigilance, medical coding, and diagnostics ecosystems.',
      'JobsNia.com by Vardhman Consultancy Services helps MBBS/MD/MS doctors, ICU & staff nurses, clinical research associates, drug safety specialists, B.Tech Biotech graduates, medical coders, pharma sales leaders (MR/ASM/RSM/ZSM), and freshers apply free to verified Bengaluru employers.',
    ],
    salaryBands: DOCTOR_SALARY_BANDS.slice(0, 1).concat(PHARMA_SALARY_BANDS.slice(2, 4), NURSE_SALARY_BANDS.slice(0, 1)),
    branchesCovered: [...ALL_PHARMA_BRANCHES.slice(8, 16), ...ALL_DOCTOR_BRANCHES.slice(0, 8), ...ALL_HEALTHCARE_BRANCHES.slice(0, 8)],
    qualificationsCovered: ALL_QUALIFICATIONS, howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Are Clinical Research and Pharmacovigilance jobs available in Bangalore?', answer: 'Yes. Biotech, CRO, and pharma offices in Bengaluru hire CRAs, PV Officers, and Drug Safety Associates regularly.' },
      { question: 'Do hospitals in Bangalore hire nurses and doctors from other states?', answer: 'Yes. Corporate hospitals welcome pan-India applicants with valid council registrations.' },
      { question: 'Are ZSM/RSM pharma sales roles listed for Karnataka?', answer: 'Yes. Regional and zonal field leadership mandates cover Bangalore and South India.' },
      { question: 'Is applying free?', answer: 'Yes. Zero fees for candidates.' },
      { question: 'How do I get job alerts for Bangalore?', answer: 'Register free on JobsNia.com and filter locations to Bangalore/Bengaluru.' },
    ],
  },

  'jobs-in-hyderabad': {
    id: 'jobs-in-hyderabad', kind: 'location', path: '/jobs-in-hyderabad', label: 'Hyderabad', cityLabel: 'Hyderabad',
    h1: 'Pharma, Hospital, Doctor & Nurse Jobs in Hyderabad',
    title: 'Jobs in Hyderabad | Pharma QA/QC, R&D, Production, Doctor & Nurse — JobsNia.com',
    description: 'Verified Pharma Manufacturing, QA, QC, R&D, Regulatory, Clinical Research, Doctor, Nurse & Hospital jobs in Hyderabad & Telangana on JobsNia.com by Vardhman Consultancy Services.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services connects job seekers in Hyderabad (Telangana) with verified Pharma QA/QC, Production, R&D, Formulation, Regulatory Affairs, Doctor, Nurse, and Hospital openings—free for all candidates.',
    badge: 'Pharma Capital · Hyderabad, Telangana',
    cityRegex: makeCityRegex(['hyderabad', 'secunderabad', 'telangana', 'patancheru', 'jeedimetla', 'pashamylaram', 'medak']),
    overviewParagraphs: [
      'Known as India’s bulk-drug and vaccine capital, Hyderabad offers unmatched opportunities across API, formulation, R&D, QA/QC, microbiology, regulatory affairs, clinical research, and corporate hospital networks.',
      'JobsNia.com by Vardhman Consultancy Services helps B.Pharm, M.Pharm, Pharm.D, B.Sc/M.Sc Chemistry, Biotechnology, Nursing, and MBBS/MD/MS candidates apply directly to verified Hyderabad employers with no charges.',
    ],
    salaryBands: PHARMA_SALARY_BANDS.slice(2, 4).concat(DOCTOR_SALARY_BANDS.slice(0, 1), NURSE_SALARY_BANDS.slice(0, 1)),
    branchesCovered: [...ALL_PHARMA_BRANCHES, ...ALL_HEALTHCARE_BRANCHES.slice(0, 6)],
    qualificationsCovered: ALL_QUALIFICATIONS, howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Which pharma hubs around Hyderabad are covered?', answer: 'Patancheru, Jeedimetla, Pashamylaram, Medak, Secunderabad, and Genome Valley companies are covered.' },
      { question: 'Are R&D and Formulation Scientist openings listed?', answer: 'Yes, for M.Pharm, M.Sc Chemistry, and PhD professionals.' },
      { question: 'Does JobsNia.com also cover Hyderabad hospitals?', answer: 'Yes—Doctors, Staff Nurses, ICU/OT staff, Lab Techs, and Hospital Administrators.' },
      { question: 'Is there any charge for candidates?', answer: 'No. Completely free.' },
      { question: 'How can I apply quickly?', answer: 'Open any Hyderabad job listing and submit your PDF resume via Apply Now.' },
    ],
  },

  'jobs-in-pune': {
    id: 'jobs-in-pune', kind: 'location', path: '/jobs-in-pune', label: 'Pune', cityLabel: 'Pune',
    h1: 'Doctor, Nurse, Hospital & Pharma Jobs in Pune',
    title: 'Jobs in Pune | Pharma Sales, MR, QA/QC, Doctor & Nurse — JobsNia.com',
    description: 'Latest verified Doctor, Nurse, Hospital, MR, Key Account Manager, QA/QC & Clinical Research jobs in Pune, Maharashtra on JobsNia.com by Vardhman Consultancy Services.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services lists verified Doctor, Nurse, Hospital, Medical Representative (MR), Key Account Manager, QA/QC, Clinical Research, and Biotech jobs in Pune, Maharashtra with zero candidate charges.',
    badge: 'Healthcare & Biotech Hub · Pune',
    cityRegex: makeCityRegex(['pune', 'hadapsar', 'kothrud', 'pcmc', 'pimpri', 'chinchwad', 'kurkumbh', 'ranjangaon']),
    overviewParagraphs: [
      'Pune has grown into a major destination for multi-speciality hospitals, medical colleges, pharma sales territories, biotechnology firms, medical coding centres, and clinical research organizations.',
      'Whether you are targeting MR/KAM sales across Kothrud, Hadapsar, and PCMC, hospital nursing and doctor roles, or QA/QC and clinical research positions near Kurkumbh and Ranjangaon, JobsNia.com connects Pune professionals free of cost.',
    ],
    salaryBands: PHARMA_SALARY_BANDS.slice(0, 2).concat(NURSE_SALARY_BANDS.slice(0, 1), DOCTOR_SALARY_BANDS.slice(0, 1)),
    branchesCovered: [...ALL_PHARMA_BRANCHES.slice(0, 10), ...ALL_DOCTOR_BRANCHES.slice(0, 8), ...ALL_HEALTHCARE_BRANCHES.slice(0, 8)],
    qualificationsCovered: ALL_QUALIFICATIONS, howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Does JobsNia.com list MR and KAM jobs in Pune?', answer: 'Yes, across central Pune, Kothrud, Hadapsar, Satara Road, and PCMC territories.' },
      { question: 'Are industrial pharma belts near Pune included?', answer: 'Yes, including Kurkumbh and Ranjangaon.' },
      { question: 'Do Pune hospitals recruit GNM and B.Sc nurses?', answer: 'Yes. Multi-speciality hospitals actively hire staff nurses and ICU/OT technicians.' },
      { question: 'Is applying free?', answer: 'Yes. Zero candidate fees.' },
      { question: 'How do employers post Pune openings?', answer: 'Submit jobs at https://jobsnia.com/post-job.' },
    ],
  },

  'jobs-in-ahmedabad': {
    id: 'jobs-in-ahmedabad', kind: 'location', path: '/jobs-in-ahmedabad', label: 'Ahmedabad', cityLabel: 'Ahmedabad',
    h1: 'Pharma, Doctor, Nurse & Hospital Jobs in Ahmedabad',
    title: 'Jobs in Ahmedabad | Pharma QA/QC, Production, Sales, Doctor & Nurse — JobsNia.com',
    description: 'Verified Pharma Manufacturing, QA, QC, Production, RBM, Marketing, Doctor & Nurse jobs in Ahmedabad, Vadodara, Ankleshwar & Gujarat on JobsNia.com by Vardhman Consultancy Services.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services lists verified Pharma, QA/QC, Production, R&D, Regulatory, Sales/RBM, Doctor, Nurse, and Hospital jobs across Ahmedabad and Gujarat industrial hubs with zero candidate fees.',
    badge: 'Pharma Hub · Ahmedabad, Gujarat',
    cityRegex: makeCityRegex(['ahmedabad', 'gujarat', 'gandhinagar', 'vadodara', 'baroda', 'surat', 'ankleshwar', 'vapi', 'bharuch', 'dahej']),
    overviewParagraphs: [
      'Ahmedabad and Gujarat power a massive share of India’s pharmaceutical manufacturing, formulation exports, API production, clinical nutrition, and corporate healthcare growth.',
      'JobsNia.com by Vardhman Consultancy Services connects candidates in Ahmedabad, Gandhinagar, Vadodara, Surat, Ankleshwar, Bharuch, Dahej, and Vapi with verified roles in Sales/RBM, Marketing, QA/QC, Production, R&D, Regulatory Affairs, Doctors, Nursing, and Hospital Operations—100% free for candidates.',
    ],
    salaryBands: PHARMA_SALARY_BANDS,
    branchesCovered: [...ALL_PHARMA_BRANCHES, ...ALL_DOCTOR_BRANCHES.slice(0, 6)],
    qualificationsCovered: ALL_QUALIFICATIONS, howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Are Vadodara, Ankleshwar, and Vapi jobs included?', answer: 'Yes. Ahmedabad and major Gujarat pharma belts are covered together.' },
      { question: 'Which roles are highest in demand in Ahmedabad?', answer: 'QA/QC Managers, Production Chemists, Regulatory Affairs, Regional Business Managers (RBM), Clinical Nutrition Managers, and Doctors.' },
      { question: 'Do freshers get QA/QC jobs in Gujarat?', answer: 'Yes. B.Pharm, M.Pharm, and B.Sc/M.Sc Chemistry freshers are regularly recruited.' },
      { question: 'Is JobsNia.com free for candidates?', answer: 'Yes. Zero charges.' },
      { question: 'Who operates JobsNia.com?', answer: 'Vardhman Consultancy Services, Jaipur (Est. 2012).' },
    ],
  },

  'jobs-in-lucknow': {
    id: 'jobs-in-lucknow', kind: 'location', path: '/jobs-in-lucknow', label: 'Lucknow', cityLabel: 'Lucknow',
    h1: 'Doctor, Nurse, Hospital & Pharma Jobs in Lucknow',
    title: 'Jobs in Lucknow | Doctor, Nurse, Hospital, MR & Pharma — JobsNia.com',
    description: 'Latest verified Doctor, Nurse, Hospital, Lab Tech, MR, ASM & Pharma jobs in Lucknow and Uttar Pradesh on JobsNia.com by Vardhman Consultancy Services.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services features verified Doctor, Specialist, Nurse, Hospital, Lab Technician, MR, ASM, and Pharma vacancies across Lucknow and Uttar Pradesh with zero charges for candidates.',
    badge: 'UP Healthcare Hub · Lucknow',
    cityRegex: makeCityRegex(['lucknow', 'uttar pradesh', 'kanpur', 'varanasi', 'agra', 'prayagraj', 'meerut']),
    overviewParagraphs: [
      'Lucknow is the primary healthcare, medical education, and pharmaceutical distribution gateway for Uttar Pradesh. Corporate hospitals, super-speciality clinics, diagnostic centres, and pharma sales divisions recruit actively across Lucknow and nearby UP cities.',
      'JobsNia.com by Vardhman Consultancy Services helps MBBS/MD/MS doctors, staff nurses, DMLT technicians, pharmacists, MR/ASM/RSM sales professionals, hospital billing/admin staff, and freshers apply free.',
    ],
    salaryBands: DOCTOR_SALARY_BANDS.slice(0, 2).concat(NURSE_SALARY_BANDS.slice(0, 1), PHARMA_SALARY_BANDS.slice(0, 1)),
    branchesCovered: [...ALL_DOCTOR_BRANCHES.slice(0, 10), ...ALL_PHARMA_BRANCHES.slice(0, 8), ...ALL_HEALTHCARE_BRANCHES.slice(0, 8)],
    qualificationsCovered: ALL_QUALIFICATIONS, howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Does JobsNia.com cover Lucknow and nearby UP cities?', answer: 'Yes—Lucknow, Kanpur, Varanasi, Agra, Prayagraj, and Meerut.' },
      { question: 'Are MR and ASM jobs active in Lucknow?', answer: 'Yes. Allopathic, Ayurveda, OTC, and Nutraceutical brands hire across UP territories.' },
      { question: 'Can freshers apply for Lucknow hospital jobs?', answer: 'Yes, across nursing, DMLT lab, pharmacy, billing, and front office roles.' },
      { question: 'Are candidate applications free?', answer: 'Yes. Zero fees.' },
      { question: 'How can I contact the recruitment desk?', answer: 'Email info@vardhmanconsultancy.com or use the Contact Us form.' },
    ],
  },

  'jobs-in-india': {
    id: 'jobs-in-india', kind: 'location', path: '/jobs-in-india', label: 'All India', cityLabel: 'All India',
    h1: 'Pan-India Doctor, Hospital, Nurse & Pharma Jobs',
    title: 'All India Healthcare & Pharma Jobs | Pan-India Vacancies — JobsNia.com',
    description: 'Browse Pan-India Doctor, Nurse, Hospital, Pharma, MR, QA/QC, R&D, Diagnostics, Ayurveda, Dental & Fresher vacancies on JobsNia.com by Vardhman Consultancy Services, Jaipur.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services (Jaipur, Est. 2012) offers Pan-India verified vacancies across Doctor, Nurse, Hospital, Diagnostics, Pharma, MR, Ayurveda, Homeopathy, Dental, Physiotherapy, and Fresher roles in every major Indian state—100% free for candidates.',
    badge: 'Pan-India Hiring · Every State',
    overviewParagraphs: [
      'Since 2012, Vardhman Consultancy Services (Jaipur) has executed recruitment mandates across every Indian state and union territory—from metro cities like Delhi NCR, Mumbai, Bangalore, Hyderabad, Pune, Ahmedabad, Chennai, and Kolkata to manufacturing hubs like Baddi, Haridwar, Selaqui, Sikkim, Goa, Indore, Pithampur, and Ankleshwar.',
      'JobsNia.com brings all live, verified healthcare, doctor, nursing, diagnostics, surgical, Ayurveda, homeopathy, dental, physiotherapy, OTC, nutraceutical, pharmaceutical, and corporate jobs into one unified, candidate-free portal.',
    ],
    salaryBands: DOCTOR_SALARY_BANDS.slice(0, 1).concat(NURSE_SALARY_BANDS.slice(0, 1), PHARMA_SALARY_BANDS.slice(0, 2)),
    branchesCovered: [...ALL_DOCTOR_BRANCHES.slice(0, 12), ...ALL_PHARMA_BRANCHES.slice(0, 10), ...ALL_HEALTHCARE_BRANCHES.slice(0, 10)],
    qualificationsCovered: ALL_QUALIFICATIONS, howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Does JobsNia.com cover Tier-2 and Tier-3 cities too?', answer: 'Yes. We hire across metros as well as Baddi, Haridwar, Indore, Pithampur, Kishangarh, Bhiwadi, Ajmer, Surat, Nagpur, and more.' },
      { question: 'Which industries are included?', answer: 'Doctors, Hospitals, Pharma, Allopathic, Nursing, Diagnostics, Surgical, Ayurveda, Nutraceuticals, OTC, Homeopathy, Dental, Physiotherapy, Freshers, and CA/Finance/HR.' },
      { question: 'Do candidates pay any placement charges?', answer: 'No. Zero charges for candidates.' },
      { question: 'Who operates JobsNia.com?', answer: 'Vardhman Consultancy Services, Jaipur, Rajasthan (Est. 2012).' },
      { question: 'Can I relocate across India via JobsNia.com?', answer: 'Yes. Many hospitals and pharma firms welcome pan-India relocation.' },
    ],
  },

  'cardiologist-jobs-in-delhi': {
    id: 'cardiologist-jobs-in-delhi', kind: 'combo', path: '/cardiologist-jobs-in-delhi', label: 'Cardiologist Jobs in Delhi', cityLabel: 'Delhi NCR', parentCategoryId: 'doctor-jobs',
    h1: 'Cardiologist Jobs in Delhi NCR — Interventional & Non-Invasive',
    title: 'Cardiologist Jobs in Delhi NCR | DM, DNB Cardiology — JobsNia.com',
    description: 'Verified Cardiologist jobs in Delhi, Noida & Gurugram for DM/DNB Interventional & Non-Invasive Cardiologists on JobsNia.com by Vardhman Consultancy Services. Confidential & free.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services connects DM and DNB Cardiologists (Interventional and Non-Invasive) with verified corporate hospitals and cardiac centres in Delhi, Noida, Gurugram, and Faridabad. Applications are confidential and 100% free for doctors.',
    badge: 'Specialty + Location · Delhi NCR',
    keywordsRegex: /\b(cardiolog|cardiac|interventional|cath lab|heart|doctor|mbbs|dm|dnb)\b/i,
    cityRegex: makeCityRegex(['delhi', 'ncr', 'noida', 'gurugram', 'gurgaon', 'faridabad', 'ghaziabad']),
    overviewParagraphs: [
      'Delhi NCR hosts India’s busiest tertiary cardiac institutes, cath-lab networks, and multi-speciality corporate hospitals seeking Interventional Cardiologists (DM/DNB Cardiology), Non-Invasive Cardiologists, Cardiac Consultants, and HOD Cardiology leaders.',
      'Vardhman Consultancy Services manages confidential doctor placements in Delhi NCR—connecting senior cardiac specialists directly with hospital leadership with flexible fixed-plus-revenue-share packages and zero candidate fees.',
    ],
    salaryBands: DOCTOR_SALARY_BANDS,
    branchesCovered: ['Interventional Cardiologist', 'Non-Invasive Cardiologist', 'Junior/Senior Cardiac Consultant', 'HOD Cardiology', 'Echo/Cath Lab Specialist', 'Cardiac ICU Intensivist'],
    qualificationsCovered: ['MBBS', 'MD Medicine', 'DNB Cardiology', 'DM Cardiology', 'Fellowship in Interventional Cardiology'],
    howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'What is the typical Cardiologist salary in Delhi NCR?', answer: 'DM/DNB Cardiologists typically earn ₹2.5L–₹6L+/month depending on interventional procedure volume and hospital brand.' },
      { question: 'Are confidential applications supported?', answer: 'Yes. Senior doctor profiles are shared strictly with authorized hospital directors.' },
      { question: 'Are Noida and Gurugram hospitals included?', answer: 'Yes. All Delhi NCR cardiac centres are covered.' },
      { question: 'Do doctors pay any fee?', answer: 'No. Zero charges for candidates.' },
      { question: 'How do cardiac hospitals hire via JobsNia.com?', answer: 'Email info@vardhmanconsultancy.com or post at https://jobsnia.com/post-job.' },
    ],
  },

  'mr-jobs-in-jaipur': {
    id: 'mr-jobs-in-jaipur', kind: 'combo', path: '/mr-jobs-in-jaipur', label: 'MR Jobs in Jaipur', cityLabel: 'Jaipur', parentCategoryId: 'mr-jobs',
    h1: 'MR Jobs in Jaipur — Medical Representative & Pharma Sales',
    title: 'MR Jobs in Jaipur | Medical Representative, ASM & OTC Sales — JobsNia.com',
    description: 'Latest Medical Representative (MR), Sales Officer, ASM, Ayurveda & OTC pharma sales jobs in Jaipur, Rajasthan on JobsNia.com by Vardhman Consultancy Services. Apply free.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services (Jaipur HQ) lists verified Medical Representative (MR), Sales Officer, ASM, OTC, and Ayurveda sales jobs across Jaipur and Rajasthan. Both freshers and experienced pharma reps apply free with zero candidate charges.',
    badge: 'Specialty + Location · Jaipur',
    keywordsRegex: MR_RE,
    cityRegex: makeCityRegex(['jaipur', 'rajasthan', 'kishangarh', 'ajmer', 'alwar']),
    overviewParagraphs: [
      'Jaipur is Rajasthan’s top pharmaceutical headquarters and distribution hub, offering active Medical Representative (MR), Sales Officer, Key Account Manager, and Area Sales Manager (ASM) openings in Allopathic, Cardiac/Diabetic, Gynae, Ortho, Derma, Ayurveda, Homeopathy, OTC, and Nutraceutical divisions.',
      'Being based in Jaipur since 2012, Vardhman Consultancy Services works directly with leading pharma companies hiring across Jaipur territories—zero charges for candidates.',
    ],
    salaryBands: PHARMA_SALARY_BANDS.slice(0, 2),
    branchesCovered: ['Medical Representative (MR)', 'Senior MR / Territory Manager', 'Sales Officer', 'Area Sales Manager (ASM)', 'OTC / Ayurveda / Nutraceutical Sales', 'Key Account Manager'],
    qualificationsCovered: ['12th', 'Graduate', 'D.Pharm', 'B.Pharm', 'B.Sc', 'M.Pharm', 'MBA'],
    howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Can freshers get MR jobs in Jaipur?', answer: 'Yes. Many Jaipur pharma companies hire freshers with D.Pharm, B.Pharm, B.Sc, or Graduate backgrounds.' },
      { question: 'What is the MR salary in Jaipur?', answer: 'Typical Jaipur MR packages range from ₹18,000–₹35,000/month plus TA/DA and sales incentives.' },
      { question: 'Are Ayurveda and OTC sales roles included?', answer: 'Yes. Both ethical pharma and Ayurveda/OTC divisions hire in Jaipur.' },
      { question: 'Is there any charge for MR placement?', answer: 'No. Zero candidate charges.' },
      { question: 'Who handles Jaipur pharma hiring?', answer: 'Vardhman Consultancy Services, Jaipur (info@vardhmanconsultancy.com).' },
    ],
  },

  'pharma-jobs-in-mumbai': {
    id: 'pharma-jobs-in-mumbai', kind: 'combo', path: '/pharma-jobs-in-mumbai', label: 'Pharma Jobs in Mumbai', cityLabel: 'Mumbai', parentCategoryId: 'pharma-jobs',
    h1: 'Pharma Jobs in Mumbai — Marketing, Sales, RA, PV & Corporate',
    title: 'Pharma Jobs in Mumbai | Product Manager, NSM, MR, RA, PV — JobsNia.com',
    description: 'Verified Pharma jobs in Mumbai, Thane & Navi Mumbai: Product Manager, Brand Manager, GPM, NSM, MR, Regulatory Affairs, Pharmacovigilance & CA/Finance on JobsNia.com.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services lists verified Pharma jobs across Mumbai, Thane, and Navi Mumbai covering Product/Brand Management, GPM, Sales Heads (ASM–NSM), MR, Regulatory Affairs, Pharmacovigilance, and CA/Finance with zero candidate fees.',
    badge: 'Specialty + Location · Mumbai',
    keywordsRegex: PHARMA_RE,
    cityRegex: makeCityRegex(['mumbai', 'maumbai', 'thane', 'navi mumbai']),
    overviewParagraphs: [
      'Mumbai leads India in pharmaceutical corporate management, brand marketing, international exports, regulatory dossiers, pharmacovigilance, and finance leadership.',
      'JobsNia.com by Vardhman Consultancy Services connects candidates with top Mumbai pharma mandates—from MR and Product Executive up to GPM, NSM, AGM Finance, VP, and Business Head—completely free for candidates.',
    ],
    salaryBands: PHARMA_SALARY_BANDS,
    branchesCovered: ALL_PHARMA_BRANCHES,
    qualificationsCovered: ALL_QUALIFICATIONS, howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Are Product Manager and GPM jobs active in Mumbai?', answer: 'Yes. Mumbai pharma headquarters regularly hire Product Executives, PMs, SPMs, GPMs, and Brand Managers.' },
      { question: 'Do you list international pharma export roles?', answer: 'Yes. Techno-commercial, BD, and International Marketing managers are actively recruited in Mumbai.' },
      { question: 'Are candidate applications free?', answer: 'Yes. Zero charges.' },
      { question: 'Can CA/Finance professionals apply for Mumbai pharma roles?', answer: 'Yes. Accounts, GST, and AGM Finance pharma openings are included.' },
      { question: 'Are Thane and Navi Mumbai covered?', answer: 'Yes.' },
    ],
  },

  'doctor-jobs-in-jaipur': {
    id: 'doctor-jobs-in-jaipur', kind: 'combo', path: '/doctor-jobs-in-jaipur', label: 'Doctor Jobs in Jaipur', cityLabel: 'Jaipur', parentCategoryId: 'doctor-jobs',
    h1: 'Doctor Jobs in Jaipur — MBBS, MD, MS, Specialists & RMO',
    title: 'Doctor Jobs in Jaipur | MBBS, RMO, MD, MS, Radiologist, Nephrologist — JobsNia.com',
    description: 'Latest verified Doctor jobs in Jaipur hospitals & diagnostic centres: MBBS, RMO, CMO, MD, MS, Cardiologist, Radiologist, Nephrologist, Gynecologist & BAMS on JobsNia.com.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services (Jaipur, Est. 2012) connects MBBS, RMO, CMO, MD, MS, DNB, DM, and MCh doctors with verified hospitals and diagnostic centres across Jaipur, Rajasthan with zero candidate charges.',
    badge: 'Specialty + Location · Jaipur',
    keywordsRegex: DOCTOR_RE,
    cityRegex: makeCityRegex(['jaipur', 'bhiwadi', 'rajasthan']),
    overviewParagraphs: [
      'Jaipur’s multi-speciality hospitals, cardiac/cancer institutes, maternity hospitals, and diagnostic chains recruit MBBS Duty Doctors, RMOs, CMOs, Consultant Physicians, Radiologists, Pathologists, Nephrologists, Cardiologists, Surgeons, Gynecologists, Pediatricians, and Ayurvedic doctors throughout the year.',
      'Vardhman Consultancy Services handles Jaipur doctor placements locally since 2012—confidential, fast, and 100% free for doctors.',
    ],
    salaryBands: DOCTOR_SALARY_BANDS,
    branchesCovered: ALL_DOCTOR_BRANCHES,
    qualificationsCovered: ['MBBS', 'MD', 'MS', 'DNB', 'DM', 'MCh', 'BAMS', 'BHMS', 'BDS', 'MDS'],
    howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Are diagnostic centre Radiologist & Pathologist jobs in Jaipur listed?', answer: 'Yes. Both full-time and reporting consultant roles are covered.' },
      { question: 'Do Jaipur hospitals hire MBBS freshers as RMO/Duty Doctor?', answer: 'Yes. Multi-speciality hospitals and ICUs hire MBBS graduates with valid RMC registration.' },
      { question: 'Is placement free for doctors in Jaipur?', answer: 'Yes. Zero charges.' },
      { question: 'How quickly do I get interview updates?', answer: 'Typically within 24–72 business hours for matching profiles.' },
      { question: 'Can hospitals post urgent doctor vacancies?', answer: 'Yes, at https://jobsnia.com/post-job.' },
    ],
  },

  'nurse-jobs-in-delhi': {
    id: 'nurse-jobs-in-delhi', kind: 'combo', path: '/nurse-jobs-in-delhi', label: 'Nurse Jobs in Delhi', cityLabel: 'Delhi NCR', parentCategoryId: 'nurse-jobs',
    h1: 'Nurse Jobs in Delhi NCR — GNM, ANM, BSc Nursing & ICU',
    title: 'Nurse Jobs in Delhi NCR | Staff Nurse, ICU, OT, NICU — JobsNia.com',
    description: 'Verified Staff Nurse (GNM, ANM, BSc Nursing), ICU Nurse, NICU, OT Nurse & Nursing Supervisor jobs in Delhi, Noida & Gurugram on JobsNia.com by Vardhman Consultancy Services.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services lists verified Staff Nurse (ANM, GNM, B.Sc Nursing), ICU, CCU, NICU, PICU, and OT Nurse vacancies across Delhi, Noida, Gurugram, Faridabad, and Ghaziabad with zero candidate charges.',
    badge: 'Specialty + Location · Delhi NCR',
    keywordsRegex: NURSE_RE,
    cityRegex: makeCityRegex(['delhi', 'ncr', 'noida', 'gurugram', 'gurgaon', 'faridabad', 'ghaziabad']),
    overviewParagraphs: [
      'Delhi NCR’s corporate hospitals, cancer institutes, and mother-and-child centres have constant demand for skilled GNM, ANM, B.Sc Nursing, and M.Sc Nursing professionals—especially ICU, CCU, NICU, PICU, emergency, dialysis, and OT nurses.',
      'JobsNia.com by Vardhman Consultancy Services provides verified, free applications with transparent experience and salary expectations.',
    ],
    salaryBands: NURSE_SALARY_BANDS,
    branchesCovered: ['Staff Nurse (GNM/ANM/BSc)', 'ICU / CCU Nurse', 'NICU / PICU Nurse', 'OT Nurse', 'Emergency Nurse', 'Dialysis Nurse', 'Nursing Supervisor', 'Nursing Superintendent'],
    qualificationsCovered: ['ANM', 'GNM', 'B.Sc Nursing', 'M.Sc Nursing', 'Post Basic B.Sc'],
    howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'What is the Staff Nurse salary in Delhi NCR?', answer: 'Staff nurses typically earn ₹18,000–₹42,000/month, and ICU/OT experienced nurses can earn ₹28,000–₹55,000/month.' },
      { question: 'Can nursing freshers from other states apply?', answer: 'Yes, provided you hold or apply for state nursing council registration.' },
      { question: 'Are Noida and Gurugram hospitals included?', answer: 'Yes.' },
      { question: 'Is there any charge to apply?', answer: 'No. 100% free.' },
      { question: 'How do I apply on mobile?', answer: 'Tap Apply Now on any job page and upload your PDF resume.' },
    ],
  },

  'pharma-jobs-in-ahmedabad': {
    id: 'pharma-jobs-in-ahmedabad', kind: 'combo', path: '/pharma-jobs-in-ahmedabad', label: 'Pharma Jobs in Ahmedabad', cityLabel: 'Ahmedabad', parentCategoryId: 'pharma-jobs',
    h1: 'Pharma Jobs in Ahmedabad — QA, QC, Production, R&D & Sales',
    title: 'Pharma Jobs in Ahmedabad | QA, QC, Production, RBM, RA — JobsNia.com',
    description: 'Verified Pharma jobs in Ahmedabad, Gujarat: QA, QC, Production, Microbiology, R&D, Regulatory Affairs, RBM, ASM & MR on JobsNia.com by Vardhman Consultancy Services.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services lists verified Pharma jobs in Ahmedabad and Gujarat covering QA, QC, Production, Microbiology, R&D, Regulatory Affairs, Clinical Nutrition, RBM, ASM, and MR roles with zero candidate fees.',
    badge: 'Specialty + Location · Ahmedabad',
    keywordsRegex: PHARMA_RE,
    cityRegex: makeCityRegex(['ahmedabad', 'gujarat', 'gandhinagar', 'vadodara', 'ankleshwar', 'bharuch', 'vapi']),
    overviewParagraphs: [
      'Ahmedabad is one of India’s premier pharmaceutical hubs with leading formulation plants, sterile facilities, R&D centres, API units, and regional sales headquarters.',
      'Apply free on JobsNia.com for QA, QC, Production, Validation, Microbiology, R&D, Regulatory Affairs, Clinical Nutrition, RBM, ASM, and MR mandates across Ahmedabad and nearby Gujarat hubs.',
    ],
    salaryBands: PHARMA_SALARY_BANDS,
    branchesCovered: ALL_PHARMA_BRANCHES,
    qualificationsCovered: ['D.Pharm', 'B.Pharm', 'M.Pharm', 'Pharm.D', 'B.Sc Chemistry', 'M.Sc Chemistry', 'B.Tech Biotech', 'MBA'],
    howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Which pharma positions are hottest in Ahmedabad?', answer: 'QA/QC Chemists & Managers, Production Officers, Regulatory Affairs, Formulation R&D, RBM, and Clinical Nutrition Managers.' },
      { question: 'Are GMP/USFDA plant roles covered?', answer: 'Yes.' },
      { question: 'Is applying free?', answer: 'Yes. Zero candidate fees.' },
      { question: 'Are freshers eligible?', answer: 'Yes, for trainee QA/QC, Production, and MR openings.' },
      { question: 'How do Gujarat pharma companies post mandates?', answer: 'Use https://jobsnia.com/post-job or email info@vardhmanconsultancy.com.' },
    ],
  },

  'hospital-jobs-in-hyderabad': {
    id: 'hospital-jobs-in-hyderabad', kind: 'combo', path: '/hospital-jobs-in-hyderabad', label: 'Hospital Jobs in Hyderabad', cityLabel: 'Hyderabad', parentCategoryId: 'nurse-jobs',
    h1: 'Hospital Jobs in Hyderabad — Doctors, Nurses, Tech & Admin',
    title: 'Hospital Jobs in Hyderabad | Doctor, Nurse, Lab Tech, Billing, TPA — JobsNia.com',
    description: 'Find verified Hospital jobs in Hyderabad for Doctors, Staff Nurses, ICU/OT Tech, DMLT Lab Tech, Radiographers, Pharmacists, Billing, TPA & Admin on JobsNia.com.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services lists verified Hospital jobs in Hyderabad for Doctors, Staff Nurses, ICU/OT Technicians, DMLT Lab Techs, Radiographers, Pharmacists, Billing, TPA, Medical Coders, and Administrators with zero charges for candidates.',
    badge: 'Specialty + Location · Hyderabad',
    keywordsRegex: new RegExp(`${DOCTOR_RE.source}|${NURSE_RE.source}`, 'i'),
    cityRegex: makeCityRegex(['hyderabad', 'secunderabad', 'telangana']),
    overviewParagraphs: [
      'Hyderabad is a major destination for quaternary hospitals, oncology centres, fertility clinics, and diagnostic chains serving South and Central India.',
      'From MBBS/MD/MS specialists and GNM/B.Sc nurses to DMLT lab techs, radiographers, pharmacists, physiotherapists, billing/TPA executives, medical coders, and hospital administrators, apply free on JobsNia.com.',
    ],
    salaryBands: NURSE_SALARY_BANDS,
    branchesCovered: [...ALL_HEALTHCARE_BRANCHES, ...ALL_DOCTOR_BRANCHES.slice(0, 8)],
    qualificationsCovered: ALL_QUALIFICATIONS, howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'Which hospital staff roles are listed in Hyderabad?', answer: 'Doctors, Staff Nurses, ICU/OT Tech, DMLT, Radiographers, Pharmacists, Billing, TPA, Medical Coding, HR, and Hospital Admin.' },
      { question: 'Are Secunderabad hospitals included?', answer: 'Yes.' },
      { question: 'Do freshers get hospital jobs in Hyderabad?', answer: 'Yes, especially nursing, DMLT, pharmacy, front office, and billing trainees.' },
      { question: 'Is placement free?', answer: 'Yes. Zero charges for candidates.' },
      { question: 'Who runs JobsNia.com?', answer: 'Vardhman Consultancy Services, Jaipur (Est. 2012).' },
    ],
  },

  'staff-nurse-jobs-in-jaipur': {
    id: 'staff-nurse-jobs-in-jaipur', kind: 'combo', path: '/staff-nurse-jobs-in-jaipur', label: 'Staff Nurse Jobs in Jaipur', cityLabel: 'Jaipur', parentCategoryId: 'nurse-jobs',
    h1: 'Staff Nurse Jobs in Jaipur — GNM, ANM, BSc Nursing & ICU',
    title: 'Staff Nurse Jobs in Jaipur | GNM, ANM, BSc Nursing, ICU, OT — JobsNia.com',
    description: 'Latest verified Staff Nurse (GNM, ANM, BSc Nursing), ICU Nurse, OT Nurse, NICU & Nursing In-Charge jobs in Jaipur, Rajasthan on JobsNia.com by Vardhman Consultancy Services.',
    aeoAnswer: 'JobsNia.com by Vardhman Consultancy Services (Jaipur HQ) connects GNM, ANM, B.Sc Nursing, and M.Sc Nursing candidates with verified hospitals in Jaipur for Staff Nurse, ICU, NICU, OT, and Nursing In-Charge positions with zero candidate charges.',
    badge: 'Specialty + Location · Jaipur',
    keywordsRegex: NURSE_RE,
    cityRegex: makeCityRegex(['jaipur', 'rajasthan']),
    overviewParagraphs: [
      'Corporate hospitals, cardiac centres, trauma units, and maternity clinics across Jaipur actively recruit Staff Nurses (ANM, GNM, B.Sc Nursing), ICU/CCU/NICU/PICU Nurses, OT Nurses, Dialysis Nurses, Nursing Supervisors, and Nursing Superintendents.',
      'Apply free directly through JobsNia.com—operated locally in Jaipur by Vardhman Consultancy Services since 2012.',
    ],
    salaryBands: NURSE_SALARY_BANDS,
    branchesCovered: ['Staff Nurse (GNM/ANM/BSc Nursing)', 'ICU / CCU Nurse', 'NICU / PICU Nurse', 'OT Nurse', 'Emergency Nurse', 'Dialysis Nurse', 'Nursing In-Charge', 'Nursing Superintendent'],
    qualificationsCovered: ['ANM', 'GNM', 'B.Sc Nursing', 'M.Sc Nursing', 'Post Basic B.Sc'],
    howToApplySteps: STANDARD_APPLY_STEPS,
    faqs: [
      { question: 'What is the Staff Nurse salary in Jaipur?', answer: 'Typical Jaipur packages range from ₹15,000–₹32,000/month for ward nurses and ₹22,000–₹42,000/month for experienced ICU/OT nurses.' },
      { question: 'Can nursing freshers apply in Jaipur?', answer: 'Yes. Many hospitals hire GNM and B.Sc Nursing freshers.' },
      { question: 'Is RNC registration helpful?', answer: 'Yes, Rajasthan Nursing Council (RNC) registration speeds up onboarding.' },
      { question: 'Is there any placement fee?', answer: 'No. Zero candidate charges.' },
      { question: 'How do I apply?', answer: 'Click Apply Now on any Jaipur nursing listing and upload your resume PDF.' },
    ],
  },
};

export const SEO_HUB_PAGE_IDS = Object.keys(SEO_HUB_PAGES) as SeoHubPageId[];

export function isSeoHubPageId(value: string): value is SeoHubPageId {
  return value in SEO_HUB_PAGES;
}

export function filterJobsForSeoHub(jobs: JobListing[], pageId: SeoHubPageId): JobListing[] {
  const cfg = SEO_HUB_PAGES[pageId];
  if (!cfg) return jobs;
  const filtered = jobs.filter((job) => {
    const text = [
      job.title,
      job.jobTitle || '',
      job.designation,
      job.qualification,
      job.description,
      job.jobDescription || '',
      ...(Array.isArray(job.skills) ? job.skills : []),
    ]
      .join(' ')
      .toLowerCase();
    const locText = String(job.location || '').toLowerCase();
    const catOk = cfg.keywordsRegex ? cfg.keywordsRegex.test(text) : true;
    const cityOk = cfg.cityRegex ? cfg.cityRegex.test(locText) : true;
    return catOk && cityOk;
  });
  return filtered;
}

export function buildSeoHubFaqSchema(pageId: SeoHubPageId): Record<string, unknown> {
  const cfg = SEO_HUB_PAGES[pageId];
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: cfg.faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}
