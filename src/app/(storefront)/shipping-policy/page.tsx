import type { Metadata } from "next";
import { InfoPageShell } from "@/components/storefront/info-page-shell";

export const metadata: Metadata = {
  title: "Shipping Policy",
  description: "Delivery zones and Cash on Delivery shipping information for Bangladesh.",
};

export default function ShippingPolicyPage() {
  return (
    <InfoPageShell
      title="Shipping Policy"
      subtitle="Nationwide delivery across Inside Dhaka and Outside Dhaka zones."
    >
      <p>
        Veloura delivers orders across Dhaka and all districts of Bangladesh
        using trusted courier partners.
      </p>
      <p>
        Delivery charges are calculated transparently at checkout based on your
        delivery zone (Inside Dhaka or Outside Dhaka) as configured by our
        administration team.
      </p>
    </InfoPageShell>
  );
}
