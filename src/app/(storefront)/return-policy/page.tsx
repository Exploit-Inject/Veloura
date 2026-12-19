import type { Metadata } from "next";
import { InfoPageShell } from "@/components/storefront/info-page-shell";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
  description: "Veloura return, exchange, and refund guidelines.",
};

export default function ReturnPolicyPage() {
  return (
    <InfoPageShell
      title="Return & Refund Policy"
      subtitle="Guidelines for damaged, incorrect, or eligible return requests."
    >
      <p>
        If you receive a damaged or incorrect item, please contact Veloura
        support promptly with your order number so our team can review and
        process an eligible return or replacement.
      </p>
      <p>
        For hygiene and safety reasons, opened or used cosmetics items are
        generally not eligible for return unless defective or damaged upon
        arrival.
      </p>
    </InfoPageShell>
  );
}
