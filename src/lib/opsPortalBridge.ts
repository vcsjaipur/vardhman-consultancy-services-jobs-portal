import { initializeApp, getApps } from 'firebase/app';
import {
  collection,
  doc,
  getFirestore,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
  type Unsubscribe,
} from 'firebase/firestore';

const opsPortalConfig = {
  apiKey: "AIzaSyBVrqMN8Ia5sgKzsQMOhEHjd0PGdn_HW5g",
  authDomain: "gen-lang-client-0995205990.firebaseapp.com",
  projectId: "gen-lang-client-0995205990",
  storageBucket: "gen-lang-client-0995205990.firebasestorage.app",
  messagingSenderId: "79800413779",
  appId: "1:79800413779:web:57c12df9c96dd75b04e0a6",
};

const existingOpsApp = getApps().find((a) => a.name === 'vcsOpsPortal');
const opsApp = existingOpsApp || initializeApp(opsPortalConfig, 'vcsOpsPortal');
export const opsDb = getFirestore(opsApp, "ai-studio-4c14a740-576a-4f7b-a347-eaa56d111480");

export interface OpsPublishedJob {
  id: string;
  ownerId: string;
  mandateId: string;
  mandateCode: string;
  companyName: string;
  position: string;
  location: string;
  ctcBudget: string;
  experienceRequired: string;
  openingsCount: number;
  jdSummary: string;
  applyEmail: string;
  applyWhatsapp: string;
  isActive: boolean;
  publishedDate: string;
}

export interface OpsCandidateApplicationInput {
  jobId?: string;
  mandateCode?: string;
  appliedPosition: string;
  candidateName: string;
  mobile: string;
  email: string;
  location?: string;
  qualification?: string;
  experienceYears?: string;
  currentCompany?: string;
  currentCtc?: string;
  expectedCtc?: string;
  noticePeriod?: string;
  skills?: string;
  resumeLink?: string;
  message?: string;
}

export interface OpsClientQueryInput {
  companyName: string;
  contactPerson: string;
  mobile: string;
  email?: string;
  location?: string;
  positionRequired: string;
  openingsCount?: number;
  ctcBudget?: string;
  message?: string;
}

const clamp = (val: string | undefined, max: number) =>
  (val || '').trim().slice(0, max);

const makeBridgeId = (prefix: string) =>
  `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

// 1. Live active jobs published from Vardhman Consultancy Operations Portal
export function subscribeOpsPortalJobs(
  onUpdate: (jobs: OpsPublishedJob[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(collection(opsDb, 'publishedJobs'), where('isActive', '==', true));
  return onSnapshot(
    q,
    (snapshot) => {
      onUpdate(snapshot.docs.map((d) => d.data() as OpsPublishedJob));
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

// 2. Send candidate application / resume submission to Operations Portal
export async function submitOpsPortalCandidateApplication(
  input: OpsCandidateApplicationInput
): Promise<string> {
  const id = makeBridgeId('wapp');
  const mobile = clamp(input.mobile, 20);
  const email = clamp(input.email, 150);

  if (mobile.length < 6) {
    throw new Error('Valid mobile number (at least 6 characters) is required.');
  }
  if (email.length < 5) {
    throw new Error('Valid email address is required.');
  }

  await setDoc(doc(opsDb, 'websiteApplications', id), {
    id,
    ownerId: '',
    jobId: clamp(input.jobId, 128),
    mandateCode: clamp(input.mandateCode, 40),
    appliedPosition: clamp(input.appliedPosition || 'General Application', 200),
    candidateName: clamp(input.candidateName || 'Candidate', 150),
    mobile,
    email,
    location: clamp(input.location, 120),
    qualification: clamp(input.qualification, 200),
    experienceYears: clamp(input.experienceYears, 30),
    currentCompany: clamp(input.currentCompany, 150),
    currentCtc: clamp(input.currentCtc, 50),
    expectedCtc: clamp(input.expectedCtc, 50),
    noticePeriod: clamp(input.noticePeriod, 60),
    skills: clamp(input.skills, 600),
    resumeLink: clamp(input.resumeLink, 1000),
    message: clamp(input.message, 2000),
    status: 'New',
    importedCvId: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return id;
}

// 3. Send employer / client hiring query to Operations Portal
export async function submitOpsPortalClientQuery(
  input: OpsClientQueryInput
): Promise<string> {
  const id = makeBridgeId('wcq');
  const mobile = clamp(input.mobile, 30);

  if (mobile.length < 6) {
    throw new Error('Valid contact mobile number (at least 6 characters) is required.');
  }

  await setDoc(doc(opsDb, 'websiteClientQueries', id), {
    id,
    ownerId: '',
    companyName: clamp(input.companyName, 200),
    contactPerson: clamp(input.contactPerson, 150),
    mobile,
    email: clamp(input.email, 150),
    location: clamp(input.location, 150),
    positionRequired: clamp(input.positionRequired, 200),
    openingsCount: Math.max(1, Math.min(5000, Number(input.openingsCount) || 1)),
    ctcBudget: clamp(input.ctcBudget, 80),
    message: clamp(input.message, 4000),
    status: 'New',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });

  return id;
}
