import type { Metadata } from "next";
import { ProfileClient } from "@/components/profile-client";
import { SiteLayout } from "@/components/site-layout";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Account & workspaces",
  description:
    "Your Wheels4Rent profile, driving licence status and quick access to the renter, owner and admin workspaces.",
};

export default function ProfilePage() {
  return (
    <SiteLayout active="profile">
      <ProfileClient />
    </SiteLayout>
  );
}
