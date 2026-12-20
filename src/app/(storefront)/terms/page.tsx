import type { Metadata } from "next";
import Link from "next/link";
import { FileText, MessageCircle } from "lucide-react";
import { getDatabase } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description:
    "Terms and conditions governing the use of the Volerio beauty and cosmetics e-commerce platform.",
};

interface SupportConfig {
  whatsappNumber: string;
  supportEmail: string;
}

async function getSupportConfig(): Promise<SupportConfig> {
  try {
    const db = await getDatabase();
    const supportDoc = await db
      .collection("site_settings")
      .findOne({ key: "support" });

    return {
      whatsappNumber:
        typeof supportDoc?.whatsappNumber === "string"
          ? supportDoc.whatsappNumber
          : "",
      supportEmail:
        typeof supportDoc?.supportEmail === "string"
          ? supportDoc.supportEmail
          : "",
    };
  } catch {
    return { whatsappNumber: "", supportEmail: "" };
  }
}

const SECTION_LINKS = [
  { id: "overview", label: "Overview" },
  { id: "section-1", label: "1. General Conditions" },
  { id: "section-2", label: "2. Pricing & Service Changes" },
  { id: "section-3", label: "3. Products & Availability" },
  { id: "section-4", label: "4. Billing & Account Accuracy" },
  { id: "section-5", label: "5. Discounts & Campaigns" },
  { id: "section-6", label: "6. Third-Party Links" },
  { id: "section-7", label: "7. Personal Information" },
  { id: "section-8", label: "8. Errors & Omissions" },
  { id: "section-9", label: "9. Order Cancellation & Stock" },
  { id: "section-10", label: "10. Prohibited Uses" },
  { id: "section-11", label: "11. Disclaimer & Liability" },
  { id: "section-12", label: "12. Indemnification" },
  { id: "section-13", label: "13. Severability" },
  { id: "section-14", label: "14. Termination" },
  { id: "section-15", label: "15. Governing Law" },
  { id: "section-16", label: "16. Changes to Terms" },
  { id: "section-17", label: "17. Contact Information" },
  { id: "bengali-terms", label: "বাংলা শর্তাবলী (Bengali Terms)" },
];

export default async function TermsPage() {
  const config = await getSupportConfig();
  const cleanWa = config.whatsappNumber.replace(/[^0-9]/g, "");

  return (
    <main className="min-h-[75vh] bg-[#FAF8F5] py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <header className="mb-10 space-y-3 border-b border-[#DFD7CC] pb-8">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-sans text-sm text-[#4A4A4A]"
          >
            <Link href="/" className="hover:text-[#1B5E4A] hover:underline">
              Home
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-medium text-[#171717]">
              Terms &amp; Conditions
            </span>
          </nav>
          <h1 className="font-sans text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
            Terms &amp; Conditions
          </h1>
          <p className="max-w-3xl font-sans text-base leading-relaxed text-[#333333] sm:text-lg">
            Please read these terms and conditions carefully before browsing or
            placing an order on Volerio.
          </p>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-[290px_1fr]">
          {/* Left Sticky Navigation & Support */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#DFD7CC] bg-white p-5 shadow-xs">
              <p className="font-sans text-xs font-bold tracking-wider text-[#1B5E4A] uppercase">
                On This Page
              </p>
              <nav
                aria-label="Terms sections"
                className="mt-3 max-h-[55vh] space-y-1 overflow-y-auto pr-1"
              >
                {SECTION_LINKS.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="block rounded-lg px-2.5 py-1.5 font-sans text-sm font-medium text-[#262626] transition-colors hover:bg-[#EEF4F1] hover:text-[#144738]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="rounded-2xl border border-[#DFD7CC] bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-[#1B5E4A]">
                <FileText className="h-5 w-5" />
                <h2 className="font-sans text-base font-bold text-[#171717]">
                  Need Clarification?
                </h2>
              </div>
              <p className="mt-2 font-sans text-sm leading-relaxed text-[#333333]">
                Contact the Volerio team if you have questions about our terms,
                orders, or policies.
              </p>
              <div className="mt-4 flex flex-col gap-2.5">
                <Link
                  href="/contact"
                  className="inline-flex h-10 items-center justify-center rounded-xl bg-[#1B5E4A] px-4 font-sans text-sm font-semibold text-white transition-colors hover:bg-[#144738]"
                >
                  Contact Support
                </Link>
                {cleanWa && (
                  <a
                    href={`https://wa.me/${cleanWa}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[#CFC6B8] bg-[#FAF8F5] px-4 font-sans text-sm font-semibold text-[#171717] transition-colors hover:bg-[#EFEAE2]"
                  >
                    <MessageCircle className="h-4 w-4 text-[#1B5E4A]" />
                    Chat on WhatsApp
                  </a>
                )}
              </div>
            </div>
          </aside>

          {/* Main Terms Content */}
          <div className="space-y-6 font-sans text-base leading-[1.75] text-[#222222] sm:text-[17px]">
            <section
              id="overview"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <p className="text-sm font-semibold text-[#1B5E4A]">
                Last Updated: December 2026
              </p>
              <h2 className="mt-2 text-xl font-bold text-[#171717] sm:text-2xl">
                Overview
              </h2>
              <p className="mt-3">
                Throughout this website, the terms &ldquo;we,&rdquo;
                &ldquo;us,&rdquo; and &ldquo;our&rdquo; refer to{" "}
                <strong>Volerio</strong>. Volerio offers this website, including
                all information, tools, and shopping services available from this
                site to you, the user, conditioned upon your acceptance of all
                terms, conditions, policies, and notices stated here. By
                visiting our site and/or purchasing products from us, you engage
                in our Service and agree to be bound by these Terms &amp;
                Conditions.
              </p>
            </section>

            <section
              id="section-1"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 1 – General Conditions
              </h2>
              <p className="mt-3">
                By agreeing to these Terms, you represent that you are at least
                the age of majority in your jurisdiction, or have parental/guardian
                consent to use this site. You may not use our products for any
                illegal or unauthorized purpose, nor violate any applicable laws
                in Bangladesh. You must not transmit any malware, viruses, or
                destructive code. A breach of these Terms may result in
                immediate termination of your account or service access.
              </p>
            </section>

            <section
              id="section-2"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 2 – Pricing and Service Modifications
              </h2>
              <p className="mt-3">
                All prices are listed in Bangladeshi Taka (BDT / ৳) and are
                subject to change without prior notice. All final order totals
                and delivery charges are verified on our server at checkout. We
                reserve the right to modify or discontinue any product, feature,
                or service at any time without liability.
              </p>
            </section>

            <section
              id="section-3"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 3 – Products and Services
              </h2>
              <p className="mt-3">
                Volerio sells imported beauty, skincare, and cosmetics products
                with limited stock quantities, subject to our{" "}
                <Link
                  href="/return-policy"
                  className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                >
                  Return &amp; Refund Policy
                </Link>
                . We make every effort to display product colors, packaging, and
                details accurately; however, your screen display may affect exact
                shade appearance. We reserve the right to limit quantities sold
                per person, household, or order.
              </p>
            </section>

            <section
              id="section-4"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 4 – Accuracy of Billing and Account Information
              </h2>
              <p className="mt-3">
                We reserve the right to refuse or cancel any order placed with
                us. We may limit or cancel quantities purchased per customer,
                phone number, or delivery address. Each customer account must use
                accurate contact details, and creating multiple accounts to
                abuse promotional offers is prohibited. You agree to provide
                complete and accurate delivery details so we can fulfill your
                orders reliably.
              </p>
            </section>

            <section
              id="section-5"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 5 – Discounts, Coupons &amp; Campaigns
              </h2>
              <p className="mt-3">
                Coupon codes, Flash Sales, and promotional discounts are subject
                to eligibility rules, minimum order values, expiration dates,
                and usage limits validated on the server. Coupon discount values
                are non-refundable upon return or cancellation. Volerio reserves
                the right to cancel orders where promotional rules or
                single-use offers are exploited.
              </p>
            </section>

            <section
              id="section-6"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 6 – Third-Party Links
              </h2>
              <p className="mt-3">
                Certain links on our website (such as social media channels or
                external courier tracking links) may direct you to third-party
                websites not operated by Volerio. We are not responsible for the
                content, privacy practices, or accuracy of external sites.
              </p>
            </section>

            <section
              id="section-7"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 7 – Personal Information
              </h2>
              <p className="mt-3">
                Your submission of personal information through our store is
                governed by our{" "}
                <Link
                  href="/privacy-policy"
                  className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                >
                  Privacy Policy
                </Link>
                .
              </p>
            </section>

            <section
              id="section-8"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 8 – Errors, Inaccuracies, and Omissions
              </h2>
              <p className="mt-3">
                Occasionally there may be typographical errors, inaccuracies, or
                omissions relating to product descriptions, pricing,
                promotions, shipping charges, or availability. We reserve the
                right to correct any errors and update information or cancel
                affected orders at any time without prior notice.
              </p>
            </section>

            <section
              id="section-9"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 9 – Order Cancellation &amp; Stock Availability
              </h2>
              <p className="mt-3">
                Volerio inspects products before dispatch to ensure quality and
                authenticity. We reserve the right to cancel any order if a
                quality issue is discovered during pre-dispatch Quality Control
                (QC) or if an item becomes unavailable due to unexpected stock
                discrepancies.
              </p>
            </section>

            <section
              id="section-10"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 10 – Prohibited Uses
              </h2>
              <p className="mt-3">
                You are prohibited from using the site or its content: (a) for
                any unlawful purpose; (b) to violate local or international
                regulations; (c) to infringe intellectual property rights; (d)
                to harass, abuse, defame, or discriminate; (e) to submit false
                or misleading order/account information; (f) to upload malicious
                code; or (g) to scrape or collect personal data of other users.
              </p>
            </section>

            <section
              id="section-11"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 11 – Disclaimer of Warranties &amp; Limitation of
                Liability
              </h2>
              <p className="mt-3">
                We do not guarantee that your use of our website will be
                uninterrupted or error-free. Always review product ingredients,
                usage instructions, and skin-type compatibility before use, and
                perform a patch test where appropriate. To the fullest extent
                permitted by law, Volerio shall not be liable for indirect,
                incidental, or consequential damages arising from misuse of
                cosmetic products or service interruptions.
              </p>
            </section>

            <section
              id="section-12"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 12 – Indemnification
              </h2>
              <p className="mt-3">
                You agree to indemnify and hold harmless Volerio and its team
                from any claim or demand arising out of your breach of these
                Terms &amp; Conditions or your violation of any law or third-party
                rights.
              </p>
            </section>

            <section
              id="section-13"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 13 – Severability
              </h2>
              <p className="mt-3">
                If any provision of these Terms is determined to be unlawful or
                unenforceable, that provision shall be severed without affecting
                the validity and enforceability of the remaining provisions.
              </p>
            </section>

            <section
              id="section-14"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 14 – Termination
              </h2>
              <p className="mt-3">
                Obligations and liabilities incurred prior to termination shall
                survive termination. These Terms remain effective unless
                terminated by either you or Volerio. If we suspect you have
                failed to comply with these Terms, we may suspend or terminate
                access to your account at any time.
              </p>
            </section>

            <section
              id="section-15"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 15 – Governing Law
              </h2>
              <p className="mt-3">
                These Terms &amp; Conditions and any separate agreements under
                which we provide Services shall be governed by and construed in
                accordance with the applicable e-commerce and digital commerce
                laws of Bangladesh.
              </p>
            </section>

            <section
              id="section-16"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 16 – Changes to Terms &amp; Conditions
              </h2>
              <p className="mt-3">
                You can review the most current version of these Terms at any
                time on this page. We reserve the right to update or replace any
                part of these Terms by posting changes here, and your continued
                use of the website constitutes acceptance of those updates.
              </p>
            </section>

            <section
              id="section-17"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Section 17 – Contact Information
              </h2>
              <p className="mt-3">
                Questions about these Terms &amp; Conditions should be sent via
                our{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                >
                  Contact Us page
                </Link>
                {config.supportEmail ? (
                  <>
                    {" "}
                    or emailed to{" "}
                    <a
                      href={`mailto:${config.supportEmail}`}
                      className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                    >
                      {config.supportEmail}
                    </a>
                  </>
                ) : null}
                .
              </p>
            </section>

            {/* Part 2: Bengali Version */}
            <section
              id="bengali-terms"
              className="scroll-mt-24 rounded-2xl border-2 border-[#1B5E4A]/30 bg-white p-6 shadow-xs sm:p-8"
            >
              <span className="inline-block rounded-md bg-[#EEF4F1] px-3 py-1 text-xs font-bold tracking-wider text-[#144738] uppercase">
                বাংলা সংস্করণ (Bengali)
              </span>
              <h2 className="mt-3 text-2xl font-bold text-[#171717]">
                ভলেরিও (Volerio)-এর বিস্তারিত সেবার শর্তাবলী (Terms &amp;
                Conditions)
              </h2>
              <p className="mt-3">
                <strong>ওভারভিউ:</strong> এই ওয়েবসাইটে &ldquo;আমরা&rdquo; বা
                &ldquo;আমাদের&rdquo; বলতে <strong>ভলেরিও (Volerio)</strong>-কে
                বোঝানো হয়েছে। আমাদের ওয়েবসাইট ভিজিট করা বা পণ্য অর্ডার করার
                মাধ্যমে আপনি নিচের সকল শর্তাবলী ও নীতিমালা মেনে নিচ্ছেন।
              </p>

              <div className="mt-6 space-y-4">
                <p>
                  <strong>সেকশন ১ – সাধারণ শর্তাবলী:</strong> আপনি প্রাপ্তবয়স্ক
                  বা অভিভাবকের সম্মতিতে সাইটটি ব্যবহার করছেন। কোনো অবৈধ কাজ,
                  কপিরাইট লঙ্ঘন বা ক্ষতিকারক কোড পাঠানো সম্পূর্ণ নিষিদ্ধ।
                </p>
                <p>
                  <strong>সেকশন ২ – মূল্য ও সেবা পরিবর্তন:</strong> সকল পণ্যের
                  দাম টাকা (BDT / ৳)-এ প্রদর্শিত হয় এবং নোটিশ ছাড়াই পরিবর্তিত
                  হতে পারে। চেকআউটের সময় সার্ভার থেকে চূড়ান্ত মূল্য যাচাই করা হয়।
                </p>
                <p>
                  <strong>সেকশন ৩ – পণ্য ও প্রাপ্যতা:</strong> পণ্যের স্টক সীমিত
                  হতে পারে এবং রিটার্ন বা এক্সচেঞ্জ আমাদের{" "}
                  <Link
                    href="/return-policy"
                    className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                  >
                    Return &amp; Refund Policy
                  </Link>{" "}
                  অনুযায়ী পরিচালিত হয়। ডিসপ্লের কারণে রঙের সামান্য তারতম্য হতে
                  পারে।
                </p>
                <p>
                  <strong>সেকশন ৪ – অ্যাকাউন্ট ও বিলিং তথ্য:</strong> সঠিক নাম,
                  ফোন নম্বর ও ঠিকানা প্রদান করা বাধ্যতামূলক। একাধিক ভুয়া
                  অ্যাকাউন্ট খুলে অফারের অপব্যবহার করলে অর্ডার বাতিল করা হতে
                  পারে।
                </p>
                <p>
                  <strong>সেকশন ৫ – ডিসকাউন্ট ও ক্যাম্পেইন:</strong> কুপন ও
                  ফ্ল্যাশ সেলের ছাড় নির্দিষ্ট শর্ত ও মেয়াদের ওপর নির্ভরশীল এবং
                  রিটার্নের ক্ষেত্রে কুপন ডিসকাউন্ট রিফান্ডযোগ্য নয়।
                </p>
                <p>
                  <strong>সেকশন ৬ – তৃতীয় পক্ষের লিঙ্ক:</strong> সোশ্যাল মিডিয়া বা
                  কুরিয়ার ট্র্যাকিংয়ের মতো বাহ্যিক লিঙ্কের কন্টেন্টের জন্য
                  ভলেরিও দায়ী নয়।
                </p>
                <p>
                  <strong>সেকশন ৭ – ব্যক্তিগত তথ্য:</strong> আপনার ব্যক্তিগত
                  তথ্যের সুরক্ষা আমাদের{" "}
                  <Link
                    href="/privacy-policy"
                    className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                  >
                    Privacy Policy
                  </Link>{" "}
                  দ্বারা পরিচালিত হয়।
                </p>
                <p>
                  <strong>সেকশন ৮ – ভুল ও অসঙ্গতি:</strong> পণ্যের তথ্য, মূল্য
                  বা স্টকে কোনো টাইপিং ভুল থাকলে ভলেরিও তা সংশোধন বা অর্ডার
                  বাতিলের অধিকার রাখে।
                </p>
                <p>
                  <strong>সেকশন ৯ – অর্ডার বাতিল ও স্টক:</strong> প্রি-ডিসপ্যাচ
                  কোয়ালিটি চেক (QC)-এ কোনো ত্রুটি ধরা পড়লে বা পণ্য স্টক আউট হয়ে
                  গেলে ভলেরিও অর্ডার বাতিল করতে পারে।
                </p>
                <p>
                  <strong>সেকশন ১০ – নিষিদ্ধ ব্যবহার:</strong> মিথ্যা তথ্য দেওয়া,
                  অন্যের তথ্য সংগ্রহ করা, হয়রানি করা বা সাইটের নিরাপত্তা বিঘ্নিত
                  করা কঠোরভাবে নিষিদ্ধ।
                </p>
                <p>
                  <strong>সেকশন ১১ – দায়বদ্ধতার সীমাবদ্ধতা:</strong> ব্যবহারের
                  পূর্বে পণ্যের উপাদান ও স্কিন-টাইপ নির্দেশিকা পড়ে নিন। পণ্যের
                  ভুল ব্যবহারজনিত কোনো ক্ষতির জন্য ভলেরিও দায়ী থাকবে না।
                </p>
                <p>
                  <strong>সেকশন ১২ – ক্ষতিপূরণ:</strong> আপনার শর্ত লঙ্ঘনের ফলে
                  কোনো তৃতীয় পক্ষের দাবি উঠলে তার দায় আপনাকে বহন করতে হবে।
                </p>
                <p>
                  <strong>সেকশন ১৩ – বিচ্ছিন্নতা:</strong> শর্তাবলীর কোনো অংশ
                  অকার্যকর প্রমাণিত হলেও বাকি শর্তাবলী যথারীতি কার্যকর থাকবে।
                </p>
                <p>
                  <strong>সেকশন ১৪ – অবসান:</strong> শর্ত লঙ্ঘনের ক্ষেত্রে
                  ভলেরিও যেকোনো সময় অ্যাকাউন্ট বা সেবা স্থগিত করতে পারে।
                </p>
                <p>
                  <strong>সেকশন ১৫ – প্রযোজ্য আইন:</strong> এই শর্তাবলী
                  বাংলাদেশের প্রচলিত ই-কমার্স ও ডিজিটাল কমার্স আইন অনুযায়ী
                  পরিচালিত হবে।
                </p>
                <p>
                  <strong>সেকশন ১৬ – শর্তাবলীর পরিবর্তন:</strong> ভলেরিও যেকোনো
                  সময় এই পাতায় শর্তাবলী আপডেট করতে পারে।
                </p>
                <p>
                  <strong>সেকশন ১৭ – যোগাযোগ:</strong> শর্তাবলী সম্পর্কে যেকোনো
                  প্রশ্নে{" "}
                  <Link
                    href="/contact"
                    className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                  >
                    Contact Us পেজে
                  </Link>{" "}
                  যোগাযোগ করুন।
                </p>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
