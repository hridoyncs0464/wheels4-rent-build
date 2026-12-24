// Import the functions you need from the SDKs you need
import { getApp, getApps, initializeApp } from "firebase/app";
import {
  createUserWithEmailAndPassword,
  getAuth,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  type User,
  type UserCredential,
} from "firebase/auth";

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBhsNCORZPnrNSfhr0rp1-tY4l_88b5r68",
  authDomain: "wheels4-rent-build.firebaseapp.com",
  projectId: "wheels4-rent-build",
  storageBucket: "wheels4-rent-build.firebasestorage.app",
  messagingSenderId: "181225167574",
  appId: "1:181225167574:web:edc96fd9cfa23b10514777",
};

// Initialize Firebase
const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

/**
 * Opens the Google Sign-In popup and returns the resulting Firebase UserCredential.
 */
export function signInWithGoogle(): Promise<UserCredential> {
  return signInWithPopup(auth, googleProvider);
}

/**
 * Signs in an existing user with email and password via Firebase Auth.
 */
export function signInWithEmail(
  email: string,
  password: string,
): Promise<UserCredential> {
  return signInWithEmailAndPassword(auth, email, password);
}

/**
 * Creates a new user account with email and password, and sets their displayName.
 */
export async function signUpWithEmail(
  name: string,
  email: string,
  password: string,
): Promise<UserCredential> {
  const credential = await createUserWithEmailAndPassword(auth, email, password);
  if (name.trim()) {
    await updateProfile(credential.user, { displayName: name.trim() });
  }
  return credential;
}

/**
 * Sends a Firebase password reset email.
 */
export function resetPassword(email: string): Promise<void> {
  return sendPasswordResetEmail(auth, email);
}

/**
 * Syncs an authenticated Firebase user to the MongoDB backend (best-effort).
 */
export async function syncUserToBackend(
  user: User,
  extra?: { name?: string; phone?: string; provider?: string },
): Promise<void> {
  if (!user.email) return;
  try {
    await fetch("/api/users/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        uid: user.uid,
        email: user.email,
        name: extra?.name ?? user.displayName ?? undefined,
        phone: extra?.phone ?? user.phoneNumber ?? undefined,
        photoURL: user.photoURL ?? undefined,
        provider:
          extra?.provider ?? user.providerData[0]?.providerId ?? "firebase",
      }),
    });
  } catch {
    // Keep auth flow resilient if backend DB is not connected yet.
  }
}

/**
 * Maps Firebase Auth errors to user-facing messages.
 */
export function getGoogleAuthErrorMessage(error: unknown): string {
  const code =
    typeof error === "object" && error !== null && "code" in error
      ? String((error as { code: unknown }).code)
      : "";

  switch (code) {
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "Google sign-in was cancelled. Try again or continue with your email.";
    case "auth/popup-blocked":
      return "Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.";
    case "auth/unauthorized-domain":
      return "This domain is not authorized for Google Sign-In. Add it in Firebase Console → Authentication → Settings → Authorized domains.";
    case "auth/operation-not-allowed":
      return "This sign-in method is not enabled in Firebase Console → Authentication → Sign-in method.";
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Invalid email or password. Please check your credentials and try again.";
    case "auth/email-already-in-use":
      return "An account with this email already exists. Try signing in instead.";
    case "auth/weak-password":
      return "Password is too weak. Use at least 8 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/network-request-failed":
      return "Network error while connecting to Firebase. Check your connection and try again.";
    default:
      return "Unable to authenticate right now. Please try again.";
  }
}

export { app, auth, googleProvider };
