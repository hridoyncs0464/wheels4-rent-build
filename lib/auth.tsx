"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from "firebase/auth";
import { auth, googleProvider } from "@/lib/firebase";
import { createUserProfile, getUserProfile } from "@/lib/firestore";
import type { UserProfile } from "@/lib/types";

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  loading: boolean;
  profileMissing: boolean;
  suspended: boolean;
  refreshProfile: () => Promise<UserProfile | null>;
  recoverMissingProfile: (input: {
    fullName: string;
    phone: string;
    role: "owner" | "renter";
  }) => Promise<UserProfile>;
  signOutUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshProfile = useCallback(async (): Promise<UserProfile | null> => {
    const current = auth.currentUser;
    if (!current) {
      setProfile(null);
      return null;
    }
    const loaded = await getUserProfile(current.uid);
    setProfile(loaded);
    return loaded;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user) {
        setProfile(null);
        setLoading(false);
        return;
      }

      try {
        const loaded = await getUserProfile(user.uid);
        setProfile(loaded);
      } catch {
        setProfile(null);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const recoverMissingProfile = useCallback(
    async (input: {
      fullName: string;
      phone: string;
      role: "owner" | "renter";
    }): Promise<UserProfile> => {
      const current = auth.currentUser;
      if (!current || !current.email) {
        throw new Error("No authenticated user session found.");
      }
      const created = await createUserProfile({
        uid: current.uid,
        fullName: input.fullName,
        email: current.email,
        phone: input.phone,
        role: input.role,
        photoURL: current.photoURL ?? "",
      });
      setProfile(created);
      return created;
    },
    [],
  );

  const signOutUser = useCallback(async () => {
    await signOut(auth);
    setProfile(null);
  }, []);

  const profileMissing = Boolean(!loading && firebaseUser && !profile);
  const suspended = Boolean(profile && profile.status === "suspended");

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        loading,
        profileMissing,
        suspended,
        refreshProfile,
        recoverMissingProfile,
        signOutUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside <AuthProvider>.");
  }
  return ctx;
}

export async function registerWithEmailAndRole(input: {
  fullName: string;
  email: string;
  phone: string;
  password: string;
  role: "owner" | "renter";
}): Promise<{ user: User; profile: UserProfile }> {
  const credential = await createUserWithEmailAndPassword(
    auth,
    input.email.trim(),
    input.password,
  );

  await updateProfile(credential.user, {
    displayName: input.fullName.trim(),
  });

  const profile = await createUserProfile({
    uid: credential.user.uid,
    fullName: input.fullName.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    role: input.role,
    photoURL: credential.user.photoURL ?? "",
    skipExistingCheck: true,
  });

  return { user: credential.user, profile };
}

export async function loginWithEmail(
  email: string,
  password: string,
): Promise<{ user: User; profile: UserProfile | null }> {
  const credential = await signInWithEmailAndPassword(
    auth,
    email.trim(),
    password,
  );
  const profile = await getUserProfile(credential.user.uid);
  return { user: credential.user, profile };
}

export async function loginWithGoogle(): Promise<{
  user: User;
  profile: UserProfile | null;
}> {
  const credential = await signInWithPopup(auth, googleProvider);
  const profile = await getUserProfile(credential.user.uid);
  return { user: credential.user, profile };
}

export function sendResetEmail(email: string): Promise<void> {
  return sendPasswordResetEmail(auth, email.trim());
}
