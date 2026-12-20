import type { Metadata } from "next";
import Link from "next/link";
import { Lock, MessageCircle } from "lucide-react";
import { getDatabase } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Volerio collects, uses, protects, and manages your personal information.",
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
  { id: "intro", label: "Introduction" },
  { id: "data-collected", label: "1. What Data We Collect" },
  { id: "how-collected", label: "2. How We Collect Your Data" },
  { id: "how-used", label: "3. How We Use Your Data" },
  { id: "tracking", label: "4. Analytics & Personalization" },
  { id: "sharing", label: "5. How We Share Your Data" },
  { id: "cookies", label: "6. Cookies & Similar Technologies" },
  { id: "rights", label: "7. Your Choices & Rights" },
  { id: "children", label: "8. Children's Privacy" },
  { id: "security", label: "9. Data Security & Retention" },
  { id: "changes", label: "10. Changes to This Policy" },
  { id: "contact-privacy", label: "11. Contact Us" },
  { id: "bengali-privacy", label: "বাংলা নীতিমালা (Bengali Policy)" },
];

export default async function PrivacyPolicyPage() {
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
            <span className="font-medium text-[#171717]">Privacy Policy</span>
          </nav>
          <h1 className="font-sans text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="max-w-3xl font-sans text-base leading-relaxed text-[#333333] sm:text-lg">
            How Volerio collects, uses, and protects your personal information
            when you browse and shop with us.
          </p>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-[290px_1fr]">
          {/* Left Sticky Navigation & Support */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#DFD7CC] bg-white p-5 shadow-xs">
              <p className="font-sans text-xs font-bold tracking-wider text-[#1B5E4A] uppercase">
                On This Page
              </p>
              <nav aria-label="Privacy policy sections" className="mt-3 space-y-1">
                {SECTION_LINKS.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className="block rounded-lg px-2.5 py-2 font-sans text-sm font-medium text-[#262626] transition-colors hover:bg-[#EEF4F1] hover:text-[#144738]"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>
            </div>

            <div className="rounded-2xl border border-[#DFD7CC] bg-white p-5 shadow-xs">
              <div className="flex items-center gap-2 text-[#1B5E4A]">
                <Lock className="h-5 w-5" />
                <h2 className="font-sans text-base font-bold text-[#171717]">
                  Privacy Questions?
                </h2>
              </div>
              <p className="mt-2 font-sans text-sm leading-relaxed text-[#333333]">
                Contact the Volerio team regarding your account data, corrections,
                or deletion requests.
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

          {/* Main Policy Content */}
          <div className="space-y-6 font-sans text-base leading-[1.75] text-[#222222] sm:text-[17px]">
            <section
              id="intro"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <p className="text-sm font-semibold text-[#1B5E4A]">
                Last Updated: December 2026
              </p>
              <h2 className="mt-2 text-xl font-bold text-[#171717] sm:text-2xl">
                Introduction
              </h2>
              <p className="mt-3">
                Volerio (&ldquo;we,&rdquo; &ldquo;us,&rdquo; or &ldquo;our&rdquo;)
                operates this e-commerce platform to provide authentic beauty
                and cosmetics products across Bangladesh. We respect your
                privacy and are committed to safeguarding your personal data.
                This Privacy Policy explains what information we collect, how we
                use it, and the rights you have over your data.
              </p>
            </section>

            <section
              id="data-collected"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                1. What Data We Collect
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Personal &amp; Account Information:</strong> Full name,
                  email address, phone number, saved delivery addresses (city,
                  area, street address), and encrypted account credentials.
                </li>
                <li>
                  <strong>Order &amp; Payment Information:</strong> Purchased
                  products, order numbers, delivery notes, and Cash on Delivery
                  (COD) or payment settlement status. If online payment gateways
                  are enabled in the future, raw card or wallet credentials are
                  handled directly by the payment provider and never stored on
                  Volerio servers.
                </li>
                <li>
                  <strong>Browsing &amp; Preference Data:</strong> Shopping cart
                  items, wishlist products, and search queries (for signed-in
                  customers to power relevant recommendations).
                </li>
                <li>
                  <strong>Communications:</strong> Messages submitted via our
                  Contact Us form, customer support inquiries, and product
                  reviews.
                </li>
              </ul>
            </section>

            <section
              id="how-collected"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                2. How We Collect Your Data
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Directly from You:</strong> When you create an
                  account, place a guest or registered order, save an address,
                  write a product review, or contact support.
                </li>
                <li>
                  <strong>Automatically:</strong> Through essential browser
                  cookies and local storage used to keep you signed in and
                  preserve your shopping cart.
                </li>
              </ul>
            </section>

            <section
              id="how-used"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                3. How We Use Your Data
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Order Fulfillment &amp; Delivery:</strong> To confirm
                  orders, coordinate courier dispatch across Bangladesh, and
                  update order tracking status.
                </li>
                <li>
                  <strong>Account &amp; Customer Support:</strong> To manage your
                  profile, saved addresses, notifications, and respond to your
                  support requests.
                </li>
                <li>
                  <strong>Personalization:</strong> To display relevant{" "}
                  <em>For You</em> product recommendations for signed-in
                  customers based on their past searches and orders.
                </li>
                <li>
                  <strong>Security &amp; Compliance:</strong> To prevent
                  unauthorized access, duplicate/fraudulent orders, and maintain
                  accurate financial and audit records.
                </li>
              </ul>
            </section>

            <section
              id="tracking"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                4. Analytics &amp; Personalization
              </h2>
              <p className="mt-3">
                When you are signed in, Volerio uses your recent search terms
                and purchase history internally to surface relevant products in
                your storefront experience. We do not sell your browsing history
                to external data brokers.
              </p>
            </section>

            <section
              id="sharing"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                5. How We Share Your Data
              </h2>
              <p className="mt-3">
                We do not sell or rent your personal data. We share information
                only when strictly necessary to operate our service:
              </p>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Courier &amp; Delivery Partners:</strong> Name, phone
                  number, and delivery address needed to deliver your parcel.
                </li>
                <li>
                  <strong>Infrastructure &amp; Payment Providers:</strong> Trusted
                  hosting, database, and (where enabled) payment settlement
                  partners under confidentiality safeguards.
                </li>
                <li>
                  <strong>Legal Obligations:</strong> When required by law,
                  court order, or to protect against fraud.
                </li>
              </ul>
            </section>

            <section
              id="cookies"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                6. Cookies &amp; Similar Technologies
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Essential Session Cookies:</strong> Required for
                  secure login, session verification, and protecting your
                  account.
                </li>
                <li>
                  <strong>Cart &amp; Preference Storage:</strong> Used to keep
                  your shopping cart items intact between visits.
                </li>
                <li>
                  <strong>Browser Controls:</strong> You can clear or block
                  cookies in your browser settings, though disabling essential
                  cookies may prevent sign-in or checkout from working properly.
                </li>
              </ul>
            </section>

            <section
              id="rights"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                7. Your Choices &amp; Rights
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Access &amp; Correction:</strong> You can view and
                  update your name, phone number, and saved addresses anytime
                  from{" "}
                  <Link
                    href="/account"
                    className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                  >
                    My Account
                  </Link>
                  .
                </li>
                <li>
                  <strong>Data Deletion:</strong> You may request account or
                  personal data deletion by contacting our support team.
                </li>
              </ul>
            </section>

            <section
              id="children"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                8. Children&apos;s Privacy
              </h2>
              <p className="mt-3">
                Volerio is not intended for children under the age of 13. We do
                not knowingly collect personal information from children under
                13. If you believe a child has provided personal data to us,
                please contact us so we can remove it promptly.
              </p>
            </section>

            <section
              id="security"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                9. Data Security &amp; Retention
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Security Controls:</strong> We use HTTPS/TLS
                  encryption in transit, hashed passwords, signed HTTP-only
                  session cookies, and strict server-side role checks so
                  customers can only access their own orders and profile data.
                </li>
                <li>
                  <strong>Retention:</strong> Order and invoice records are
                  retained as needed for customer service, accounting, and legal
                  compliance. Account profile data is kept while your account
                  remains active.
                </li>
              </ul>
            </section>

            <section
              id="changes"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                10. Changes to This Policy
              </h2>
              <p className="mt-3">
                We may update this Privacy Policy periodically to reflect
                improvements or legal requirements. Any updates will be posted
                on this page with an updated &ldquo;Last Updated&rdquo; date.
              </p>
            </section>

            <section
              id="contact-privacy"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                11. Contact Us
              </h2>
              <p className="mt-3">
                If you have questions or requests regarding your privacy, please
                reach out through our{" "}
                <Link
                  href="/contact"
                  className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                >
                  Contact Us page
                </Link>
                {config.supportEmail ? (
                  <>
                    {" "}
                    or email{" "}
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
              id="bengali-privacy"
              className="scroll-mt-24 rounded-2xl border-2 border-[#1B5E4A]/30 bg-white p-6 shadow-xs sm:p-8"
            >
              <span className="inline-block rounded-md bg-[#EEF4F1] px-3 py-1 text-xs font-bold tracking-wider text-[#144738] uppercase">
                বাংলা সংস্করণ (Bengali)
              </span>
              <h2 className="mt-3 text-2xl font-bold text-[#171717]">
                ভলেরিও (Volerio)-এর বিস্তারিত গোপনীয়তা নীতি (Privacy Policy)
              </h2>
              <p className="mt-3">
                <strong>ভূমিকা:</strong> ভলেরিও আপনার ব্যক্তিগত তথ্যের সুরক্ষা ও
                গোপনীয়তা বজায় রাখতে প্রতিশ্রুতিবদ্ধ। আমরা কীভাবে আপনার তথ্য
                সংগ্রহ, ব্যবহার এবং সংরক্ষণ করি তা এখানে সহজভাবে তুলে ধরা হলো।
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ১. আমরা কী কী তথ্য সংগ্রহ করি?
                  </h3>
                  <ul className="mt-1.5 list-disc space-y-1.5 pl-6">
                    <li>
                      <strong>ব্যক্তিগত ও অ্যাকাউন্ট তথ্য:</strong> আপনার নাম,
                      ইমেইল, ফোন নম্বর, ডেলিভারি ঠিকানা এবং এনক্রিপ্টেড পাসওয়ার্ড।
                    </li>
                    <li>
                      <strong>অর্ডার ও পেমেন্ট তথ্য:</strong> অর্ডারকৃত পণ্য,
                      অর্ডার নম্বর এবং ক্যাশ অন ডেলিভারি (COD) বা পেমেন্ট স্ট্যাটাস।
                    </li>
                    <li>
                      <strong>ব্রাউজিং ও পছন্দ:</strong> কার্ট আইটেম, উইশলিস্ট
                      এবং লগ-ইন করা ব্যবহারকারীর সার্চ ইতিহাস।
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ২. তথ্য সংগ্রহের পদ্ধতি
                  </h3>
                  <p className="mt-1.5">
                    অ্যাকাউন্ট তৈরি, অর্ডার প্লেস, ঠিকানা সংরক্ষণ বা Contact Us
                    ফর্ম পূরণের সময় সরাসরি আপনার কাছ থেকে এবং লগ-ইন ও কার্ট সচল
                    রাখতে প্রয়োজনীয় কুকিজের মাধ্যমে স্বয়ংক্রিয়ভাবে তথ্য সংগ্রহ করা
                    হয়।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৩. তথ্যের ব্যবহার
                  </h3>
                  <p className="mt-1.5">
                    অর্ডার কনফার্মেশন ও কুরিয়ার ডেলিভারি সম্পন্ন করা, অ্যাকাউন্ট
                    ও সাপোর্ট সেবা প্রদান, লগ-ইন করা গ্রাহকের জন্য{" "}
                    <em>For You</em> পণ্যের সুপারিশ দেখানো এবং জালিয়াতি প্রতিরোধে
                    আপনার তথ্য ব্যবহৃত হয়।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৪. তথ্য শেয়ারিং
                  </h3>
                  <p className="mt-1.5">
                    আমরা আপনার ব্যক্তিগত তথ্য কারো কাছে বিক্রি বা ভাড়া দেই না।
                    শুধুমাত্র পণ্য ডেলিভারির জন্য কুরিয়ার পার্টনার, প্রয়োজনীয়
                    টেকনিক্যাল সেবা প্রদানকারী বা আইনি বাধ্যবাধকতার ক্ষেত্রে
                    সীমিত তথ্য শেয়ার করা হয়।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৫. কুকিজ (Cookies)
                  </h3>
                  <p className="mt-1.5">
                    আপনার লগ-ইন সেশন নিরাপদ রাখতে এবং শপিং কার্টের পণ্য মনে রাখতে
                    প্রয়োজনীয় কুকিজ ব্যবহৃত হয়। ব্রাউজার সেটিংস থেকে আপনি কুকিজ
                    নিয়ন্ত্রণ করতে পারেন।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৬. আপনার অধিকার
                  </h3>
                  <p className="mt-1.5">
                    আপনি যেকোনো সময়{" "}
                    <Link
                      href="/account"
                      className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                    >
                      My Account
                    </Link>{" "}
                    থেকে আপনার নাম, ফোন নম্বর ও ঠিকানা পরিবর্তন করতে পারেন এবং
                    ডেটা মুছে ফেলার জন্য আমাদের সাপোর্টে অনুরোধ করতে পারেন।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৭. শিশুদের গোপনীয়তা
                  </h3>
                  <p className="mt-1.5">
                    আমাদের সেবা ১৩ বছরের কম বয়সী শিশুদের জন্য নয় এবং আমরা
                    জেনেশুনে তাদের কোনো তথ্য সংগ্রহ করি না।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৮. ডেটা নিরাপত্তা ও যোগাযোগ
                  </h3>
                  <p className="mt-1.5">
                    আপনার তথ্য সুরক্ষায় HTTPS/TLS এনক্রিপশন, হ্যাশড পাসওয়ার্ড এবং
                    সার্ভার-সাইড অ্যাক্সেস কন্ট্রোল ব্যবহার করা হয়। গোপনীয়তা
                    সংক্রান্ত যেকোনো প্রশ্নে{" "}
                    <Link
                      href="/contact"
                      className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                    >
                      Contact Us পেজে
                    </Link>{" "}
                    যোগাযোগ করুন।
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
