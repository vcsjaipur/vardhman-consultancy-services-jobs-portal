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
  readPdfFileAsBase64,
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
import { submitOpsPortalCandidateApplication } from '../lib/opsPortalBridge';

const APPLY_MODAL_DRAFT_KEY = 'vcs_draft_apply_modal_v2';
const MIN_COMPLETION_PERCENT = 85;

export interface PreAttachedResumeFile {
  fileName: string;
  base64: string;
  sizeBytes: number;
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
  const [city, setCity] = useState('');
  const [qualificationExperience, setQualificationExperience] = useState('');
  const [postApplied, setPostApplied] = useState('');
  const [resumeSummary, setResumeSummary] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [showTermsDetails, setShowTermsDetails] = useState(true);
  const [useProfileResume, setUseProfileResume] = useState(false);
  const [customResume, setCustomResume] = useState<PreAttachedResumeFile | null>(null);

  // Passport Photo / Live Selfie State
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string>('');
  const [photoBase64, setPhotoBase64] = useState<string>('');
  const [photoLabel, setPhotoLabel] = useState<string>('');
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
      city: string;
      qualificationExperience: string;
      postApplied: string;
      resumeSummary: string;
      photoBase64?: string;
      photoLabel?: string;
    }>(APPLY_MODAL_DRAFT_KEY);

    setName(candidate?.name || draft?.name || '');
    setEmail(candidate?.email || draft?.email || '');
    setPhone(normalizeMobileInput(candidate?.phone || draft?.phone || ''));
    setCity(candidate?.city || draft?.city || '');
    const initialQualExp = [candidate?.qualification, candidate?.experience]
      .filter((v): v is string => Boolean(v && v.trim()))
      .join(' · ');
    setQualificationExperience(initialQualExp || draft?.qualificationExperience || '');
    setPostApplied(job ? job.jobTitle || job.title : draft?.postApplied || '');
    setResumeSummary(
      draft?.resumeSummary || candidate?.resumeSummary || candidate?.careerSummary || ''
    );
    setTermsAccepted(false);
    setShowTermsDetails(true);

    if (preAttachedResume) {
      setCustomResume(preAttachedResume);
      setUseProfileResume(false);
    } else {
      setCustomResume(null);
      setUseProfileResume(Boolean(candidate?.resumeId && candidate?.resumeFileName));
    }

    if (draft?.photoBase64) {
      setPhotoBase64(draft.photoBase64);
      setPhotoPreviewUrl(draft.photoBase64);
      setPhotoLabel(draft.photoLabel || 'Uploaded Photo');
    } else if (candidate?.photoUrl) {
      setPhotoBase64('');
      setPhotoPreviewUrl(candidate.photoUrl);
      setPhotoLabel('Saved Profile Photo');
    } else {
      setPhotoBase64('');
      setPhotoPreviewUrl('');
      setPhotoLabel('');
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
      city,
      qualificationExperience,
      postApplied,
      resumeSummary,
      photoBase64: photoBase64 && photoBase64.length <= 200000 ? photoBase64 : undefined,
      photoLabel,
    });
  }, [
    isOpen,
    submittedApp,
    name,
    email,
    phone,
    city,
    qualificationExperience,
    postApplied,
    resumeSummary,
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
  const cleanEmailVal = normalizeEmailInput(email);
  const hasSavedResume = Boolean(useProfileResume && candidate?.resumeId && candidate?.resumeFileName);
  const hasResume = Boolean(customResume || hasSavedResume);
  const hasPhoto = Boolean(photoBase64 || photoPreviewUrl);
  const effectivePost = (isJobApply ? job?.jobTitle || job?.title || postApplied : postApplied).trim();

  const checklist = [
    { key: 'name', label: 'Full Name', done: name.trim().length >= 2 },
    { key: 'phone', label: '10-Digit Mobile', done: cleanPhone10.length === 10 },
    {
      key: 'email',
      label: 'Email Address',
      done: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmailVal),
    },
    { key: 'city', label: 'City / Location', done: city.trim().length >= 2 },
    {
      key: 'qual',
      label: 'Qualification & Experience',
      done: qualificationExperience.trim().length >= 2,
    },
    { key: 'post', label: 'Post Applied', done: effectivePost.length >= 2 },
    {
      key: 'summary',
      label: 'Skills & Career Summary',
      done: resumeSummary.trim().length >= 10,
    },
    { key: 'photo', label: 'Selfie / Passport Photo', done: hasPhoto },
    { key: 'resume', label: 'PDF Resume', done: hasResume },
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
      const parsed = await readPdfFileAsBase64(file);
      if (parsed.base64.length > MAX_SHARED_RESUME_BASE64_CHARS) {
        setCustomResume(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
        setError('Please upload a PDF resume smaller than 580 KB.');
        return;
      }
      setCustomResume(parsed);
      setUseProfileResume(false);
    } catch (err) {
      setCustomResume(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setError(
        toFriendlyPortalError(err, 'Please select a valid PDF (.pdf) resume file.')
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
    const cleanCity = city.trim();
    const cleanQualExp = qualificationExperience.trim();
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
    if (!cleanQualExp) {
      setError('Please enter your Qualification and Years of Experience.');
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
        'Your Resume (PDF) is required to complete final submission. Upload your PDF below or build a recruiter-ready resume now.'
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
      if (!finalResumeFileName.toLowerCase().endsWith('.pdf')) {
        setIsSubmitting(false);
        setError('Only PDF files (.pdf) are allowed for Resume / CV upload.');
        return;
      }

      let finalResumeBase64 = customResume?.base64 || '';

      if (!finalResumeBase64 && usingSaved && candidate?.resumeId) {
        const fetched = await fetchSavedProfileResumeAsBase64(candidate.resumeId);
        if (!fetched) {
          setIsSubmitting(false);
          setMissingResumePrompt(true);
          setError(
            'Could not attach your saved resume file. Please upload your PDF resume below or create one using Build Resume.'
          );
          return;
        }
        if (fetched.length > MAX_SHARED_RESUME_BASE64_CHARS) {
          setIsSubmitting(false);
          setError('Saved PDF exceeds 580 KB. Please upload a smaller PDF file.');
          return;
        }
        finalResumeBase64 = fetched;
      }

      if (!finalResumeBase64) {
        setIsSubmitting(false);
        setMissingResumePrompt(true);
        setError('Please upload or build your PDF Resume to submit.');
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

      // 1. Primary Firebase Resume Godam save
      const godamEntry = await createResumeGodamEntryInFirestore({
        entryId,
        jobId: targetJobId,
        jobTitle: cleanPost,
        companyMasked,
        applicantName: cleanName,
        applicantEmail: cleanEmail,
        applicantPhone: cleanPhone,
        city: cleanCity,
        qualificationExperience: cleanQualExp,
        resumeSummary: resumeSummary.trim() || undefined,
        resumeFileName: finalResumeFileName,
        resumeBase64: finalResumeBase64,
        termsAccepted: true,
      });

      const enrichedEntry: JobApplication = {
        ...godamEntry,
        applicantPhotoUrl: resolvedPhotoBase64 || photoPreviewUrl || undefined,
        applicationCompleteness: completionPercent,
      };

      // 2. Backend Server DB & Shared External Portal Sync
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
              resumeSummary: resumeSummary.trim() || undefined,
              applicantName: cleanName,
              applicantEmail: cleanEmail,
              applicantPhone: cleanPhone,
              applicantPhotoBase64: resolvedPhotoBase64 || undefined,
              applicationCompleteness: completionPercent,
              useProfileResume: usingSaved,
              resumeFileName: finalResumeFileName,
              resumeBase64: finalResumeBase64,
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
              resumeSummary: resumeSummary.trim() || undefined,
              applicantName: cleanName,
              applicantEmail: cleanEmail,
              applicantPhone: cleanPhone,
              applicantPhotoBase64: resolvedPhotoBase64 || undefined,
              applicationCompleteness: completionPercent,
              resumeFileName: finalResumeFileName,
              resumeBase64: finalResumeBase64,
              termsAccepted: true,
            });

      const [apiResult] = await Promise.allSettled([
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
          resumeBase64: finalResumeBase64,
          resumeSummary: resumeSummary.trim() || undefined,
          applicantPhotoBase64: resolvedPhotoBase64 || undefined,
          applicationCompleteness: completionPercent,
        }),
        submitOpsPortalCandidateApplication({
          jobId: job?.id || undefined,
          mandateCode: job?.mandateCode || undefined,
          appliedPosition: cleanPost,
          candidateName: cleanName,
          mobile: cleanPhone,
          email: cleanEmail,
          location: cleanCity,
          qualification: candidate?.qualification || cleanQualExp,
          experienceYears: candidate?.experience || cleanQualExp,
          currentCompany: candidate?.currentCompany || undefined,
          currentCtc: candidate?.currentCtc || undefined,
          expectedCtc: candidate?.expectedSalary || undefined,
          noticePeriod: candidate?.noticePeriod || undefined,
          skills: candidate?.keySkills?.join(', ') || undefined,
          message:
            [resumeSummary.trim(), finalResumeFileName ? `Resume PDF: ${finalResumeFileName}` : '']
              .filter(Boolean)
              .join(' | ') || undefined,
        }),
      ]);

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

              {/* 1. Full Name */}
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

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* 2. Mobile Number */}
                <div>
                  <label
                    htmlFor="apply-phone"
                    className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                  >
                    Mobile Number (10-digit) *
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
                      onChange={(e) => setPhone(normalizeMobileInput(e.target.value))}
                      placeholder="10-digit mobile number"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15 tabular-nums"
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
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                    />
                  </div>
                </div>
              </div>

              {/* 4. Qualification / Experience */}
              <div>
                <label
                  htmlFor="apply-qual-exp"
                  className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                >
                  Qualification &amp; Experience *
                </label>
                <div className="relative flex items-center">
                  <GraduationCap
                    className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="apply-qual-exp"
                    type="text"
                    required
                    value={qualificationExperience}
                    onChange={(e) => setQualificationExperience(e.target.value)}
                    placeholder="e.g. B.Pharm · 4 Years in Pharma Sales"
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {/* City */}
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
                      placeholder="e.g. Jaipur, Mumbai, Delhi"
                      className="w-full min-h-[44px] pl-10 pr-3.5 py-2 text-sm border border-slate-200 rounded-xl focus:border-[#063B7A] focus:outline-none focus:ring-2 focus:ring-[#063B7A]/15"
                    />
                  </div>
                </div>

                {/* Post Applied */}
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

              {/* Career Summary */}
              <div>
                <label
                  htmlFor="apply-summary"
                  className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                >
                  Key Skills, Current Organization &amp; Notice Period *
                </label>
                <textarea
                  id="apply-summary"
                  rows={2}
                  value={resumeSummary}
                  onChange={(e) => setResumeSummary(e.target.value)}
                  placeholder="Share your current designation, key skills, expected CTC, and notice period (helps achieve 100% completion)"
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

              {/* 6. Upload Resume / CV - PDF Only + Build Resume Redirect */}
              <div>
                <span className="block text-xs font-semibold text-[#063B7A] mb-1.5">
                  Resume / CV — PDF Only (Max 580 KB) *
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
                        Use saved profile PDF: <strong>{candidate.resumeFileName}</strong>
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
                        ? 'Or upload a different Resume / CV (.pdf)'
                        : 'Select Resume / CV PDF (.pdf only)'}
                  </span>
                </label>
                <input
                  ref={fileInputRef}
                  id="apply-resume-pdf"
                  type="file"
                  accept=".pdf,application/pdf"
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


