import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { SignUpForm } from "@/components/signup-form";

export const metadata: Metadata = {
  title: "Create account",
  description:
    "Create a Wheels4Rent renter account to book verified bikes and cars across Bangladesh, or apply as a host later.",
};

export default function SignUpPage() {
  return (
    <AuthShell
      headerLink={{ href: "/signin", label: "Sign in" }}
      footer="Driving licence upload is required before your first booking"
    >
      <SignUpForm />
    </AuthShell>
  );
}
