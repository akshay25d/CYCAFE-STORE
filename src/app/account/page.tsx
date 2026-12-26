import type { Metadata } from "next";
import { AccountClient } from "@/components/store/AccountClient";
import { queryApps } from "@/lib/db/queries";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Dashboard",
  description:
    "View your saved wishlist, recent downloads, and local preferences on Cycafe Store.",
};

export default async function AccountPage() {
  const appsRes = await queryApps({ limit: 200 });

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <AccountClient allApps={appsRes.items} />
    </div>
  );
}
