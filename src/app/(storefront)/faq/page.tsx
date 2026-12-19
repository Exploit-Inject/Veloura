import type { Metadata } from "next";
import { InfoPageShell } from "@/components/storefront/info-page-shell";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about ordering from Veloura in Bangladesh.",
};

const FAQS = [
  {
    q: "What payment methods are accepted?",
    a: "We currently accept Cash on Delivery (COD) across Bangladesh in BDT (৳).",
  },
  {
    q: "Do I need an account to place an order?",
    a: "No, guest checkout will be supported alongside registered customer accounts.",
  },
  {
    q: "Where are Veloura products sourced from?",
    a: "Veloura specializes in beauty and cosmetics products imported from the United States, with country-of-origin details listed per product.",
  },
];

export default function FaqPage() {
  return (
    <InfoPageShell
      title="Frequently Asked Questions"
      subtitle="Helpful answers about orders, delivery, and shopping at Veloura."
    >
      <div className="space-y-6">
        {FAQS.map((item) => (
          <div key={item.q} className="space-y-1.5">
            <h2 className="font-serif text-xl font-medium text-foreground">
              {item.q}
            </h2>
            <p>{item.a}</p>
          </div>
        ))}
      </div>
    </InfoPageShell>
  );
}
