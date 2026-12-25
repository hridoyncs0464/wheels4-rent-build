"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleUserRound, Lock, Mail, Phone, UserRound } from "lucide-react";
import { PasswordField, TextField } from "@/components/auth-fields";
import {
  loginWithEmail,
  loginWithGoogle,
  sendResetEmail,
  useAuth,
} from "@/lib/auth";
import { getAuthErrorMessage } from "@/lib/firebase";
import { getDashboardPathForRole } from "@/lib/roles";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  email?: string;
  password?: string;
}

export function SignInForm() {
  const router = useRouter();
  const { refreshProfile, recoverMissingProfile, signOutUser } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const [isError, setIsError] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Account recovery state if Firebase Auth succeeds but Firestore users/{uid} is missing.
  const [needsRecovery, setNeedsRecovery] = useState(false);
  const [recoveryName, setRecoveryName] = useState("");
  const [recoveryPhone, setRecoveryPhone] = useState("");
  const [recoveryRole, setRecoveryRole] = useState<"owner" | "renter">("renter");

  function validate(): FieldErrors {
    const next: FieldErrors = {};
    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      next.email = "Enter a valid email like name@example.com.";
    }
    if (!password) next.password = "Enter your password.";
    return next;
  }

  async function handlePostAuth(
    profile: Awaited<ReturnType<typeof loginWithEmail>>["profile"],
    fallbackName?: string | null,
  ) {
    if (!profile) {
      setRecoveryName(fallbackName ?? "");
      setNeedsRecovery(true);
      setIsError(false);
      setNotice(
        "Your authentication succeeded, but your profile record was missing. Complete your profile below to continue.",
      );
      return;
    }

    if (profile.status === "suspended") {
      await signOutUser();
      setIsError(true);
      setNotice("Your account is suspended. Please contact Wheels4Rent support.");
      return;
    }

    await refreshProfile();
    router.push(getDashboardPathForRole(profile.role));
  }

  async function handleGoogleSignIn() {
    setNotice("");
    setIsError(false);
    setIsGoogleLoading(true);
    try {
      const { user, profile } = await loginWithGoogle();
      await handlePostAuth(profile, user.displayName);
    } catch (error) {
      setIsError(true);
      setNotice(getAuthErrorMessage(error));
    } finally {
      setIsGoogleLoading(false);
    }
  }

  async function handleForgotPassword() {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setIsError(true);
      setNotice("Enter your email address above first, then click Forgot?.");
      document.getElementById("signin-email")?.focus();
      return;
    }
    try {
      await sendResetEmail(trimmedEmail);
      setIsError(false);
      setNotice(`Password reset link sent to ${trimmedEmail}.`);
    } catch (error) {
      setIsError(true);
      setNotice(getAuthErrorMessage(error));
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setNotice("");
    setIsError(false);

    if (next.email) {
      document.getElementById("signin-email")?.focus();
      return;
    }
    if (next.password) {
      document.getElementById("signin-password")?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const { user, profile } = await loginWithEmail(email.trim(), password);
      await handlePostAuth(profile, user.displayName);
    } catch (error) {
      setIsError(true);
      setNotice(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleRecoverySubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (recoveryName.trim().length < 2 || recoveryPhone.trim().length < 8) {
      setIsError(true);
      setNotice("Enter your full name and phone number to complete your profile.");
      return;
    }
    setIsSubmitting(true);
    try {
      const created = await recoverMissingProfile({
        fullName: recoveryName.trim(),
        phone: recoveryPhone.trim(),
        role: recoveryRole,
      });
      router.push(getDashboardPathForRole(created.role));
    } catch (error) {
      setIsError(true);
      setNotice(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  if (needsRecovery) {
    return (
      <div className="flex flex-col gap-4 rounded-card bg-card p-5 shadow-card sm:p-6">
        <header className="flex flex-col gap-1">
          <h1 className="font-display text-headline-lg font-bold text-navy">
            Complete your profile
          </h1>
          <p className="text-pretty text-body-sm text-muted">
            Confirm your details and account role to finish setting up your profile.
          </p>
        </header>

        {notice ? (
          <p
            role="status"
            className={
              isError
                ? "rounded-field bg-error-container px-3 py-2 text-body-sm text-on-error-container"
                : "rounded-field bg-navy-soft px-3 py-2 text-body-sm text-navy"
            }
          >
            {notice}
          </p>
        ) : null}

        <form onSubmit={handleRecoverySubmit} className="flex flex-col gap-3">
          <TextField
            id="recovery-name"
            name="fullName"
            type="text"
            label="Full name"
            icon={UserRound}
            value={recoveryName}
            onChange={(e) => setRecoveryName(e.target.value)}
            placeholder="Your full name"
          />
          <TextField
            id="recovery-phone"
            name="phone"
            type="tel"
            label="Phone number"
            icon={Phone}
            value={recoveryPhone}
            onChange={(e) => setRecoveryPhone(e.target.value)}
            placeholder="01711-000000"
          />
          <div className="flex flex-col gap-1">
            <span className="text-label-sm font-medium text-navy">Select role</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setRecoveryRole("renter")}
                className={`rounded-field border px-3 py-2 text-label-sm font-semibold ${
                  recoveryRole === "renter"
                    ? "border-navy bg-lime text-on-lime"
                    : "border-border-subtle bg-page text-navy"
                }`}
              >
                Renter
              </button>
              <button
                type="button"
                onClick={() => setRecoveryRole("owner")}
                className={`rounded-field border px-3 py-2 text-label-sm font-semibold ${
                  recoveryRole === "owner"
                    ? "border-navy bg-lime text-on-lime"
                    : "border-border-subtle bg-page text-navy"
                }`}
              >
                Vehicle Owner
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-1 w-full rounded-full bg-lime px-6 py-3 text-label-lg font-semibold text-on-lime transition-colors hover:bg-lime-hover disabled:opacity-60"
          >
            {isSubmitting ? "Saving profile..." : "Save & continue"}
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-4 rounded-card bg-card p-5 shadow-card sm:p-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-headline-lg font-bold text-navy">Welcome back</h1>
        <p className="text-pretty text-body-sm text-muted">
          Sign in to access your Renter, Owner, or Admin dashboard.
        </p>
      </header>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isGoogleLoading || isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-border-subtle bg-page px-3 py-3 text-label-lg font-semibold text-navy transition-colors duration-150 hover:bg-lime-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
      >
        <CircleUserRound className="size-5" aria-hidden="true" />
        {isGoogleLoading ? "Connecting to Google..." : "Continue with Google"}
      </button>

      <div className="flex items-center gap-2" aria-hidden="true">
        <span className="h-px flex-1 bg-border-subtle" />
        <span className="text-label-sm font-medium text-muted">or with email</span>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>

      {notice ? (
        <p
          role="status"
          className={
            isError
              ? "rounded-field bg-error-container px-3 py-2 text-body-sm text-on-error-container"
              : "rounded-field bg-navy-soft px-3 py-2 text-body-sm text-navy"
          }
        >
          {notice}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <TextField
          id="signin-email"
          name="email"
          type="email"
          label="Email address"
          icon={Mail}
          autoComplete="email"
          placeholder="tariq@wheels4rent.bd"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
          }}
          error={errors.email}
        />

        <PasswordField
          id="signin-password"
          name="password"
          label="Password"
          icon={Lock}
          autoComplete="current-password"
          placeholder="Enter your password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
          }}
          error={errors.password}
          labelAccessory={
            <button
              type="button"
              onClick={handleForgotPassword}
              className="rounded-sm text-label-sm font-medium text-navy underline underline-offset-4 transition-colors hover:text-navy-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card"
            >
              Forgot?
            </button>
          }
        />

        <button
          type="submit"
          disabled={isSubmitting || isGoogleLoading}
          className="mt-1 w-full rounded-full bg-lime px-6 py-3 text-label-lg font-semibold text-on-lime transition-colors duration-150 hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="text-center text-body-sm text-muted">
        New to Wheels4Rent?{" "}
        <Link
          href="/signup"
          className="rounded-sm font-medium text-navy underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          Create an account
        </Link>
      </p>
    </div>
  );
}
