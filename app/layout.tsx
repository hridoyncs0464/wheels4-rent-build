import type { Metadata, Viewport } from "next";
import { Noto_Sans_Bengali, Plus_Jakarta_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { AuthProvider } from "@/lib/auth";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

// Guarantees the Taka sign (৳) renders identically on every device.
const bengali = Noto_Sans_Bengali({
  subsets: ["bengali"],
  variable: "--font-bengali",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Wheels4Rent — Rent bikes & cars across Bangladesh",
    template: "%s · Wheels4Rent",
  },
  description:
    "Rent bikes, scooters and cars from verified local owners across Bangladesh. Transparent daily BDT rates, no double bookings and secure SSLCommerz payments.",
  applicationName: "Wheels4Rent",
  keywords: [
    "car rental Dhaka",
    "bike rental Bangladesh",
    "scooter rental",
    "rent a car",
    "Wheels4Rent",
  ],
  openGraph: {
    type: "website",
    locale: "en_BD",
    siteName: "Wheels4Rent",
    title: "Wheels4Rent — Rent bikes & cars across Bangladesh",
    description:
      "Verified local owners, transparent daily BDT rates and booking protection with SSLCommerz.",
  },
  icons: {
    icon: [{ url: "/icon.svg", type: "image/svg+xml" }],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  colorScheme: "light",
  themeColor: "#f4f6f3",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} ${bengali.variable} bg-page`}
    >
      <body className="min-h-dvh bg-page font-sans text-body-md text-on-page antialiased">
        <AuthProvider>{children}</AuthProvider>
        {process.env.NODE_ENV === "production" && <Analytics />}
      </body>
    </html>
  );
}
