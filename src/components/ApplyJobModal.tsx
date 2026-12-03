import { ChangeEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Briefcase,
  Camera,
  CheckCircle2,
  ExternalLink,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
  User,
  X,
} from 'lucide-react';
import { VCS_TERMS_DOCUMENT } from '../constants/jobSeekerTerms';
import { auth } from '../firebase';
import { CandidateProfile, JobApplication, JobListing } from '../types/portal';
import {
  ApiRequestError,
  captureVideoFrameToDataUrl,
  compressPhotoFileToDataUrl,
  getStoredToken,
  normalizeEmailInput,
  normalizeMobileInput,
  submitJobApplication,
  submitPublicApplication,
  uploadCandidatePhoto,
} from '../utils/candidateApi';
import {
  createApplicationInFirestore,
  createResumeGodamEntryInFirestore,
  generatePortalRecordId,
  publicJobExistsInFirestore,
} from '../utils/firestorePortal';
import {
  clearFormDraft,
  loadFormDraft,
  saveFormDraft,
} from '../utils/formDraftStorage';
import { maskCompanyName, toFriendlyPortalError } from '../utils/jobHelpers';
import {
  checkCrossRoleConflictInSharedPortal,
  MAX_SHARED_RESUME_BASE64_CHARS,
  submitCandidateApplicationToSharedPortal,
} from '../utils/sharedPortalFirestore';
import {
  submitApplicationToOpsPortal,
} from '../lib/opsPortalBridge';

const APPLY_MODAL_DRAFT_KEY = 'vcs_draft_apply_modal_v3';
const MIN_COMPLETION_PERCENT = 85;
const MAX_OPS_RESUME_BYTES = 8 * 1024 * 1024; // 8 MB

export interface PreAttachedResumeFile {
  fileName: string;
  base64: string;
  sizeBytes: number;
  resumeText?: string;
}

function inferResumeMimeFromName(fileName: string): string {
  const lower = (fileName || '').toLowerCase();
  if (lower.endsWith('.pdf')) return 'application/pdf';
  if (lower.endsWith('.doc')) return 'application/msword';
  if (lower.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  if (lower.endsWith('.jpg') || lower.endsWith('.jpeg')) return 'image/jpeg';
  if (lower.endsWith('.png')) return 'image/png';
  return 'application/pdf';
}

async function readSupportedResumeFileUpTo8Mb(file: File): Promise<PreAttachedResumeFile> {
  const lower = file.name.toLowerCase();
  const allowedMimes = new Set([
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/jpeg',
    'image/jpg',
    'image/png',
  ]);
  const hasAllowedExt =
    lower.endsWith('.pdf') ||
    lower.endsWith('.doc') ||
    lower.endsWith('.docx') ||
    lower.endsWith('.jpg') ||
    lower.endsWith('.jpeg') ||
    lower.endsWith('.png');

  if (!allowedMimes.has(file.type) && !hasAllowedExt) {
    throw new Error('Only PDF, Word (.doc, .docx), JPG, and PNG files are allowed (max 8 MB).');
  }
  if (file.size === 0) {
    throw new Error('The selected resume file is empty.');
  }
  if (file.size > MAX_OPS_RESUME_BYTES) {
    throw new Error('Resume file must be 8 MB or smaller.');
  }

  const base64 = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected resume file.'));
      }
    };
    reader.onerror = () => reject(new Error('Could not read the selected resume file.'));
    reader.readAsDataURL(file);
  });

  return {
    fileName: file.name,
    base64,
    sizeBytes: file.size,
  };
}

function calculateAgeFromDob(dobStr: string): string {
  const trimmed = (dobStr || '').trim();
  if (!trimmed) return '';
  const dobDate = new Date(trimmed);
  if (Number.isNaN(dobDate.getTime())) return '';
  const today = new Date();
  let ageYears = today.getFullYear() - dobDate.getFullYear();
  const monthDiff = today.getMonth() - dobDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dobDate.getDate())) {
    ageYears -= 1;
  }
  if (ageYears < 14 || ageYears > 99) return '';
  return String(ageYears);
}

function dataUrlToFile(
  dataUrl: string,
  fileName: string,
  fallbackMime = 'application/octet-stream'
): File | null {
  try {
    if (!dataUrl.startsWith('data:')) return null;
    const commaIdx = dataUrl.indexOf(',');
    if (commaIdx === -1) return null;
    const header = dataUrl.slice(5, commaIdx);
    const mime = header.split(';')[0] || fallbackMime;
    const base64Part = dataUrl.slice(commaIdx + 1);
    const binary = atob(base64Part);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new File([bytes], fileName, { type: mime });
  } catch {
    return null;
  }
}

async function shrinkPhotoDataUrlForOps(
  dataUrl: string,
  maxChars = 145000
): Promise<string> {
  if (!dataUrl || !dataUrl.startsWith('data:')) return '';
  if (dataUrl.length <= maxChars) return dataUrl;

  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const attempts: Array<{ maxDim: number; quality: number }> = [
          { maxDim: 380, quality: 0.78 },
          { maxDim: 300, quality: 0.7 },
          { maxDim: 240, quality: 0.6 },
        ];
        let best = dataUrl;
        for (const attempt of attempts) {
          const scale = Math.min(1, attempt.maxDim / Math.max(img.width || 1, img.height || 1));
          const w = Math.max(1, Math.round((img.width || attempt.maxDim) * scale));
          const h = Math.max(1, Math.round((img.height || attempt.maxDim) * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          if (!ctx) break;
          ctx.drawImage(img, 0, 0, w, h);
          const candidateUrl = canvas.toDataURL('image/jpeg', attempt.quality);
          if (candidateUrl.length < best.length) {
            best = candidateUrl;
          }
          if (candidateUrl.length <= maxChars) {
            resolve(candidateUrl);
            return;
          }
        }
        resolve(best.length <= maxChars ? best : '');
      } catch {
        resolve('');
      }
    };
    img.onerror = () => resolve('');
    img.src = dataUrl;
  });
}

interface ApplyJobModalProps {
  isOpen: boolean;
  mode: 'apply-job' | 'submit-resume';
  job: JobListing | null;
  candidate: CandidateProfile | null;
  preAttachedResume?: PreAttachedResumeFile | null;
  onClose: () => void;
  onApplicationSubmitted: (application: JobApplication) => void;
  onNeedBuildResume?: (context: {
    job: JobListing | null;
    mode: 'apply-job' | 'submit-resume';
  }) => void;
  onCandidateUpdated?: (candidate: CandidateProfile) => void;
  onGoToDashboard?: () => void;
  onViewFullTerms?: () => void;
}

async function fetchSavedAssetAsDataUrl(url: string): Promise<string | null> {
  if (!url) return null;
  if (url.startsWith('data:')) return url;
  const token = getStoredToken();
  try {
    const res = await fetch(url, {
      headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    });
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise<string | null>((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        resolve(typeof reader.result === 'string' ? reader.result : null);
      };
      reader.onerror = () => resolve(null);
      reader.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

async function fetchSavedProfileResumeAsBase64(resumeId: string): Promise<string | null> {
  if (!resumeId) return null;
  return fetchSavedAssetAsDataUrl(`/api/resumes/${encodeURIComponent(resumeId)}`);
}

export function ApplyJobModal({
  isOpen,
  mode,
  job,
  candidate,
  preAttachedResume,
  onClose,
  onApplicationSubmitted,
  onNeedBuildResume,
  onCandidateUpdated,
  onViewFullTerms,
}: ApplyJobModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [dob, setDob] = useState('');
  const [age, setAge] = useState('');
  const [city, setCity] = useState('');
  const [address, setAddress] = useState('');
  const [qualification, setQualification] = useState('');
  const [experienceYears, setExperienceYears] = useState('');
  const [currentCompany, setCurrentCompany] = useState('');
  const [currentDesignation, setCurrentDesignation] = useState('');
  const [currentCtc, setCurrentCtc] = useState('');
  const [expectedCtc, setExpectedCtc] = useState('');
  const [noticePeriod, setNoticePeriod] = useState('');
  const [reasonForJobChange, setReasonForJobChange] = useState('');
  const [postApplied, setPostApplied] = useState('');
  const [skills, setSkills] = useState('');
  const [careerSummary, setCareerSummary] = useState('');
  const [message, setMessage] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsDetails, setShowTermsDetails] = useState(true);
  const [useProfileResume, setUseProfileResume] = useState(false);
  const [customResume, setCustomResume] = useState<PreAttachedResumeFile | null>(null);
  const [customResumeFile, setCustomResumeFile] = useState<File | null>(null);

  // Passport Photo / Live Selfie State
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>('');
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [photoLabel, setPhotoLabel] = useState<string>('');
  const [photoFileObj, setPhotoFileObj] = useState<File | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');

  const [error, setError] = useState('');
  const [missingResumePrompt, setMissingResumePrompt] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedApp, setSubmittedApp] = useState<JobApplication | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const photoInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const isJobApply = mode === 'apply-job' && Boolean(job);

  const stopCameraStream = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    if (!isOpen) {
      stopCameraStream();
      return;
    }

    const draft = loadFormDraft<{
      name: string;
      email: string;
      phone: string;
      whatsapp?: string;
      dob?: string;
      age?: string;
      city: string;
      address?: string;
      qualification?: string;
      experienceYears?: string;
      qualificationExperience?: string;
      currentCompany?: string;
      currentDesignation?: string;
      currentCtc?: string;
      expectedCtc?: string;
      noticePeriod?: string;
      reasonForJobChange?: string;
      postApplied: string;
      skills?: string;
      careerSummary?: string;
      resumeSummary?: string;
      message?: string;
      photoBase64?: string;
      photoLabel?: string;
    }>(APPLY_MODAL_DRAFT_KEY);

    const resolvedPhone = normalizeMobileInput(candidate?.phone || draft?.phone || '');
    const resolvedDob = candidate?.dob || draft?.dob || '';
    const resolvedAddress =
      candidate?.fullAddress ||
      [candidate?.districtCity, candidate?.city, candidate?.state, candidate?.pinCode]
        .filter((v): v is string => Boolean(v && v.trim()))
        .join(', ') ||
      draft?.address ||
      '';
    const legacyDraftParts = (draft?.qualificationExperience || '')
      .split('·')
      .map((s) => s.trim())
      .filter(Boolean);

    setName(candidate?.name || draft?.name || '');
    setEmail(candidate?.email || draft?.email || '');
    setPhone(resolvedPhone);
    setWhatsapp(
      normalizeMobileInput(candidate?.whatsappNumber || draft?.whatsapp || resolvedPhone)
    );
    setDob(resolvedDob);
    setAge(draft?.age || calculateAgeFromDob(resolvedDob));
    setCity(candidate?.city || draft?.city || '');
    setAddress(resolvedAddress);
    setQualification(
      candidate?.qualification || draft?.qualification || legacyDraftParts[0] || ''
    );
    setExperienceYears(
      candidate?.experience || draft?.experienceYears || legacyDraftParts[1] || ''
    );
    setCurrentCompany(candidate?.currentCompany || draft?.currentCompany || '');
    setCurrentDesignation(
      candidate?.designation || candidate?.preferredRole || draft?.currentDesignation || ''
    );
    setCurrentCtc(candidate?.currentCtc || draft?.currentCtc || '');
    setExpectedCtc(candidate?.expectedSalary || draft?.expectedCtc || '');
    setNoticePeriod(candidate?.noticePeriod || draft?.noticePeriod || '');
    setReasonForJobChange(draft?.reasonForJobChange || '');
    setPostApplied(job ? job.jobTitle || job.title : draft?.postApplied || '');
    setSkills(
      (candidate?.keySkills && candidate.keySkills.length > 0
        ? candidate.keySkills.join(', ')
        : '') ||
        draft?.skills ||
        ''
    );
    setCareerSummary(
      draft?.careerSummary ||
        draft?.resumeSummary ||
        candidate?.careerSummary ||
        candidate?.resumeSummary ||
        candidate?.profileSummary ||
        ''
    );
    setMessage(draft?.message || '');
    setTermsAccepted(false);
    setShowTermsDetails(true);

    if (preAttachedResume) {
      setCustomResume(preAttachedResume);
      setCustomResumeFile(
        dataUrlToFile(preAttachedResume.base64, preAttachedResume.fileName, 'application/pdf')
      );
      setUseProfileResume(false);
    } else {
      setCustomResume(null);
      setCustomResumeFile(null);
      setUseProfileResume(Boolean(candidate?.resumeId && candidate?.resumeFileName));
    }

    if (draft?.photoBase64) {
      setPhotoBase64(draft.photoBase64);
      setPhotoPreviewUrl(draft.photoBase64);
      setPhotoLabel(draft.photoLabel || 'Uploaded Photo');
      setPhotoFileObj(
        dataUrlToFile(draft.photoBase64, draft.photoLabel || 'candidate_photo.jpg', 'image/jpeg')
      );
    } else if (candidate?.photoUrl) {
      setPhotoBase64('');
      setPhotoPreviewUrl(candidate.photoUrl);
      setPhotoLabel('Saved Profile Photo');
      setPhotoFileObj(null);
    } else {
      setPhotoBase64('');
      setPhotoPreviewUrl('');
      setPhotoLabel('');
      setPhotoFileObj(null);
    }

    setCameraError('');
    setError('');
    setMissingResumePrompt(false);
    setSubmittedApp(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (photoInputRef.current) photoInputRef.current.value = '';

    return () => {
      stopCameraStream();
    };
  }, [isOpen, job?.id, job?.title, job?.jobTitle, candidate, mode, preAttachedResume]);

  useEffect(() => {
    if (!isOpen || submittedApp) return;
    saveFormDraft(APPLY_MODAL_DRAFT_KEY, {
      name,
      email,
      phone,
      whatsapp,
      dob,
      age,
      city,
      address,
      qualification,
      experienceYears,
      currentCompany,
      currentDesignation,
      currentCtc,
      expectedCtc,
      noticePeriod,
      reasonForJobChange,
      postApplied,
      skills,
      careerSummary,
      message,
      photoBase64: photoBase64 && photoBase64.length <= 200000 ? photoBase64 : undefined,
      photoLabel,
    });
  }, [
    isOpen,
    submittedApp,
    name,
    email,
    phone,
    whatsapp,
    dob,
    age,
    city,
    address,
    qualification,
    experienceYears,
    currentCompany,
    currentDesignation,
    currentCtc,
    expectedCtc,
    noticePeriod,
    reasonForJobChange,
    postApplied,
    skills,
    careerSummary,
    message,
    photoBase64,
    photoLabel,
  ]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopCameraStream();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (cameraActive && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      void videoRef.current.play().catch(() => null);
    }
  }, [cameraActive]);

  if (!isOpen) return null;

  const cleanPhone10 = normalizeMobileInput(phone);
  const cleanWhatsapp10 = normalizeMobileInput(whatsapp);
  const cleanEmailVal = normalizeEmailInput(email);
  const hasSavedResume = Boolean(useProfileResume && candidate?.resumeId && candidate?.resumeFileName);
  const hasResume = Boolean(customResume || hasSavedResume);
  const hasPhoto = Boolean(photoBase64 || photoPreviewUrl);
  const effectivePost = (isJobApply ? job?.jobTitle || job?.title || postApplied : postApplied).trim();
  const qualificationExperience = [qualification.trim(), experienceYears.trim()]
    .filter(Boolean)
    .join(' · ');

  const checklist = [
    { key: 'name', label: 'Full Name', done: name.trim().length >= 2 },
    { key: 'phone', label: '10-Digit Mobile', done: cleanPhone10.length === 10 },
    {
      key: 'email',
      label: 'Email Address',
      done: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmailVal),
    },
    { key: 'city', label: 'City / Location', done: city.trim().length >= 2 },
    { key: 'qual', label: 'Highest Qualification', done: qualification.trim().length >= 2 },
    { key: 'exp', label: 'Total Experience', done: experienceYears.trim().length >= 1 },
    { key: 'post', label: 'Post Applied', done: effectivePost.length >= 2 },
    {
      key: 'summary',
      label: 'Skills & Career Summary',
      done: skills.trim().length >= 2 && careerSummary.trim().length >= 10,
    },
    { key: 'photo', label: 'Selfie / Passport Photo', done: hasPhoto },
    { key: 'resume', label: 'Resume / CV (PDF, Word, JPG/PNG)', done: hasResume },
    { key: 'terms', label: 'Candidate Declaration', done: termsAccepted },
  ];

  const completedCount = checklist.filter((c) => c.done).length;
  const completionPercent = Math.round((completedCount / checklist.length) * 100);
  const remainingItems = checklist.filter((c) => !c.done).map((c) => c.label);

  const handleStartCamera = async () => {
    setCameraError('');
    setError('');
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Live camera is unavailable in this browser. Please upload a passport-size photo instead.'
      );
      return;
    }
    try {
      stopCameraStream();
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
    } catch {
      setCameraError(
        'Camera access was denied or unavailable. Please allow camera permission or upload a passport-size photo.'
      );
      stopCameraStream();
    }
  };

  const handleCaptureSelfie = () => {
    if (!videoRef.current) return;
    try {
      const capturedDataUrl = captureVideoFrameToDataUrl(videoRef.current, 480, 0.84);
      setPhotoBase64(capturedDataUrl);
      setPhotoPreviewUrl(capturedDataUrl);
      setPhotoLabel('Live Selfie Captured');
      setPhotoFileObj(
        dataUrlToFile(capturedDataUrl, `selfie_${Date.now()}.jpg`, 'image/jpeg')
      );
      setCameraError('');
      stopCameraStream();
    } catch (err) {
      setCameraError(
        err instanceof Error ? err.message : 'Unable to capture selfie. Please try again.'
      );
    }
  };

  const handlePhotoUploadChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCameraError('');
    setError('');
    stopCameraStream();
    try {
      const compressed = await compressPhotoFileToDataUrl(file, 480, 0.82);
      setPhotoBase64(compressed.base64);
      setPhotoPreviewUrl(compressed.base64);
      setPhotoLabel(compressed.fileName);
      setPhotoFileObj(file);
    } catch (err) {
      setError(
        toFriendlyPortalError(
          err,
          'Please select a valid PNG, JPG, or WebP passport-size photo (max 5 MB).'
        )
      );
    }
  };

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setMissingResumePrompt(false);
    try {
      const parsed = await readSupportedResumeFileUpTo8Mb(file);
      setCustomResume(parsed);
      setCustomResumeFile(file);
      setUseProfileResume(false);
    } catch (err) {
      setCustomResume(null);
      setCustomResumeFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setError(
        toFriendlyPortalError(
          err,
          'Please select a valid PDF, Word (.doc/.docx), JPG, or PNG resume file (max 8 MB).'
        )
      );
    }
  };

  const handleGoBuildResume = () => {
    stopCameraStream();
    if (onNeedBuildResume) {
      onNeedBuildResume({ job, mode });
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setMissingResumePrompt(false);

    if (candidate?.role === 'employer') {
      setError(
        'Employer accounts cannot apply for jobs. Please sign in with a separate Candidate account.'
      );
      return;
    }

    const cleanName = name.trim();
    const cleanEmail = cleanEmailVal;
    const cleanPhone = cleanPhone10;
    const cleanWhatsapp = cleanWhatsapp10 || cleanPhone;
    const cleanCity = city.trim();
    const cleanQualification = qualification.trim();
    const cleanExperienceYears = experienceYears.trim();
    const cleanQualExp = qualificationExperience;
    const cleanPost = effectivePost;

    if (cleanName.length < 2) {
      setError('Please enter your Full Name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setError('A valid 10-digit Mobile Number is mandatory to apply.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError('A valid Email Address is mandatory to apply.');
      return;
    }
    if (cleanCity.length < 2) {
      setError('Please enter your Current City / Location.');
      return;
    }
    if (cleanQualification.length < 2) {
      setError('Please enter your Highest Qualification.');
      return;
    }
    if (!cleanExperienceYears) {
      setError('Please enter your Total Years of Experience.');
      return;
    }
    if (!cleanPost) {
      setError('Please enter the post or role you are applying for.');
      return;
    }

    if (!hasPhoto) {
      setError(
        'Please upload a passport-size photo or capture a live selfie before submitting your application.'
      );
      return;
    }

    const usingSaved =
      useProfileResume && Boolean(candidate?.resumeId && candidate?.resumeFileName);

    if (!usingSaved && !customResume) {
      setMissingResumePrompt(true);
      setError(
        'Your Resume (PDF, Word, JPG, or PNG) is required to complete final submission. Upload your file below or build a recruiter-ready resume now.'
      );
      return;
    }

    if (!termsAccepted) {
      setError(
        'Please read and accept the Candidate Terms & Conditions before submitting.'
      );
      return;
    }

    if (completionPercent < MIN_COMPLETION_PERCENT) {
      setError(
        `Your application is ${completionPercent}% complete. Please complete at least ${MIN_COMPLETION_PERCENT}% of the application form (missing: ${remainingItems.join(', ')}).`
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const roleConflict = await checkCrossRoleConflictInSharedPortal({
        email: cleanEmail,
        phone: cleanPhone,
        targetRole: 'candidate',
      });
      if (roleConflict) {
        setIsSubmitting(false);
        setError(
          `This ${roleConflict.field === 'email' ? 'email address' : 'mobile number'} is already associated with an Employer account. Candidate applications cannot use Employer contact credentials.`
        );
        return;
      }

      const finalResumeFileName =
        customResume?.fileName || candidate?.resumeFileName || 'resume.pdf';
      const lowerResumeName = finalResumeFileName.toLowerCase();
      const hasSupportedExt =
        lowerResumeName.endsWith('.pdf') ||
        lowerResumeName.endsWith('.doc') ||
        lowerResumeName.endsWith('.docx') ||
        lowerResumeName.endsWith('.jpg') ||
        lowerResumeName.endsWith('.jpeg') ||
        lowerResumeName.endsWith('.png');
      if (!hasSupportedExt) {
        setIsSubmitting(false);
        setError('Only PDF, Word (.doc, .docx), JPG, and PNG files are allowed for Resume / CV upload.');
        return;
      }

      let finalResumeBase64 = customResume?.base64 || '';

      if (!finalResumeBase64 && usingSaved && candidate?.resumeId) {
        const fetched = await fetchSavedProfileResumeAsBase64(candidate.resumeId);
        if (!fetched) {
          setIsSubmitting(false);
          setMissingResumePrompt(true);
          setError(
            'Could not attach your saved resume file. Please upload your resume below or create one using Build Resume.'
          );
          return;
        }
        finalResumeBase64 = fetched;
      }

      if (!finalResumeBase64) {
        setIsSubmitting(false);
        setMissingResumePrompt(true);
        setError('Please upload or build your Resume / CV to submit.');
        return;
      }

      let resolvedPhotoBase64 = photoBase64;
      if (!resolvedPhotoBase64 && photoPreviewUrl) {
        const fetchedPhoto = await fetchSavedAssetAsDataUrl(photoPreviewUrl);
        if (fetchedPhoto) {
          resolvedPhotoBase64 = fetchedPhoto;
        }
      }

      if (!resolvedPhotoBase64 && !candidate?.photoUrl) {
        setIsSubmitting(false);
        setError(
          'Please upload a passport-size photo or capture a live selfie to continue.'
        );
        return;
      }

      // Update logged-in candidate profile photo if they uploaded/captured a new one
      const token = getStoredToken();
      if (
        candidate &&
        token &&
        !token.startsWith('static_') &&
        resolvedPhotoBase64 &&
        photoBase64
      ) {
        void uploadCandidatePhoto({ photoBase64: resolvedPhotoBase64 })
          .then((updated) => onCandidateUpdated?.(updated))
          .catch(() => null);
      }

      const targetJobId = job?.id || 'general_resume';
      const companyMasked = job
        ? maskCompanyName(job.company, job.companyMasked)
        : 'Vardhman Consultancy Services';
      const entryId = generatePortalRecordId('app');

      const cleanSummary = careerSummary.trim();
      const cleanSkills = skills.trim();
      const cleanReasonForChange = reasonForJobChange.trim();
      const cleanMessage = message.trim();
      const combinedResumeSummary = [cleanSummary, cleanSkills ? `Skills: ${cleanSkills}` : '']
        .filter(Boolean)
        .join(' | ');

      const resumeFallbackMime = inferResumeMimeFromName(finalResumeFileName);
      const finalResumeFile =
        (customResumeFile && customResumeFile.name === finalResumeFileName
          ? customResumeFile
          : null) ||
        dataUrlToFile(finalResumeBase64, finalResumeFileName, resumeFallbackMime);

      const safeOpsPhotoUrl = resolvedPhotoBase64
        ? await shrinkPhotoDataUrlForOps(resolvedPhotoBase64, 145000)
        : '';
      const finalPhotoFile =
        (photoFileObj && photoFileObj.size <= 145000 ? photoFileObj : null) ||
        (safeOpsPhotoUrl
          ? dataUrlToFile(
              safeOpsPhotoUrl,
              photoLabel && /\.[a-z0-9]+$/i.test(photoLabel)
                ? photoLabel
                : `candidate_photo_${entryId}.jpg`,
              'image/jpeg'
            )
          : photoFileObj);

      const structuredResumeText = [
        customResume?.resumeText || '',
        `Candidate Name: ${cleanName}`,
        `Applied Position: ${cleanPost}${job?.mandateCode ? ` (Mandate: ${job.mandateCode})` : ''}`,
        `Mobile: ${cleanPhone}${cleanWhatsapp ? ` | WhatsApp: ${cleanWhatsapp}` : ''}`,
        `Email: ${cleanEmail}`,
        dob.trim() || age.trim()
          ? `DOB: ${dob.trim() || 'N/A'} | Age: ${age.trim() || 'N/A'}`
          : '',
        `Location: ${cleanCity}${address.trim() ? ` | Address: ${address.trim()}` : ''}`,
        `Qualification: ${cleanQualification}`,
        `Experience: ${cleanExperienceYears}`,
        currentCompany.trim() || currentDesignation.trim()
          ? `Current Role: ${currentDesignation.trim() || 'N/A'} at ${currentCompany.trim() || 'N/A'}`
          : '',
        currentCtc.trim() || expectedCtc.trim() || noticePeriod.trim()
          ? `CTC & Notice: Current ${currentCtc.trim() || 'N/A'} | Expected ${expectedCtc.trim() || 'N/A'} | Notice ${noticePeriod.trim() || 'N/A'}`
          : '',
        cleanReasonForChange ? `Reason for Job Change: ${cleanReasonForChange}` : '',
        cleanSkills ? `Skills: ${cleanSkills}` : '',
        cleanSummary ? `Career Summary: ${cleanSummary}` : '',
        cleanMessage ? `Applicant Message: ${cleanMessage}` : '',
        candidate?.academicDetails && candidate.academicDetails.length > 0
          ? `Academics: ${candidate.academicDetails
              .map((a) => `${a.degree} (${a.institution}, ${a.yearOfPassing})`)
              .join('; ')}`
          : '',
        candidate?.workExperience && candidate.workExperience.length > 0
          ? `Work History: ${candidate.workExperience
              .map((w) => `${w.designation} at ${w.company} (${w.fromDate} - ${w.currentlyWorking ? 'Present' : w.toDate})`)
              .join('; ')}`
          : '',
        `Resume File: ${finalResumeFileName}`,
      ]
        .filter(Boolean)
        .join('\n');

      const portalSafeResumeBase64 =
        finalResumeBase64.length <= MAX_SHARED_RESUME_BASE64_CHARS
          ? finalResumeBase64
          : finalResumeBase64.slice(0, MAX_SHARED_RESUME_BASE64_CHARS);

      // 1. Primary Firebase Resume Godam + Backend Server DB + Shared External Portal + Ops Portal Sync
      const apiPromise =
        candidate && token && !token.startsWith('static_') && job
          ? submitJobApplication({
              id: entryId,
              jobId: job.id,
              jobTitle: cleanPost,
              companyMasked,
              location: job.location,
              salary: job.salary,
              experience: job.experience,
              city: cleanCity,
              qualificationExperience: cleanQualExp,
              resumeSummary: combinedResumeSummary || undefined,
              applicantName: cleanName,
              applicantEmail: cleanEmail,
              applicantPhone: cleanPhone,
              applicantPhotoBase64: resolvedPhotoBase64 || undefined,
              applicationCompleteness: completionPercent,
              useProfileResume: usingSaved,
              resumeFileName: finalResumeFileName,
              resumeBase64: portalSafeResumeBase64,
              termsAccepted: true,
            })
          : submitPublicApplication({
              id: entryId,
              jobId: targetJobId,
              jobTitle: cleanPost,
              companyMasked,
              location: job?.location || cleanCity,
              salary: job?.salary || 'As per Industry Standards',
              experience: job?.experience || cleanQualExp,
              city: cleanCity,
              qualificationExperience: cleanQualExp,
              resumeSummary: combinedResumeSummary || undefined,
              applicantName: cleanName,
              applicantEmail: cleanEmail,
              applicantPhone: cleanPhone,
              applicantPhotoBase64: resolvedPhotoBase64 || undefined,
              applicationCompleteness: completionPercent,
              resumeFileName: finalResumeFileName,
              resumeBase64: portalSafeResumeBase64,
              termsAccepted: true,
            });

      const [godamResult, apiResult, , opsResult] = await Promise.allSettled([
        createResumeGodamEntryInFirestore({
          entryId,
          jobId: targetJobId,
          jobTitle: cleanPost,
          companyMasked,
          applicantName: cleanName,
          applicantEmail: cleanEmail,
          applicantPhone: cleanPhone,
          city: cleanCity,
          qualificationExperience: cleanQualExp,
          resumeSummary: combinedResumeSummary || undefined,
          resumeFileName: finalResumeFileName,
          resumeBase64: portalSafeResumeBase64,
          termsAccepted: true,
        }),
        apiPromise,
        submitCandidateApplicationToSharedPortal({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          city: cleanCity,
          postApplied: cleanPost,
          qualificationExperience: cleanQualExp,
          termsAccepted: true,
          jobId: targetJobId,
          resumeFileName: finalResumeFileName,
          resumeBase64:
            finalResumeBase64.length <= MAX_SHARED_RESUME_BASE64_CHARS
              ? finalResumeBase64
              : '',
          resumeSummary: combinedResumeSummary || undefined,
          applicantPhotoBase64: resolvedPhotoBase64 || undefined,
          applicationCompleteness: completionPercent,
        }),
        submitApplicationToOpsPortal({
          jobId: job?.id || undefined,
          mandateCode: job?.mandateCode || undefined,
          appliedPosition: cleanPost,
          candidateName: cleanName,
          mobile: cleanPhone,
          whatsapp: cleanWhatsapp,
          email: cleanEmail,
          age: age.trim() || undefined,
          dob: dob.trim() || undefined,
          location: cleanCity,
          address: address.trim() || undefined,
          photoUrl: safeOpsPhotoUrl || undefined,
          photoFile: finalPhotoFile,
          qualification: cleanQualification,
          experienceYears: cleanExperienceYears,
          currentCompany: currentCompany.trim() || undefined,
          currentDesignation: currentDesignation.trim() || undefined,
          currentCtc: currentCtc.trim() || undefined,
          expectedCtc: expectedCtc.trim() || undefined,
          noticePeriod: noticePeriod.trim() || undefined,
          reasonForJobChange: cleanReasonForChange || undefined,
          skills: cleanSkills || undefined,
          careerSummary: cleanSummary || undefined,
          resumeFile: finalResumeFile,
          resumeDataUrl: finalResumeBase64.length <= 680000 ? finalResumeBase64 : undefined,
          resumeText: structuredResumeText || undefined,
          message:
            cleanMessage ||
            [
              cleanReasonForChange ? `Reason: ${cleanReasonForChange}` : '',
              cleanSummary,
              finalResumeFileName ? `Resume: ${finalResumeFileName}` : '',
            ]
              .filter(Boolean)
              .join(' | ') ||
            undefined,
        }),
      ]);

      if (godamResult.status === 'rejected' && opsResult.status === 'rejected') {
        throw godamResult.reason;
      }

      const godamEntry: JobApplication =
        godamResult.status === 'fulfilled'
          ? godamResult.value
          : {
              id: entryId,
              candidateId: auth.currentUser?.uid || candidate?.id || '',
              jobId: targetJobId,
              jobTitle: cleanPost,
              companyMasked,
              location: job?.location || cleanCity,
              city: cleanCity,
              salary: job?.salary || 'As per Industry Standards',
              experience: job?.experience || cleanQualExp,
              qualificationExperience: cleanQualExp,
              resumeSummary: combinedResumeSummary || undefined,
              applicantName: cleanName,
              applicantEmail: cleanEmail,
              applicantPhone: cleanPhone,
              resumeId: candidate?.resumeId || entryId,
              resumeFileName: finalResumeFileName,
              termsAccepted: true,
              appliedAt: new Date().toISOString(),
              status: 'Submitted',
              source: 'resume-godam',
            };

      const enrichedEntry: JobApplication = {
        ...godamEntry,
        applicantPhotoUrl: resolvedPhotoBase64 || photoPreviewUrl || undefined,
        applicationCompleteness: completionPercent,
      };

      if (apiResult.status === 'rejected') {
        const reason = apiResult.reason;
        if (
          reason instanceof ApiRequestError &&
          (reason.code === 'ROLE_CONFLICT' || reason.status === 409 || reason.status === 403)
        ) {
          setIsSubmitting(false);
          setError(reason.message);
          return;
        }
      }

      // 3. Also sync to primary /applications collection when verified candidate applies to a local public_jobs doc
      if (job && auth.currentUser?.emailVerified) {
        const existsInPublic = await publicJobExistsInFirestore(job.id);
        if (existsInPublic) {
          await createApplicationInFirestore({
            applicationId: entryId,
            job,
            applicantName: cleanName,
            applicantEmail: cleanEmail,
            applicantPhone: cleanPhone,
            resumeId: candidate?.resumeId || entryId,
            resumeFileName: finalResumeFileName,
          }).catch(() => null);
        }
      }

      clearFormDraft(APPLY_MODAL_DRAFT_KEY);
      stopCameraStream();
      setSubmittedApp(enrichedEntry);
      onApplicationSubmitted(enrichedEntry);
    } catch (err) {
      setError(
        toFriendlyPortalError(err, 'Unable to submit your application right now. Please try again.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apply-modal-title"
      onClick={() => {
        stopCameraStream();
        onClose();
      }}
    >
      <div
        className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="h-1 w-full bg-gradient-to-r from-[#062856] via-[#D4AF37] to-[#062856]"
          aria-hidden="true"
        />

        <div className="p-5 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#0A8E43]">
                {submittedApp
                  ? 'Application Confirmed · 100% Free Service'
                  : isJobApply && job
                    ? `${maskCompanyName(job.company, job.companyMasked)} · ${job.location}`
                    : 'JobsNia.com · Official Candidate Application'}
              </p>
              <h2
                id="apply-modal-title"
                className="mt-1 font-display text-xl sm:text-2xl font-bold text-[#063B7A]"
              >
                {submittedApp
                  ? 'Application Submitted Successfully'
                  : isJobApply && job
                    ? `Apply Now: ${job.jobTitle || job.title}`
                    : 'Submit Resume & Complete Profile'}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                stopCameraStream();
                onClose();
              }}
              aria-label="Close dialog"
              className="w-10 h-10 rounded-lg border border-slate-200 text-slate-500 hover:text-[#063B7A] hover:bg-slate-50 flex items-center justify-center transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {submittedApp ? (
            <div className="mt-5">
              <div className="p-4 sm:p-5 rounded-xl bg-[#0A8E43]/8 border border-[#0A8E43]/30">
                <div className="flex items-center gap-3">
                  {submittedApp.applicantPhotoUrl && (
                    <img
                      src={submittedApp.applicantPhotoUrl}
                      alt={submittedApp.applicantName}
                      className="w-14 h-14 rounded-xl object-cover border border-[#0A8E43]/30 shrink-0"
                    />
                  )}
                  <div>
                    <div className="flex items-center gap-2 font-bold text-[#0A8E43]">
                      <CheckCircle2 className="w-5 h-5 shrink-0" aria-hidden="true" />
                      <span>Application Submitted Successfully</span>
                    </div>
                    <p className="mt-1 text-xs font-semibold text-[#063B7A]">
                      Form Completeness: {submittedApp.applicationCompleteness ?? completionPercent}%
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-sm text-slate-700 leading-relaxed">
                  Thank you, <span className="font-semibold">{submittedApp.applicantName}</span>. Your complete application, passport photo, and PDF resume (
                  <span className="font-semibold">{submittedApp.resumeFileName}</span>) for{' '}
                  <span className="font-semibold">{submittedApp.jobTitle}</span> have been securely submitted to our recruitment team.
                </p>
                {submittedApp.qualificationExperience && (
                  <p className="mt-2 text-xs text-slate-600">
                    Qualification / Experience:{' '}
                    <span className="font-semibold text-slate-800">
                      {submittedApp.qualificationExperience}
                    </span>
                  </p>
                )}
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[44px] px-6 py-2.5 rounded-xl bg-[#063B7A] hover:bg-[#042A58] text-white text-sm font-semibold transition-colors cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4" noValidate>
              {/* Application Completion Gate Meter (>= 85% Required) */}
              <div
                className={`p-3.5 rounded-xl border ${
                  completionPercent >= MIN_COMPLETION_PERCENT
                    ? 'bg-[#0A8E43]/6 border-[#0A8E43]/30'
                    : 'bg-amber-50/80 border-amber-200'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-xs font-bold">
                  <span
                    className={
                      completionPercent >= MIN_COMPLETION_PERCENT
                        ? 'text-[#0A8E43]'
                        : 'text-[#B45309]'
                    }
                  >
                    Application Form Completion: {completionPercent}%
                  </span>
                  <span className="text-slate-600">
                    {completionPercent >= MIN_COMPLETION_PERCENT
                      ? 'Eligible for Final Submission'
                      : `Minimum ${MIN_COMPLETION_PERCENT}% Required`}
                  </span>
                </div>
                <div className="mt-2 h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${
                      completionPercent >= MIN_COMPLETION_PERCENT
                        ? 'bg-[#0A8E43]'
                        : 'bg-[#F58220]'
                    }`}
                    style={{ width: `${completionPercent}%` }}
                  />
                </div>
                {remainingItems.length > 0 && (
                  <p className="mt-2 text-[11px] text-slate-600 leading-relaxed">
                    <span className="font-semibold text-slate-700">Remaining:</span>{' '}
                    {remainingItems.join(' · ')}
                  </p>
                )}
              </div>

              {/* 1. Full Name & WhatsApp / Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="apply-name"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Full Name *
                  </label>
                  <div className="relative flex items-center">
                    <User
                      className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="apply-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your full name"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="apply-post"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Role / Post Applied *
                  </label>
                  <div className="relative flex items-center">
                    <Briefcase
                      className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="apply-post"
                      type="text"
                      required
                      readOnly={isJobApply}
                      value={postApplied}
                      onChange={(e) => setPostApplied(e.target.value)}
                      placeholder="e.g. Area Sales Manager, Staff Nurse"
                      className={`w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15 ${
                        isJobApply ? 'bg-slate-50 text-slate-700 font-medium' : ''
                      }`}
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {/* 2. Mobile Number */}
                <div>
                  <label
                    htmlFor="apply-phone"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Mobile Number *
                  </label>
                  <div className="relative flex items-center">
                    <Phone
                      className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="apply-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={18}
                      required
                      value={phone}
                      onChange={(e) => {
                        const nextPhone = normalizeMobileInput(e.target.value);
                        setPhone(nextPhone);
                        if (!whatsapp || whatsapp === phone) {
                          setWhatsapp(nextPhone);
                        }
                      }}
                      placeholder="10-digit mobile"
                      className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15 tabular-nums"
                    />
                  </div>
                </div>

                {/* WhatsApp Number */}
                <div>
                  <label
                    htmlFor="apply-whatsapp"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    WhatsApp Number
                  </label>
                  <div className="relative flex items-center">
                    <Phone
                      className="w-4 h-4 text-[#0A8E43] absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="apply-whatsapp"
                      type="tel"
                      inputMode="numeric"
                      maxLength={18}
                      value={whatsapp}
                      onChange={(e) => setWhatsapp(normalizeMobileInput(e.target.value))}
                      placeholder="10-digit WhatsApp"
                      className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15 tabular-nums"
                    />
                  </div>
                </div>

                {/* 3. Email */}
                <div>
                  <label
                    htmlFor="apply-email"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Email Address *
                  </label>
                  <div className="relative flex items-center">
                    <Mail
                      className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="apply-email"
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                    />
                  </div>
                </div>
              </div>

              {/* DOB, Age & Current City */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label
                    htmlFor="apply-dob"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Date of Birth
                  </label>
                  <input
                    id="apply-dob"
                    type="date"
                    value={dob}
                    onChange={(e) => {
                      const val = e.target.value;
                      setDob(val);
                      const computed = calculateAgeFromDob(val);
                      if (computed) setAge(computed);
                    }}
                    className="w-full min-h-[44px] px-3 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="apply-age"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Age (Years)
                  </label>
                  <input
                    id="apply-age"
                    type="text"
                    inputMode="numeric"
                    maxLength={20}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    placeholder="e.g. 28"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15 tabular-nums"
                  />
                </div>

                <div>
                  <label
                    htmlFor="apply-city"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Current City / Location *
                  </label>
                  <div className="relative flex items-center">
                    <MapPin
                      className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="apply-city"
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="e.g. Jaipur, Delhi"
                      className="w-full min-h-[44px] pl-10 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                    />
                  </div>
                </div>
              </div>

              {/* Full Address */}
              <div>
                <label
                  htmlFor="apply-address"
                  className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                >
                  Full Residential Address
                </label>
                <input
                  id="apply-address"
                  type="text"
                  maxLength={400}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House/Flat No., Street, Locality, City, State & PIN Code"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                />
              </div>

              {/* Qualification & Total Experience */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="apply-qualification"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Highest Qualification *
                  </label>
                  <div className="relative flex items-center">
                    <GraduationCap
                      className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="apply-qualification"
                      type="text"
                      required
                      value={qualification}
                      onChange={(e) => setQualification(e.target.value)}
                      placeholder="e.g. B.Pharm, MBBS, MBA, B.Tech"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="apply-experience-years"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Total Experience (Years) *
                  </label>
                  <input
                    id="apply-experience-years"
                    type="text"
                    required
                    value={experienceYears}
                    onChange={(e) => setExperienceYears(e.target.value)}
                    placeholder="e.g. 4 Years or Fresher"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                  />
                </div>
              </div>

              {/* Current Company & Current Designation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label
                    htmlFor="apply-current-company"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Current / Last Organization
                  </label>
                  <input
                    id="apply-current-company"
                    type="text"
                    value={currentCompany}
                    onChange={(e) => setCurrentCompany(e.target.value)}
                    placeholder="e.g. Sun Pharma, Apollo Hospitals, Fresher"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="apply-current-designation"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Current / Last Designation
                  </label>
                  <input
                    id="apply-current-designation"
                    type="text"
                    value={currentDesignation}
                    onChange={(e) => setCurrentDesignation(e.target.value)}
                    placeholder="e.g. Area Sales Manager, QA Executive"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                  />
                </div>
              </div>

              {/* Current CTC, Expected CTC & Notice Period */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label
                    htmlFor="apply-current-ctc"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Current CTC
                  </label>
                  <input
                    id="apply-current-ctc"
                    type="text"
                    value={currentCtc}
                    onChange={(e) => setCurrentCtc(e.target.value)}
                    placeholder="e.g. 6.5 LPA"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="apply-expected-ctc"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Expected CTC
                  </label>
                  <input
                    id="apply-expected-ctc"
                    type="text"
                    value={expectedCtc}
                    onChange={(e) => setExpectedCtc(e.target.value)}
                    placeholder="e.g. 8.5 LPA"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                  />
                </div>

                <div>
                  <label
                    htmlFor="apply-notice-period"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Notice Period
                  </label>
                  <input
                    id="apply-notice-period"
                    type="text"
                    list="apply-notice-options"
                    value={noticePeriod}
                    onChange={(e) => setNoticePeriod(e.target.value)}
                    placeholder="e.g. Immediate, 30 Days"
                    className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                  />
                  <datalist id="apply-notice-options">
                    <option value="Immediate" />
                    <option value="15 Days" />
                    <option value="30 Days" />
                    <option value="45 Days" />
                    <option value="60 Days" />
                    <option value="90 Days" />
                  </datalist>
                </div>
              </div>

              {/* Reason for Job Change */}
              <div>
                <label
                  htmlFor="apply-reason-change"
                  className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                >
                  Reason for Job Change
                </label>
                <input
                  id="apply-reason-change"
                  type="text"
                  maxLength={500}
                  value={reasonForJobChange}
                  onChange={(e) => setReasonForJobChange(e.target.value)}
                  placeholder="e.g. Career growth, relocation, better role alignment"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                />
              </div>

              {/* Key Skills */}
              <div>
                <label
                  htmlFor="apply-skills"
                  className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                >
                  Key Skills &amp; Core Competencies *
                </label>
                <input
                  id="apply-skills"
                  type="text"
                  value={skills}
                  onChange={(e) => setSkills(e.target.value)}
                  placeholder="e.g. Pharma Sales, ICU Care, QA/QC, Regulatory Affairs, Tally, React"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                />
              </div>

              {/* Career Summary */}
              <div>
                <label
                  htmlFor="apply-summary"
                  className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                >
                  Career Summary / Profile Bio *
                </label>
                <textarea
                  id="apply-summary"
                  rows={2}
                  value={careerSummary}
                  onChange={(e) => setCareerSummary(e.target.value)}
                  placeholder="Summarize your core achievements, therapeutic/industry domain, and target responsibilities"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15 resize-none"
                />
              </div>

              {/* Message / Cover Note */}
              <div>
                <label
                  htmlFor="apply-message"
                  className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                >
                  Message / Cover Note to Recruiter
                </label>
                <textarea
                  id="apply-message"
                  rows={2}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Optional note regarding relocation readiness, interview availability, or relevant highlights"
                  className="w-full px-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15 resize-none"
                />
              </div>

              {/* 5. Passport-Size Photo or Live Selfie */}
              <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="block text-xs font-bold text-[#063B7A]">
                      Passport-Size Photo or Live Selfie *
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      Clear headshot required for verified recruiter screening
                    </span>
                  </div>
                  {photoPreviewUrl && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0A8E43]">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Photo Attached
                    </span>
                  )}
                </div>

                {cameraActive ? (
                  <div className="space-y-2.5">
                    <div className="relative rounded-xl overflow-hidden bg-slate-900 border border-slate-300 aspect-[4/3] max-h-60 mx-auto">
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className="w-full h-full object-cover scale-x-[-1]"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2.5">
                      <button
                        type="button"
                        onClick={handleCaptureSelfie}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-[#0A8E43] hover:bg-[#087537] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Camera className="w-4 h-4" aria-hidden="true" />
                        <span>Capture Selfie</span>
                      </button>
                      <button
                        type="button"
                        onClick={stopCameraStream}
                        className="min-h-[40px] px-4 py-2 rounded-xl bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 text-xs font-semibold cursor-pointer"
                      >
                        Cancel Camera
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                    {photoPreviewUrl ? (
                      <div className="flex items-center gap-3 flex-1 min-w-0 bg-white p-2.5 rounded-xl border border-[#0A8E43]/40">
                        <img
                          src={photoPreviewUrl}
                          alt="Applicant passport photo preview"
                          className="w-14 h-14 rounded-lg object-cover border border-slate-200 shrink-0"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[#063B7A] truncate">
                            {photoLabel || 'Applicant Photo Ready'}
                          </p>
                          <p className="text-[11px] text-[#0A8E43] font-medium">
                            Verified for submission
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPhotoBase64('');
                            setPhotoPreviewUrl('');
                            setPhotoLabel('');
                            setPhotoFileObj(null);
                            if (photoInputRef.current) photoInputRef.current.value = '';
                          }}
                          aria-label="Remove applicant photo"
                          className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-slate-50 cursor-pointer"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : null}

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white hover:bg-slate-100 border border-[#063B7A]/30 text-[#063B7A] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ImageIcon className="w-4 h-4 text-[#F58220]" aria-hidden="true" />
                        <span>{photoPreviewUrl ? 'Change Photo' : 'Upload Passport Photo'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleStartCamera()}
                        className="min-h-[40px] px-3.5 py-2 rounded-xl bg-[#063B7A] hover:bg-[#042A58] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        {photoPreviewUrl ? (
                          <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Camera className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{photoPreviewUrl ? 'Retake Selfie' : 'Take Live Selfie'}</span>
                      </button>
                    </div>
                  </div>
                )}

                <input
                  ref={photoInputRef}
                  id="apply-photo-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handlePhotoUploadChange}
                  className="sr-only"
                />

                {cameraError && (
                  <p className="text-xs font-medium text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                    {cameraError}
                  </p>
                )}
              </div>

              {/* 6. Upload Resume / CV - PDF, Word (.doc/.docx), JPG, PNG up to 8 MB */}
              <div>
                <span className="block text-xs font-semibold text-[#063B7A] mb-1.5">
                  Resume / CV — PDF, Word (.doc/.docx), JPG or PNG (Max 8 MB) *
                </span>

                {candidate?.resumeId && candidate?.resumeFileName && (
                  <div className="mb-2.5">
                    <label className="flex items-center gap-2.5 p-3 rounded-xl border border-slate-200 bg-slate-50/70 cursor-pointer">
                      <input
                        type="radio"
                        name="resumeChoice"
                        checked={useProfileResume}
                        onChange={() => {
                          setUseProfileResume(true);
                          setCustomResume(null);
                          setCustomResumeFile(null);
                          setMissingResumePrompt(false);
                          if (fileInputRef.current) fileInputRef.current.value = '';
                        }}
                        className="accent-[#063B7A]"
                      />
                      <FileText
                        className="w-4 h-4 text-[#0A8E43] shrink-0"
                        aria-hidden="true"
                      />
                      <span className="text-sm text-slate-800 truncate">
                        Use saved profile resume: <strong>{candidate.resumeFileName}</strong>
                      </span>
                    </label>
                  </div>
                )}

                <label
                  htmlFor="apply-resume-pdf"
                  className={`flex items-center justify-center gap-2 min-h-[48px] px-4 py-2.5 border border-dashed rounded-xl transition-colors cursor-pointer text-sm ${
                    customResume
                      ? 'border-[#0A8E43] bg-[#0A8E43]/8'
                      : 'border-slate-300 hover:border-[#063B7A] bg-slate-50/50 hover:bg-white'
                  }`}
                >
                  <Upload
                    className="w-4 h-4 text-[#F58220] shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-semibold text-[#063B7A] truncate">
                    {customResume
                      ? `Attached: ${customResume.fileName}`
                      : candidate?.resumeFileName
                        ? 'Or upload a different Resume / CV (.pdf, .doc, .docx, .jpg, .png)'
                        : 'Select Resume / CV (PDF, Word, JPG, PNG · Max 8 MB)'}
                  </span>
                </label>
                <input
                  ref={fileInputRef}
                  id="apply-resume-pdf"
                  type="file"
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/jpeg,image/png"
                  onChange={handleFileChange}
                  className="sr-only"
                />

                {!hasResume && onNeedBuildResume && (
                  <div className="mt-2.5 p-3 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex items-start gap-2 text-xs text-slate-700">
                      <Sparkles
                        className="w-4 h-4 text-[#F58220] shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <span>
                        <strong className="text-[#063B7A]">Don&apos;t have a resume ready?</strong>{' '}
                        Final submission requires a resume. Create a recruiter-ready PDF in 1 minute and come right back to submit.
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={handleGoBuildResume}
                      className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#063B7A] hover:bg-[#042A58] text-white text-xs font-bold whitespace-nowrap cursor-pointer shrink-0"
                    >
                      Build Your Resume &amp; Submit →
                    </button>
                  </div>
                )}
              </div>

              {/* 7. Terms & Conditions */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <ShieldCheck
                      className="w-4 h-4 text-[#0A8E43] shrink-0"
                      aria-hidden="true"
                    />
                    <span className="text-xs font-bold text-[#063B7A] truncate">
                      {VCS_TERMS_DOCUMENT.title}
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs shrink-0">
                    <button
                      type="button"
                      onClick={() => setShowTermsDetails((prev) => !prev)}
                      className="font-semibold text-[#063B7A] hover:text-[#D96B0C] underline cursor-pointer"
                    >
                      {showTermsDetails ? 'Hide Terms' : 'Show Terms'}
                    </button>

                    <a
                      href="#job-seeker-terms"
                      onClick={(e) => {
                        if (onViewFullTerms) {
                          e.preventDefault();
                          onViewFullTerms();
                        }
                      }}
                      className="inline-flex items-center gap-1 font-semibold text-[#0A8E43] hover:text-[#087537] underline"
                    >
                      <span>Full Page</span>
                      <ExternalLink className="w-3 h-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {showTermsDetails && (
                  <div className="p-3 rounded-lg bg-white border border-slate-200 text-xs text-slate-700 space-y-2 leading-relaxed max-h-40 overflow-y-auto">
                    <div className="pb-2 border-b border-slate-100">
                      <p className="font-bold text-[#063B7A]">
                        {VCS_TERMS_DOCUMENT.organization}
                      </p>
                      <p className="text-[11px] font-semibold text-[#0A8E43]">
                        {VCS_TERMS_DOCUMENT.email}
                      </p>
                      <p className="mt-1 text-[11px] font-medium text-slate-600">
                        {VCS_TERMS_DOCUMENT.applicability}
                      </p>
                      <p className="mt-1 font-semibold text-slate-800">
                        {VCS_TERMS_DOCUMENT.intro}
                      </p>
                    </div>

                    {VCS_TERMS_DOCUMENT.items.map((item) => (
                      <p key={item.number}>
                        <strong className="text-[#063B7A]">
                          {item.number}. {item.title}:
                        </strong>{' '}
                        {item.body}
                      </p>
                    ))}

                    <p className="pt-2 border-t border-slate-100 font-semibold text-slate-800">
                      <strong className="text-[#063B7A]">
                        {VCS_TERMS_DOCUMENT.declarationLabel}
                      </strong>{' '}
                      {VCS_TERMS_DOCUMENT.declarationText}
                    </p>
                  </div>
                )}

                <label className="flex items-start gap-2.5 pt-1 cursor-pointer select-none">
                  <input
                    id="apply-terms-checkbox"
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-slate-300 accent-[#0A8E43] cursor-pointer shrink-0"
                  />
                  <span className="text-xs font-semibold text-[#063B7A] leading-relaxed">
                    {VCS_TERMS_DOCUMENT.checkboxText} *
                  </span>
                </label>
              </div>

              {error && (
                <div
                  className="text-xs sm:text-sm font-medium text-red-700 bg-red-50 border border-red-200 rounded-xl px-3.5 py-3 space-y-2.5"
                  role="alert"
                >
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
                    <span>{error}</span>
                  </div>
                  {missingResumePrompt && onNeedBuildResume && (
                    <button
                      type="button"
                      onClick={handleGoBuildResume}
                      className="min-h-[38px] px-4 py-1.5 rounded-lg bg-[#063B7A] hover:bg-[#042A58] text-white text-xs font-bold cursor-pointer"
                    >
                      Go to Build Resume &amp; Submit →
                    </button>
                  )}
                </div>
              )}

              <div className="pt-2 flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    stopCameraStream();
                    onClose();
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 text-sm font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0A8E43] hover:bg-[#087537] disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {isSubmitting
                      ? 'Submitting Application...'
                      : isJobApply
                        ? 'Final Submit Application'
                        : 'Final Submit Resume'}
                  </span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}


