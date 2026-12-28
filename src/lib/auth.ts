import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  type User,
} from 'firebase/auth';
import { auth } from './firebase';
import { normalizeEmail } from '../utils/validation';

export function mapAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code: unknown }).code)
      : '';

  switch (code) {
    case 'auth/email-already-in-use':
      return 'An account already exists for this email address. Please sign in instead.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/weak-password':
      return 'This password is too weak. Please use at least 8 characters.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Invalid email address or password. Please check your details and try again.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes before trying again.';
    case 'auth/network-request-failed':
      return 'Network unavailable. Check your internet connection and try again.';
    case 'auth/user-disabled':
      return 'This account has been disabled. Please contact the project administrator.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console. Enable it under Authentication > Sign-in method.';
    case 'auth/configuration-not-found':
      return 'Firebase Authentication is not configured yet for this project. Open Firebase Console > Authentication and click Get started.';
    case 'auth/requires-recent-login':
      return 'Please sign out and sign in again to complete this action.';
    default:
      return 'Authentication could not be completed right now. Please try again.';
  }
}

export async function registerWithEmailPassword(
  rawEmail: string,
  password: string,
  displayName: string
): Promise<{ user: User; verificationSent: boolean; verificationError: string | null }> {
  if (!auth) {
    throw new Error('Firebase Authentication is not configured.');
  }
  const email = normalizeEmail(rawEmail);
  await setPersistence(auth, browserLocalPersistence);
  const credential = await createUserWithEmailAndPassword(auth, email, password);

  const trimmedName = displayName.trim().slice(0, 120);
  if (trimmedName) {
    await updateProfile(credential.user, { displayName: trimmedName }).catch(() => {
      // Non-blocking profile display name update
    });
  }

  let verificationSent = false;
  let verificationError: string | null = null;
  try {
    await sendEmailVerification(credential.user);
    verificationSent = true;
  } catch {
    verificationError =
      'Your account was created, but the verification email could not be sent right now. You can resend it from your workspace banner or Settings.';
  }

  return { user: credential.user, verificationSent, verificationError };
}

export async function signInWithEmail(rawEmail: string, password: string): Promise<User> {
  if (!auth) {
    throw new Error('Firebase Authentication is not configured.');
  }
  const email = normalizeEmail(rawEmail);
  await setPersistence(auth, browserLocalPersistence);
  const credential = await signInWithEmailAndPassword(auth, email, password);
  return credential.user;
}

export async function requestPasswordReset(rawEmail: string): Promise<void> {
  if (!auth) {
    throw new Error('Firebase Authentication is not configured.');
  }
  const email = normalizeEmail(rawEmail);
  await sendPasswordResetEmail(auth, email);
}

export async function resendVerificationForCurrentUser(): Promise<void> {
  if (!auth?.currentUser) {
    throw new Error('No signed-in user.');
  }
  await sendEmailVerification(auth.currentUser);
}

export async function refreshAuthUser(): Promise<User | null> {
  if (!auth?.currentUser) return null;
  await auth.currentUser.reload();
  return auth.currentUser;
}

export async function signOutUser(): Promise<void> {
  if (!auth) return;
  await signOut(auth);
}
