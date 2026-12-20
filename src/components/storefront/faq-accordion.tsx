"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { HelpCircle, Search } from "lucide-react";

export interface PublicFaqItem {
  id: string;
  question: string;
  answer: string;
  category: string;
}

interface FaqAccordionProps {
  faqs: PublicFaqItem[];
}

export function FaqAccordion({ faqs }: FaqAccordionProps) {
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [openIds, setOpenIds] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (faqs[0]) {
      initial[faqs[0].id] = true;
    }
    return initial;
  });

  const categories = useMemo(() => {
    const unique = Array.from(new Set(faqs.map((f) => f.category)));
    return ["All", ...unique];
  }, [faqs]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return faqs.filter((item) => {
      const matchCat =
        selectedCategory === "All" || item.category === selectedCategory;
      const matchSearch =
        !q ||
        item.question.toLowerCase().includes(q) ||
        item.answer.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [faqs, search, selectedCategory]);

  const allExpanded =
    filtered.length > 0 && filtered.every((item) => Boolean(openIds[item.id]));

  function toggleItem(id: string) {
    setOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleToggleAll() {
    if (allExpanded) {
      setOpenIds({});
      return;
    }
    const next: Record<string, boolean> = {};
    for (const item of filtered) {
      next[item.id] = true;
    }
    setOpenIds(next);
  }

  return (
    <div className="space-y-8">
      {/* Search & Filter Controls */}
      <div className="rounded-2xl border border-[#DFD7CC] bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-5 w-5 -translate-y-1/2 text-[#444444]"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search questions (e.g., delivery, payment, COD)..."
              aria-label="Search frequently asked questions"
              className="h-12 w-full rounded-xl border border-[#CFC6B8] bg-[#FAF8F5] pr-4 pl-11 text-base text-[#171717] placeholder:text-[#555555] focus:border-[#1B5E4A] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1B5E4A]/25"
            />
          </div>
          {filtered.length > 0 && (
            <button
              type="button"
              onClick={handleToggleAll}
              className="h-12 shrink-0 rounded-xl border border-[#CFC6B8] bg-[#FAF8F5] px-4 text-sm font-semibold text-[#171717] transition-colors hover:bg-[#EFEAE2] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E4A]"
            >
              {allExpanded ? "Collapse All" : "Expand All"}
            </button>
          )}
        </div>

        {categories.length > 2 && (
          <div
            className="mt-4 flex flex-wrap gap-2"
            role="group"
            aria-label="Filter FAQs by category"
          >
            {categories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E4A] ${
                    active
                      ? "bg-[#1B5E4A] text-white"
                      : "border border-[#D8CFC3] bg-[#FAF8F5] text-[#222222] hover:bg-[#EFEAE2]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* FAQ List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#DFD7CC] bg-white p-10 text-center">
          <HelpCircle className="mx-auto h-9 w-9 text-[#555555]" />
          <p className="mt-3 text-lg font-semibold text-[#171717]">
            No matching questions found
          </p>
          <p className="mt-1 text-base text-[#404040]">
            Try clearing your search or contact our support team directly.
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((item) => {
            const isOpen = Boolean(openIds[item.id]);
            return (
              <div
                key={item.id}
                className="rounded-xl border border-[#E2DDD5] bg-white transition-colors hover:border-[#CFC7BC]"
              >
                <button
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={`faq-answer-${item.id}`}
                  onClick={() => toggleItem(item.id)}
                  className="flex w-full items-center gap-3 px-5 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1B5E4A] sm:px-6"
                >
                  <span
                    aria-hidden="true"
                    className="inline-block shrink-0 text-[11px] leading-none text-[#171717]"
                  >
                    {isOpen ? "▼" : "▶"}
                  </span>
                  <h2 className="font-sans text-base font-bold leading-snug text-[#171717] sm:text-[17px]">
                    {item.question}
                  </h2>
                </button>

                {isOpen && (
                  <div
                    id={`faq-answer-${item.id}`}
                    className="px-5 pt-1 pb-5 pl-11 sm:px-6 sm:pl-12"
                  >
                    <p className="max-w-3xl font-sans text-[15px] leading-[1.8] text-[#2B2B2B] sm:text-base whitespace-pre-line">
                      {item.answer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Support CTA */}
      <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#DFD7CC] bg-white p-6 sm:flex-row sm:items-center">
        <div className="space-y-1">
          <h3 className="font-sans text-lg font-semibold text-[#171717]">
            Still have questions?
          </h3>
          <p className="font-sans text-base text-[#333333]">
            Our customer care team is happy to help with orders, products, or delivery.
          </p>
        </div>
        <Link
          href="/contact"
          className="inline-flex h-11 shrink-0 items-center justify-center rounded-xl bg-[#1B5E4A] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#144738] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1B5E4A] focus-visible:ring-offset-2"
        >
          Contact Us
        </Link>
      </div>
    </div>
  );
}
