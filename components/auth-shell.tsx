import type { ReactNode } from "react";
import Link from "next/link";
import { Logo } from "@/components/logo";

export function AuthShell({
  headerLink,
  footer,
  children,
}: {
  headerLink: { href: string; label: string };
  footer: string;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-dvh flex-col px-5 py-6 md:py-8">
      <header className="mx-auto flex w-full max-w-md items-center justify-between gap-4">
        <Logo />
        <Link
          href={headerLink.href}
          className="rounded-full text-label-sm font-medium text-navy underline underline-offset-4 transition-colors hover:text-navy-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-navy focus-visible:ring-offset-2 focus-visible:ring-offset-page"
        >
          {headerLink.label}
        </Link>
      </header>

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-6">
        {children}
      </main>

      <footer className="mx-auto w-full max-w-md">
        <p className="text-center text-balance text-body-sm text-navy-muted">{footer}</p>
      </footer>
    </div>
  );
}
