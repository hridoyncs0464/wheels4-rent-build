"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleUserRound, Lock, Mail } from "lucide-react";
import { PasswordField, TextField } from "@/components/auth-fields";
import {
  getGoogleAuthErrorMessage,
  resetPassword,
  signInWithEmail,
  signInWithGoogle,
  syncUserToBackend,
} from "@/lib/firebase";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface FieldErrors {
  email?: string;
  password?: string;
}

export function SignInForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleGoogleSignIn() {
    setNotice("");
    setIsGoogleLoading(true);
    try {
      const credential = await signInWithGoogle();
      await syncUserToBackend(credential.user, { provider: "google.com" });
      router.push("/dashboard");
    } catch (error) {
      setNotice(getGoogleAuthErrorMessage(error));
    } finally {
      setIsGoogleLoading(false);
    }
  }

  async function handleForgotPassword() {
    const trimmedEmail = email.trim();
    if (!trimmedEmail || !EMAIL_PATTERN.test(trimmedEmail)) {
      setNotice("Enter your email address above first, then click Forgot?.");
      document.getElementById("signin-email")?.focus();
      return;
    }
    try {
      await resetPassword(trimmedEmail);
      setNotice(`Password reset link sent to ${trimmedEmail}.`);
    } catch (error) {
      setNotice(getGoogleAuthErrorMessage(error));
    }
  }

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setNotice("");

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
      const credential = await signInWithEmail(email.trim(), password);
      await syncUserToBackend(credential.user, { provider: "password" });
      router.push("/dashboard");
    } catch (error) {
      setNotice(getGoogleAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-card bg-card p-5 shadow-card sm:p-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-headline-lg font-bold text-navy">Welcome back</h1>
        <p className="text-pretty text-body-sm text-muted">
          Sign in to manage your bookings, handover codes, and payouts.
        </p>
      </header>

      <button
        type="button"
        onClick={handleGoogleSignIn}
        disabled={isGoogleLoading}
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
        <p role="status" className="rounded-field bg-navy-soft px-3 py-2 text-body-sm text-navy">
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
