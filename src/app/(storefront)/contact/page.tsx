import type { Metadata } from "next";
import { InfoPageShell } from "@/components/storefront/info-page-shell";

export const metadata: Metadata = {
  title: "Contact Us",
  description: "Get in touch with the Veloura customer support team.",
};

export default function ContactPage() {
  return (
    <InfoPageShell
      title="Contact Us"
      subtitle="Questions about your order or product availability? Reach out to our team."
    >
      <p>
        Customer support contact details and our interactive inquiry form are
        managed through the Veloura Admin Dashboard (Phase 16/17).
      </p>
      <p>
        For existing order inquiries, please sign in to your{" "}
        <a href="/account" className="font-medium text-foreground underline">
          Veloura account
        </a>
        .
      </p>
    </InfoPageShell>
  );
}
