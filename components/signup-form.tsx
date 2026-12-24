"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CircleUserRound, Lock, Mail, Phone, UserRound } from "lucide-react";
import { PasswordField, TextField } from "@/components/auth-fields";
import {
  getGoogleAuthErrorMessage,
  signInWithGoogle,
  signUpWithEmail,
  syncUserToBackend,
} from "@/lib/firebase";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BD_PHONE_PATTERN = /^01[3-9]\d{8}$/;

interface FieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
}

export function SignUpForm() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleGoogleSignUp() {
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

  function validate(): FieldErrors {
    const next: FieldErrors = {};

    if (fullName.trim().length < 2) next.fullName = "Enter your full name.";

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      next.email = "Enter your email address.";
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      next.email = "Enter a valid email like name@example.com.";
    }

    const phoneDigits = phone.replace(/[\s-]/g, "");
    if (phoneDigits && !BD_PHONE_PATTERN.test(phoneDigits)) {
      next.phone = "Enter a valid Bangladesh number, e.g. 01711-000000.";
    }

    if (password.length < 8) next.password = "Use at least 8 characters.";

    return next;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setNotice("");

    const order: (keyof FieldErrors)[] = ["fullName", "email", "phone", "password"];
    const ids: Record<keyof FieldErrors, string> = {
      fullName: "signup-name",
      email: "signup-email",
      phone: "signup-phone",
      password: "signup-password",
    };
    const firstInvalid = order.find((field) => next[field]);
    if (firstInvalid) {
      document.getElementById(ids[firstInvalid])?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const trimmedName = fullName.trim();
      const trimmedPhone = phone.trim();
      const credential = await signUpWithEmail(trimmedName, email.trim(), password);
      await syncUserToBackend(credential.user, {
        name: trimmedName,
        phone: trimmedPhone || undefined,
        provider: "password",
      });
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
        <h1 className="font-display text-headline-lg font-bold text-navy">Create account</h1>
        <p className="text-pretty text-body-sm text-muted">
          {"Join as a renter to book bikes & cars, or apply as a host later."}
        </p>
      </header>

      <button
        type="button"
        onClick={handleGoogleSignUp}
        disabled={isGoogleLoading}
        className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-border-subtle bg-page px-3 py-3 text-label-lg font-semibold text-navy transition-colors duration-150 hover:bg-lime-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
      >
        <CircleUserRound className="size-5" aria-hidden="true" />
        {isGoogleLoading ? "Connecting to Google..." : "Sign up with Google"}
      </button>

      <div className="flex items-center gap-2" aria-hidden="true">
        <span className="h-px flex-1 bg-border-subtle" />
        <span className="text-label-sm font-medium text-muted">or register with email</span>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>

      {notice ? (
        <p role="status" className="rounded-field bg-navy-soft px-3 py-2 text-body-sm text-navy">
          {notice}
        </p>
      ) : null}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
        <TextField
          id="signup-name"
          name="name"
          type="text"
          label="Full name"
          icon={UserRound}
          autoComplete="name"
          placeholder="Tariqul Islam"
          value={fullName}
          onChange={(event) => {
            setFullName(event.target.value);
            if (errors.fullName) setErrors((current) => ({ ...current, fullName: undefined }));
          }}
          error={errors.fullName}
        />

        <TextField
          id="signup-email"
          name="email"
          type="email"
          label="Email address"
          icon={Mail}
          autoComplete="email"
          placeholder="tariq@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (errors.email) setErrors((current) => ({ ...current, email: undefined }));
          }}
          error={errors.email}
        />

        <TextField
          id="signup-phone"
          name="phone"
          type="tel"
          label="Phone (Bangladesh, optional)"
          icon={Phone}
          inputMode="numeric"
          autoComplete="tel"
          placeholder="01711-000000"
          hint="Format: 01[3-9]xxxxxxxx · shared only after payment"
          value={phone}
          onChange={(event) => {
            setPhone(event.target.value);
            if (errors.phone) setErrors((current) => ({ ...current, phone: undefined }));
          }}
          error={errors.phone}
        />

        <PasswordField
          id="signup-password"
          name="password"
          label="Password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="At least 8 characters"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            if (errors.password) setErrors((current) => ({ ...current, password: undefined }));
          }}
          error={errors.password}
        />

        <button
          type="submit"
          disabled={isSubmitting || isGoogleLoading}
          className="mt-1 w-full rounded-full bg-lime px-6 py-3 text-label-lg font-semibold text-on-lime transition-colors duration-150 hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? "Creating account..." : "Create renter account"}
        </button>
      </form>

      <p className="text-center text-body-sm text-muted">
        Already have an account?{" "}
        <Link
          href="/signin"
          className="rounded-sm font-medium text-navy underline underline-offset-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card"
        >
          Sign in
        </Link>
      </p>
    </div>
  );
}
