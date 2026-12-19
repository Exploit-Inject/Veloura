import type { Metadata } from "next";
import { InfoPageShell } from "@/components/storefront/info-page-shell";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about Veloura — USA-imported beauty & cosmetics in Bangladesh.",
};

export default function AboutPage() {
  return (
    <InfoPageShell
      title="About Veloura"
      subtitle="Curated beauty and skincare imported from the United States for Bangladesh."
    >
      <p>
        Veloura is a beauty and cosmetics e-commerce platform focused on
        bringing sought-after skincare, makeup, and personal care products
        imported from the United States to customers across Bangladesh.
      </p>
      <p>
        Every product in our catalog is managed directly by our team with
        transparent pricing in Bangladeshi Taka (BDT) and convenient Cash on
        Delivery nationwide.
      </p>
    </InfoPageShell>
  );
}
