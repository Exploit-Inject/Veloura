import type { Metadata } from "next";
import { FaqAccordion, type PublicFaqItem } from "@/components/storefront/faq-accordion";
import { getDatabase } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about ordering from Volerio in Bangladesh.",
};

const FALLBACK_FAQS: PublicFaqItem[] = [
  {
    id: "fallback-1",
    question: "What payment methods are accepted?",
    answer:
      "We currently accept Cash on Delivery (COD) across Bangladesh in BDT (৳). You can pay in cash when your order arrives at your doorstep.",
    category: "Orders & Payment",
  },
  {
    id: "fallback-2",
    question: "Do I need an account to place an order?",
    answer:
      "No, you can check out as a guest without creating an account. However, creating a free Volerio account lets you track orders, save delivery addresses, and manage your wishlist.",
    category: "Orders & Payment",
  },
  {
    id: "fallback-3",
    question: "Where are Volerio products sourced from?",
    answer:
      "Volerio specializes in authentic beauty and cosmetics products imported from around the world. Country-of-origin details are listed on each product page.",
    category: "Products & Authenticity",
  },
];

async function getPublishedFaqs(): Promise<PublicFaqItem[]> {
  try {
    const db = await getDatabase();
    const collection = db.collection("faqs");
    const docs = await collection
      .find({ isPublished: true })
      .sort({ sortOrder: 1, createdAt: -1 })
      .toArray();

    if (docs.length === 0) {
      const total = await collection.countDocuments();
      if (total === 0) {
        return FALLBACK_FAQS;
      }
      return [];
    }

    return docs.map((doc) => ({
      id: doc._id.toString(),
      question: doc.question as string,
      answer: doc.answer as string,
      category: (doc.category as string | undefined) ?? "General",
    }));
  } catch {
    return FALLBACK_FAQS;
  }
}

export default async function FaqPage() {
  const faqs = await getPublishedFaqs();

  return (
    <main className="min-h-[70vh] bg-[#FAF8F5] py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <header className="mb-10 space-y-3 border-b border-[#DFD7CC] pb-8">
          <p className="font-sans text-sm font-semibold tracking-wider text-[#1B5E4A] uppercase">
            Help Center
          </p>
          <h1 className="font-sans text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
            Frequently Asked Questions
          </h1>
          <p className="max-w-2xl font-sans text-base leading-relaxed text-[#333333] sm:text-lg">
            Clear, easy-to-read answers about orders, Cash on Delivery, shipping across Bangladesh, and our imported beauty products.
          </p>
        </header>

        <FaqAccordion faqs={faqs} />
      </div>
    </main>
  );
}
