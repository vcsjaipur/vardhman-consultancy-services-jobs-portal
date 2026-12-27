import { ChangeEvent, DragEvent, FormEvent, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Lock,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Upload,
  User,
  X,
} from 'lucide-react';
import { signInWithPopup, signOut } from 'firebase/auth';
import { auth, googleProvider } from '../firebase';
import { isAdminEmail, normalizeAdminDisplayName } from '../constants/adminConfig';
import { CandidateProfile, JobListing, UserRole } from '../types/portal';
import {
  ApiRequestError,
  getStoredToken,
  loginWithGoogleToken,
  normalizeEmailInput,
  normalizeMobileInput,
  readResumeFileAsBase64,
  registerCandidate,
  setCachedCandidateProfile,
  setStoredToken,
  updateCandidateProfile,
  uploadCandidateResume,
} from '../utils/candidateApi';
import {
  clearFormDraft,
  loadFormDraft,
  saveFormDraft,
} from '../utils/formDraftStorage';
import {
  createJobInFirestore,
  createResumeGodamEntryInFirestore,
  resolveGoogleUserProfileFromFirestore,
  syncUserProfileToFirestore,
} from '../utils/firestorePortal';
import { toFriendlyPortalError } from '../utils/jobHelpers';
import {
  checkCrossRoleConflictInSharedPortal,
  MAX_SHARED_RESUME_BASE64_CHARS,
  submitCompanyRequirementToSharedPortal,
  syncResumeProfileToSharedCandidates,
} from '../utils/sharedPortalFirestore';
import type { PreAttachedResumeFile } from './ApplyJobModal';
import { PORTAL_BRAND_LOGO_SRC } from './Header';

const REGISTER_DRAFT_KEY = 'vcs_draft_register_v1';

interface RegisterPageProps {
  defaultRole?: UserRole;
  pendingJobTitle?: string | null;
  preAttachedResume?: PreAttachedResumeFile | null;
  onSuccess: (candidate: CandidateProfile, initialJob?: JobListing | null) => void;
  onBrowseJobs?: (candidate: CandidateProfile) => void;
  onGoToBuildResume?: () => void;
  onGoToLogin: (portalRole?: UserRole) => void;
  onBackHome: () => void;
}

const CANDIDATE_EXPERIENCE_OPTIONS = [
  'Fresher',
  '0-1',
  '1',
  '2',
  '3',
  '4',
  '5',
  '6',
  '7',
  '8',
  '9',
  '10',
  '11',
  '12',
  '13',
  '14',
  '15',
  '16',
  '17',
  '18',
  '19',
  '20',
  '21',
  '22',
  '23',
  '24',
  '25',
  '26',
  '27',
  '28',
  '29',
  '30',
  '30+',
];

function evaluatePasswordStrength(pwd: string): {
  score: number;
  label: string;
  barClass: string;
  textClass: string;
} {
  if (!pwd) {
    return {
      score: 0,
      label: 'Enter password',
      barClass: 'bg-slate-200',
      textClass: 'text-slate-400',
    };
  }
  let score = 0;
  if (pwd.length >= 6) score += 1;
  if (pwd.length >= 8) score += 1;
  if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
  if (/\d/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score += 1;

  if (pwd.length < 6 || score <= 1) {
    return { score: 1, label: 'Weak', barClass: 'bg-red-500', textClass: 'text-red-600' };
  }
  if (score === 2) {
    return { score: 2, label: 'Fair', barClass: 'bg-[#F58220]', textClass: 'text-[#D96B0C]' };
  }
  if (score === 3) {
    return { score: 3, label: 'Good', barClass: 'bg-[#063B7A]', textClass: 'text-[#063B7A]' };
  }
  return { score: 4, label: 'Strong', barClass: 'bg-[#0A8E43]', textClass: 'text-[#0A8E43]' };
}

export function RegisterPage({
  defaultRole = 'candidate',
  pendingJobTitle,
  preAttachedResume = null,
  onSuccess,
  onBrowseJobs,
  onGoToBuildResume,
  onGoToLogin,
  onBackHome,
}: RegisterPageProps) {
  const [role, setRole] = useState<UserRole>(defaultRole);
  const [createdUser, setCreatedUser] = useState<CandidateProfile | null>(null);

  const initialDraft = loadFormDraft<{
    fullName: string;
    email: string;
    phone: string;
    city: string;
    experience: string;
    companyName: string;
    fullAddress: string;
    currentRequirements: string;
  }>(REGISTER_DRAFT_KEY);

  // Common Account Fields
  const [fullName, setFullName] = useState(initialDraft?.fullName || '');
  const [email, setEmail] = useState(initialDraft?.email || '');
  const [phone, setPhone] = useState(initialDraft?.phone || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [pin, setPin] = useState('');
  const [showPin, setShowPin] = useState(false);
  const [city, setCity] = useState(initialDraft?.city || '');
  const [experience, setExperience] = useState(initialDraft?.experience || 'Fresher');

  // Job Seeker Resume & Terms
  const [termsAccepted, setTermsAccepted] = useState(true);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [resumeFile, setResumeFile] = useState<PreAttachedResumeFile | null>(
    preAttachedResume || null
  );
  const resumeInputRef = useRef<HTMLInputElement | null>(null);

  // Employer Fields & Corporate Verification
  const [companyName, setCompanyName] = useState(initialDraft?.companyName || '');
  const [fullAddress, setFullAddress] = useState(initialDraft?.fullAddress || '');
  const [currentRequirements, setCurrentRequirements] = useState(
    initialDraft?.currentRequirements || ''
  );
  const [employerAttested, setEmployerAttested] = useState(false);
  const [jdFile, setJdFile] = useState<PreAttachedResumeFile | null>(null);
  const jdInputRef = useRef<HTMLInputElement | null>(null);

  // Google Sign-In Step-2 Mandatory Profile Completion State
  const [pendingGoogleCandidate, setPendingGoogleCandidate] =
    useState<CandidateProfile | null>(null);
  const [googlePhone, setGooglePhone] = useState('');
  const [googleCity, setGoogleCity] = useState('');
  const [googleCompanyName, setGoogleCompanyName] = useState('');
  const [googleFullAddress, setGoogleFullAddress] = useState('');
  const [googleEmployerAttested, setGoogleEmployerAttested] = useState(false);
  const [googleResumeFile, setGoogleResumeFile] =
    useState<PreAttachedResumeFile | null>(preAttachedResume || null);
  const [googleCompletionError, setGoogleCompletionError] = useState('');
  const googleResumeInputRef = useRef<HTMLInputElement | null>(null);

  // Feedback States
  const [submitError, setSubmitError] = useState('');
  const [alreadyRegisteredNotice, setAlreadyRegisteredNotice] = useState('');
  const [roleConflictNotice, setRoleConflictNotice] = useState<{
    message: string;
    existingRole: UserRole;
  } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    setRole(defaultRole);
    setRoleConflictNotice(null);
    setAlreadyRegisteredNotice('');
    setSubmitError('');
  }, [defaultRole]);

  useEffect(() => {
    if (preAttachedResume) {
      setResumeFile(preAttachedResume);
      setGoogleResumeFile(preAttachedResume);
    }
  }, [preAttachedResume]);

  useEffect(() => {
    if (createdUser) return;
    saveFormDraft(REGISTER_DRAFT_KEY, {
      fullName,
      email,
      phone,
      city,
      experience,
      companyName,
      fullAddress,
      currentRequirements,
    });
  }, [
    createdUser,
    fullName,
    email,
    phone,
    city,
    experience,
    companyName,
    fullAddress,
    currentRequirements,
  ]);

  const passwordStrength = evaluatePasswordStrength(password);

  const finalizeGoogleCandidate = async (verifiedProfile: CandidateProfile) => {
    void syncUserProfileToFirestore(verifiedProfile).catch(() => {});
    if (
      verifiedProfile.role === 'candidate' &&
      normalizeMobileInput(verifiedProfile.phone).length === 10 &&
      verifiedProfile.resumeFileName
    ) {
      void syncResumeProfileToSharedCandidates({
        name: verifiedProfile.name,
        email: verifiedProfile.email,
        phone: normalizeMobileInput(verifiedProfile.phone),
        city: verifiedProfile.city || 'India',
        postApplied: verifiedProfile.preferredRole || verifiedProfile.designation || 'Job Seeker',
        experience: verifiedProfile.experience,
        qualification: verifiedProfile.qualification,
        skills: verifiedProfile.keySkills,
        resumeFileName: verifiedProfile.resumeFileName,
        resumeBase64: '',
      }).catch(() => null);
    }
    clearFormDraft(REGISTER_DRAFT_KEY);
    onSuccess(verifiedProfile);
  };

  const handleGoogleContinue = async () => {
    setSubmitError('');
    setAlreadyRegisteredNotice('');
    setRoleConflictNotice(null);
    setIsSubmitting(true);
    try {
      const cred = await signInWithPopup(auth, googleProvider);
      const googleEmail = normalizeEmailInput(cred.user.email || '');
      const effectiveRole: UserRole = isAdminEmail(googleEmail) ? 'admin' : role;

      let candidate: CandidateProfile | null = null;
      try {
        const idToken = await cred.user.getIdToken(true);
        const res = await loginWithGoogleToken(idToken, effectiveRole);
        candidate = res.candidate;
      } catch (backendErr) {
        if (
          backendErr instanceof ApiRequestError &&
          (backendErr.code === 'ROLE_CONFLICT' || backendErr.status === 409)
        ) {
          throw backendErr;
        }
        if (
          cred.user.emailVerified &&
          (backendErr instanceof ApiRequestError
            ? backendErr.code === 'BACKEND_UNAVAILABLE' ||
              backendErr.status >= 500 ||
              backendErr.status === 404 ||
              backendErr.status === 405
            : true)
        ) {
          if (!isAdminEmail(googleEmail)) {
            const conflict = await checkCrossRoleConflictInSharedPortal({
              email: googleEmail,
              targetRole: effectiveRole,
            });
            if (conflict) {
              setStoredToken(null);
              await signOut(auth).catch(() => {});
              setRoleConflictNotice({
                message: conflict.message,
                existingRole: conflict.existingRole,
              });
              return;
            }
          }
          candidate = await resolveGoogleUserProfileFromFirestore(cred.user, effectiveRole);
          if (isAdminEmail(candidate.email || googleEmail)) {
            candidate = {
              ...candidate,
              role: 'admin',
              name: normalizeAdminDisplayName(
                candidate.name,
                candidate.email || googleEmail
              ),
            };
          }
          setCachedCandidateProfile(candidate);
        } else {
          throw backendErr;
        }
      }
      if (!candidate) {
        throw new Error('Unable to complete Google sign-in.');
      }
      if (role === 'admin' && candidate.role !== 'admin') {
        setStoredToken(null);
        await signOut(auth).catch(() => {});
        setSubmitError('Access Denied: Authorized Admin accounts only.');
        return;
      }
      if (isAdminEmail(candidate.email) || candidate.role === 'admin') {
        const adminCandidate: CandidateProfile = {
          ...candidate,
          role: 'admin',
          name: normalizeAdminDisplayName(candidate.name, candidate.email),
        };
        setCachedCandidateProfile(adminCandidate);
        await finalizeGoogleCandidate(adminCandidate);
        return;
      }
      if (role === 'employer' && candidate.role !== 'employer') {
        setStoredToken(null);
        await signOut(auth).catch(() => {});
        setRoleConflictNotice({
          message:
            'This email is already registered as a Job Seeker / Candidate. Same email or mobile number cannot register in both portals.',
          existingRole: candidate.role,
        });
        return;
      }
      if (role === 'candidate' && candidate.role !== 'candidate') {
        setStoredToken(null);
        await signOut(auth).catch(() => {});
        setRoleConflictNotice({
          message:
            'This email is already registered under another portal. Please sign in with your registered Employer / Admin portal.',
          existingRole: candidate.role,
        });
        return;
      }

      // Check if mandatory details are missing for non-admin Google sign-in
      const hasValidPhone = normalizeMobileInput(candidate.phone).length === 10;
      const hasResume = Boolean(candidate.resumeFileName);
      const hasEmployerOrg = Boolean(candidate.companyName && candidate.fullAddress);

      if (candidate.role === 'candidate' && hasValidPhone && !hasResume && preAttachedResume) {
        try {
          const token = getStoredToken();
          let updated = candidate;
          if (token && !token.startsWith('static_')) {
            updated = await uploadCandidateResume(
              preAttachedResume.fileName,
              preAttachedResume.base64
            );
          } else {
            updated = {
              ...candidate,
              resumeId: candidate.resumeId || candidate.id,
              resumeFileName: preAttachedResume.fileName,
              resumeUpdatedAt: new Date().toISOString(),
            };
            setCachedCandidateProfile(updated);
          }
          await finalizeGoogleCandidate(updated);
          return;
        } catch {
          // Fallback to manual Step 2 verification screen
        }
      }

      if (
        !hasValidPhone ||
        (candidate.role === 'candidate' && !hasResume) ||
        (candidate.role === 'employer' && !hasEmployerOrg)
      ) {
        setGooglePhone(normalizeMobileInput(candidate.phone) || normalizeMobileInput(phone));
        setGoogleCity(candidate.city || city || '');
        setGoogleCompanyName(candidate.companyName || companyName || '');
        setGoogleFullAddress(candidate.fullAddress || fullAddress || '');
        setGoogleEmployerAttested(false);
        setGoogleResumeFile(preAttachedResume || null);
        setGoogleCompletionError('');
        setPendingGoogleCandidate(candidate);
        return;
      }

      await finalizeGoogleCandidate(candidate);
    } catch (err) {
      if (
        err instanceof ApiRequestError &&
        (err.code === 'ROLE_CONFLICT' || err.status === 409)
      ) {
        setStoredToken(null);
        await signOut(auth).catch(() => {});
        setRoleConflictNotice({
          message: err.message,
          existingRole:
            err.existingRole || (role === 'employer' ? 'candidate' : 'employer'),
        });
        return;
      }
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('popup-closed-by-user')) {
        setSubmitError('Sign-in was cancelled. Please try again.');
      } else {
        setSubmitError(toFriendlyPortalError(err, 'Something went wrong, please try again.'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCompleteGoogleVerification = async (e: FormEvent) => {
    e.preventDefault();
    if (!pendingGoogleCandidate) return;
    setGoogleCompletionError('');

    const cleanPhone = normalizeMobileInput(googlePhone);
    const cleanEmail = normalizeEmailInput(pendingGoogleCandidate.email);
    const cleanCity = googleCity.trim() || pendingGoogleCandidate.city || 'India';

    if (cleanPhone.length !== 10) {
      setGoogleCompletionError(
        'Please enter a valid 10-digit Mobile Number. Both Mobile Number and Email ID are mandatory.'
      );
      return;
    }

    if (pendingGoogleCandidate.role === 'employer') {
      if (!googleCompanyName.trim()) {
        setGoogleCompletionError('Company / Organization Name is mandatory.');
        return;
      }
      if (!googleFullAddress.trim()) {
        setGoogleCompletionError('Registered Office Address is mandatory.');
        return;
      }
      if (!googleEmployerAttested) {
        setGoogleCompletionError(
          'Please confirm you are an authorized representative of a genuine corporate client.'
        );
        return;
      }
    } else if (!pendingGoogleCandidate.resumeFileName && !googleResumeFile) {
      setGoogleCompletionError(
        'Please upload your Resume or click "Build Your Resume & Continue" before submitting.'
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const conflict = await checkCrossRoleConflictInSharedPortal({
        email: cleanEmail,
        phone: cleanPhone,
        targetRole: pendingGoogleCandidate.role,
      });
      if (conflict) {
        setGoogleCompletionError(conflict.message);
        return;
      }

      const token = getStoredToken();
      let updatedProfile: CandidateProfile = {
        ...pendingGoogleCandidate,
        phone: cleanPhone,
        city: cleanCity,
        companyName:
          pendingGoogleCandidate.role === 'employer'
            ? googleCompanyName.trim()
            : pendingGoogleCandidate.companyName,
        fullAddress:
          pendingGoogleCandidate.role === 'employer'
            ? googleFullAddress.trim()
            : pendingGoogleCandidate.fullAddress,
      };

      if (token && !token.startsWith('static_')) {
        updatedProfile = await updateCandidateProfile({
          name: pendingGoogleCandidate.name,
          email: cleanEmail,
          phone: cleanPhone,
          city: cleanCity,
          experience:
            pendingGoogleCandidate.experience ||
            (pendingGoogleCandidate.role === 'employer' ? 'Employer' : 'Fresher'),
          companyName:
            pendingGoogleCandidate.role === 'employer'
              ? googleCompanyName.trim()
              : undefined,
          fullAddress:
            pendingGoogleCandidate.role === 'employer'
              ? googleFullAddress.trim()
              : undefined,
        });
        if (pendingGoogleCandidate.role === 'candidate' && googleResumeFile) {
          updatedProfile = await uploadCandidateResume(
            googleResumeFile.fileName,
            googleResumeFile.base64
          );
        }
      } else {
        if (pendingGoogleCandidate.role === 'candidate' && googleResumeFile) {
          updatedProfile = {
            ...updatedProfile,
            resumeId: updatedProfile.resumeId || updatedProfile.id,
            resumeFileName: googleResumeFile.fileName,
            resumeUpdatedAt: new Date().toISOString(),
          };
        }
        setCachedCandidateProfile(updatedProfile);
      }

      if (pendingGoogleCandidate.role === 'employer') {
        void submitCompanyRequirementToSharedPortal({
          companyName: googleCompanyName.trim(),
          contactPerson: updatedProfile.name,
          phone: cleanPhone,
          email: cleanEmail,
          city: cleanCity,
          postRequired: `${googleCompanyName.trim()} — Employer Registration`,
          salary: 'Negotiable',
          vacancyCount: 1,
          jobDescription: `Verified Employer Registration\nOfficial Email: ${cleanEmail}\nMobile Number: ${cleanPhone}\nAddress: ${googleFullAddress.trim()}`,
        }).catch(() => null);
      } else if (googleResumeFile) {
        void syncResumeProfileToSharedCandidates({
          name: updatedProfile.name,
          email: cleanEmail,
          phone: cleanPhone,
          city: cleanCity,
          postApplied: updatedProfile.preferredRole || 'Job Seeker',
          experience: updatedProfile.experience,
          resumeFileName: googleResumeFile.fileName,
          resumeBase64:
            googleResumeFile.base64.length <= MAX_SHARED_RESUME_BASE64_CHARS
              ? googleResumeFile.base64
              : '',
          termsAccepted: true,
        }).catch(() => null);
      }

      setPendingGoogleCandidate(null);
      await finalizeGoogleCandidate(updatedProfile);
    } catch (err) {
      setGoogleCompletionError(
        toFriendlyPortalError(err, 'Unable to save mandatory details.')
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const processCandidateResumeFile = async (file: File) => {
    setSubmitError('');
    try {
      const parsed = await readResumeFileAsBase64(file);
      setResumeFile(parsed);
    } catch (err) {
      setResumeFile(null);
      if (resumeInputRef.current) resumeInputRef.current.value = '';
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Invalid file. Only PDF, DOC, and DOCX files up to 10 MB are accepted.'
      );
    }
  };

  const handleResumeFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await processCandidateResumeFile(file);
  };

  const handleDropResume = async (e: DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDraggingFile(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processCandidateResumeFile(file);
    }
  };

  const handleJdFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSubmitError('');
    try {
      const parsed = await readResumeFileAsBase64(file);
      setJdFile(parsed);
    } catch (err) {
      setJdFile(null);
      if (jdInputRef.current) jdInputRef.current.value = '';
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Invalid JD file. Only PDF, DOC, and DOCX files up to 10 MB are accepted.'
      );
    }
  };

  const handleCandidateSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setAlreadyRegisteredNotice('');
    setRoleConflictNotice(null);

    const cleanName = fullName.trim();
    const cleanPhone = normalizeMobileInput(phone);
    const cleanEmail = normalizeEmailInput(email);

    if (cleanName.length < 2) {
      setSubmitError('Please enter your Full Name.');
      return;
    }
    if (cleanPhone.length !== 10) {
      setSubmitError('Please enter a valid 10-digit Mobile Number. Both Mobile Number and Email ID are mandatory.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setSubmitError('Please enter a valid Email ID. Both Mobile Number and Email ID are mandatory.');
      return;
    }
    if (isAdminEmail(cleanEmail)) {
      setSubmitError('This email is reserved strictly for Owner / Admin access (Vikas Jain). Please sign in via Admin Login.');
      return;
    }
    if (password.length < 6) {
      setSubmitError('Password must be at least 6 characters long.');
      return;
    }
    if (pin.trim() && !/^\d{4}$/.test(pin.trim())) {
      setSubmitError('Quick Login PIN must be 4 numeric digits (or leave blank).');
      return;
    }
    if (!resumeFile) {
      setSubmitError(
        'Cannot complete registration without a Resume. Upload your PDF/DOC/DOCX resume or build one now.'
      );
      return;
    }
    if (!termsAccepted) {
      setSubmitError('Please accept Terms & Conditions to continue.');
      return;
    }

    setIsSubmitting(true);
    try {
      let registeredCandidate: CandidateProfile;
      try {
        const { candidate } = await registerCandidate({
          role: 'candidate',
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          password,
          pin: pin.trim() || undefined,
          city: city.trim() || 'India',
          experience: experience || 'Fresher',
          resumeFileName: resumeFile.fileName,
          resumeBase64: resumeFile.base64,
          termsAccepted: true,
        });
        registeredCandidate = candidate;
        void syncResumeProfileToSharedCandidates({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          city: city.trim() || 'India',
          postApplied: 'Job Seeker',
          experience: experience || 'Fresher',
          resumeFileName: resumeFile.fileName,
          resumeBase64:
            resumeFile.base64.length <= MAX_SHARED_RESUME_BASE64_CHARS
              ? resumeFile.base64
              : '',
          termsAccepted: true,
        }).catch(() => null);
      } catch (apiErr) {
        if (!(apiErr instanceof ApiRequestError && apiErr.code === 'BACKEND_UNAVAILABLE')) {
          throw apiErr;
        }
        const conflict = await checkCrossRoleConflictInSharedPortal({
          email: cleanEmail,
          phone: cleanPhone,
          targetRole: 'candidate',
        });
        if (conflict) {
          setRoleConflictNotice({
            message: conflict.message,
            existingRole: conflict.existingRole,
          });
          return;
        }
        const candId = await syncResumeProfileToSharedCandidates({
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          city: city.trim() || 'India',
          postApplied: 'Job Seeker',
          experience: experience || 'Fresher',
          resumeFileName: resumeFile.fileName,
          resumeBase64:
            resumeFile.base64.length <= MAX_SHARED_RESUME_BASE64_CHARS
              ? resumeFile.base64
              : '',
          termsAccepted: true,
        });
        if (
          resumeFile.fileName.toLowerCase().endsWith('.pdf') &&
          resumeFile.base64.length <= MAX_SHARED_RESUME_BASE64_CHARS
        ) {
          void createResumeGodamEntryInFirestore({
            entryId: candId,
            jobId: 'general_resume',
            jobTitle: 'Candidate Registration',
            companyMasked: 'Vardhman Consultancy Services',
            applicantName: cleanName,
            applicantEmail: cleanEmail,
            applicantPhone: cleanPhone,
            city: city.trim() || 'India',
            qualificationExperience: experience || 'Fresher',
            resumeFileName: resumeFile.fileName,
            resumeBase64: resumeFile.base64,
            termsAccepted: true,
          }).catch(() => null);
        }
        registeredCandidate = {
          id: candId,
          role: 'candidate',
          name: cleanName,
          email: cleanEmail,
          phone: cleanPhone,
          city: city.trim() || 'India',
          experience: experience || 'Fresher',
          resumeId: candId,
          resumeFileName: resumeFile.fileName,
          resumeUpdatedAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          termsAccepted: true,
        };
        setStoredToken(`static_${candId}`);
        setCachedCandidateProfile(registeredCandidate);
      }
      clearFormDraft(REGISTER_DRAFT_KEY);
      onSuccess(registeredCandidate);
    } catch (err) {
      if (
        err instanceof ApiRequestError &&
        (err.code === 'ROLE_CONFLICT' || (err.status === 409 && err.existingRole))
      ) {
        setRoleConflictNotice({
          message: err.message,
          existingRole: err.existingRole || 'employer',
        });
      } else if (
        err instanceof ApiRequestError &&
        (err.status === 409 || err.code === 'ALREADY_REGISTERED')
      ) {
        setAlreadyRegisteredNotice(
          toFriendlyPortalError(
            err,
            'You are already registered with this mobile number or email.'
          )
        );
      } else {
        setSubmitError(toFriendlyPortalError(err, 'Something went wrong, please try again.'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEmployerOrAdminSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setAlreadyRegisteredNotice('');
    setRoleConflictNotice(null);

    const cleanEmail = normalizeEmailInput(email);
    const cleanPhone = normalizeMobileInput(phone);

    if (role === 'employer') {
      if (isAdminEmail(cleanEmail)) {
        setSubmitError('This email is reserved strictly for Owner / Admin access (Vikas Jain). Please sign in via Admin Login.');
        return;
      }
      if (!companyName.trim()) {
        setSubmitError('Company / Organization Name is required.');
        return;
      }
      if (!fullAddress.trim()) {
        setSubmitError('Registered Office Address is required.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setSubmitError(
          'Please enter a valid Official Email ID. Both Official Email ID and 10-digit Mobile Number are mandatory.'
        );
        return;
      }
      if (cleanPhone.length !== 10) {
        setSubmitError(
          'Please enter a valid 10-digit Mobile Number. Both Official Email ID and 10-digit Mobile Number are mandatory.'
        );
        return;
      }
      if (!fullName.trim()) {
        setSubmitError('Authorized Contact Person Name is required.');
        return;
      }
      if (password.length < 6) {
        setSubmitError('Password must be at least 6 characters long.');
        return;
      }
      if (pin.trim() && !/^\d{4}$/.test(pin.trim())) {
        setSubmitError('Quick Login PIN must be 4 numeric digits (or leave blank).');
        return;
      }
      if (!employerAttested) {
        setSubmitError(
          'Please confirm you represent a genuine corporate organization or authorized hiring entity.'
        );
        return;
      }
    } else {
      if (!fullName.trim()) {
        setSubmitError('Please enter your full name.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
        setSubmitError('Please enter a valid email address.');
        return;
      }
      if (cleanPhone.length !== 10) {
        setSubmitError('Please enter a valid 10-digit mobile number.');
        return;
      }
      if (password.length < 6) {
        setSubmitError('Password must be at least 6 characters long.');
        return;
      }
      if (!/^\d{4}$/.test(pin.trim())) {
        setSubmitError('Please create a 4-digit numeric PIN for quick login.');
        return;
      }
    }

    setIsSubmitting(true);
    try {
      let registeredUser: CandidateProfile;
      let initialJob: JobListing | null = null;
      let sharedSyncedAlready = false;

      try {
        const res = await registerCandidate({
          role,
          name: fullName.trim(),
          email: cleanEmail,
          phone: cleanPhone,
          password,
          pin: pin.trim() || undefined,
          city: city.trim() || undefined,
          companyName: role === 'employer' ? companyName.trim() : undefined,
          fullAddress: role === 'employer' ? fullAddress.trim() : undefined,
          currentRequirements:
            role === 'employer' && currentRequirements.trim()
              ? currentRequirements.trim()
              : undefined,
          jdFileName: role === 'employer' && jdFile ? jdFile.fileName : undefined,
          jdBase64: role === 'employer' && jdFile ? jdFile.base64 : undefined,
          employerAttested: role === 'employer' ? true : undefined,
        });
        registeredUser = res.candidate;
        initialJob = res.initialJob || null;
      } catch (apiErr) {
        if (!(apiErr instanceof ApiRequestError && apiErr.code === 'BACKEND_UNAVAILABLE')) {
          throw apiErr;
        }
        if (role !== 'employer') {
          setSubmitError('Please use Continue with Google for Admin access.');
          return;
        }

        const conflict = await checkCrossRoleConflictInSharedPortal({
          email: cleanEmail,
          phone: cleanPhone,
          targetRole: 'employer',
        });
        if (conflict) {
          setRoleConflictNotice({
            message: conflict.message,
            existingRole: conflict.existingRole,
          });
          return;
        }

        const jdBody = [
          currentRequirements.trim() ||
            'Employer registered on portal (Detailed JD pending)',
          jdFile ? `Attached JD File: ${jdFile.fileName}` : '',
          `Official Email: ${cleanEmail}`,
          `Verified Mobile: ${cleanPhone}`,
          `Address: ${fullAddress.trim()}`,
        ]
          .filter(Boolean)
          .join('\n\n');

        const reqId = await submitCompanyRequirementToSharedPortal({
          companyName: companyName.trim(),
          contactPerson: fullName.trim(),
          phone: cleanPhone,
          email: cleanEmail,
          city: city.trim() || fullAddress.trim() || 'Pan India',
          postRequired: `${companyName.trim()} — Employer Registration`,
          salary: 'Negotiable',
          vacancyCount: 1,
          jobDescription: jdBody,
        });
        sharedSyncedAlready = true;

        registeredUser = {
          id: reqId,
          role: 'employer',
          name: fullName.trim(),
          email: cleanEmail,
          phone: cleanPhone,
          city: city.trim() || fullAddress.trim() || 'India',
          fullAddress: fullAddress.trim(),
          experience: 'Employer',
          companyName: companyName.trim(),
          resumeId: null,
          resumeFileName: null,
          resumeUpdatedAt: null,
          createdAt: new Date().toISOString(),
        };

        if (currentRequirements.trim()) {
          initialJob = {
            id: reqId,
            title: `${companyName.trim()} — Hiring Requirement`,
            designation: 'Hiring Requirement',
            company: companyName.trim(),
            recruiterName: fullName.trim(),
            recruiterEmail: cleanEmail,
            recruiterPhone: cleanPhone,
            location: city.trim() || fullAddress.trim() || 'Pan India',
            experience: 'As per JD',
            salary: 'Negotiable',
            jobType: 'Full-Time',
            skills: ['Relevant Experience'],
            description: currentRequirements.trim(),
            qualification: 'As per JD',
            openings: 1,
            lastDateToApply: 'Open Until Filled',
            postedAt: new Date().toISOString().slice(0, 10),
            status: 'Pending',
          };
        }

        setStoredToken(`static_${reqId}`);
        setCachedCandidateProfile(registeredUser);
      }

      let syncedInitialJob = initialJob;
      if (initialJob && auth.currentUser?.emailVerified) {
        try {
          syncedInitialJob = await createJobInFirestore({
            jobId: initialJob.id,
            company: initialJob.company,
            recruiterName: initialJob.recruiterName || fullName.trim(),
            recruiterEmail: initialJob.recruiterEmail || cleanEmail,
            recruiterPhone: initialJob.recruiterPhone || cleanPhone,
            title: initialJob.title,
            designation: initialJob.designation,
            location: initialJob.location,
            experience: initialJob.experience,
            salary: initialJob.salary,
            jobType: initialJob.jobType || 'Full-Time',
            skills: initialJob.skills,
            description: initialJob.description,
            qualification: initialJob.qualification || 'As per JD',
            openings: initialJob.openings,
            lastDateToApply: initialJob.lastDateToApply || 'Open Until Filled',
          });
        } catch {
          // Retain server job entry when Cloud verification is deferred
        }
      }

      if (role === 'employer' && !sharedSyncedAlready) {
        const jdBody = [
          currentRequirements.trim() ||
            initialJob?.description ||
            'Employer registered on portal (Detailed JD pending)',
          jdFile ? `Attached JD File: ${jdFile.fileName}` : '',
          `Official Email: ${cleanEmail}`,
          `Verified Mobile: ${cleanPhone}`,
          `Address: ${fullAddress.trim()}`,
        ]
          .filter(Boolean)
          .join('\n\n');

        void submitCompanyRequirementToSharedPortal({
          companyName: companyName.trim(),
          contactPerson: fullName.trim(),
          phone: cleanPhone,
          email: cleanEmail,
          city: city.trim() || fullAddress.trim() || 'Pan India',
          postRequired:
            initialJob?.title || `${companyName.trim()} — Employer Registration`,
          salary: initialJob?.salary || 'Negotiable',
          vacancyCount: initialJob?.openings || 1,
          jobDescription: jdBody,
        }).catch(() => null);
      }

      clearFormDraft(REGISTER_DRAFT_KEY);
      onSuccess(registeredUser, syncedInitialJob);
    } catch (err) {
      if (
        err instanceof ApiRequestError &&
        (err.code === 'ROLE_CONFLICT' || (err.status === 409 && err.existingRole))
      ) {
        setRoleConflictNotice({
          message: err.message,
          existingRole: err.existingRole || 'candidate',
        });
      } else if (
        err instanceof ApiRequestError &&
        (err.status === 409 || err.code === 'ALREADY_REGISTERED')
      ) {
        setAlreadyRegisteredNotice(
          toFriendlyPortalError(
            err,
            'You are already registered with this mobile number or email.'
          )
        );
      } else {
        setSubmitError(toFriendlyPortalError(err, 'Something went wrong, please try again.'));
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (createdUser) {
    return (
      <div className="bg-white min-h-[calc(100vh-5rem)] border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 py-12 sm:py-16">
          <div className="bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden text-center">
            <div className="bg-[#063B7A] px-6 py-5 text-white">
              <div className="bg-white rounded-xl px-3.5 py-2 inline-flex items-center mb-3 shadow-sm">
                <img
                  src={PORTAL_BRAND_LOGO_SRC}
                  alt="JobsNia.com — Jobs With Purpose"
                  decoding="sync"
                  className="h-16 sm:h-20 w-auto object-contain select-none"
                />
              </div>
              <p className="text-xs sm:text-sm font-bold text-[#F58220]">
                JobsNia.com · Vardhman Consultancy Services
              </p>
              <p className="mt-1 text-xs text-slate-200">
                info@vardhmanconsultancy.com
              </p>
            </div>

            <div className="p-6 sm:p-10 space-y-6">
              <div className="w-16 h-16 mx-auto rounded-full bg-[#0A8E43]/12 border-2 border-[#0A8E43] text-[#0A8E43] flex items-center justify-center">
                <CheckCircle2 className="w-9 h-9" aria-hidden="true" />
              </div>

              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#063B7A]">
                  Welcome! Your Candidate Account Is Ready.
                </h1>
                <p className="mt-2 text-sm sm:text-base text-slate-600">
                  Thank you, <span className="font-semibold text-slate-900">{createdUser.name}</span>. Your profile and resume ({createdUser.resumeFileName}) are saved on the portal. You can edit complete career details anytime from your Dashboard.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => onSuccess(createdUser)}
                  className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl bg-[#0A8E43] hover:bg-[#087537] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
                >
                  Go To Dashboard
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (onBrowseJobs) {
                      onBrowseJobs(createdUser);
                    } else {
                      onSuccess(createdUser);
                    }
                  }}
                  className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl bg-[#063B7A] hover:bg-[#042A58] text-white text-sm font-bold shadow-sm transition-colors cursor-pointer"
                >
                  Search Jobs
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-slate-50 min-h-[calc(100vh-5rem)] border-b border-slate-200">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 min-h-[44px] px-3.5 py-2 rounded-xl bg-white border border-slate-200 shadow-xs text-sm font-semibold text-[#063B7A] hover:text-[#0A8E43] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to Home</span>
        </button>

        <div className="mt-5 bg-white border border-slate-200 rounded-2xl shadow-lg overflow-hidden">
          <div className="bg-[#063B7A] px-5 sm:px-8 py-6 text-white">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div className="bg-white rounded-xl px-3.5 py-2 inline-flex items-center shadow-sm">
                <img
                  src={PORTAL_BRAND_LOGO_SRC}
                  alt="JobsNia.com — Jobs With Purpose"
                  decoding="sync"
                  className="h-16 sm:h-20 w-auto object-contain select-none"
                />
              </div>
              {role !== 'admin' && (
                <div className="inline-flex rounded-lg bg-white/10 p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setRole('candidate')}
                    className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                      role === 'candidate'
                        ? 'bg-white text-[#063B7A]'
                        : 'text-white/85 hover:text-white'
                    }`}
                  >
                    Candidate
                  </button>
                  <button
                    type="button"
                    onClick={() => setRole('employer')}
                    className={`px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                      role === 'employer'
                        ? 'bg-white text-[#063B7A]'
                        : 'text-white/85 hover:text-white'
                    }`}
                  >
                    Company / Employer
                  </button>
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <p className="text-xs sm:text-sm font-bold text-[#F58220]">
                {role === 'employer'
                  ? 'JobsNia.com · Verified Corporate Employers Only'
                  : role === 'admin'
                    ? 'JobsNia.com · Authorized Owner Portal'
                    : '100% Free for Job Seekers · Verified Recruiters'}
              </p>
              <p className="text-xs text-slate-200 whitespace-nowrap">
                info@vardhmanconsultancy.com
              </p>
            </div>

            <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {pendingGoogleCandidate
                ? 'Complete Mandatory Account Verification'
                : role === 'employer'
                  ? 'Employer Registration'
                  : role === 'admin'
                    ? 'Admin Registration'
                    : 'Job Seeker Registration'}
            </h1>
            <p className="mt-1.5 text-sm text-slate-200 leading-relaxed">
              {pendingGoogleCandidate
                ? 'Just one final step — enter your mandatory contact details so recruiters or VCS coordinators can verify your account.'
                : pendingJobTitle
                  ? `Register with your Mobile Number, Email ID, and Resume to apply for "${pendingJobTitle}".`
                  : role === 'employer'
                    ? 'For verified corporate organizations and authorized HR teams only. Both Official Email ID and 10-digit Mobile Number are required.'
                    : role === 'admin'
                      ? 'Authorized Owner Only — Register an administrator account.'
                      : 'Create your free account with Full Name, 10-digit Mobile Number, Email ID, and Resume.'}
            </p>
          </div>

          <div className="p-5 sm:p-8">
            {pendingGoogleCandidate ? (
              <form
                onSubmit={handleCompleteGoogleVerification}
                className="space-y-4"
                noValidate
              >
                <div className="bg-[#063B7A]/6 border border-[#063B7A]/20 rounded-xl p-4 text-xs sm:text-sm text-slate-700">
                  <p className="font-bold text-[#063B7A]">
                    Signed in via Google as {pendingGoogleCandidate.email}
                  </p>
                  <p className="mt-0.5 text-slate-600">
                    Complete the mandatory fields below to activate your{' '}
                    {pendingGoogleCandidate.role === 'employer' ? 'Employer' : 'Candidate'} account.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="google-step-phone"
                      className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                    >
                      Mobile Number (10-digit) *
                    </label>
                    <input
                      id="google-step-phone"
                      type="tel"
                      inputMode="numeric"
                      maxLength={18}
                      required
                      value={googlePhone}
                      onChange={(e) => setGooglePhone(normalizeMobileInput(e.target.value))}
                      placeholder="10-digit mobile number"
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0A8E43] focus:outline-none tabular-nums"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="google-step-city"
                      className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                    >
                      Current City
                    </label>
                    <input
                      id="google-step-city"
                      type="text"
                      value={googleCity}
                      onChange={(e) => setGoogleCity(e.target.value)}
                      placeholder="e.g. Jaipur, Delhi, Mumbai"
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0A8E43] focus:outline-none"
                    />
                  </div>
                </div>

                {pendingGoogleCandidate.role === 'employer' ? (
                  <>
                    <div>
                      <label
                        htmlFor="google-emp-company"
                        className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                      >
                        Company / Organization Name *
                      </label>
                      <input
                        id="google-emp-company"
                        type="text"
                        required
                        value={googleCompanyName}
                        onChange={(e) => setGoogleCompanyName(e.target.value)}
                        placeholder="Enter registered company name"
                        className="w-full min-h-[46px] px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0A8E43] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="google-emp-address"
                        className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                      >
                        Registered Office Address *
                      </label>
                      <textarea
                        id="google-emp-address"
                        rows={2}
                        required
                        value={googleFullAddress}
                        onChange={(e) => setGoogleFullAddress(e.target.value)}
                        placeholder="Enter complete office address"
                        className="w-full px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0A8E43] focus:outline-none"
                      />
                    </div>
                    <label className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={googleEmployerAttested}
                        onChange={(e) => setGoogleEmployerAttested(e.target.checked)}
                        className="mt-0.5 w-4 h-4 accent-[#0A8E43] cursor-pointer"
                      />
                      <span>
                        I confirm I am an authorized HR or hiring representative of a genuine corporate organization.
                      </span>
                    </label>
                  </>
                ) : (
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-[#063B7A]">
                      Upload Resume (PDF, DOC, DOCX) *
                    </label>
                    {googleResumeFile ? (
                      <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#0A8E43] bg-[#0A8E43]/8">
                        <span className="text-sm font-semibold text-[#063B7A] truncate">
                          {googleResumeFile.fileName}
                        </span>
                        <button
                          type="button"
                          onClick={() => setGoogleResumeFile(null)}
                          className="text-xs font-semibold text-red-600 cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    ) : (
                      <div className="flex flex-wrap items-center gap-2.5">
                        <label
                          htmlFor="google-cand-resume"
                          className="min-h-[42px] px-4 py-2 rounded-xl bg-slate-50 hover:bg-white border border-slate-300 text-xs sm:text-sm font-semibold text-[#063B7A] inline-flex items-center gap-2 cursor-pointer"
                        >
                          <Upload className="w-4 h-4 text-[#0A8E43]" />
                          <span>Upload Resume File</span>
                        </label>
                        {onGoToBuildResume && (
                          <button
                            type="button"
                            onClick={onGoToBuildResume}
                            className="min-h-[42px] px-4 py-2 rounded-xl bg-[#063B7A] hover:bg-[#042A58] text-white text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          >
                            <span>Don&apos;t have one? Build Your Resume</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    )}
                    <input
                      ref={googleResumeInputRef}
                      id="google-cand-resume"
                      type="file"
                      accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                      onChange={async (e) => {
                        const f = e.target.files?.[0];
                        if (!f) return;
                        try {
                          const parsed = await readResumeFileAsBase64(f);
                          setGoogleResumeFile(parsed);
                          setGoogleCompletionError('');
                        } catch (err) {
                          setGoogleCompletionError(
                            err instanceof Error ? err.message : 'Invalid file.'
                          );
                        }
                      }}
                      className="sr-only"
                    />
                  </div>
                )}

                {googleCompletionError && (
                  <p
                    className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
                    role="alert"
                  >
                    {googleCompletionError}
                  </p>
                )}

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex-1 min-h-[46px] px-6 py-2.5 rounded-xl bg-[#0A8E43] hover:bg-[#087537] text-white text-sm font-bold cursor-pointer"
                  >
                    {isSubmitting ? 'Saving & Completing...' : 'Complete Verification & Submit'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setPendingGoogleCandidate(null);
                      setStoredToken(null);
                      void signOut(auth).catch(() => {});
                    }}
                    className="min-h-[46px] px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <>
            <div className="mb-6">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleGoogleContinue}
                className="w-full min-h-[46px] px-5 py-2.5 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-slate-800 text-sm font-semibold inline-flex items-center justify-center gap-2.5 shadow-xs transition-colors cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                <span>Continue with Google</span>
              </button>
              <div className="relative flex py-3 items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="shrink mx-3 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  Or Fill Registration Form
                </span>
                <div className="flex-grow border-t border-slate-200" />
              </div>
            </div>

            {role !== 'candidate' ? (
              /* EMPLOYER & ADMIN REGISTRATION */
              <form onSubmit={handleEmployerOrAdminSubmit} className="space-y-4" noValidate>
                {role === 'employer' && (
                  <div className="bg-[#063B7A]/6 border border-[#063B7A]/20 rounded-xl p-4 flex items-start gap-3">
                    <ShieldCheck className="w-5 h-5 text-[#0A8E43] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-xs sm:text-sm text-slate-700">
                      <p className="font-bold text-[#063B7A]">
                        Verified Corporate Clients &amp; Authorized HR Only
                      </p>
                      <p className="mt-0.5 text-slate-600">
                        Only legitimate corporate organizations, hospitals, and companies may register as Employers. Both a valid Official Email ID and 10-digit Mobile Number are mandatory. Candidate emails/mobile numbers cannot register as Employers.
                      </p>
                    </div>
                  </div>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {role === 'employer' && (
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="reg-emp-company"
                        className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                      >
                        Company Name *
                      </label>
                      <div className="relative flex items-center">
                        <Building2
                          className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                          aria-hidden="true"
                        />
                        <input
                          id="reg-emp-company"
                          type="text"
                          value={companyName}
                          onChange={(e) => setCompanyName(e.target.value)}
                          placeholder="Enter company or organization name"
                          className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#063B7A] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  {role === 'employer' && (
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="reg-emp-address"
                        className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                      >
                        Full Address *
                      </label>
                      <div className="relative">
                        <MapPin
                          className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none"
                          aria-hidden="true"
                        />
                        <textarea
                          id="reg-emp-address"
                          rows={2}
                          value={fullAddress}
                          onChange={(e) => setFullAddress(e.target.value)}
                          placeholder="Enter complete office address with city, state, and PIN code"
                          className="w-full pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#063B7A] focus:outline-none"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="reg-ea-email"
                      className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                    >
                      {role === 'employer' ? 'Email ID (Official) *' : 'Email Address *'}
                    </label>
                    <div className="relative flex items-center">
                      <Mail
                        className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="reg-ea-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setAlreadyRegisteredNotice('');
                        }}
                        placeholder="hr@company.com"
                        className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#063B7A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-ea-name"
                      className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                    >
                      {role === 'employer' ? 'Contact Person Name *' : 'Full Name *'}
                    </label>
                    <div className="relative flex items-center">
                      <User
                        className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="reg-ea-name"
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder={
                          role === 'employer' ? 'HR / Authorized contact person' : 'Enter full name'
                        }
                        className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#063B7A] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="reg-ea-phone"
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
                        id="reg-ea-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={18}
                        required
                        value={phone}
                        onChange={(e) => {
                          setPhone(normalizeMobileInput(e.target.value));
                          setAlreadyRegisteredNotice('');
                          setRoleConflictNotice(null);
                        }}
                        placeholder="10-digit contact mobile number"
                        className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#063B7A] focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-ea-password"
                      className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                    >
                      Password (Min 6 chars) *
                    </label>
                    <div className="relative flex items-center">
                      <Lock
                        className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="reg-ea-password"
                        type={showPassword ? 'text' : 'password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Create strong password"
                        className="w-full min-h-[46px] pl-10 pr-11 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#063B7A] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        className="absolute right-1 w-10 h-10 flex items-center justify-center text-slate-500 cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="reg-ea-pin"
                      className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                    >
                      {role === 'employer' ? '4-Digit Quick PIN (Optional)' : 'Create 4-Digit PIN *'}
                    </label>
                    <div className="relative flex items-center">
                      <input
                        id="reg-ea-pin"
                        type={showPin ? 'text' : 'password'}
                        inputMode="numeric"
                        maxLength={4}
                        value={pin}
                        onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="4-digit numeric PIN"
                        className="w-full min-h-[46px] pl-3.5 pr-11 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#063B7A] focus:outline-none tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin((p) => !p)}
                        className="absolute right-1 w-10 h-10 flex items-center justify-center text-slate-500 cursor-pointer"
                        aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                      >
                        {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {role === 'employer' && (
                    <div className="sm:col-span-2">
                      <label
                        htmlFor="reg-emp-requirements"
                        className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                      >
                        Current Requirements / Paste Job Description
                      </label>
                      <textarea
                        id="reg-emp-requirements"
                        rows={6}
                        value={currentRequirements}
                        onChange={(e) => setCurrentRequirements(e.target.value)}
                        placeholder="Paste your full job requirement here (Role, Experience, Location, Salary, Key Skills, Responsibilities). On submit, this job post comes directly to us."
                        className="w-full px-3.5 py-3 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#063B7A] focus:outline-none"
                      />
                    </div>
                  )}

                  {role === 'employer' && (
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-[#063B7A] mb-1.5">
                        Attach JD (Attach Job Description) — .pdf, .doc, .docx
                      </label>

                      {jdFile ? (
                        <div className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-[#0A8E43] bg-[#0A8E43]/8">
                          <div className="flex items-center gap-3 min-w-0">
                            <FileText className="w-5 h-5 text-[#0A8E43] shrink-0" aria-hidden="true" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-[#063B7A] truncate">
                                {jdFile.fileName}
                              </p>
                              <p className="text-xs text-slate-600 tabular-nums">
                                {(jdFile.sizeBytes / 1024).toFixed(0)} KB · Ready to send
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setJdFile(null);
                              if (jdInputRef.current) jdInputRef.current.value = '';
                            }}
                            className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-white cursor-pointer"
                            aria-label="Remove attached JD"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex flex-wrap items-center gap-3 px-4 py-3 rounded-xl border border-dashed border-slate-300 bg-slate-50">
                          <button
                            type="button"
                            onClick={() => jdInputRef.current?.click()}
                            className="min-h-[40px] px-4 py-2 rounded-xl bg-white hover:bg-slate-100 border border-[#063B7A]/30 text-[#063B7A] text-xs font-semibold inline-flex items-center gap-2 shadow-xs cursor-pointer"
                          >
                            <Upload className="w-4 h-4 text-[#0A8E43]" aria-hidden="true" />
                            <span>Choose File</span>
                          </button>
                          <span className="text-xs text-slate-500">
                            Upload .pdf, .doc, or .docx Job Description (Max 10 MB)
                          </span>
                        </div>
                      )}

                      <input
                        ref={jdInputRef}
                        id="reg-emp-jd-upload"
                        type="file"
                        accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        onChange={handleJdFileChange}
                        className="sr-only"
                      />
                    </div>
                  )}
                </div>

                {role === 'employer' && (
                  <label className="flex items-start gap-2.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={employerAttested}
                      onChange={(e) => setEmployerAttested(e.target.checked)}
                      className="mt-0.5 w-4 h-4 accent-[#0A8E43] cursor-pointer"
                    />
                    <span>
                      I confirm I am an authorized HR or company representative registering a verified corporate hiring organization (not a candidate profile).
                    </span>
                  </label>
                )}

                {roleConflictNotice && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-2.5">
                    <p className="text-xs sm:text-sm font-semibold text-red-700">
                      {roleConflictNotice.message}
                    </p>
                    <button
                      type="button"
                      onClick={() => onGoToLogin(roleConflictNotice.existingRole)}
                      className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl bg-[#063B7A] hover:bg-[#042A58] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                    >
                      Go to{' '}
                      {roleConflictNotice.existingRole === 'candidate'
                        ? 'Candidate'
                        : roleConflictNotice.existingRole === 'employer'
                          ? 'Employer'
                          : 'Admin'}{' '}
                      Login →
                    </button>
                  </div>
                )}

                {alreadyRegisteredNotice && !roleConflictNotice && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2.5">
                    <p className="text-xs sm:text-sm font-semibold text-slate-800">
                      {alreadyRegisteredNotice}
                    </p>
                    <button
                      type="button"
                      onClick={() => onGoToLogin(role)}
                      className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0A8E43] hover:bg-[#087537] text-white text-sm font-semibold shadow-sm cursor-pointer"
                    >
                      Login Now — Account Already Exists
                    </button>
                  </div>
                )}

                {submitError && !alreadyRegisteredNotice && !roleConflictNotice && (
                  <p
                    className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3"
                    role="alert"
                  >
                    {submitError}
                  </p>
                )}

                <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl bg-[#0A8E43] hover:bg-[#087537] disabled:opacity-60 text-white font-bold text-sm shadow-sm cursor-pointer transition-colors"
                  >
                    {isSubmitting
                      ? 'Creating Account...'
                      : role === 'employer'
                        ? 'Register Employer Account'
                        : 'Register Admin Account'}
                  </button>
                  <p className="text-sm text-slate-600">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => onGoToLogin(role)}
                      className="font-semibold text-[#063B7A] hover:text-[#0A8E43] underline cursor-pointer"
                    >
                      {role === 'employer' ? 'Employer Login' : 'Admin Login'}
                    </button>
                  </p>
                </div>
              </form>
            ) : (
              /* JOB SEEKER STREAMLINED WORLD-CLASS REGISTRATION */
              <form onSubmit={handleCandidateSubmit} className="space-y-5" noValidate>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="cand-name"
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
                        id="cand-name"
                        type="text"
                        required
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Enter your full name"
                        className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0A8E43] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Mobile Number */}
                  <div>
                    <label
                      htmlFor="cand-phone"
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
                        id="cand-phone"
                        type="tel"
                        inputMode="numeric"
                        maxLength={18}
                        required
                        value={phone}
                        onChange={(e) => {
                          setPhone(normalizeMobileInput(e.target.value));
                          setAlreadyRegisteredNotice('');
                        }}
                        placeholder="10-digit mobile number"
                        className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0A8E43] focus:outline-none tabular-nums"
                      />
                    </div>
                  </div>

                  {/* Email ID */}
                  <div>
                    <label
                      htmlFor="cand-email"
                      className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                    >
                      Email ID *
                    </label>
                    <div className="relative flex items-center">
                      <Mail
                        className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="cand-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          setAlreadyRegisteredNotice('');
                        }}
                        placeholder="you@example.com"
                        className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0A8E43] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* City */}
                  <div>
                    <label
                      htmlFor="cand-city"
                      className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                    >
                      Current City
                    </label>
                    <div className="relative flex items-center">
                      <MapPin
                        className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="cand-city"
                        type="text"
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        placeholder="e.g. Jaipur, Delhi, Mumbai"
                        className="w-full min-h-[46px] pl-10 pr-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0A8E43] focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Experience */}
                  <div>
                    <label
                      htmlFor="cand-exp"
                      className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                    >
                      Total Experience
                    </label>
                    <select
                      id="cand-exp"
                      value={experience}
                      onChange={(e) => setExperience(e.target.value)}
                      className="w-full min-h-[46px] px-3.5 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0A8E43] focus:outline-none cursor-pointer"
                    >
                      {CANDIDATE_EXPERIENCE_OPTIONS.map((exp) => (
                        <option key={exp} value={exp}>
                          {exp === 'Fresher' ? 'Fresher (0 Years)' : `${exp} Years`}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Quick 4-digit PIN */}
                  <div>
                    <label
                      htmlFor="cand-pin"
                      className="block text-xs font-semibold text-[#063B7A] mb-1.5"
                    >
                      4-Digit Quick PIN (Optional)
                    </label>
                    <div className="relative flex items-center">
                      <input
                        id="cand-pin"
                        type={showPin ? 'text' : 'password'}
                        inputMode="numeric"
                        maxLength={4}
                        value={pin}
                        onChange={(e) => setPin(e.target.value.replace(/\D/g, '').slice(0, 4))}
                        placeholder="Optional 4-digit PIN"
                        className="w-full min-h-[46px] pl-3.5 pr-11 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0A8E43] focus:outline-none tabular-nums"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPin((p) => !p)}
                        className="absolute right-1 w-10 h-10 flex items-center justify-center text-slate-500 cursor-pointer"
                        aria-label={showPin ? 'Hide PIN' : 'Show PIN'}
                      >
                        {showPin ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>

                  {/* Password */}
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <label
                        htmlFor="cand-password"
                        className="text-xs font-semibold text-[#063B7A]"
                      >
                        Create Password (Min 6 chars) *
                      </label>
                      {password && (
                        <span className={`text-[11px] font-bold ${passwordStrength.textClass}`}>
                          Strength: {passwordStrength.label}
                        </span>
                      )}
                    </div>
                    <div className="relative flex items-center">
                      <Lock
                        className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="cand-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Minimum 6 characters"
                        className="w-full min-h-[46px] pl-10 pr-11 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:border-[#0A8E43] focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((p) => !p)}
                        className="absolute right-1 w-10 h-10 flex items-center justify-center text-slate-500 cursor-pointer"
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {password && (
                      <div className="mt-1.5 h-1.5 w-full bg-slate-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full transition-all ${passwordStrength.barClass}`}
                          style={{ width: `${(passwordStrength.score / 4) * 100}%` }}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Upload Resume */}
                <div>
                  <label className="block text-xs font-semibold text-[#063B7A] mb-1.5">
                    Upload Resume (PDF, DOC, DOCX — Max 10 MB) *
                  </label>

                  {resumeFile ? (
                    <div className="flex items-center justify-between gap-3 px-4 py-3.5 rounded-xl border border-[#0A8E43] bg-[#0A8E43]/8">
                      <div className="flex items-center gap-3 min-w-0">
                        <FileText className="w-5 h-5 text-[#0A8E43] shrink-0" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#063B7A] truncate">
                            {resumeFile.fileName}
                          </p>
                          <p className="text-xs text-slate-600 tabular-nums">
                            {(resumeFile.sizeBytes / 1024).toFixed(0)} KB · Ready to upload
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setResumeFile(null);
                          if (resumeInputRef.current) resumeInputRef.current.value = '';
                        }}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-white cursor-pointer"
                        aria-label="Remove uploaded resume"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <label
                      htmlFor="cand-resume-upload"
                      onDragOver={(e) => {
                        e.preventDefault();
                        setIsDraggingFile(true);
                      }}
                      onDragLeave={() => setIsDraggingFile(false)}
                      onDrop={handleDropResume}
                      className={`flex flex-col items-center justify-center gap-2 px-4 py-6 rounded-xl border-2 border-dashed text-center transition-colors cursor-pointer ${
                        isDraggingFile
                          ? 'border-[#0A8E43] bg-[#0A8E43]/8'
                          : 'border-slate-300 bg-slate-50 hover:border-[#0A8E43] hover:bg-white'
                      }`}
                    >
                      <Upload className="w-6 h-6 text-[#0A8E43]" aria-hidden="true" />
                      <span className="text-sm font-semibold text-[#063B7A]">
                        Click or Drag &amp; Drop Resume (PDF, DOC, DOCX)
                      </span>
                      <span className="text-xs text-slate-500">Maximum file size: 10 MB</span>
                    </label>
                  )}

                  <input
                    ref={resumeInputRef}
                    id="cand-resume-upload"
                    type="file"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={handleResumeFileChange}
                    className="sr-only"
                  />

                  {!resumeFile && onGoToBuildResume && (
                    <div className="mt-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl bg-[#063B7A]/6 border border-[#063B7A]/20 px-4 py-3">
                      <p className="text-xs font-medium text-slate-700">
                        Don&apos;t have a resume file ready? Build your professional PDF resume in 2 minutes and submit.
                      </p>
                      <button
                        type="button"
                        onClick={onGoToBuildResume}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#063B7A] hover:bg-[#042A58] text-white text-xs font-bold inline-flex items-center gap-1.5 shrink-0 cursor-pointer"
                      >
                        <span>Build Your Resume &amp; Submit</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Inline Terms & 100% Free Commitment */}
                <label className="flex items-start gap-2.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl p-3.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={termsAccepted}
                    onChange={(e) => setTermsAccepted(e.target.checked)}
                    className="mt-0.5 w-4 h-4 accent-[#0A8E43] cursor-pointer"
                  />
                  <span>
                    I confirm all details provided are accurate and agree to the{' '}
                    <a
                      href="#job-seeker-terms"
                      onClick={(e) => e.stopPropagation()}
                      className="font-semibold text-[#063B7A] hover:text-[#0A8E43] underline"
                    >
                      Terms &amp; Conditions
                    </a>{' '}
                    of Vardhman Consultancy Services.{' '}
                    <strong className="text-[#0A8E43]">100% Free for Job Seekers.</strong>
                  </span>
                </label>

                {roleConflictNotice && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 space-y-2.5">
                    <p className="text-xs sm:text-sm font-semibold text-red-700">
                      {roleConflictNotice.message}
                    </p>
                    <button
                      type="button"
                      onClick={() => onGoToLogin(roleConflictNotice.existingRole)}
                      className="w-full sm:w-auto min-h-[42px] px-4 py-2 rounded-xl bg-[#063B7A] hover:bg-[#042A58] text-white text-xs sm:text-sm font-semibold cursor-pointer"
                    >
                      Go to{' '}
                      {roleConflictNotice.existingRole === 'employer'
                        ? 'Employer'
                        : roleConflictNotice.existingRole === 'admin'
                          ? 'Admin'
                          : 'Candidate'}{' '}
                      Login →
                    </button>
                  </div>
                )}

                {alreadyRegisteredNotice && !roleConflictNotice && (
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 space-y-2.5">
                    <p className="text-xs sm:text-sm font-semibold text-slate-800">
                      {alreadyRegisteredNotice}
                    </p>
                    <button
                      type="button"
                      onClick={() => onGoToLogin('candidate')}
                      className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#0A8E43] hover:bg-[#087537] text-white text-sm font-semibold shadow-sm cursor-pointer"
                    >
                      Login Now — Account Already Exists
                    </button>
                  </div>
                )}

                {submitError && !alreadyRegisteredNotice && !roleConflictNotice && (
                  <div
                    className="text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 space-y-2"
                    role="alert"
                  >
                    <p>{submitError}</p>
                    {!resumeFile && onGoToBuildResume && (
                      <button
                        type="button"
                        onClick={onGoToBuildResume}
                        className="min-h-[38px] px-3.5 py-1.5 rounded-lg bg-[#063B7A] hover:bg-[#042A58] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Build Your Resume &amp; Submit</span>
                        <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                )}

                <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl bg-[#0A8E43] hover:bg-[#087537] disabled:opacity-60 text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-sm cursor-pointer transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>
                      {isSubmitting ? 'Creating Account...' : 'Register & Create Account'}
                    </span>
                  </button>

                  <p className="text-sm text-slate-600">
                    Already registered?{' '}
                    <button
                      type="button"
                      onClick={() => onGoToLogin('candidate')}
                      className="font-semibold text-[#063B7A] hover:text-[#0A8E43] underline cursor-pointer"
                    >
                      Candidate Login
                    </button>
                  </p>
                </div>
              </form>
            )}
            </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
