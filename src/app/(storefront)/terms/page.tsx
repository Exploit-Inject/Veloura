import type { Metadata } from "next";
import { InfoPageShell } from "@/components/storefront/info-page-shell";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "Terms and conditions for using the Veloura platform.",
};

export default function TermsPage() {
  return (
    <InfoPageShell
      title="Terms & Conditions"
      subtitle="Terms governing purchases and use of the Veloura storefront."
    >
      <p>
        All prices on Veloura are listed in Bangladeshi Taka (BDT) and are
        subject to availability. Orders are confirmed after server-side stock
        and pricing verification.
      </p>
      <p>
        Veloura reserves the right to cancel orders in the event of stock
        discrepancies or unverified delivery details.
      </p>
    </InfoPageShell>
  );
}
