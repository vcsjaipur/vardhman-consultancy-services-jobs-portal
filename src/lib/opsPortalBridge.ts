import { initializeApp, getApps } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import { getStorage, ref, uploadBytes, getDownloadURL } from 'firebase/storage';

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
export const opsStorage = getStorage(opsApp);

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
  whatsapp?: string;
  email: string;
  age?: string;
  dob?: string;
  location?: string;
  address?: string;
  photoUrl?: string;
  photoFile?: File | null;
  qualification?: string;
  experienceYears?: string;
  currentCompany?: string;
  currentDesignation?: string;
  currentCtc?: string;
  expectedCtc?: string;
  noticePeriod?: string;
  reasonForJobChange?: string;
  skills?: string;
  careerSummary?: string;
  resumeLink?: string;
  resumeFile?: File | null;
  resumeDataUrl?: string;
  resumeText?: string;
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

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function inferMimeTypeFromFileName(fileName: string, fallback = 'application/pdf'): string {
  const lower = fileName.toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.doc')) return 'application/msword';
  if (lower.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  if (lower.endsWith('.webp')) return 'image/webp';
  return fallback;
}

// 1. Live Published Jobs (Ops Portal -> JobsNia.com)
export function subscribeOpsLiveJobs(
  callback: (jobs: OpsPublishedJob[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const q = query(collection(opsDb, 'publishedJobs'), where('isActive', '==', true));
  return onSnapshot(
    q,
    (snap) => {
      callback(
        snap.docs.map((d) => {
          const data = d.data() as OpsPublishedJob;
          return {
            ...data,
            id: data.id || d.id,
          };
        })
      );
    },
    (err) => {
      if (onError) onError(err);
    }
  );
}

// 2. Candidate Application + Resume PDF/Word/Image + All Form Details (JobsNia.com -> Ops Portal)
export async function submitApplicationToOpsPortal(
  input: OpsCandidateApplicationInput
): Promise<string> {
  const id = `wapp_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  let finalResumeLink = input.resumeLink || '';
  let finalResumeDataUrl = input.resumeDataUrl || '';
  const finalResumeFileName = input.resumeFile?.name || '';
  const finalResumeMimeType =
    input.resumeFile?.type ||
    (finalResumeFileName ? inferMimeTypeFromFileName(finalResumeFileName) : '');
  let finalPhotoUrl = input.photoUrl || '';

  // Save uploaded Resume PDF/Word/JPG: inline <= 680 KB, OR Firestore chunked up to 8 MB (vcs-file://), with Storage fallback
  if (input.resumeFile) {
    try {
      const dataUrl = await fileToDataUrl(input.resumeFile);
      if (dataUrl.length <= 680000) {
        finalResumeDataUrl = dataUrl;
      } else {
        const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
        const chunkSize = 500000;
        const totalChunks = Math.max(1, Math.ceil(base64.length / chunkSize));
        if (totalChunks <= 50) {
          const fileId = `file_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
          const mime = finalResumeMimeType || 'application/pdf';
          for (let idx = 0; idx < totalChunks; idx += 1) {
            const chunkId = `${fileId}_c${idx}`;
            await setDoc(doc(opsDb, 'resumeFileChunks', chunkId), {
              id: chunkId,
              fileId,
              ownerId: '',
              chunkIndex: idx,
              totalChunks,
              fileName: finalResumeFileName.slice(0, 255),
              mimeType: mime.slice(0, 100),
              data: base64.slice(idx * chunkSize, (idx + 1) * chunkSize),
              createdAt: serverTimestamp(),
            });
          }
          finalResumeLink = `vcs-file://${fileId}`;
        }
      }
    } catch {
      // Ignore FileReader/chunk error and try Storage fallback below
    }
    if (!finalResumeLink && !finalResumeDataUrl) {
      try {
        const storageRef = ref(opsStorage, `websiteResumes/${id}_${input.resumeFile.name}`);
        await uploadBytes(storageRef, input.resumeFile);
        finalResumeLink = await getDownloadURL(storageRef);
      } catch {
        // Storage fallback failed; remaining fields still sync
      }
    }
  }

  // Convert candidate photo if uploaded as a File
  if (input.photoFile && !finalPhotoUrl) {
    try {
      const photoData = await fileToDataUrl(input.photoFile);
      if (photoData.length <= 145000) finalPhotoUrl = photoData;
    } catch {
      // Ignore FileReader error for photo
    }
  }

  await setDoc(doc(opsDb, 'websiteApplications', id), {
    id,
    ownerId: '',
    jobId: String(input.jobId || '').slice(0, 128),
    mandateCode: String(input.mandateCode || '').slice(0, 40),
    appliedPosition: String(input.appliedPosition || 'Candidate Application').slice(0, 200),
    candidateName: String(input.candidateName || '').slice(0, 150),
    mobile: String(input.mobile || '').slice(0, 30),
    whatsapp: String(input.whatsapp || input.mobile || '').slice(0, 30),
    email: String(input.email || '').slice(0, 150),
    age: String(input.age || '').slice(0, 20),
    dob: String(input.dob || '').slice(0, 30),
    location: String(input.location || '').slice(0, 120),
    address: String(input.address || '').slice(0, 400),
    photoUrl: String(finalPhotoUrl || '').slice(0, 150000),
    qualification: String(input.qualification || '').slice(0, 200),
    experienceYears: String(input.experienceYears || '').slice(0, 30),
    currentCompany: String(input.currentCompany || '').slice(0, 150),
    currentDesignation: String(input.currentDesignation || '').slice(0, 150),
    currentCtc: String(input.currentCtc || '').slice(0, 50),
    expectedCtc: String(input.expectedCtc || '').slice(0, 50),
    noticePeriod: String(input.noticePeriod || '').slice(0, 60),
    reasonForJobChange: String(input.reasonForJobChange || '').slice(0, 500),
    skills: String(input.skills || '').slice(0, 1500),
    careerSummary: String(input.careerSummary || '').slice(0, 4000),
    resumeLink: String(finalResumeLink || '').slice(0, 2000),
    resumeFileName: String(finalResumeFileName || '').slice(0, 255),
    resumeMimeType: String(finalResumeMimeType || '').slice(0, 100),
    resumeDataUrl: String(finalResumeDataUrl || '').slice(0, 700000),
    resumeText: String(input.resumeText || '').slice(0, 80000),
    message: String(input.message || '').slice(0, 2000),
    status: 'New',
    importedCvId: '',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

// 3. Employer / Client Hiring Queries (JobsNia.com -> Ops Portal)
export async function submitClientQueryToOpsPortal(
  input: OpsClientQueryInput
): Promise<string> {
  const id = `wcq_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
  await setDoc(doc(opsDb, 'websiteClientQueries', id), {
    id,
    ownerId: '',
    companyName: String(input.companyName || '').slice(0, 200),
    contactPerson: String(input.contactPerson || '').slice(0, 150),
    mobile: String(input.mobile || '').slice(0, 30),
    email: String(input.email || '').slice(0, 150),
    location: String(input.location || '').slice(0, 150),
    positionRequired: String(input.positionRequired || '').slice(0, 200),
    openingsCount: Math.max(1, Number(input.openingsCount) || 1),
    ctcBudget: String(input.ctcBudget || '').slice(0, 80),
    message: String(input.message || '').slice(0, 4000),
    status: 'New',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return id;
}

// Backwards-compatible aliases for existing portal callers
export const subscribeOpsPortalJobs = subscribeOpsLiveJobs;
export const submitOpsPortalCandidateApplication = submitApplicationToOpsPortal;
export const submitOpsPortalClientQuery = submitClientQueryToOpsPortal;
