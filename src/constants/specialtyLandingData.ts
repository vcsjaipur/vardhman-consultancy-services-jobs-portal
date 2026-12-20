import type { JobListing } from '../types/portal';

export type SpecialtyPageId =
  | 'doctor-jobs-india'
  | 'pharmaceutical-jobs-india'
  | 'healthcare-jobs-india'
  | 'hire-doctors-and-healthcare-staff'
  | 'pharma-recruitment-and-executive-search';

export interface PositionCategoryGroup {
  id: string;
  heading: string;
  introSentence: string;
  items: string[];
}

export interface SpecialtyFaqItem {
  question: string;
  answer: string;
}

export interface SpecialtyPageConfig {
  id: SpecialtyPageId;
  audience: 'candidate' | 'employer';
  path: `/${SpecialtyPageId}`;
  navLabel: string;
  footerLabel: string;
  h1: string;
  heroBadge: string;
  heroSubtitle: string;
  overviewHeading: string;
  overviewParagraphs: string[];
  positionsIntro: string;
  positionGroups: PositionCategoryGroup[];
  jobsSectionHeading?: string;
  jobsSectionSubheading?: string;
  jobsEmptyHint?: string;
  faqs: SpecialtyFaqItem[];
  contactHeading?: string;
  contactSubheading?: string;
  defaultInquirySubject?: string;
}

export const DOCTOR_POSITION_GROUPS: PositionCategoryGroup[] = [
  {
    id: 'doctor-junior',
    heading: 'Junior Level Doctor Positions',
    introSentence:
      'We connect fresh medical graduates and early-career clinicians with verified hospitals, diagnostic centres, and multi-speciality clinics across India for junior medical roles, including:',
    items: [
      'Intern Doctors',
      'Junior Resident Doctors',
      'Resident Medical Officers (RMO)',
      'Medical Officers',
      'Duty Doctors',
      'Casualty Medical Officers',
      'MBBS Doctors',
    ],
  },
  {
    id: 'doctor-middle',
    heading: 'Middle Level & Specialist Doctor Positions',
    introSentence:
      'For experienced postgraduates, super-specialists, and alternative medicine practitioners, we handle pan-India mandates across corporate hospitals, cancer institutes, and speciality centres, covering:',
    items: [
      'MD Physicians',
      'MS Surgeons',
      'Junior Consultants',
      'Attending Consultants',
      'Cardiologists',
      'Diabetologists',
      'Endocrinologists',
      'Oncologists',
      'Oncopathologists',
      'Pathologists',
      'Radiologists',
      'Sonologists',
      'Anaesthetists',
      'Gynaecologists',
      'Obstetricians',
      'Paediatricians',
      'Neonatologists',
      'Orthopaedic Surgeons',
      'Neurologists',
      'Neurosurgeons',
      'Nephrologists',
      'Urologists',
      'Gastroenterologists',
      'Pulmonologists',
      'Intensivists',
      'Critical Care Specialists',
      'Emergency Medicine Specialists',
      'General Surgeons',
      'ENT Specialists',
      'Ophthalmologists',
      'Dermatologists',
      'Psychiatrists',
      'Rheumatologists',
      'Haematologists',
      'Infectious Disease Specialists',
      'Geriatricians',
      'Dentists',
      'Dental Surgeons',
      'Ayurvedic Doctors (BAMS)',
      'Homeopathic Doctors (BHMS)',
      'Veterinary Doctors',
    ],
  },
  {
    id: 'doctor-senior',
    heading: 'Senior & Medical Leadership Positions',
    introSentence:
      'We also execute confidential senior doctor placements and clinical leadership searches for multi-location hospital groups and tertiary care institutions across India, including:',
    items: [
      'Senior Consultants',
      'Heads of Department (HOD)',
      'Medical Superintendents',
      'Medical Directors',
      'Clinical Directors',
      'Hospital Directors',
    ],
  },
];

export const PHARMA_POSITION_GROUPS: PositionCategoryGroup[] = [
  {
    id: 'pharma-sales-marketing',
    heading: 'Sales & Marketing',
    introSentence:
      'From field territory executives to national commercial leaders and brand strategists, we recruit across specialty, acute, chronic, critical care, oncology, and institutional divisions for:',
    items: [
      'Medical Representatives',
      'Senior Medical Representatives',
      'Training Executives',
      'Training Managers',
      'Area Sales Managers',
      'District Managers',
      'Regional Sales Managers',
      'Zonal Sales Managers',
      'Sales Managers',
      'National Sales Managers',
      'Product Executives',
      'Product Managers',
      'Senior Product Managers',
      'Group Product Managers',
      'Marketing Managers',
      'Brand Managers',
      'Business Development Executives',
      'Business Development Managers',
      'Key Account Managers',
      'Institutional Sales Managers',
      'Hospital Business Managers',
    ],
  },
  {
    id: 'pharma-manufacturing',
    heading: 'Manufacturing & Operations',
    introSentence:
      'We place qualified technical and plant leadership professionals across API, formulation, injectable, sterile, and nutraceutical manufacturing facilities throughout India, including:',
    items: [
      'Production Chemists',
      'Production Executives',
      'Production Managers',
      'Factory Managers',
      'Plant Managers',
      'Plant Heads',
      'Operations Managers',
      'Maintenance Engineers',
      'Engineering Managers',
      'Project Managers',
      'EHS Managers',
      'Safety Officers',
    ],
  },
  {
    id: 'pharma-quality',
    heading: 'Quality (QA, QC & Microbiology)',
    introSentence:
      'To help pharmaceutical plants maintain strict cGMP, USFDA, WHO-GMP, and EU compliance, we hire dedicated quality assurance, quality control, and microbiology specialists such as:',
    items: [
      'QA Chemists',
      'QA Executives',
      'QA Managers',
      'QA Heads',
      'QC Chemists',
      'QC Executives',
      'QC Managers',
      'QC Heads',
      'Quality Heads',
      'Validation Managers',
      'Documentation Executives',
      'GMP Auditors',
      'Microbiology Executives and Managers',
    ],
  },
  {
    id: 'pharma-regulatory-research',
    heading: 'Regulatory & Research',
    introSentence:
      'Our recruitment desk supports dossier filing, formulation innovation, clinical trials, and drug safety teams across Indian and export-focused pharma enterprises for:',
    items: [
      'Regulatory Affairs Executives',
      'Regulatory Affairs Managers',
      'Regulatory Heads',
      'R&D Scientists',
      'Research Associates',
      'Formulation Development Scientists',
      'Analytical Development Scientists',
      'Clinical Research Associates',
      'Clinical Research Managers',
      'Medical Affairs Managers',
      'Pharmacovigilance Executives and Managers',
    ],
  },
  {
    id: 'pharma-supply-chain',
    heading: 'Supply Chain & Commercial',
    introSentence:
      'We connect pharma companies with experienced procurement, cold-chain logistics, domestic distribution, and international export professionals across roles including:',
    items: [
      'Purchase Executives',
      'Purchase Managers',
      'Supply Chain Managers',
      'Warehouse Managers',
      'Logistics Managers',
      'Distribution Managers',
      'International Marketing Managers',
      'Export Managers',
      'Domestic Marketing Managers',
    ],
  },
  {
    id: 'pharma-corporate',
    heading: 'Corporate Functions',
    introSentence:
      'Beyond core technical and field divisions, we place dependable corporate specialists who strengthen governance, people operations, finance, and enterprise systems, such as:',
    items: [
      'HR Executives',
      'HR Managers',
      'HR Heads',
      'Talent Acquisition Managers',
      'Accounts Executives',
      'Accounts Managers',
      'Finance Managers',
      'Finance Heads',
      'CFOs',
      'IT Managers',
      'Legal Managers',
      'Company Secretaries',
    ],
  },
  {
    id: 'pharma-leadership',
    heading: 'Leadership & Executive Search',
    introSentence:
      'Through confidential head hunting and executive search across India, we advise promoters and boards on senior strategic appointments for:',
    items: [
      'Assistant General Managers (AGM)',
      'Deputy General Managers (DGM)',
      'General Managers (GM)',
      'Vice Presidents (VP)',
      'Senior Vice Presidents',
      'Business Heads',
      'Directors',
      'CEOs',
      'Managing Directors',
    ],
  },
];

export const HEALTHCARE_POSITION_GROUPS: PositionCategoryGroup[] = [
  {
    id: 'healthcare-nursing',
    heading: 'Nursing',
    introSentence:
      'We recruit compassionate, qualified nursing professionals across critical care, oncology, surgical wards, and nursing leadership for hospitals and medical centres across India, including:',
    items: [
      'Staff Nurses',
      'Senior Staff Nurses',
      'Nursing In-Charge',
      'Nursing Supervisors',
      'Assistant Nursing Superintendents',
      'Nursing Superintendents',
      'Chief Nursing Officers',
      'Oncology Nurses',
      'Surgical Nurses',
      'ICU Nurses',
      'CCU Nurses',
      'NICU Nurses',
      'PICU Nurses',
      'Emergency Nurses',
      'Dialysis Nurses',
      'OT Nurses',
      'Infection Control Nurses',
      'Quality Nurses',
      'Nursing Educators',
      'Nursing Tutors',
    ],
  },
  {
    id: 'healthcare-clinical-paramedical',
    heading: 'Clinical & Paramedical',
    introSentence:
      'Our hospital recruitment team places trained allied health, diagnostic, pharmacy, therapy, and biomedical professionals across multi-speciality healthcare setups for roles such as:',
    items: [
      'OT Technicians',
      'Anaesthesia Technicians',
      'Lab Technicians',
      'Pathology Technicians',
      'Radiology Technicians',
      'X-Ray Technicians',
      'MRI Technicians',
      'CT Technicians',
      'Dialysis Technicians',
      'ECG Technicians',
      'Pharmacists',
      'Clinical Pharmacists',
      'Physiotherapists',
      'Occupational Therapists',
      'Speech Therapists',
      'Dieticians',
      'Nutritionists',
      'Psychologists',
      'Medical Social Workers',
      'Biomedical Engineers',
      'Veterinary Staff',
    ],
  },
  {
    id: 'healthcare-administration',
    heading: 'Hospital Administration',
    introSentence:
      'To keep hospital operations, NABH accreditation, patient services, and corporate management running smoothly, we hire junior to executive-level hospital staff including:',
    items: [
      'Front Office Executives',
      'Receptionists',
      'Patient Care Coordinators',
      'Patient Relationship Executives',
      'Billing Executives',
      'Billing Managers',
      'TPA Executives',
      'Medical Records Officers',
      'Hospital Administrators',
      'Hospital Managers',
      'Operations Managers',
      'Quality Managers (NABH)',
      'HR Managers',
      'Finance Managers',
      'Marketing Managers',
      'Business Development Managers',
      'Hospital CEOs',
      'Hospital Directors',
      'COO',
    ],
  },
];

export const SPECIALTY_PAGES: Record<SpecialtyPageId, SpecialtyPageConfig> = {
  'doctor-jobs-india': {
    id: 'doctor-jobs-india',
    audience: 'candidate',
    path: '/doctor-jobs-india',
    navLabel: 'Doctor Jobs in India',
    footerLabel: 'Doctor Jobs in India',
    h1: 'Doctor Jobs in India',
    heroBadge: 'Verified Medical Vacancies · 100% Free for Doctors',
    heroSubtitle:
      'Pan-India MBBS, MD, MS, DNB, Super-Specialist & Senior Consultant Openings · Vardhman Consultancy Services, Jaipur (Est. 2012)',
    overviewHeading: 'Pan-India Doctor Recruitment by Vardhman Consultancy Services',
    overviewParagraphs: [
      'Finding the right clinical role is essential for every physician, surgeon, and medical graduate. JobsNia.com is the official recruitment portal of Vardhman Consultancy Services, based in Jaipur and established in 2012. Over more than a decade of dedicated medical staffing, we have built direct relationships with multi-speciality hospitals, super-speciality centres, cancer institutes, maternity homes, diagnostic chains, and medical colleges all over India. Whether you prefer working in metro cities such as Delhi NCR, Mumbai, Bengaluru, Hyderabad, Chennai, Pune, Kolkata, and Ahmedabad, or growing healthcare hubs like Jaipur, Indore, Lucknow, Chandigarh, Surat, and Nagpur, our team helps you connect with verified hospital employers.',
      'We serve both healthcare clients and job seekers with transparency, speed, and complete confidentiality. Every doctor profile is reviewed personally by experienced medical recruiters who understand clinical qualifications, ICU and surgical exposure, fellowship credentials, and work-life preferences. From early-career MBBS graduates seeking Resident Medical Officer or Duty Doctor postings to experienced MD, MS, DM, MCh, and DNB consultants looking for Heads of Department, Medical Superintendent, or Medical Director appointments, we coordinate interviews smoothly from initial shortlisting to final joining.',
      'At Vardhman Consultancy Services, ethical recruitment is our core promise. No charges for candidates. Doctors never pay any registration fee, placement charge, or percentage of salary at any stage of the hiring process. Browse our current doctor job listings below, submit your updated CV through JobsNia.com, and let our Jaipur-based national recruitment desk match your medical expertise with trusted hospitals across India.',
    ],
    positionsIntro:
      'Vardhman Consultancy Services recruits doctors across junior, middle, and senior levels all over India. Below is the complete list of medical, surgical, dental, AYUSH, veterinary, and clinical leadership positions we hire for:',
    positionGroups: DOCTOR_POSITION_GROUPS,
    jobsSectionHeading: 'Current Doctor Job Openings in India',
    jobsSectionSubheading:
      'Live verified vacancies for MBBS, MD, MS, DNB, specialists, and senior medical consultants. Apply online free—no charges for candidates.',
    jobsEmptyHint:
      'New hospital doctor mandates are updated daily. Submit your CV free so our Jaipur-based national recruitment team can match you directly with upcoming openings across India.',
    faqs: [
      {
        question: 'Do doctors have to pay any fee to apply or get placed through JobsNia.com?',
        answer:
          'No. There are strictly no charges for candidates. Doctors can register, upload their resume, and attend hospital interviews 100% free of cost.',
      },
      {
        question: 'Which cities and states do you cover for doctor jobs?',
        answer:
          'Although Vardhman Consultancy Services is based in Jaipur (established in 2012), we work all over India, covering metro cities as well as Tier-2 and Tier-3 towns across North, West, South, East, and Central India.',
      },
      {
        question: 'What qualifications are accepted for doctor vacancies?',
        answer:
          'We hire across MBBS, MD, MS, DNB, DM, MCh, postgraduate diplomas, BDS, MDS, BAMS, BHMS, and BVSc qualifications, from fresh Interns and RMOs to Senior Consultants and Medical Directors.',
      },
      {
        question: 'Will my profile and current hospital details remain confidential?',
        answer:
          'Yes. We share your CV only with verified hospital management teams after discussing the role, city, and compensation package with you.',
      },
      {
        question: 'How can I apply if my exact speciality is not listed today?',
        answer:
          'Click "Submit Resume Free" to upload your CV on JobsNia.com. Many senior consultant and HOD mandates are filled through confidential direct matching before being published publicly.',
      },
    ],
  },

  'pharmaceutical-jobs-india': {
    id: 'pharmaceutical-jobs-india',
    audience: 'candidate',
    path: '/pharmaceutical-jobs-india',
    navLabel: 'Pharmaceutical Jobs in India',
    footerLabel: 'Pharmaceutical Jobs in India',
    h1: 'Pharmaceutical Jobs in India',
    heroBadge: 'Pan-India Pharma Vacancies · 100% Free for Candidates',
    heroSubtitle:
      'Sales & Marketing, PMT, QA, QC, Production, R&D, Regulatory, Supply Chain & Leadership Roles · Vardhman Consultancy Services, Jaipur (Est. 2012)',
    overviewHeading: 'Trusted Pharmaceutical Career Partner Across India Since 2012',
    overviewParagraphs: [
      'India is a global hub for pharmaceutical manufacturing, research, and specialty formulations, creating rewarding careers across field sales, brand marketing, plant operations, quality compliance, and corporate leadership. JobsNia.com is powered by Vardhman Consultancy Services, based in Jaipur and established in 2012. Working all over India, we partner with leading Indian and multinational pharmaceutical companies, API manufacturers, biotech firms, nutraceutical brands, and contract research organizations to fill junior, middle, and senior mandates.',
      'We serve both corporate clients and job seekers with equal dedication. Whether you are a Medical Representative building territory expertise, an Area or Regional Sales Manager driving team targets, a Product Manager in PMT shaping therapy strategy, or a Plant Head, QA Head, Regulatory Head, or R&D Scientist leading technical excellence, our recruiters match your background to verified openings. We cover major pharma hubs including Baddi, Ahmedabad, Vadodara, Mumbai, Pune, Hyderabad, Bengaluru, Chennai, Indore, Sikkim, and Jaipur, as well as field headquarters in every Indian state.',
      'Every candidate deserves honest career guidance without financial barriers. No charges for candidates. You will never be asked to pay any registration fee, resume charge, or placement commission by Vardhman Consultancy Services or JobsNia.com. Explore our active pharmaceutical job listings below or submit your CV directly to connect with verified pharma hiring managers across India.',
    ],
    positionsIntro:
      'Our pharmaceutical recruitment desk works across commercial, manufacturing, quality, research, supply chain, corporate, and executive leadership functions throughout India. Here is the complete list of pharma positions we hire for, from junior to senior levels:',
    positionGroups: PHARMA_POSITION_GROUPS,
    jobsSectionHeading: 'Current Pharmaceutical Job Openings in India',
    jobsSectionSubheading:
      'Explore verified openings across Pharma Sales, PMT, QA, QC, Production, Regulatory Affairs, R&D, and Leadership. No charges for candidates.',
    jobsEmptyHint:
      'Fresh pharma mandates across India are added regularly. Upload your resume for free so our recruitment specialists can contact you for matching territory or plant openings.',
    faqs: [
      {
        question: 'Is there any charge for pharma candidates on JobsNia.com?',
        answer:
          'No. There are no charges for candidates. Registration, job applications, and interview coordination are completely free for every job seeker.',
      },
      {
        question: 'Do you hire only in Jaipur or across all Indian pharma hubs?',
        answer:
          'Vardhman Consultancy Services is headquartered in Jaipur (established in 2012) and works all over India, covering field sales territories nationwide as well as manufacturing hubs like Baddi, Hyderabad, Gujarat, Maharashtra, Himachal Pradesh, Uttarakhand, and South India.',
      },
      {
        question: 'Which pharmaceutical divisions and therapy areas do you cover?',
        answer:
          'We hire for Acute, Chronic, Cardiac, Diabetic, Oncology, Critical Care, Neuro-Psychiatry, Ortho, Gynaecology, Paediatric, Derma, Ophthalmology, Hospital/Institutional, API, Injectable, and Export divisions.',
      },
      {
        question: 'Can experienced AGM, DGM, GM, VP, and CEO candidates apply confidentially?',
        answer:
          'Yes. Senior and leadership candidates are handled through strictly confidential executive search protocols, and profiles are shared only after your consent.',
      },
      {
        question: 'What qualifications are suitable for these pharmaceutical vacancies?',
        answer:
          'We place B.Pharm, M.Pharm, B.Sc, M.Sc, PhD, MBA, Engineering, CA, and graduate professionals across technical, commercial, and corporate pharma functions.',
      },
    ],
  },

  'healthcare-jobs-india': {
    id: 'healthcare-jobs-india',
    audience: 'candidate',
    path: '/healthcare-jobs-india',
    navLabel: 'Healthcare & Hospital Jobs',
    footerLabel: 'Healthcare & Hospital Jobs in India',
    h1: 'Healthcare & Hospital Jobs in India',
    heroBadge: 'Verified Hospital & Nursing Jobs · 100% Free for Candidates',
    heroSubtitle:
      'Nursing, Oncology & ICU Nursing, Clinical, Paramedical & Hospital Administration Roles · Vardhman Consultancy Services, Jaipur (Est. 2012)',
    overviewHeading: 'Connecting Skilled Healthcare Professionals with Hospitals All Over India',
    overviewParagraphs: [
      'Behind every successful hospital, trauma unit, oncology wing, and diagnostic centre stands a dedicated team of nurses, paramedical technicians, allied health specialists, and hospital administrators. JobsNia.com, operated by Vardhman Consultancy Services (based in Jaipur and established in 2012), works all over India to help healthcare professionals discover safe, verified, and rewarding hospital careers.',
      'We serve both healthcare employers and job seekers across multi-speciality hospitals, super-speciality institutes, cancer care centres, IVF and maternity hospitals, diagnostic laboratories, and rehabilitation clinics. From Staff Nurses, ICU Nurses, Oncology Nurses, and Chief Nursing Officers to OT Technicians, Radiology Technicians, Pharmacists, Physiotherapists, NABH Quality Managers, Operations Managers, and Hospital CEOs, we support hiring across junior, middle, and senior levels in every region of India.',
      'Our team takes time to understand your clinical skills, shift preferences, registration status, and preferred city before scheduling interviews with verified hospital HR teams. Most importantly, we uphold complete transparency with every applicant: No charges for candidates. You never pay anything to apply, submit your resume, or join a hospital through JobsNia.com. View our live hospital job listings below and apply online in minutes.',
    ],
    positionsIntro:
      'Vardhman Consultancy Services places nursing, clinical, paramedical, and hospital administration talent across India. Below is the complete list of junior, middle, and senior healthcare positions we hire for:',
    positionGroups: HEALTHCARE_POSITION_GROUPS,
    jobsSectionHeading: 'Current Healthcare & Hospital Job Openings in India',
    jobsSectionSubheading:
      'Apply free to verified Nursing, Paramedical, Clinical, and Hospital Administration roles across India. No charges for candidates.',
    jobsEmptyHint:
      'Hospitals across India regularly share new nursing, technician, and administration mandates with us. Submit your CV free to be considered for immediate openings.',
    faqs: [
      {
        question: 'Do nurses or hospital staff pay any registration or placement fee?',
        answer:
          'No. There are no charges for candidates. Every healthcare job application and placement on JobsNia.com is 100% free.',
      },
      {
        question: 'Does Vardhman Consultancy Services place healthcare staff outside Jaipur?',
        answer:
          'Yes. While we are based in Jaipur and established in 2012, we recruit for hospitals and healthcare networks all over India across metro, Tier-2, and Tier-3 cities.',
      },
      {
        question: 'Do you have vacancies for specialised ICU, OT, and Oncology nurses?',
        answer:
          'Yes. We actively hire Staff Nurses, ICU, CCU, NICU, PICU, Emergency, Dialysis, OT, and Oncology Nurses, as well as Nursing In-Charge, Nursing Superintendents, and Chief Nursing Officers.',
      },
      {
        question: 'Are hospital administration and NABH quality roles also covered?',
        answer:
          'Yes. We hire across Front Office, Billing, TPA, Medical Records, Operations Managers, NABH Quality Managers, HR, Finance, Marketing, and Hospital Director / CEO roles.',
      },
      {
        question: 'How quickly do recruiters respond after submitting a resume?',
        answer:
          'Once you apply to an opening or upload your resume on JobsNia.com, our healthcare recruitment desk reviews your credentials and coordinates directly with matching hospital HR teams.',
      },
    ],
  },

  'hire-doctors-and-healthcare-staff': {
    id: 'hire-doctors-and-healthcare-staff',
    audience: 'employer',
    path: '/hire-doctors-and-healthcare-staff',
    navLabel: 'Hire Doctors & Healthcare Staff',
    footerLabel: 'Hire Doctors & Healthcare Staff',
    h1: 'Hire Doctors & Healthcare Staff Across India',
    heroBadge: 'For Hospitals, Clinics & Diagnostic Centres · Pan India',
    heroSubtitle:
      'Client-Wise, Confidential Medical & Hospital Recruitment · Vardhman Consultancy Services, Jaipur (Since 2012)',
    overviewHeading: 'Dedicated Medical & Hospital Recruitment Partner Across India',
    overviewParagraphs: [
      'Recruiting qualified doctors, super-specialists, experienced nurses, and dependable hospital managers requires deep domain knowledge and strict confidentiality. Vardhman Consultancy Services, based in Jaipur and established in 2012, works all over India to help multi-speciality hospitals, cancer centres, nursing homes, diagnostic chains, and healthcare startups build strong clinical and administrative teams. Through JobsNia.com and our dedicated executive search desk, we serve both healthcare clients and medical job seekers with speed and precision.',
      'We operate on a client-wise, confidential working model tailored to each hospital’s bed capacity, department mix, NABH quality standards, and compensation structure. Before presenting any profile, our healthcare recruiters verify qualifications, registration details, clinical experience, notice period, and relocation readiness. Whether you are launching a new ICU or oncology wing, strengthening surgical and diagnostic departments, or hiring a Medical Superintendent, Chief Nursing Officer, or Hospital CEO, we deliver pre-screened, interview-ready candidates anywhere in India—from metro cities to Tier-2 and Tier-3 locations.',
      'We believe in ethical, transparent recruitment across India: we serve both clients and job seekers, with no charges for candidates. Because medical and healthcare professionals trust our candidate-friendly approach, top doctors, nurses, and hospital administrators share their profiles openly with us—giving your hospital faster access to verified talent across India.',
    ],
    positionsIntro:
      'We support end-to-end hospital staffing across medical, nursing, paramedical, and administrative departments from junior to director level anywhere in India. Below is the complete list of doctor, nursing, clinical, and hospital positions we hire for:',
    positionGroups: [...DOCTOR_POSITION_GROUPS, ...HEALTHCARE_POSITION_GROUPS],
    contactHeading: 'Hiring for your hospital? Talk to us.',
    contactSubheading:
      'Share your doctor, nursing, paramedical, or hospital leadership requirements below. Our Jaipur-based pan-India medical recruitment desk will respond promptly.',
    defaultInquirySubject: 'Hospital Staffing Requirement',
    faqs: [
      {
        question: 'Are candidates charged any fees when applying to our hospital openings?',
        answer:
          'No. There are no charges for candidates. Please talk to our team directly to discuss customized hospital hiring plans and client-wise recruitment terms.',
      },
      {
        question: 'Can you hire specialists and super-specialists in Tier-2 and Tier-3 cities?',
        answer:
          'Yes. Although based in Jaipur since 2012, we work all over India and actively source MBBS doctors, MD/MS specialists, DM/MCh super-specialists, and nurses willing to relocate to Tier-2 and Tier-3 locations.',
      },
      {
        question: 'Do you maintain confidentiality for senior hospital replacements?',
        answer:
          'Yes. All client mandates—especially Medical Director, HOD, Chief Nursing Officer, and Hospital CEO searches—are handled discreetly on a confidential client-wise basis without disclosing your hospital identity prematurely.',
      },
      {
        question: 'Can we hire both doctors and nursing/paramedical staff under one partner?',
        answer:
          'Yes. We provide complete hospital recruitment covering Doctors, Nursing staff, Clinical & Paramedical technicians, and Hospital Administration teams.',
      },
      {
        question: 'How quickly can we receive shortlisted profiles after sharing a mandate?',
        answer:
          'Once you submit your requirement via the form below or post a job on JobsNia.com, our healthcare desk initiates targeted outreach immediately and shares pre-screened profiles matched to your shift, qualification, and budget criteria.',
      },
    ],
  },

  'pharma-recruitment-and-executive-search': {
    id: 'pharma-recruitment-and-executive-search',
    audience: 'employer',
    path: '/pharma-recruitment-and-executive-search',
    navLabel: 'Pharma Recruitment & Executive Search',
    footerLabel: 'Pharma Recruitment & Executive Search',
    h1: 'Pharma Recruitment & Executive Search Across India',
    heroBadge: 'Confidential Head Hunting & Pan-India Pharma Hiring',
    heroSubtitle:
      'Junior to CEO Level Pharma Hiring · GM, VP, Plant Head & Leadership Search · Vardhman Consultancy Services, Jaipur (Since 2012)',
    overviewHeading: 'Pan-India Pharmaceutical Recruitment & Confidential Leadership Head Hunting',
    overviewParagraphs: [
      'Growing a pharmaceutical business in India requires high-performing commercial teams, audit-ready manufacturing leaders, innovative R&D scientists, and decisive C-suite executives. Vardhman Consultancy Services, based in Jaipur and established in 2012, works all over India as a trusted recruitment and executive search partner for Indian and multinational pharmaceutical, API, biotech, and nutraceutical companies. Through JobsNia.com, we serve both corporate clients and job seekers across every major pharma cluster and sales territory nationwide.',
      'Our recruitment desk handles full-spectrum hiring—from Medical Representatives, Area Managers, Product Managers, QA/QC Chemists, and Production Executives to confidential head hunting for Plant Heads, Quality Heads, Regulatory Heads, National Sales Managers, AGMs, DGMs, GMs, Vice Presidents, Business Heads, CFOs, CEOs, and Managing Directors. For sensitive leadership replacements, new division launches, and international export expansions, we conduct discreet, research-led head hunting that protects your brand identity while reaching top passive performers.',
      'Every mandate is managed client-wise with structured screening on therapeutic experience, regulatory exposure, territory track record, and compensation fit. We maintain complete ethical clarity across the market, with no charges for candidates. Partner with Vardhman Consultancy Services to close critical pharmaceutical vacancies faster across India.',
    ],
    positionsIntro:
      'We recruit across every pharmaceutical department from junior executives to CEO and Managing Director level, including confidential head hunting for senior leadership. Below is the complete list of pharma positions we hire for:',
    positionGroups: PHARMA_POSITION_GROUPS,
    contactHeading: 'Hiring top talent? Talk to us.',
    contactSubheading:
      'Looking to hire for pharma sales, plant operations, QA/QC, R&D, regulatory, or confidential GM / VP / CEO leadership roles? Send us your mandate below.',
    defaultInquirySubject: 'Pharma Recruitment & Executive Search Requirement',
    faqs: [
      {
        question: 'How do you handle confidential executive search for GM, VP, and CEO roles?',
        answer:
          'We run discreet, research-driven head hunting without public job ads when required. Client company details are shared only with vetted finalists under strict confidentiality.',
      },
      {
        question: 'Are pharmaceutical candidates charged anything for applying through JobsNia.com?',
        answer:
          'No. There are no charges for candidates. For company recruitment partnerships and executive search terms, please reach out to our team directly via the inquiry form below.',
      },
      {
        question: 'Which locations across India do you cover for pharmaceutical hiring?',
        answer:
          'Based in Jaipur since 2012, we work all over India—covering field sales territories in every state as well as pharma manufacturing and corporate hubs including Mumbai, Ahmedabad, Vadodara, Hyderabad, Baddi, Bengaluru, Pune, and Delhi NCR.',
      },
      {
        question: 'Can you support bulk territory expansion as well as niche R&D or QA/QC hiring?',
        answer:
          'Yes. Whether you need multi-city Medical Representatives, ASMs, and RSMs for a new product launch or specialized Formulation Scientists, GMP Auditors, and Regulatory Heads, we tailor search teams to your timeline.',
      },
      {
        question: 'How do we start a hiring mandate with Vardhman Consultancy Services?',
        answer:
          'Submit your requirement in the form below, click "Post A Job" on JobsNia.com, or email info@vardhmanconsultancy.com. Our pharma recruitment desk will connect promptly to align on job specifications.',
      },
    ],
  },
};

function normalizeJobText(job: JobListing): string {
  return [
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
}

export function filterJobsForSpecialtyPage(
  jobs: JobListing[],
  pageId: 'doctor-jobs-india' | 'pharmaceutical-jobs-india' | 'healthcare-jobs-india'
): JobListing[] {
  if (pageId === 'doctor-jobs-india') {
    const doctorPattern =
      /\b(doctor|doctors|mbbs|m\.d\.|md physician|md medicine|md pathology|md radiology|md anaesthesia|md anesthesia|md paediatrics|md pediatrics|md dermatology|md psychiatry|m\.s\.|ms surgeon|ms ortho|ms general|ms ent|ms ophthalmology|dnb|dm cardiology|dm neurology|dm nephrology|dm oncology|mch|bams|bhms|bds|mds|rmo|resident medical|medical officer|duty doctor|casualty|physician|surgeon|cardiologist|diabetologist|endocrinologist|oncologist|oncopathologist|pathologist|radiologist|sonologist|anaesthetist|anesthetist|anesthesiologist|gynaecologist|gynecologist|obstetrician|paediatrician|pediatrician|neonatologist|orthopaedic|orthopedic|neurologist|neurosurgeon|nephrologist|urologist|gastroenterologist|pulmonologist|intensivist|critical care specialist|emergency medicine|ent specialist|ophthalmologist|dermatologist|psychiatrist|rheumatologist|haematologist|hematologist|geriatrician|dentist|dental surgeon|veterinary doctor|medical superintendent|medical director|clinical director|hospital director)\b/i;
    return jobs.filter((job) => doctorPattern.test(normalizeJobText(job)));
  }

  if (pageId === 'pharmaceutical-jobs-india') {
    const pharmaPattern =
      /\b(pharma|pharmaceutical|medical representative|medical rep|mr|sales officer|pharma sales|asm|rsm|zsm|nsm|area sales|regional sales|zonal sales|national sales|product manager|group product|product executive|brand manager|marketing manager|pmt|b\.?\s*pharm|m\.?\s*pharm|pharm\.?\s*d|d\.?\s*pharm|b\.?\s*sc chemistry|m\.?\s*sc chemistry|b\.?\s*tech biotech|qa chemist|qc chemist|qa officer|qc officer|qa executive|qc executive|qa manager|qc manager|qa head|qc head|quality head|quality assurance|quality control|validation officer|validation manager|documentation officer|gmp|microbiology|microbiologist|production officer|production chemist|production executive|production manager|plant head|plant manager|factory manager|regulatory affairs|r&d|r and d chemist|formulation scientist|formulation development|analytical development|analytical chemist|clinical research|clinical trial|medical advisor|medical affairs|pharmacovigilance|drug safety|packaging officer|warehouse officer|store officer|dispatch officer|purchase officer|supply chain|international marketing|export manager|life sciences|biotech|biotechnology|nutraceutical)\b/i;
    return jobs.filter((job) => pharmaPattern.test(normalizeJobText(job)));
  }

  // healthcare-jobs-india
  const healthcarePattern =
    /\b(hospital|healthcare|nursing|nurse|gnm|anm|bsc nursing|msc nursing|icu|ccu|nicu|picu|oncology nurse|surgical nurse|ot nurse|dialysis|infection control|nursing superintendent|chief nursing|nursing in-charge|ot technician|anaesthesia technician|anesthesia technician|lab technician|pathology technician|radiology technician|x-ray technician|mri technician|ct technician|dialysis technician|ecg technician|pharmacist|clinical pharmacist|physiotherapist|occupational therapist|speech therapist|dietician|nutritionist|psychologist|medical social worker|biomedical engineer|front office|receptionist|patient care|patient relationship|billing executive|billing manager|tpa executive|medical records|hospital administrator|hospital manager|nabh|hospital ceo|hospital director|hospital coo|paramedical|diagnostic)\b/i;
  return jobs.filter((job) => healthcarePattern.test(normalizeJobText(job)));
}

export function buildSpecialtyFaqSchema(pageId: SpecialtyPageId): Record<string, unknown> {
  const cfg = SPECIALTY_PAGES[pageId];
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
