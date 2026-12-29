import {
  collection,
  doc,
  DocumentData,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  QueryDocumentSnapshot,
  runTransaction,
  serverTimestamp,
  setDoc,
  startAfter,
  Timestamp,
  Unsubscribe,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { auth, db, handleFirestoreError, OperationType } from '../firebase';
import {
  CandidateProfile,
  CandidateReferral,
  CandidateReferralDomain,
  CandidateReferralStatus,
  FirestoreSubscriptionError,
  JobApplication,
  JobApprovalStatus,
  JobListing,
  UserRole,
} from '../types/portal';
import { buildFirestoreSubscriptionError } from './adminErrorTracker';
import { CONFIDENTIAL_COMPANY_LABEL } from './jobHelpers';
import { isAdminEmail, normalizeAdminDisplayName } from '../constants/adminConfig';

export const JOBS_PER_PAGE = 20;

function trimToMax(raw: unknown, max: number, fallback = ''): string {
  const s = String(raw ?? '').trim();
  const clean = s || fallback;
  return clean.slice(0, max);
}

function sanitizeId(raw: string): string {
  const cleaned = String(raw ?? '').replace(/[^a-zA-Z0-9_-]/g, '_');
  return cleaned.slice(0, 128) || `id_${Date.now().toString(36)}`;
}

export function generatePortalRecordId(prefix: 'job' | 'app' | 'res'): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '')
      : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
  return `${prefix}_${rand}`.slice(0, 120);
}

function formatFirestoreDate(val: unknown): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as { toDate: () => Date }).toDate === 'function') {
    return (val as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof val === 'string' && val.trim()) {
    return val;
  }
  return new Date().toISOString();
}

function parseTimestampMs(val: unknown): number {
  if (val instanceof Timestamp) {
    return val.toMillis();
  }
  if (
    val &&
    typeof val === 'object' &&
    'toMillis' in val &&
    typeof (val as { toMillis: () => number }).toMillis === 'function'
  ) {
    return (val as { toMillis: () => number }).toMillis();
  }
  if (
    val &&
    typeof val === 'object' &&
    'toDate' in val &&
    typeof (val as { toDate: () => Date }).toDate === 'function'
  ) {
    return (val as { toDate: () => Date }).toDate().getTime();
  }
  if (typeof val === 'string' && val.trim()) {
    const parsed = Date.parse(val);
    return Number.isNaN(parsed) ? 0 : parsed;
  }
  return 0;
}

function normalizeSkillsArray(raw: unknown): string[] {
  const arr = Array.isArray(raw)
    ? raw.map((item) => trimToMax(item, 80)).filter(Boolean)
    : String(raw ?? '')
        .split(',')
        .map((item) => trimToMax(item, 80))
        .filter(Boolean);
  const bounded = arr.slice(0, 30);
  return bounded.length > 0 ? bounded : ['Relevant Experience'];
}

function normalizeJobStatus(raw: unknown): JobApprovalStatus {
  const val = String(raw || 'Pending').trim().toLowerCase();
  if (val === 'approved' || val === 'active' || val === 'published' || val === 'live') {
    return 'Approved';
  }
  if (val === 'rejected' || val === 'declined' || val === 'closed') {
    return 'Rejected';
  }
  return 'Pending';
}

function mapPublicJobData(id: string, d: DocumentData): JobListing {
  const title = String(d.title || d.jobTitle || d.role || 'Job Opening');
  return {
    id: String(d.id || id),
    title,
    designation: String(d.designation || title),
    company: CONFIDENTIAL_COMPANY_LABEL,
    companyMasked: String(d.companyMasked || CONFIDENTIAL_COMPANY_LABEL),
    location: String(d.location || d.city || 'Pan India'),
    experience: String(d.experience || d.exp || 'As per JD'),
    salary: String(d.salary || d.ctc || d.package || 'Negotiable'),
    jobType: String(d.jobType || 'Full-Time'),
    skills: normalizeSkillsArray(d.skills),
    description: String(d.description || d.jd || d.jobDescription || ''),
    qualification: String(d.qualification || d.education || ''),
    openings: typeof d.openings === 'number' ? d.openings : 1,
    lastDateToApply: String(d.lastDateToApply || 'Open Until Filled'),
    postedAt: String(d.postedAt || formatFirestoreDate(d.createdAt).slice(0, 10)),
    employerId: typeof d.employerUid === 'string' ? d.employerUid : undefined,
    status: 'Approved',
  };
}

function mapPublicJobDoc(snap: QueryDocumentSnapshot<DocumentData>): JobListing {
  return mapPublicJobData(snap.id, snap.data());
}

function mapEmployerJobDoc(snap: QueryDocumentSnapshot<DocumentData>): JobListing {
  const d = snap.data();
  const status = normalizeJobStatus(d.status);
  const title = String(d.title || d.jobTitle || d.role || 'Job Opening');
  return {
    id: String(d.id || snap.id),
    title,
    designation: String(d.designation || title),
    company: String(d.company || d.companyName || 'Confidential Organization'),
    companyMasked: String(d.companyMasked || CONFIDENTIAL_COMPANY_LABEL),
    recruiterName: String(d.recruiterName || d.contactPerson || ''),
    recruiterEmail: String(d.recruiterEmail || d.email || ''),
    recruiterPhone: String(d.recruiterPhone || d.phone || ''),
    location: String(d.location || d.city || 'Pan India'),
    experience: String(d.experience || d.exp || 'As per JD'),
    salary: String(d.salary || d.ctc || d.package || 'Negotiable'),
    jobType: String(d.jobType || 'Full-Time'),
    skills: normalizeSkillsArray(d.skills),
    description: String(d.description || d.jd || d.jobDescription || ''),
    qualification: String(d.qualification || d.education || ''),
    openings: typeof d.openings === 'number' ? d.openings : 1,
    lastDateToApply: String(d.lastDateToApply || 'Open Until Filled'),
    postedAt: String(d.postedAt || formatFirestoreDate(d.createdAt).slice(0, 10)),
    employerId: typeof d.employerUid === 'string' ? d.employerUid : undefined,
    status,
  };
}

function mapApplicationDoc(snap: QueryDocumentSnapshot<DocumentData>): JobApplication {
  const d = snap.data();
  return {
    id: String(d.id || snap.id),
    candidateId: String(d.candidateUid || ''),
    jobId: String(d.jobId || ''),
    jobTitle: String(d.jobTitle || ''),
    companyMasked: String(d.companyMasked || CONFIDENTIAL_COMPANY_LABEL),
    location: String(d.location || ''),
    salary: String(d.salary || ''),
    experience: String(d.experience || ''),
    applicantName: String(d.applicantName || ''),
    applicantEmail: String(d.applicantEmail || ''),
    applicantPhone: String(d.applicantPhone || ''),
    resumeId: String(d.resumeId || ''),
    resumeFileName: String(d.resumeFileName || ''),
    appliedAt: formatFirestoreDate(d.appliedAt),
    status: 'Submitted',
  };
}

function sortJobDocsNewestFirst(docs: QueryDocumentSnapshot<DocumentData>[]): JobListing[] {
  return [...docs]
    .sort((a, b) => {
      const aMs = parseTimestampMs(a.data().createdAt) || parseTimestampMs(a.data().updatedAt);
      const bMs = parseTimestampMs(b.data().createdAt) || parseTimestampMs(b.data().updatedAt);
      return bMs - aMs;
    })
    .map(mapPublicJobDoc);
}

/**
 * Real-time public jobs subscription (Approved jobs from Cloud Firestore).
 * Queries without orderBy so documents without composite indexes or missing createdAt never get dropped.
 */
export function subscribeApprovedPublicJobs(
  onUpdate: (jobs: JobListing[], lastCursor: QueryDocumentSnapshot<DocumentData> | null, hasMore: boolean) => void,
  batchSize = 200,
  onError?: (error: FirestoreSubscriptionError) => void
): Unsubscribe {
  const path = 'public_jobs';
  const q = query(
    collection(db, path),
    where('status', '==', 'Approved'),
    limit(batchSize)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const jobs = sortJobDocsNewestFirst(snapshot.docs);
      const lastCursor = snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null;
      const hasMore = snapshot.docs.length === batchSize;
      onUpdate(jobs, lastCursor, hasMore);
    },
    (error) => {
      reportPrimarySubscriptionError(
        error,
        'public-jobs',
        'Approved Public Jobs',
        OperationType.LIST,
        path,
        onError
      );
    }
  );
}

export async function fetchMoreApprovedPublicJobs(
  afterCursor: QueryDocumentSnapshot<DocumentData>,
  batchSize = 200
): Promise<{
  jobs: JobListing[];
  lastCursor: QueryDocumentSnapshot<DocumentData> | null;
  hasMore: boolean;
}> {
  const path = 'public_jobs';
  try {
    const q = query(
      collection(db, path),
      where('status', '==', 'Approved'),
      startAfter(afterCursor),
      limit(batchSize)
    );
    const snapshot = await getDocs(q);
    return {
      jobs: sortJobDocsNewestFirst(snapshot.docs),
      lastCursor: snapshot.docs.length > 0 ? snapshot.docs[snapshot.docs.length - 1] : null,
      hasMore: snapshot.docs.length === batchSize,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchTotalApprovedJobsCount(): Promise<number> {
  const path = 'public_jobs';
  try {
    const q = query(collection(db, path), where('status', '==', 'Approved'));
    const countSnap = await getCountFromServer(q);
    return countSnap.data().count;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function fetchGlobalAutoApproveSetting(): Promise<boolean> {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return false;
  const path = 'portal_settings/jobs';
  try {
    const snap = await getDoc(doc(db, 'portal_settings', 'jobs'));
    if (!snap.exists()) return false;
    return Boolean(snap.data().autoApprove);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function setGlobalAutoApproveSetting(enabled: boolean): Promise<boolean> {
  const currentUser = auth.currentUser;
  if (!currentUser) {
    throw new Error('Authentication required to update job workflow settings.');
  }
  const path = 'portal_settings/jobs';
  try {
    await setDoc(doc(db, 'portal_settings', 'jobs'), {
      autoApprove: Boolean(enabled),
      updatedByUid: sanitizeId(currentUser.uid),
      updatedAt: serverTimestamp(),
    });
    return Boolean(enabled);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export interface CreateFirestoreJobInput {
  jobId: string;
  company: string;
  recruiterName: string;
  recruiterEmail: string;
  recruiterPhone?: string;
  title: string;
  designation: string;
  location: string;
  experience: string;
  salary: string;
  jobType: string;
  skills: string | string[];
  description: string;
  qualification?: string;
  openings?: number;
  lastDateToApply: string;
  autoApprove?: boolean;
}

export async function createJobInFirestore(
  input: CreateFirestoreJobInput
): Promise<JobListing> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    throw new Error('Please sign in to save and submit your job post.');
  }

  const jobId = sanitizeId(input.jobId);
  const employerUid = sanitizeId(currentUser.uid);
  const isAdminUser = isAdminEmail(currentUser.email);
  let globalAutoApprove = false;
  try {
    globalAutoApprove = await fetchGlobalAutoApproveSetting();
  } catch {
    globalAutoApprove = false;
  }

  const shouldPublishImmediately = Boolean(
    globalAutoApprove || (isAdminUser && input.autoApprove)
  );
  const status: JobApprovalStatus = shouldPublishImmediately ? 'Approved' : 'Pending';
  const postedAt = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const normalizedSkills = normalizeSkillsArray(input.skills);
  const openingsCount = Math.max(1, Math.min(1000, Math.floor(Number(input.openings) || 1)));
  const cleanQualification = trimToMax(input.qualification, 200);
  const cleanRecruiterPhone = trimToMax(input.recruiterPhone, 30);

  const jobDocData: Record<string, unknown> = {
    id: jobId,
    employerUid,
    company: trimToMax(input.company, 160, 'Confidential Organization'),
    companyMasked: CONFIDENTIAL_COMPANY_LABEL,
    recruiterName: trimToMax(input.recruiterName, 120, 'Hiring Manager'),
    recruiterEmail: trimToMax(input.recruiterEmail.toLowerCase(), 160),
    title: trimToMax(input.title, 180),
    designation: trimToMax(input.designation, 140),
    location: trimToMax(input.location, 140),
    experience: trimToMax(input.experience, 80),
    salary: trimToMax(input.salary, 80),
    jobType: trimToMax(input.jobType, 60, 'Full-Time'),
    skills: normalizedSkills,
    description: trimToMax(input.description, 10000),
    openings: openingsCount,
    lastDateToApply: trimToMax(input.lastDateToApply, 40),
    postedAt: trimToMax(postedAt, 40),
    status,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (cleanQualification) {
    jobDocData.qualification = cleanQualification;
  }
  if (cleanRecruiterPhone) {
    jobDocData.recruiterPhone = cleanRecruiterPhone;
  }

  try {
    if (shouldPublishImmediately) {
      const batch = writeBatch(db);
      const publicDocData: Record<string, unknown> = {
        id: jobId,
        employerUid,
        companyMasked: CONFIDENTIAL_COMPANY_LABEL,
        title: jobDocData.title,
        designation: jobDocData.designation,
        location: jobDocData.location,
        experience: jobDocData.experience,
        salary: jobDocData.salary,
        jobType: jobDocData.jobType,
        skills: normalizedSkills,
        description: jobDocData.description,
        openings: openingsCount,
        lastDateToApply: jobDocData.lastDateToApply,
        postedAt: jobDocData.postedAt,
        status: 'Approved',
        createdAt: serverTimestamp(),
      };
      if (cleanQualification) {
        publicDocData.qualification = cleanQualification;
      }

      batch.set(doc(db, 'jobs', jobId), jobDocData);
      batch.set(doc(db, 'public_jobs', jobId), publicDocData);
      await batch.commit();
    } else {
      await setDoc(doc(db, 'jobs', jobId), jobDocData);
    }

    return {
      id: jobId,
      title: String(jobDocData.title),
      designation: String(jobDocData.designation),
      company: String(jobDocData.company),
      companyMasked: CONFIDENTIAL_COMPANY_LABEL,
      recruiterName: String(jobDocData.recruiterName),
      recruiterEmail: String(jobDocData.recruiterEmail),
      recruiterPhone: cleanRecruiterPhone || undefined,
      location: String(jobDocData.location),
      experience: String(jobDocData.experience),
      salary: String(jobDocData.salary),
      jobType: String(jobDocData.jobType),
      skills: normalizedSkills,
      description: String(jobDocData.description),
      qualification: cleanQualification,
      openings: openingsCount,
      lastDateToApply: String(jobDocData.lastDateToApply),
      postedAt,
      employerId: employerUid,
      status,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `jobs/${jobId}`);
  }
}

export async function updateJobApprovalInFirestore(
  job: JobListing,
  nextStatus: 'Approved' | 'Rejected'
): Promise<JobListing> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    throw new Error('Admin verification required to approve or reject jobs.');
  }

  const jobId = sanitizeId(job.id);
  try {
    const batch = writeBatch(db);
    const jobRef = doc(db, 'jobs', jobId);
    const publicRef = doc(db, 'public_jobs', jobId);

    batch.update(jobRef, {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });

    if (nextStatus === 'Approved') {
      const publicSnap = await getDoc(publicRef);
      if (!publicSnap.exists()) {
        const jobSnap = await getDoc(jobRef);
        const rawJob = jobSnap.exists() ? jobSnap.data() : null;
        const employerUid = sanitizeId(String(rawJob?.employerUid || job.employerId || currentUser.uid));
        const skillsArr = normalizeSkillsArray(rawJob?.skills || job.skills || []);
        const qualificationStr = trimToMax(rawJob?.qualification ?? job.qualification, 200);
        const publicDocData: Record<string, unknown> = {
          id: jobId,
          employerUid,
          companyMasked: CONFIDENTIAL_COMPANY_LABEL,
          title: trimToMax(rawJob?.title ?? job.title, 180),
          designation: trimToMax(rawJob?.designation ?? job.designation, 140),
          location: trimToMax(rawJob?.location ?? job.location, 140),
          experience: trimToMax(rawJob?.experience ?? job.experience, 80),
          salary: trimToMax(rawJob?.salary ?? job.salary, 80),
          jobType: trimToMax(rawJob?.jobType ?? job.jobType, 60, 'Full-Time'),
          skills: skillsArr,
          description: trimToMax(rawJob?.description ?? job.description, 10000),
          openings: Math.max(1, Math.min(1000, Math.floor(Number(rawJob?.openings ?? job.openings) || 1))),
          lastDateToApply: trimToMax(rawJob?.lastDateToApply ?? job.lastDateToApply, 40, '2026-12-31'),
          postedAt: trimToMax(rawJob?.postedAt ?? job.postedAt, 40),
          status: 'Approved',
          createdAt: serverTimestamp(),
        };
        if (qualificationStr) {
          publicDocData.qualification = qualificationStr;
        }
        batch.set(publicRef, publicDocData);
      }
    } else {
      batch.delete(publicRef);
    }

    await batch.commit();
    return {
      ...job,
      status: nextStatus,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `jobs/${jobId}`);
  }
}

export async function syncApprovedJobsToPublicInFirestore(
  adminJobs: JobListing[]
): Promise<number> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    throw new Error('Admin verification required to publish jobs.');
  }

  const approvedList = adminJobs.filter((j) => j.status === 'Approved');
  if (approvedList.length === 0) return 0;

  let synced = 0;
  for (const job of approvedList) {
    const jobId = sanitizeId(job.id);
    const publicRef = doc(db, 'public_jobs', jobId);
    const publicSnap = await getDoc(publicRef);
    if (!publicSnap.exists()) {
      const employerUid = sanitizeId(job.employerId || currentUser.uid);
      const skillsArr = normalizeSkillsArray(job.skills || []);
      const qualificationStr = trimToMax(job.qualification, 200);
      const publicDocData: Record<string, unknown> = {
        id: jobId,
        employerUid,
        companyMasked: trimToMax(job.companyMasked, 100, CONFIDENTIAL_COMPANY_LABEL),
        title: trimToMax(job.title, 180, 'Job Opening'),
        designation: trimToMax(job.designation || job.title, 140, 'Role'),
        location: trimToMax(job.location, 140, 'Pan India'),
        experience: trimToMax(job.experience, 80, 'As per JD'),
        salary: trimToMax(job.salary, 80, 'Negotiable'),
        jobType: trimToMax(job.jobType, 60, 'Full-Time'),
        skills: skillsArr,
        description: trimToMax(job.description, 10000, 'Details available on request.'),
        openings: Math.max(1, Math.min(1000, Math.floor(Number(job.openings) || 1))),
        lastDateToApply: trimToMax(job.lastDateToApply, 40, 'Open Until Filled'),
        postedAt: trimToMax(job.postedAt, 40, new Date().toISOString().slice(0, 10)),
        status: 'Approved',
        createdAt: serverTimestamp(),
      };
      if (qualificationStr) {
        publicDocData.qualification = qualificationStr;
      }
      await setDoc(publicRef, publicDocData);
      synced += 1;
    }
  }
  return synced;
}

export interface SeoJobsBatchItem {
  id: string;
  title: string;
  designation: string;
  location: string;
  experience: string;
  salary: string;
  jobType: string;
  qualification?: string;
  skills: string[];
  openings: number;
  lastDateToApply: string;
  description: string;
}

export interface SeoJobsBatchResult {
  total: number;
  publishedPrimary: number;
  publishedShared: number;
  skippedPrimary: number;
  skippedShared: number;
  failedPrimary: number;
  failedShared: number;
  firstError?: string;
}

export async function publishCuratedSeoJobsBatch(
  items: readonly SeoJobsBatchItem[],
  onProgress?: (completed: number, total: number) => void,
  publishToShared?: (item: SeoJobsBatchItem) => Promise<'created' | 'skipped'>
): Promise<SeoJobsBatchResult> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified || !isAdminEmail(currentUser.email)) {
    throw new Error('Verified Owner/Admin Google session (cvforvcs@gmail.com) is required.');
  }

  const employerUid = sanitizeId(currentUser.uid);
  const postedAt = new Date().toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const result: SeoJobsBatchResult = {
    total: items.length,
    publishedPrimary: 0,
    publishedShared: 0,
    skippedPrimary: 0,
    skippedShared: 0,
    failedPrimary: 0,
    failedShared: 0,
  };

  for (let i = 0; i < items.length; i += 1) {
    const item = items[i];
    const jobId = sanitizeId(item.id);
    const normalizedSkills = normalizeSkillsArray(item.skills);
    const openingsCount = Math.max(1, Math.min(500, Math.floor(Number(item.openings) || 1)));
    const cleanQualification = trimToMax(item.qualification, 200);

    // 1. Primary DB (/jobs + /public_jobs) atomically
    try {
      const jobRef = doc(db, 'jobs', jobId);
      const publicRef = doc(db, 'public_jobs', jobId);
      const [jobSnap, publicSnap] = await Promise.all([
        getDoc(jobRef),
        getDoc(publicRef),
      ]);

      if (jobSnap.exists() && publicSnap.exists()) {
        result.skippedPrimary += 1;
      } else {
        const batch = writeBatch(db);

        if (!jobSnap.exists()) {
          const jobDocData: Record<string, unknown> = {
            id: jobId,
            employerUid,
            company: 'Vardhman Consultancy Services Client Mandate',
            companyMasked: CONFIDENTIAL_COMPANY_LABEL,
            recruiterName: 'Vardhman Consultancy Services Hiring Desk',
            recruiterEmail: 'info@vardhmanconsultancy.com',
            title: trimToMax(item.title, 180),
            designation: trimToMax(item.designation || item.title, 140),
            location: trimToMax(item.location, 140),
            experience: trimToMax(item.experience, 80),
            salary: trimToMax(item.salary, 80),
            jobType: trimToMax(item.jobType, 60, 'Full-Time'),
            skills: normalizedSkills,
            description: trimToMax(item.description, 10000),
            openings: openingsCount,
            lastDateToApply: trimToMax(item.lastDateToApply, 40, '2027-03-31'),
            postedAt: trimToMax(postedAt, 40),
            status: 'Approved',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          if (cleanQualification) {
            jobDocData.qualification = cleanQualification;
          }
          batch.set(jobRef, jobDocData);
        }

        if (!publicSnap.exists()) {
          const publicDocData: Record<string, unknown> = {
            id: jobId,
            employerUid,
            companyMasked: CONFIDENTIAL_COMPANY_LABEL,
            title: trimToMax(item.title, 180),
            designation: trimToMax(item.designation || item.title, 140),
            location: trimToMax(item.location, 140),
            experience: trimToMax(item.experience, 80),
            salary: trimToMax(item.salary, 80),
            jobType: trimToMax(item.jobType, 60, 'Full-Time'),
            skills: normalizedSkills,
            description: trimToMax(item.description, 10000),
            openings: openingsCount,
            lastDateToApply: trimToMax(item.lastDateToApply, 40, '2027-03-31'),
            postedAt: trimToMax(postedAt, 40),
            status: 'Approved',
            createdAt: serverTimestamp(),
          };
          if (cleanQualification) {
            publicDocData.qualification = cleanQualification;
          }
          batch.set(publicRef, publicDocData);
        }

        await batch.commit();
        result.publishedPrimary += 1;
      }
    } catch (err) {
      result.failedPrimary += 1;
      if (!result.firstError) {
        result.firstError = err instanceof Error ? err.message : String(err);
      }
    }

    // 2. Shared DB (/jobs) if callback supplied
    if (publishToShared) {
      try {
        const outcome = await publishToShared(item);
        if (outcome === 'created') {
          result.publishedShared += 1;
        } else {
          result.skippedShared += 1;
        }
      } catch (err) {
        result.failedShared += 1;
        if (!result.firstError) {
          result.firstError = err instanceof Error ? err.message : String(err);
        }
      }
    }

    onProgress?.(i + 1, items.length);
  }

  return result;
}

export function subscribeEmployerJobsFromFirestore(
  employerUid: string,
  onUpdate: (jobs: JobListing[]) => void
): Unsubscribe {
  const path = 'jobs';
  const q = query(
    collection(db, path),
    where('employerUid', '==', employerUid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const sorted = [...snapshot.docs]
        .sort((a, b) => parseTimestampMs(b.data().createdAt) - parseTimestampMs(a.data().createdAt))
        .map(mapEmployerJobDoc);
      onUpdate(sorted);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAdminJobsFromFirestore(
  onUpdate: (jobs: JobListing[]) => void,
  onError?: (error: FirestoreSubscriptionError) => void
): Unsubscribe {
  const path = 'jobs';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const sorted = [...snapshot.docs]
        .sort((a, b) => parseTimestampMs(b.data().createdAt) - parseTimestampMs(a.data().createdAt))
        .map(mapEmployerJobDoc);
      onUpdate(sorted);
    },
    (error) => {
      reportPrimarySubscriptionError(
        error,
        'admin-jobs',
        'Primary Job Mandates',
        OperationType.LIST,
        path,
        onError
      );
    }
  );
}

export async function publicJobExistsInFirestore(jobId: string): Promise<boolean> {
  const cleanId = sanitizeId(jobId);
  try {
    const snap = await getDoc(doc(db, 'public_jobs', cleanId));
    return snap.exists() && snap.data()?.status === 'Approved';
  } catch {
    return false;
  }
}

export async function fetchPublicJobById(jobId: string): Promise<JobListing | null> {
  const cleanId = sanitizeId(jobId);
  if (!cleanId) return null;
  try {
    const snap = await getDoc(doc(db, 'public_jobs', cleanId));
    if (!snap.exists() || snap.data()?.status !== 'Approved') {
      return null;
    }
    return mapPublicJobData(snap.id, snap.data());
  } catch {
    return null;
  }
}

export interface CreateFirestoreApplicationInput {
  applicationId: string;
  job: JobListing;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  resumeId: string;
  resumeFileName: string;
}

export async function createApplicationInFirestore(
  input: CreateFirestoreApplicationInput
): Promise<JobApplication> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) {
    throw new Error('Please sign in to submit your application.');
  }

  const applicationId = sanitizeId(input.applicationId);
  const candidateUid = sanitizeId(currentUser.uid);
  const jobId = sanitizeId(input.job.id);
  const cleanPhoneDigits = input.applicantPhone.replace(/\D/g, '');
  const phoneFormatted =
    cleanPhoneDigits.length >= 10
      ? cleanPhoneDigits.slice(-10)
      : trimToMax(input.applicantPhone, 20);

  const appDocData: Record<string, unknown> = {
    id: applicationId,
    candidateUid,
    jobId,
    jobTitle: trimToMax(input.job.title, 180),
    companyMasked: trimToMax(input.job.companyMasked || CONFIDENTIAL_COMPANY_LABEL, 100),
    location: trimToMax(input.job.location, 140),
    salary: trimToMax(input.job.salary, 80),
    experience: trimToMax(input.job.experience, 80),
    applicantName: trimToMax(input.applicantName, 120),
    applicantEmail: trimToMax(input.applicantEmail.toLowerCase(), 160),
    applicantPhone: phoneFormatted.padEnd(10, '0').slice(0, 20),
    resumeId: sanitizeId(input.resumeId),
    resumeFileName: trimToMax(input.resumeFileName, 240, 'resume.pdf'),
    status: 'Submitted',
    appliedAt: serverTimestamp(),
  };

  if (input.job.employerId && /^[a-zA-Z0-9_-]{1,128}$/.test(input.job.employerId)) {
    appDocData.employerUid = input.job.employerId;
  }

  try {
    await setDoc(doc(db, 'applications', applicationId), appDocData);
    return {
      id: applicationId,
      candidateId: candidateUid,
      jobId,
      jobTitle: String(appDocData.jobTitle),
      companyMasked: String(appDocData.companyMasked),
      location: String(appDocData.location),
      salary: String(appDocData.salary),
      experience: String(appDocData.experience),
      applicantName: String(appDocData.applicantName),
      applicantEmail: String(appDocData.applicantEmail),
      applicantPhone: String(appDocData.applicantPhone),
      resumeId: String(appDocData.resumeId),
      resumeFileName: String(appDocData.resumeFileName),
      appliedAt: new Date().toISOString(),
      status: 'Submitted',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `applications/${applicationId}`);
  }
}

export function subscribeCandidateApplicationsFromFirestore(
  candidateUid: string,
  onUpdate: (applications: JobApplication[]) => void
): Unsubscribe {
  const path = 'applications';
  const q = query(
    collection(db, path),
    where('candidateUid', '==', candidateUid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const sorted = [...snapshot.docs]
        .sort((a, b) => parseTimestampMs(b.data().appliedAt) - parseTimestampMs(a.data().appliedAt))
        .map(mapApplicationDoc);
      onUpdate(sorted);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeEmployerApplicationsFromFirestore(
  employerUid: string,
  onUpdate: (applications: JobApplication[]) => void
): Unsubscribe {
  const path = 'applications';
  const q = query(
    collection(db, path),
    where('employerUid', '==', employerUid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const sorted = [...snapshot.docs]
        .sort((a, b) => parseTimestampMs(b.data().appliedAt) - parseTimestampMs(a.data().appliedAt))
        .map(mapApplicationDoc);
      onUpdate(sorted);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAdminApplicationsFromFirestore(
  onUpdate: (applications: JobApplication[]) => void,
  onError?: (error: FirestoreSubscriptionError) => void
): Unsubscribe {
  const path = 'applications';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const sorted = [...snapshot.docs]
        .sort((a, b) => parseTimestampMs(b.data().appliedAt) - parseTimestampMs(a.data().appliedAt))
        .map(mapApplicationDoc);
      onUpdate(sorted);
    },
    (error) => {
      reportPrimarySubscriptionError(
        error,
        'admin-applications',
        'Primary Applications',
        OperationType.LIST,
        path,
        onError
      );
    }
  );
}

export async function syncUserProfileToFirestore(profile: CandidateProfile): Promise<void> {
  const currentUser = auth.currentUser;
  if (!currentUser || !currentUser.emailVerified) return;

  const uid = sanitizeId(currentUser.uid);
  const path = `users/${uid}`;
  try {
    const ref = doc(db, 'users', uid);
    const snap = await getDoc(ref);
    const baseData: Record<string, unknown> = {
      uid,
      role: profile.role,
      name: trimToMax(profile.name, 120, 'User'),
      email: trimToMax(profile.email.toLowerCase(), 160),
      updatedAt: serverTimestamp(),
    };
    if (profile.phone) baseData.phone = trimToMax(profile.phone, 20);
    if (profile.city) baseData.city = trimToMax(profile.city, 120);
    if (profile.experience) baseData.experience = trimToMax(profile.experience, 80);
    if (profile.companyName) baseData.companyName = trimToMax(profile.companyName, 160);
    if (profile.resumeFileName) baseData.resumeFileName = trimToMax(profile.resumeFileName, 240);

    if (!snap.exists()) {
      await setDoc(ref, {
        ...baseData,
        name: isAdminEmail(profile.email)
          ? normalizeAdminDisplayName(profile.name, profile.email)
          : baseData.name,
        role: isAdminEmail(profile.email) ? 'admin' : profile.role,
        createdAt: serverTimestamp(),
      });
    } else {
      await setDoc(
        ref,
        {
          ...baseData,
          name: isAdminEmail(profile.email)
            ? normalizeAdminDisplayName(profile.name, profile.email)
            : baseData.name,
          role: isAdminEmail(profile.email) ? 'admin' : snap.data().role || profile.role,
          createdAt: snap.data().createdAt,
        },
        { merge: false }
      );
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function resolveGoogleUserProfileFromFirestore(
  firebaseUser: User,
  preferredRole: UserRole = 'candidate'
): Promise<CandidateProfile> {
  const uid = sanitizeId(firebaseUser.uid);
  const email = String(firebaseUser.email || '').trim().toLowerCase();
  let existingData: DocumentData | null = null;

  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (snap.exists()) {
      existingData = snap.data();
    }
  } catch {
    // Proceed cleanly even if initial Firestore read fails offline
  }

  const existingRoleRaw = String(existingData?.role || '').toLowerCase();
  if (
    !isAdminEmail(email) &&
    (existingRoleRaw === 'employer' || existingRoleRaw === 'candidate') &&
    existingRoleRaw !== preferredRole
  ) {
    const existingLabel = existingRoleRaw === 'employer' ? 'Employer' : 'Candidate';
    throw new Error(
      `This Google account is already registered under a ${existingLabel} account. Candidate and Employer dashboards cannot share the same email address.`
    );
  }

  const resolvedRole: UserRole =
    isAdminEmail(email)
      ? 'admin'
      : existingRoleRaw === 'employer' || existingRoleRaw === 'candidate'
        ? (existingRoleRaw as UserRole)
        : preferredRole === 'employer'
          ? 'employer'
          : 'candidate';

  const fallbackName =
    resolvedRole === 'admin'
      ? 'Vikas Jain (Owner / Admin)'
      : resolvedRole === 'employer'
        ? 'Employer Account'
        : 'Candidate';

  const rawName = String(existingData?.name || firebaseUser.displayName || fallbackName).trim();
  const profile: CandidateProfile = {
    id: uid,
    role: resolvedRole,
    name:
      resolvedRole === 'admin'
        ? normalizeAdminDisplayName(rawName, email)
        : rawName,
    email: String(existingData?.email || email).trim().toLowerCase(),
    phone: String(existingData?.phone || firebaseUser.phoneNumber || '').trim(),
    city: String(existingData?.city || (resolvedRole === 'admin' ? 'Jaipur' : 'India')).trim(),
    experience: String(
      existingData?.experience ||
        (resolvedRole === 'admin'
          ? 'Owner / Admin'
          : resolvedRole === 'employer'
            ? 'Employer'
            : 'Fresher')
    ).trim(),
    companyName:
      typeof existingData?.companyName === 'string' ? existingData.companyName : null,
    resumeId: null,
    resumeFileName:
      typeof existingData?.resumeFileName === 'string' ? existingData.resumeFileName : null,
    resumeUpdatedAt: null,
    createdAt: existingData?.createdAt
      ? formatFirestoreDate(existingData.createdAt)
      : new Date().toISOString(),
    termsAccepted: resolvedRole === 'candidate',
  };

  void syncUserProfileToFirestore(profile).catch(() => {});
  return profile;
}

function mapResumeGodamDoc(snap: QueryDocumentSnapshot<DocumentData>): JobApplication {
  const d = snap.data();
  const resumeId = sanitizeId(String(d.id || snap.id));
  return {
    id: String(d.id || snap.id),
    candidateId: String(d.candidateUid || ''),
    jobId: String(d.jobId || 'general_resume'),
    jobTitle: String(d.jobTitle || 'Candidate Application'),
    companyMasked: String(d.companyMasked || CONFIDENTIAL_COMPANY_LABEL),
    location: String(d.city || ''),
    city: String(d.city || ''),
    salary: 'As per Industry Standards',
    experience: String(d.qualificationExperience || ''),
    qualificationExperience: String(d.qualificationExperience || ''),
    resumeSummary: d.resumeSummary ? String(d.resumeSummary) : undefined,
    applicantName: String(d.applicantName || ''),
    applicantEmail: String(d.applicantEmail || ''),
    applicantPhone: String(d.applicantPhone || ''),
    resumeId,
    resumeFileName: String(d.resumeFileName || 'resume.pdf'),
    resumeBase64: typeof d.resumeBase64 === 'string' ? d.resumeBase64 : undefined,
    termsAccepted: Boolean(d.termsAccepted),
    appliedAt: formatFirestoreDate(d.createdAt),
    status: 'Submitted',
    source: 'resume-godam',
  };
}

export interface CreateResumeGodamInput {
  entryId?: string;
  jobId: string;
  jobTitle: string;
  companyMasked?: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  city: string;
  qualificationExperience: string;
  resumeSummary?: string;
  resumeFileName: string;
  resumeBase64: string;
  termsAccepted: boolean;
}

export async function createResumeGodamEntryInFirestore(
  input: CreateResumeGodamInput
): Promise<JobApplication> {
  const entryId = sanitizeId(input.entryId || generatePortalRecordId('app'));
  const cleanJobId = sanitizeId(input.jobId || 'general_resume');
  const cleanPhoneDigits = String(input.applicantPhone || '').replace(/\D/g, '');
  const phoneFormatted =
    cleanPhoneDigits.length >= 10
      ? cleanPhoneDigits.slice(-10)
      : trimToMax(input.applicantPhone, 20).padEnd(10, '0');
  const resumeBase64 = String(input.resumeBase64 ?? '').slice(0, 800000);
  const companyMasked = trimToMax(
    input.companyMasked,
    100,
    CONFIDENTIAL_COMPANY_LABEL
  );
  const city = trimToMax(input.city, 140, 'India');
  const qualificationExperience = trimToMax(
    input.qualificationExperience,
    240,
    'Qualified Candidate'
  );
  const cleanSummary = trimToMax(input.resumeSummary, 2000);
  const currentUser = auth.currentUser;
  const verifiedUid =
    currentUser && currentUser.emailVerified ? sanitizeId(currentUser.uid) : '';

  const godamDoc: Record<string, unknown> = {
    id: entryId,
    jobId: cleanJobId,
    jobTitle: trimToMax(input.jobTitle, 180, 'Candidate Application'),
    companyMasked,
    applicantName: trimToMax(input.applicantName, 120),
    applicantEmail: trimToMax(input.applicantEmail.toLowerCase(), 160),
    applicantPhone: phoneFormatted.slice(0, 20),
    city,
    qualificationExperience,
    resumeFileName: trimToMax(input.resumeFileName, 240, 'resume.pdf'),
    resumeFileType: 'pdf',
    resumeBase64,
    termsAccepted: Boolean(input.termsAccepted),
    status: 'Submitted',
    createdAt: serverTimestamp(),
  };

  if (verifiedUid) {
    godamDoc.candidateUid = verifiedUid;
  }
  if (cleanSummary) {
    godamDoc.resumeSummary = cleanSummary;
  }

  try {
    await setDoc(doc(db, 'resume_godam', entryId), godamDoc);
    return {
      id: entryId,
      candidateId: verifiedUid,
      jobId: cleanJobId,
      jobTitle: String(godamDoc.jobTitle),
      companyMasked,
      location: city,
      city,
      salary: 'As per Industry Standards',
      experience: qualificationExperience,
      qualificationExperience,
      resumeSummary: cleanSummary || undefined,
      applicantName: String(godamDoc.applicantName),
      applicantEmail: String(godamDoc.applicantEmail),
      applicantPhone: String(godamDoc.applicantPhone),
      resumeId: entryId,
      resumeFileName: String(godamDoc.resumeFileName),
      resumeBase64,
      termsAccepted: true,
      appliedAt: new Date().toISOString(),
      status: 'Submitted',
      source: 'resume-godam',
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `resume_godam/${entryId}`);
  }
}

export function subscribeAdminResumeGodamFromFirestore(
  onUpdate: (entries: JobApplication[]) => void,
  onError?: (error: FirestoreSubscriptionError) => void
): Unsubscribe {
  const path = 'resume_godam';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const sorted = [...snapshot.docs]
        .sort(
          (a, b) =>
            parseTimestampMs(b.data().createdAt) - parseTimestampMs(a.data().createdAt)
        )
        .map(mapResumeGodamDoc);
      onUpdate(sorted);
    },
    (error) => {
      reportPrimarySubscriptionError(
        error,
        'admin-resume-godam',
        'Primary Resume Repository',
        OperationType.LIST,
        path,
        onError
      );
    }
  );
}

export function subscribeCandidateResumeGodamFromFirestore(
  candidateUid: string,
  onUpdate: (entries: JobApplication[]) => void
): Unsubscribe {
  const path = 'resume_godam';
  const q = query(
    collection(db, path),
    where('candidateUid', '==', candidateUid)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const sorted = [...snapshot.docs]
        .sort(
          (a, b) =>
            parseTimestampMs(b.data().createdAt) - parseTimestampMs(a.data().createdAt)
        )
        .map(mapResumeGodamDoc);
      onUpdate(sorted);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function getIstDateKey(now: Date = new Date()): string {
  return now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' });
}

function logNonFatalFirestoreFailure(
  error: unknown,
  operationType: OperationType,
  path: string
): void {
  try {
    handleFirestoreError(error, operationType, path);
  } catch {
    // Logged cleanly via handleFirestoreError without crashing the page
  }
}

function reportPrimarySubscriptionError(
  error: unknown,
  feedKey: string,
  sourceLabel: string,
  operationType: OperationType,
  path: string,
  onError?: (err: FirestoreSubscriptionError) => void
): void {
  logNonFatalFirestoreFailure(error, operationType, path);
  if (onError) {
    onError(
      buildFirestoreSubscriptionError({
        feedKey,
        sourceLabel,
        database: 'primary',
        operationType,
        path,
        error,
      })
    );
  }
}

export function subscribeDailyVisitorsFromFirestore(
  dateKey: string,
  onUpdate: (count: number) => void,
  onError?: (error: FirestoreSubscriptionError) => void
): Unsubscribe {
  const cleanDateKey = /^\d{4}-\d{2}-\d{2}$/.test(dateKey)
    ? dateKey
    : getIstDateKey();
  const path = `daily_visitors/${cleanDateKey}`;

  return onSnapshot(
    doc(db, 'daily_visitors', cleanDateKey),
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate(0);
        return;
      }
      const rawCount = snapshot.data()?.count;
      const count = typeof rawCount === 'number' && Number.isFinite(rawCount)
        ? Math.max(0, Math.floor(rawCount))
        : 0;
      onUpdate(count);
    },
    (error) => {
      reportPrimarySubscriptionError(
        error,
        'daily-visitors',
        'Daily Visitors Counter',
        OperationType.GET,
        path,
        onError
      );
    }
  );
}

export async function recordDailyVisitorHitInFirestore(
  rawVisitorId: string,
  dateKey: string = getIstDateKey()
): Promise<number | null> {
  const cleanDateKey = /^\d{4}-\d{2}-\d{2}$/.test(dateKey)
    ? dateKey
    : getIstDateKey();
  const cleanVisitorId = sanitizeId(rawVisitorId);
  const boundedVisitorId =
    cleanVisitorId.length >= 8
      ? cleanVisitorId.slice(0, 64)
      : `${cleanVisitorId}_visitor`.slice(0, 64);
  const hitId = `${cleanDateKey}_${boundedVisitorId}`.slice(0, 128);
  const summaryRef = doc(db, 'daily_visitors', cleanDateKey);
  const hitRef = doc(db, 'daily_visitor_hits', hitId);

  try {
    const nextCount = await runTransaction(db, async (transaction) => {
      const hitSnap = await transaction.get(hitRef);
      const summarySnap = await transaction.get(summaryRef);
      const existingCount =
        summarySnap.exists() && typeof summarySnap.data()?.count === 'number'
          ? Math.max(0, Math.floor(summarySnap.data().count))
          : 0;

      if (hitSnap.exists()) {
        return existingCount;
      }

      const updatedCount = summarySnap.exists() ? existingCount + 1 : 1;

      transaction.set(hitRef, {
        id: hitId,
        date: cleanDateKey,
        visitorId: boundedVisitorId,
        createdAt: serverTimestamp(),
      });

      if (!summarySnap.exists()) {
        transaction.set(summaryRef, {
          date: cleanDateKey,
          count: 1,
          lastHitId: hitId,
          updatedAt: serverTimestamp(),
        });
      } else {
        transaction.update(summaryRef, {
          count: updatedCount,
          lastHitId: hitId,
          updatedAt: serverTimestamp(),
        });
      }

      return updatedCount;
    });

    return nextCount;
  } catch (error) {
    logNonFatalFirestoreFailure(
      error,
      OperationType.WRITE,
      `daily_visitors/${cleanDateKey}`
    );
    return null;
  }
}

export interface SiteVisitorStats {
  totalCount: number;
  todayCount: number;
  todayDate: string;
}

const VISITOR_STATS_CACHE_KEY = 'vcs_cumulative_visitor_stats_v1';

export function getCachedVisitorStats(): SiteVisitorStats | null {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    const raw = window.localStorage.getItem(VISITOR_STATS_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SiteVisitorStats>;
    if (typeof parsed.totalCount !== 'number' || !Number.isFinite(parsed.totalCount)) {
      return null;
    }
    const currentIstKey = getIstDateKey();
    const todayDate =
      typeof parsed.todayDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(parsed.todayDate)
        ? parsed.todayDate
        : currentIstKey;
    return {
      totalCount: Math.max(0, Math.floor(parsed.totalCount)),
      todayCount:
        todayDate === currentIstKey && typeof parsed.todayCount === 'number'
          ? Math.max(0, Math.floor(parsed.todayCount))
          : 0,
      todayDate: currentIstKey,
    };
  } catch {
    return null;
  }
}

export function saveCachedVisitorStats(stats: SiteVisitorStats): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    const existing = getCachedVisitorStats();
    const merged: SiteVisitorStats = {
      totalCount: Math.max(existing?.totalCount ?? 0, Math.max(0, Math.floor(stats.totalCount))),
      todayCount: Math.max(0, Math.floor(stats.todayCount)),
      todayDate: stats.todayDate,
    };
    window.localStorage.setItem(VISITOR_STATS_CACHE_KEY, JSON.stringify(merged));
  } catch {
    // Ignore localStorage quota/private-mode errors
  }
}

export function subscribeCumulativeVisitorsFromFirestore(
  onUpdate: (stats: SiteVisitorStats) => void,
  onError?: (error: FirestoreSubscriptionError) => void
): Unsubscribe {
  const path = 'site_stats/visitors';

  return onSnapshot(
    doc(db, 'site_stats', 'visitors'),
    (snapshot) => {
      const currentIstKey = getIstDateKey();
      const cached = getCachedVisitorStats();

      if (!snapshot.exists()) {
        void getDoc(doc(db, 'daily_visitors', currentIstKey))
          .then((dailySnap) => {
            const seedCount =
              dailySnap.exists() && typeof dailySnap.data()?.count === 'number'
                ? Math.max(0, Math.floor(dailySnap.data().count))
                : 0;
            const nextStats: SiteVisitorStats = {
              totalCount: Math.max(cached?.totalCount ?? 0, seedCount),
              todayCount: seedCount,
              todayDate: currentIstKey,
            };
            if (nextStats.totalCount > 0) {
              saveCachedVisitorStats(nextStats);
            }
            onUpdate(nextStats);
          })
          .catch(() => {
            if (cached) {
              onUpdate(cached);
            } else {
              onUpdate({ totalCount: 0, todayCount: 0, todayDate: currentIstKey });
            }
          });
        return;
      }

      const data = snapshot.data();
      const firestoreTotal =
        typeof data?.count === 'number' && Number.isFinite(data.count)
          ? Math.max(0, Math.floor(data.count))
          : 0;
      const todayDate =
        typeof data?.todayDate === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(data.todayDate)
          ? data.todayDate
          : currentIstKey;
      const todayCount =
        todayDate === currentIstKey &&
        typeof data?.todayCount === 'number' &&
        Number.isFinite(data.todayCount)
          ? Math.max(0, Math.floor(data.todayCount))
          : 0;

      const nextStats: SiteVisitorStats = {
        totalCount: firestoreTotal > 0 ? firestoreTotal : (cached?.totalCount ?? 0),
        todayCount,
        todayDate: currentIstKey,
      };
      if (nextStats.totalCount > 0) {
        saveCachedVisitorStats(nextStats);
      }
      onUpdate(nextStats);
    },
    (error) => {
      reportPrimarySubscriptionError(
        error,
        'visitor-stats',
        'Cumulative Visitor Stats',
        OperationType.GET,
        path,
        onError
      );
    }
  );
}

export async function recordCumulativeVisitorHitInFirestore(
  rawVisitorId: string,
  dateKey: string = getIstDateKey()
): Promise<SiteVisitorStats | null> {
  const cleanDateKey = /^\d{4}-\d{2}-\d{2}$/.test(dateKey)
    ? dateKey
    : getIstDateKey();
  const cleanVisitorId = sanitizeId(rawVisitorId);
  const boundedVisitorId =
    cleanVisitorId.length >= 8
      ? cleanVisitorId.slice(0, 64)
      : `${cleanVisitorId}_visitor`.slice(0, 64);
  const hitId = `${cleanDateKey}_${boundedVisitorId}`.slice(0, 128);
  const statsRef = doc(db, 'site_stats', 'visitors');
  const dailySummaryRef = doc(db, 'daily_visitors', cleanDateKey);
  const hitRef = doc(db, 'daily_visitor_hits', hitId);

  try {
    const result = await runTransaction(db, async (transaction) => {
      const hitSnap = await transaction.get(hitRef);
      const statsSnap = await transaction.get(statsRef);
      const dailySnap = !statsSnap.exists()
        ? await transaction.get(dailySummaryRef)
        : null;

      const currentTotal =
        statsSnap.exists() && typeof statsSnap.data()?.count === 'number'
          ? Math.max(0, Math.floor(statsSnap.data().count))
          : 0;
      const existingTodayDate =
        statsSnap.exists() && typeof statsSnap.data()?.todayDate === 'string'
          ? String(statsSnap.data().todayDate)
          : '';
      const existingTodayCount =
        statsSnap.exists() &&
        existingTodayDate === cleanDateKey &&
        typeof statsSnap.data()?.todayCount === 'number'
          ? Math.max(0, Math.floor(statsSnap.data().todayCount))
          : 0;

      if (hitSnap.exists()) {
        return {
          totalCount: currentTotal,
          todayCount: existingTodayCount,
          todayDate: cleanDateKey,
        };
      }

      transaction.set(hitRef, {
        id: hitId,
        date: cleanDateKey,
        visitorId: boundedVisitorId,
        createdAt: serverTimestamp(),
      });

      if (!statsSnap.exists()) {
        const seedFromToday =
          dailySnap?.exists() && typeof dailySnap.data()?.count === 'number'
            ? Math.max(0, Math.floor(dailySnap.data().count))
            : 0;
        const initialCount = seedFromToday + 1;
        transaction.set(statsRef, {
          id: 'visitors',
          count: initialCount,
          todayDate: cleanDateKey,
          todayCount: initialCount,
          lastHitId: hitId,
          updatedAt: serverTimestamp(),
        });
        return {
          totalCount: initialCount,
          todayCount: initialCount,
          todayDate: cleanDateKey,
        };
      }

      const nextTotal = currentTotal + 1;
      const nextTodayCount =
        existingTodayDate === cleanDateKey ? existingTodayCount + 1 : 1;

      transaction.update(statsRef, {
        count: nextTotal,
        todayDate: cleanDateKey,
        todayCount: nextTodayCount,
        lastHitId: hitId,
        updatedAt: serverTimestamp(),
      });

      return {
        totalCount: nextTotal,
        todayCount: nextTodayCount,
        todayDate: cleanDateKey,
      };
    });

    if (result.totalCount > 0) {
      saveCachedVisitorStats(result);
    }
    return result;
  } catch (error) {
    logNonFatalFirestoreFailure(error, OperationType.WRITE, 'site_stats/visitors');
    return null;
  }
}

export function subscribeAdminUsersFromFirestore(
  onUpdate: (users: CandidateProfile[]) => void,
  onError?: (error: FirestoreSubscriptionError) => void
): Unsubscribe {
  const path = 'users';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const mapped: CandidateProfile[] = [...snapshot.docs]
        .sort(
          (a, b) =>
            parseTimestampMs(b.data().createdAt) - parseTimestampMs(a.data().createdAt)
        )
        .map((snap) => {
          const d = snap.data();
          const roleRaw = String(d.role || 'candidate').toLowerCase();
          const role: UserRole =
            roleRaw === 'employer'
              ? 'employer'
              : roleRaw === 'admin'
                ? 'admin'
                : 'candidate';
          return {
            id: String(d.uid || snap.id),
            role,
            name: String(d.name || ''),
            email: String(d.email || ''),
            phone: String(d.phone || ''),
            city: String(d.city || ''),
            experience: String(d.experience || ''),
            companyName: typeof d.companyName === 'string' ? d.companyName : null,
            resumeId: null,
            resumeFileName:
              typeof d.resumeFileName === 'string' ? d.resumeFileName : null,
            resumeUpdatedAt: null,
            createdAt: formatFirestoreDate(d.createdAt),
            termsAccepted: role === 'candidate',
          };
        });
      onUpdate(mapped);
    },
    (error) => {
      reportPrimarySubscriptionError(
        error,
        'admin-users',
        'Registered Users Directory',
        OperationType.LIST,
        path,
        onError
      );
    }
  );
}

const VALID_REFERRAL_DOMAINS: CandidateReferralDomain[] = [
  'Healthcare Pharma',
  'Hospitals',
  'Doctor',
  'Nursing',
  'Corporate',
];

const VALID_REFERRAL_STATUSES: CandidateReferralStatus[] = [
  'Submitted',
  'Contacted',
  'Interviewing',
  'Joined',
  'Reward Paid',
  'Not Eligible',
];

function mapCandidateReferralDoc(
  snap: QueryDocumentSnapshot<DocumentData>
): CandidateReferral {
  const d = snap.data();
  const domainRaw = String(d.domain || 'Healthcare Pharma');
  const domain: CandidateReferralDomain = VALID_REFERRAL_DOMAINS.includes(
    domainRaw as CandidateReferralDomain
  )
    ? (domainRaw as CandidateReferralDomain)
    : 'Healthcare Pharma';
  const statusRaw = String(d.status || 'Submitted');
  const status: CandidateReferralStatus = VALID_REFERRAL_STATUSES.includes(
    statusRaw as CandidateReferralStatus
  )
    ? (statusRaw as CandidateReferralStatus)
    : 'Submitted';

  return {
    id: String(d.id || snap.id),
    referralCode: String(d.referralCode || 'USER123'),
    referrerUid: typeof d.referrerUid === 'string' ? d.referrerUid : undefined,
    referrerName: String(d.referrerName || ''),
    referrerPhone: String(d.referrerPhone || ''),
    referrerEmail: typeof d.referrerEmail === 'string' ? d.referrerEmail : undefined,
    referrerUpiOrPayout:
      typeof d.referrerUpiOrPayout === 'string' ? d.referrerUpiOrPayout : undefined,
    candidateName: String(d.candidateName || ''),
    candidatePhone: String(d.candidatePhone || ''),
    candidateEmail: typeof d.candidateEmail === 'string' ? d.candidateEmail : undefined,
    candidateCity: String(d.candidateCity || ''),
    domain,
    roleOrQualification: String(d.roleOrQualification || ''),
    experience: String(d.experience || ''),
    targetJobId: typeof d.targetJobId === 'string' ? d.targetJobId : undefined,
    targetJobTitle: typeof d.targetJobTitle === 'string' ? d.targetJobTitle : undefined,
    notes: typeof d.notes === 'string' ? d.notes : undefined,
    resumeFileName: typeof d.resumeFileName === 'string' ? d.resumeFileName : undefined,
    rewardAmount: typeof d.rewardAmount === 'number' ? d.rewardAmount : 500,
    termsAccepted: Boolean(d.termsAccepted),
    status,
    adminNotes: typeof d.adminNotes === 'string' ? d.adminNotes : undefined,
    createdAt: formatFirestoreDate(d.createdAt),
    updatedAt: formatFirestoreDate(d.updatedAt),
  };
}

export interface SubmitCandidateReferralInput {
  referralCode: string;
  referrerName: string;
  referrerPhone: string;
  referrerEmail?: string;
  referrerUpiOrPayout?: string;
  candidateName: string;
  candidatePhone: string;
  candidateEmail?: string;
  candidateCity: string;
  domain: CandidateReferralDomain;
  roleOrQualification: string;
  experience: string;
  targetJobId?: string;
  targetJobTitle?: string;
  notes?: string;
}

export async function submitCandidateReferralToFirestore(
  input: SubmitCandidateReferralInput
): Promise<CandidateReferral> {
  const referralId = sanitizeId(`ref_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`);
  const cleanCode = trimToMax(
    String(input.referralCode || 'USER123').replace(/[^a-zA-Z0-9_-]/g, ''),
    32,
    'USER123'
  );
  const referralCode = cleanCode.length >= 4 ? cleanCode : `${cleanCode}1234`.slice(0, 32);

  const normalizePhone = (raw: string) => {
    const digits = String(raw || '').replace(/\D/g, '');
    if (digits.length >= 10) return digits.slice(-10);
    return trimToMax(raw, 20, '0000000000').padEnd(10, '0');
  };

  const referrerPhone = normalizePhone(input.referrerPhone);
  const candidatePhone = normalizePhone(input.candidatePhone);
  const currentUser = auth.currentUser;
  const verifiedUid =
    currentUser && currentUser.emailVerified ? sanitizeId(currentUser.uid) : '';

  const payload: Record<string, unknown> = {
    id: referralId,
    referralCode,
    referrerName: trimToMax(input.referrerName, 120, 'Referrer'),
    referrerPhone,
    candidateName: trimToMax(input.candidateName, 120, 'Candidate'),
    candidatePhone,
    candidateCity: trimToMax(input.candidateCity, 140, 'India'),
    domain: VALID_REFERRAL_DOMAINS.includes(input.domain)
      ? input.domain
      : 'Healthcare Pharma',
    roleOrQualification: trimToMax(input.roleOrQualification, 180, 'Healthcare Professional'),
    experience: trimToMax(input.experience, 80, '1-3 Years'),
    rewardAmount: 500,
    termsAccepted: true,
    status: 'Submitted',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  if (verifiedUid) {
    payload.referrerUid = verifiedUid;
  }
  if (input.referrerEmail?.trim()) {
    payload.referrerEmail = trimToMax(input.referrerEmail.toLowerCase(), 160);
  }
  if (input.referrerUpiOrPayout?.trim()) {
    payload.referrerUpiOrPayout = trimToMax(input.referrerUpiOrPayout, 120);
  }
  if (input.candidateEmail?.trim()) {
    payload.candidateEmail = trimToMax(input.candidateEmail.toLowerCase(), 160);
  }
  if (input.targetJobId?.trim()) {
    payload.targetJobId = trimToMax(input.targetJobId, 128);
  }
  if (input.targetJobTitle?.trim()) {
    payload.targetJobTitle = trimToMax(input.targetJobTitle, 180);
  }
  if (input.notes?.trim()) {
    payload.notes = trimToMax(input.notes, 1000);
  }

  try {
    await setDoc(doc(db, 'candidate_referrals', referralId), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `candidate_referrals/${referralId}`);
  }

  const nowIso = new Date().toISOString();
  return {
    id: referralId,
    referralCode,
    referrerUid: verifiedUid || undefined,
    referrerName: String(payload.referrerName),
    referrerPhone,
    referrerEmail: input.referrerEmail?.trim() || undefined,
    referrerUpiOrPayout: input.referrerUpiOrPayout?.trim() || undefined,
    candidateName: String(payload.candidateName),
    candidatePhone,
    candidateEmail: input.candidateEmail?.trim() || undefined,
    candidateCity: String(payload.candidateCity),
    domain: payload.domain as CandidateReferralDomain,
    roleOrQualification: String(payload.roleOrQualification),
    experience: String(payload.experience),
    targetJobId: input.targetJobId?.trim() || undefined,
    targetJobTitle: input.targetJobTitle?.trim() || undefined,
    notes: input.notes?.trim() || undefined,
    rewardAmount: 500,
    termsAccepted: true,
    status: 'Submitted',
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

export function subscribeMyCandidateReferralsFromFirestore(
  referrerUid: string,
  onUpdate: (referrals: CandidateReferral[]) => void,
  onError?: (error: FirestoreSubscriptionError) => void
): Unsubscribe {
  const path = 'candidate_referrals';
  const q = query(collection(db, path), where('referrerUid', '==', referrerUid));
  return onSnapshot(
    q,
    (snapshot) => {
      const sorted = [...snapshot.docs]
        .sort(
          (a, b) =>
            parseTimestampMs(b.data().createdAt) - parseTimestampMs(a.data().createdAt)
        )
        .map(mapCandidateReferralDoc);
      onUpdate(sorted);
    },
    (error) => {
      reportPrimarySubscriptionError(
        error,
        'my-referrals',
        'My Referral History',
        OperationType.LIST,
        path,
        onError
      );
    }
  );
}


