"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CarFront,
  CircleUserRound,
  KeyRound,
  Lock,
  Mail,
  Phone,
  UserRound,
} from "lucide-react";
import { PasswordField, TextField } from "@/components/auth-fields";
import {
  loginWithGoogle,
  registerWithEmailAndRole,
  useAuth,
} from "@/lib/auth";
import { getAuthErrorMessage } from "@/lib/firebase";
import { createUserProfile } from "@/lib/firestore";
import { getDashboardPathForRole } from "@/lib/roles";
import { cn } from "@/lib/utils";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BD_PHONE_PATTERN = /^(\+?880|0)1[3-9]\d{8}$/;

interface FieldErrors {
  fullName?: string;
  email?: string;
  phone?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

const ROLE_OPTIONS: {
  role: "renter" | "owner";
  title: string;
  description: string;
  icon: typeof CarFront;
}[] = [
  {
    role: "renter",
    title: "I want to rent a vehicle",
    description: "Discover and book vehicles near you.",
    icon: CarFront,
  },
  {
    role: "owner",
    title: "I want to rent out my vehicle",
    description: "List your vehicle and earn money.",
    icon: KeyRound,
  },
];

export function SignUpForm() {
  const router = useRouter();
  const { refreshProfile } = useAuth();
  const [role, setRole] = useState<"owner" | "renter">("renter");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [notice, setNotice] = useState("");
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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
    if (!phoneDigits) {
      next.phone = "Enter your Bangladesh phone number.";
    } else if (!BD_PHONE_PATTERN.test(phoneDigits)) {
      next.phone = "Enter a valid Bangladesh number, e.g. 01711-000000.";
    }

    if (password.length < 8) next.password = "Use at least 8 characters.";
    if (confirmPassword !== password) {
      next.confirmPassword = "Passwords do not match.";
    }
    if (!acceptedTerms) {
      next.terms = "Accept the Terms and Conditions to continue.";
    }

    return next;
  }

  async function handleGoogleSignUp() {
    setNotice("");
    setIsGoogleLoading(true);
    try {
      const { user, profile } = await loginWithGoogle();
      if (profile) {
        if (profile.status === "suspended") {
          setNotice("Your account has been suspended. Contact support for help.");
          return;
        }
        await refreshProfile();
        router.push(getDashboardPathForRole(profile.role));
        return;
      }

      const created = await createUserProfile({
        uid: user.uid,
        fullName: user.displayName ?? user.email?.split("@")[0] ?? "Wheels4Rent User",
        email: user.email ?? "",
        phone: user.phoneNumber ?? "",
        role,
        photoURL: user.photoURL ?? "",
      });
      await refreshProfile();
      router.push(getDashboardPathForRole(created.role));
    } catch (error) {
      setNotice(getAuthErrorMessage(error));
    } finally {
      setIsGoogleLoading(false);
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = validate();
    setErrors(next);
    setNotice("");

    const order: (keyof FieldErrors)[] = [
      "fullName",
      "email",
      "phone",
      "password",
      "confirmPassword",
      "terms",
    ];
    const ids: Record<keyof FieldErrors, string> = {
      fullName: "signup-name",
      email: "signup-email",
      phone: "signup-phone",
      password: "signup-password",
      confirmPassword: "signup-confirm-password",
      terms: "signup-terms",
    };
    const firstInvalid = order.find((field) => next[field]);
    if (firstInvalid) {
      document.getElementById(ids[firstInvalid])?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const { profile } = await registerWithEmailAndRole({
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
        role,
      });
      await refreshProfile();
      router.push(getDashboardPathForRole(profile.role));
    } catch (error) {
      setNotice(getAuthErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-4 rounded-card bg-card p-5 shadow-card sm:p-6">
      <header className="flex flex-col gap-1">
        <h1 className="font-display text-headline-lg font-bold text-navy">Create account</h1>
        <p className="text-pretty text-body-sm text-muted">
          Choose how you want to use Wheels4Rent, then complete your registration.
        </p>
      </header>

      <div role="radiogroup" aria-label="Account role" className="grid gap-2 sm:grid-cols-2">
        {ROLE_OPTIONS.map((option) => {
          const Icon = option.icon;
          const selected = role === option.role;
          return (
            <button
              key={option.role}
              type="button"
              role="radio"
              aria-checked={selected}
              onClick={() => setRole(option.role)}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-card border p-3 text-left transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2",
                selected
                  ? "border-navy bg-lime-soft text-navy"
                  : "border-border-subtle bg-page text-navy hover:bg-lime-soft/50",
              )}
            >
              <div className="flex w-full items-center justify-between gap-2">
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-full",
                    selected ? "bg-lime text-on-lime" : "bg-card text-navy",
                  )}
                >
                  <Icon className="size-4" aria-hidden="true" />
                </span>
                <span
                  className={cn(
                    "rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase",
                    selected ? "bg-navy text-on-navy" : "bg-card text-muted",
                  )}
                >
                  {option.role}
                </span>
              </div>
              <span className="text-label-sm font-semibold text-navy">{option.title}</span>
              <span className="text-body-sm text-muted">{option.description}</span>
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={handleGoogleSignUp}
        disabled={isGoogleLoading || isSubmitting}
        className="inline-flex w-full items-center justify-center gap-2 whitespace-nowrap rounded-full border border-border-subtle bg-page px-3 py-3 text-label-lg font-semibold text-navy transition-colors duration-150 hover:bg-lime-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card disabled:cursor-not-allowed disabled:opacity-60 sm:px-4"
      >
        <CircleUserRound className="size-5" aria-hidden="true" />
        {isGoogleLoading ? "Connecting to Google..." : `Sign up with Google as ${role}`}
      </button>

      <div className="flex items-center gap-2" aria-hidden="true">
        <span className="h-px flex-1 bg-border-subtle" />
        <span className="text-label-sm font-medium text-muted">or register with email</span>
        <span className="h-px flex-1 bg-border-subtle" />
      </div>

      {notice ? (
        <p role="alert" className="rounded-field bg-error-container px-3 py-2 text-body-sm text-on-error-container">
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
          label="Phone number (Bangladesh)"
          icon={Phone}
          inputMode="numeric"
          autoComplete="tel"
          placeholder="01711-000000"
          hint="Format: 01[3-9]xxxxxxxx"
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

        <PasswordField
          id="signup-confirm-password"
          name="confirmPassword"
          label="Confirm password"
          icon={Lock}
          autoComplete="new-password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={(event) => {
            setConfirmPassword(event.target.value);
            if (errors.confirmPassword) {
              setErrors((current) => ({ ...current, confirmPassword: undefined }));
            }
          }}
          error={errors.confirmPassword}
        />

        <div className="flex flex-col gap-1">
          <label className="flex cursor-pointer items-start gap-2.5 text-body-sm text-navy">
            <input
              id="signup-terms"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(event) => {
                setAcceptedTerms(event.target.checked);
                if (errors.terms) setErrors((current) => ({ ...current, terms: undefined }));
              }}
              className="mt-1 size-4 rounded border-border-subtle accent-navy"
            />
            <span>
              I agree to the Wheels4Rent Terms &amp; Conditions and Privacy Policy.
            </span>
          </label>
          {errors.terms ? (
            <p className="text-label-sm text-error-text">{errors.terms}</p>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={isSubmitting || isGoogleLoading}
          className="mt-1 w-full rounded-full bg-lime px-6 py-3 text-label-lg font-semibold text-on-lime transition-colors duration-150 hover:bg-lime-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-card active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting
            ? "Creating account..."
            : role === "owner"
              ? "Create owner account"
              : "Create renter account"}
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
