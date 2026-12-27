import type { Metadata } from "next";
import { DevoteeProfileView } from "@/features/devotees";

export const metadata: Metadata = {
  title: "My Profile | templepujasewa",
  description:
    "View your personal details, wallet balance, booking history, live puja video recordings, and receipts.",
  robots: { index: false, follow: false },
};

export default function ProfilePage() {
  return (
    <main className="min-h-screen bg-[#FAF8F5] pt-20 sm:pt-24 md:pt-28 pb-24">
      <DevoteeProfileView />
    </main>
  );
}
