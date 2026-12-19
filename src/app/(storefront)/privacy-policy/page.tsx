import type { Metadata } from "next";
import { InfoPageShell } from "@/components/storefront/info-page-shell";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Veloura collects, uses, and protects customer data.",
};

export default function PrivacyPolicyPage() {
  return (
    <InfoPageShell
      title="Privacy Policy"
      subtitle="How we protect your personal information and order details."
    >
      <p>
        Veloura collects only the information necessary to process your orders,
        deliver packages, and manage your account (such as your name, email,
        phone number, and delivery address).
      </p>
      <p>
        Customer account credentials are encrypted and never shared publicly or
        sold to third parties.
      </p>
    </InfoPageShell>
  );
}
