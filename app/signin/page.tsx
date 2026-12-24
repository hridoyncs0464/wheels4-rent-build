import type { Metadata } from "next";
import { AuthShell } from "@/components/auth-shell";
import { SignInForm } from "@/components/signin-form";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to Wheels4Rent to manage your bookings, handover codes and payouts across Bangladesh.",
};

export default function SignInPage() {
  return (
    <AuthShell
      headerLink={{ href: "/explore", label: "Browse rides" }}
      footer="Protected by SSLCommerz & verified BD licence checks"
    >
      <SignInForm />
    </AuthShell>
  );
}
