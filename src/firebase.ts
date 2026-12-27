import { FirebaseApp, initializeApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  isSignInWithEmailLink,
  sendSignInLinkToEmail,
  signInWithEmailLink,
  signInWithPopup,
  User,
} from 'firebase/auth';
import {
  doc,
  Firestore,
  getDocFromServer,
  getFirestore,
  initializeFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore';
import { FirebaseStorage, getStorage } from 'firebase/storage';
import firebaseConfig from '../firebase-applet-config.json';

function createPersistentFirestore(firebaseApp: FirebaseApp, databaseId: string): Firestore {
  try {
    return initializeFirestore(
      firebaseApp,
      {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      },
      databaseId
    );
  } catch {
    return getFirestore(firebaseApp, databaseId);
  }
}

const app = initializeApp(firebaseConfig);
export const db = createPersistentFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('email');
googleProvider.addScope('profile');
googleProvider.setCustomParameters({ prompt: 'select_account' });

export const OAUTH_CONSENT_CONFIG = {
  appName: 'JobsNia.com — Vardhman Consultancy Services',
  shortName: 'JobsNia.com',
  supportEmail: 'info@vardhmanconsultancy.com',
  homepageUrl: 'https://www.jobsnia.com/',
  privacyPolicyPath: '/privacy-policy',
  termsPath: '/job-seeker-terms',
  requestedScopes: ['email', 'profile'] as const,
  disclosureSummary:
    'Uses minimal Google OAuth access (Name, Email & Photo only). We never access Gmail, Drive, or Contacts.',
};

export const sharedFirebaseConfig = {
  projectId: 'gen-lang-client-0995205990',
  appId: '1:79800413779:web:5d82fb76aa674b7f04e0a6',
  apiKey: 'AIzaSyBVrqMN8Ia5sgKzsQMOhEHjd0PGdn_HW5g',
  authDomain: 'gen-lang-client-0995205990.firebaseapp.com',
  firestoreDatabaseId: 'ai-studio-remixremixvardhm-67eea69c-5947-4aa9-960a-36c84f86e3c5',
  storageBucket: 'gen-lang-client-0995205990.firebasestorage.app',
  messagingSenderId: '79800413779',
};

// Both Primary DB and Shared DB belong to the same Firebase project (gen-lang-client-0995205990).
// Bind sharedDb to the same authenticated `app` instance so request.auth carries the signed-in Admin Google token.
export const sharedDb = createPersistentFirestore(
  app,
  sharedFirebaseConfig.firestoreDatabaseId
);

export const storage: FirebaseStorage | null = (() => {
  try {
    return getStorage(app, `gs://${sharedFirebaseConfig.storageBucket}`);
  } catch {
    return null;
  }
})();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(): Promise<void> {
  try {
    await getDocFromServer(doc(sharedDb, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Portal database connection unavailable.');
    }
  }
}

void testConnection();

export async function ensureVerifiedGoogleUser(): Promise<User> {
  if (auth.currentUser && auth.currentUser.emailVerified) {
    return auth.currentUser;
  }
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function getFreshIdToken(forceRefresh = false): Promise<string | null> {
  const user = auth.currentUser;
  if (!user) return null;
  try {
    return await user.getIdToken(forceRefresh);
  } catch {
    return null;
  }
}

const EMAIL_LINK_PENDING_KEY = 'vcs_email_link_pending_v1';

export interface PendingEmailLinkContext {
  email: string;
  role: 'candidate' | 'employer' | 'admin';
  requestedAt: string;
}

export function getPendingEmailSignInContext(): PendingEmailLinkContext | null {
  try {
    const raw = window.localStorage.getItem(EMAIL_LINK_PENDING_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PendingEmailLinkContext>;
    if (!parsed || typeof parsed.email !== 'string') return null;
    const role =
      parsed.role === 'employer' || parsed.role === 'admin' ? parsed.role : 'candidate';
    return {
      email: parsed.email.trim().toLowerCase(),
      role,
      requestedAt: String(parsed.requestedAt || ''),
    };
  } catch {
    return null;
  }
}

export function clearPendingEmailSignInContext(): void {
  try {
    window.localStorage.removeItem(EMAIL_LINK_PENDING_KEY);
  } catch {
    // ignore
  }
}

export function isFirebaseEmailSignInLink(href?: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return isSignInWithEmailLink(auth, href || window.location.href);
  } catch {
    return false;
  }
}

export async function sendPasswordlessEmailSignInLink(
  email: string,
  role: 'candidate' | 'employer' | 'admin' = 'candidate'
): Promise<void> {
  const cleanEmail = String(email || '').trim().toLowerCase();
  const origin =
    typeof window !== 'undefined' ? window.location.origin : 'https://www.jobsnia.com';
  const redirectUrl = `${origin}/?emailSignIn=1&portalRole=${encodeURIComponent(role)}#login`;

  await sendSignInLinkToEmail(auth, cleanEmail, {
    url: redirectUrl,
    handleCodeInApp: true,
  });

  try {
    const context: PendingEmailLinkContext = {
      email: cleanEmail,
      role,
      requestedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(EMAIL_LINK_PENDING_KEY, JSON.stringify(context));
  } catch {
    // ignore storage errors
  }
}

export async function completeFirebaseEmailLinkSignIn(
  emailOverride?: string
): Promise<{
  user: User;
  role: 'candidate' | 'employer' | 'admin';
}> {
  const pending = getPendingEmailSignInContext();
  const params = new URLSearchParams(
    typeof window !== 'undefined' ? window.location.search : ''
  );
  const roleParam = params.get('portalRole');
  const resolvedRole: 'candidate' | 'employer' | 'admin' =
    roleParam === 'employer' || roleParam === 'admin'
      ? roleParam
      : pending?.role || 'candidate';

  const cleanEmail = String(emailOverride || pending?.email || '').trim().toLowerCase();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('EMAIL_CONFIRMATION_REQUIRED');
  }

  const cred = await signInWithEmailLink(auth, cleanEmail, window.location.href);
  clearPendingEmailSignInContext();
  return { user: cred.user, role: resolvedRole };
}
