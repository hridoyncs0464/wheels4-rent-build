import { getApp, getApps, initializeApp } from "firebase/app";
import {
  browserLocalPersistence,
  getAuth,
  GoogleAuthProvider,
  setPersistence,
} from "firebase/auth";
import {
  getFirestore,
  initializeFirestore,
  type Firestore,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey:
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY ??
    "AIzaSyBhsNCORZPnrNSfhr0rp1-tY4l_88b5r68",
  authDomain:
    process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ??
    "wheels4-rent-build.firebaseapp.com",
  projectId:
    process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ?? "wheels4-rent-build",
  storageBucket:
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET ??
    "wheels4-rent-build.firebasestorage.app",
  messagingSenderId:
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID ?? "181225167574",
  appId:
    process.env.NEXT_PUBLIC_FIREBASE_APP_ID ??
    "1:181225167574:web:edc96fd9cfa23b10514777",
};

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);
const auth = getAuth(app);

let db: Firestore;
try {
  db = initializeFirestore(app, {
    experimentalAutoDetectLongPolling: true,
  });
} catch {
  db = getFirestore(app);
}

const storage = getStorage(app);

if (typeof window !== "undefined") {
  void setPersistence(auth, browserLocalPersistence).catch(() => {});
}

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: "select_account" });

export function getAuthErrorMessage(error: unknown): string {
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
      return "This domain is not authorized for Google Sign-In in Firebase Console → Authentication → Settings → Authorized domains.";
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
    case "permission-denied":
      return "Firestore permission denied. Deploy firestore.rules or check your account permissions.";
    case "unavailable":
      return "Cannot reach Cloud Firestore. Make sure Firestore Database is created in Firebase Console (wheels4-rent-build) and check your internet connection.";
    default:
      if (error instanceof Error && error.message) {
        if (error.message.toLowerCase().includes("client is offline")) {
          return "Cannot reach Cloud Firestore (client is offline). Make sure Firestore Database is created in Firebase Console for project wheels4-rent-build and that no ad-blocker/firewall is blocking firestore.googleapis.com.";
        }
        return error.message;
      }
      return "Unable to authenticate right now. Please try again.";
  }
}

export { app, auth, db, storage, googleProvider };
