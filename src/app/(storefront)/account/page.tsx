import { ObjectId } from "mongodb";
import {
  AccountDashboard,
  type AccountTab,
} from "@/components/account/account-dashboard";
import { requireAuth } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";

export const dynamic = "force-dynamic";

const VALID_TABS: readonly AccountTab[] = [
  "account",
  "orders",
  "addresses",
  "profile",
  "notifications",
  "help",
];

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const session = await requireAuth("/login");
  const resolvedSearchParams = await searchParams;
  const rawTab = resolvedSearchParams.tab;
  const initialTab: AccountTab = VALID_TABS.includes(rawTab as AccountTab)
    ? (rawTab as AccountTab)
    : "account";

  let name = session.user.name;
  let phone = session.user.phone ?? "";

  try {
    const users = await dbCollections.users();
    const dbUser = await users.findOne(
      { _id: new ObjectId(session.user.id) },
      { projection: { name: 1, phone: 1 } }
    );
    if (dbUser) {
      if (typeof dbUser.name === "string" && dbUser.name.trim()) {
        name = dbUser.name;
      }
      phone = typeof dbUser.phone === "string" ? dbUser.phone : "";
    }
  } catch {
    // Fallback to session user if ObjectId lookup fails
  }

  return (
    <AccountDashboard
      user={{
        name,
        email: session.user.email,
        phone,
        role: session.user.role,
      }}
      initialTab={initialTab}
    />
  );
}
