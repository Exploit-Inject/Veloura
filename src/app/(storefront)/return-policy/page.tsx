import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, ShieldCheck } from "lucide-react";
import { DEFAULT_SHIPPING_CONFIG } from "@/config/shipping";
import { getDatabase } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Return & Refund Policy",
  description:
    "Volerio return, replacement, and refund policy for beauty and cosmetics orders in Bangladesh.",
};

interface PolicyConfig {
  insideDhakaCharge: number;
  outsideDhakaCharge: number;
  whatsappNumber: string;
  supportEmail: string;
}

async function getPolicyConfig(): Promise<PolicyConfig> {
  try {
    const db = await getDatabase();
    const [shippingDoc, supportDoc] = await Promise.all([
      db.collection("site_settings").findOne({ key: "shipping" }),
      db.collection("site_settings").findOne({ key: "support" }),
    ]);

    return {
      insideDhakaCharge:
        typeof shippingDoc?.insideDhakaCharge === "number"
          ? shippingDoc.insideDhakaCharge
          : DEFAULT_SHIPPING_CONFIG.insideDhakaCharge,
      outsideDhakaCharge:
        typeof shippingDoc?.outsideDhakaCharge === "number"
          ? shippingDoc.outsideDhakaCharge
          : DEFAULT_SHIPPING_CONFIG.outsideDhakaCharge,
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
    return {
      insideDhakaCharge: DEFAULT_SHIPPING_CONFIG.insideDhakaCharge,
      outsideDhakaCharge: DEFAULT_SHIPPING_CONFIG.outsideDhakaCharge,
      whatsappNumber: "",
      supportEmail: "",
    };
  }
}

const ENGLISH_LINKS = [
  { id: "commitment", label: "Our Commitment at Volerio" },
  { id: "unboxing-rule", label: "1. Mandatory Unboxing Video Rule" },
  { id: "timeline", label: "2. Reporting Timeline & Replacement" },
  { id: "exclusions", label: "3. Non-Returnable Exclusions" },
  { id: "complaint", label: "4. How to Submit a Complaint" },
  { id: "logistics", label: "5. Return Packaging & Logistics" },
  { id: "qc-refund", label: "6. Quality Control & Refund Timeline" },
  { id: "charges", label: "7. Shipping & Settlement Charges" },
  { id: "gifts", label: "8. Discounts & Free Gift Adjustments" },
  { id: "bengali-policy", label: "বাংলা নীতিমালা (Bengali Policy)" },
];

export default async function ReturnPolicyPage() {
  const config = await getPolicyConfig();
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
              Returns &amp; Refunds
            </span>
          </nav>
          <h1 className="font-sans text-3xl font-bold tracking-tight text-[#171717] sm:text-4xl">
            Return &amp; Refund Policy
          </h1>
          <p className="max-w-3xl font-sans text-base leading-relaxed text-[#333333] sm:text-lg">
            Clear, transparent guidelines for returns, replacements, and refunds
            on beauty and cosmetics purchases at Volerio.
          </p>
        </header>

        <div className="grid items-start gap-8 lg:grid-cols-[290px_1fr]">
          {/* Left Sticky Navigation & Support */}
          <aside className="space-y-5 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-[#DFD7CC] bg-white p-5 shadow-xs">
              <p className="font-sans text-xs font-bold tracking-wider text-[#1B5E4A] uppercase">
                On This Page
              </p>
              <nav aria-label="Policy sections" className="mt-3 space-y-1">
                {ENGLISH_LINKS.map((item) => (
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
                <ShieldCheck className="h-5 w-5" />
                <h2 className="font-sans text-base font-bold text-[#171717]">
                  Need a hand?
                </h2>
              </div>
              <p className="mt-2 font-sans text-sm leading-relaxed text-[#333333]">
                Talk to the Volerio support team about your order, unboxing
                video, or return request.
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
            {/* Commitment */}
            <section
              id="commitment"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                Our Commitment at Volerio
              </h2>
              <p className="mt-3">
                At Volerio, our primary goal is to ensure that every beauty and
                skincare purchase you make is accurate, authentic, and arrives
                in perfect condition. While our team carefully inspects and
                packs every order, we understand that manufacturing defects or
                transit errors can occasionally happen. In such cases, we offer
                a structured replacement, return, and refund process under the
                terms outlined below.
              </p>
            </section>

            {/* 1. Unboxing Video */}
            <section
              id="unboxing-rule"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                1. Mandatory Requirement: The Unboxing Video Rule
              </h2>
              <p className="mt-3">
                To prevent misunderstandings and ensure accountability with our
                delivery partners, we follow a strict verification rule for
                claims involving missing, broken, or wrong items:
              </p>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>The Procedure:</strong> At the time of delivery, you
                  must either inspect the parcel in front of the delivery rider{" "}
                  <strong>OR</strong> record a continuous, unedited unboxing
                  video starting before the outer seal/packaging is opened.
                </li>
                <li>
                  <strong>Claims Without Video:</strong> Complaints regarding a
                  missing item, transit breakage, leakage, or receiving an
                  incorrect product cannot be accepted without a clear,
                  continuous unboxing video showing the shipping label and the
                  opened contents.
                </li>
              </ul>
            </section>

            {/* 2. Reporting Timeline */}
            <section
              id="timeline"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                2. Reporting Timeline and Replacement Guarantee
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>24-Hour Damage / Wrong Item Reporting:</strong> If a
                  product arrives damaged, leaked, defective, or different from
                  what you ordered, please report it within{" "}
                  <strong>24 hours</strong> of delivery along with your order
                  number and unboxing video.
                </li>
                <li>
                  <strong>7-Day Replacement / Return Window:</strong> Eligible
                  unopened, sealed, and unused products may be returned or
                  replaced within <strong>7 days</strong> of delivery, provided
                  all original seals and packaging remain completely intact.
                </li>
              </ul>
            </section>

            {/* 3. Exclusions */}
            <section
              id="exclusions"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                3. Exclusions: When Returns, Exchanges &amp; Refunds Are Not
                Applicable
              </h2>
              <p className="mt-3">
                For hygiene, safety, and product integrity reasons, we cannot
                accept returns or issue refunds in the following situations:
              </p>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Opened or Used Cosmetics:</strong> Skincare, makeup,
                  lip products, serums, or fragrances whose hygiene seal,
                  safety sticker, or factory wrapping has been opened, broken,
                  swatched, or tested.
                </li>
                <li>
                  <strong>Physical Damage After Delivery:</strong> Products
                  dropped, melted, exposed to heat/water, or damaged by the
                  customer after delivery.
                </li>
                <li>
                  <strong>Clearance &amp; Final Sale Items:</strong> Products
                  purchased under Clearance Sale or explicitly marked as
                  non-returnable.
                </li>
                <li>
                  <strong>Non-Resalable Condition:</strong> Items with
                  scratches, stains, missing outer boxes, or damaged packaging
                  that prevent resale.
                </li>
              </ul>
            </section>

            {/* 4. Submit Complaint */}
            <section
              id="complaint"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                4. How to Submit a Return or Refund Request
              </h2>
              <p className="mt-3">
                Please inspect your parcel promptly after delivery and submit a
                written request with your <strong>Order Number</strong>,{" "}
                <strong>Phone Number</strong>, and{" "}
                <strong>Unboxing Video / Photos</strong>:
              </p>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Contact Form (Recommended):</strong> Submit a message
                  via our{" "}
                  <Link
                    href="/contact"
                    className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                  >
                    Contact Us page
                  </Link>{" "}
                  for official tracking.
                </li>
                {config.supportEmail && (
                  <li>
                    <strong>Email:</strong>{" "}
                    <a
                      href={`mailto:${config.supportEmail}`}
                      className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                    >
                      {config.supportEmail}
                    </a>
                  </li>
                )}
                {cleanWa && (
                  <li>
                    <strong>WhatsApp Support:</strong>{" "}
                    <a
                      href={`https://wa.me/${cleanWa}`}
                      target="_blank"
                      rel="noreferrer"
                      className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                    >
                      {config.whatsappNumber}
                    </a>
                  </li>
                )}
              </ul>
            </section>

            {/* 5. Return Logistics */}
            <section
              id="logistics"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                5. Return Logistics and Packaging Requirements
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Complete Package:</strong> Return the item with the
                  original invoice/order slip, outer box, inner protective
                  packaging, seals, labels, and any complimentary gifts included
                  with the order.
                </li>
                <li>
                  <strong>Protective Packing:</strong> Place the product inside
                  a protective outer box or padded parcel bag before handing it
                  to the courier so it is not damaged in transit.
                </li>
                <li>
                  <strong>Pick-Up / Courier Return:</strong> Once approved by
                  our team, we will share the return dispatch instructions.
                  Where courier pick-up is arranged for customer-initiated
                  returns, applicable courier fees must be settled beforehand.
                </li>
              </ul>
            </section>

            {/* 6. QC & Refund */}
            <section
              id="qc-refund"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                6. Quality Control and Refund Settlement
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Quality Control (QC) Inspection:</strong> Every
                  returned item undergoes a QC check upon arrival at our
                  warehouse. Returns with missing parts, broken seals, or
                  customer-caused box damage cannot be accepted.
                </li>
                <li>
                  <strong>Refund Timeline:</strong> Once the returned product
                  passes QC, your refund or replacement is processed within{" "}
                  <strong>72 hours</strong>.
                </li>
              </ul>
            </section>

            {/* 7. Shipping Charges */}
            <section
              id="charges"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                7. Shipping and Settlement Charges
              </h2>
              <ul className="mt-4 list-disc space-y-2.5 pl-6">
                <li>
                  <strong>Faulty, Damaged, or Wrong Product:</strong> If the
                  return is due to an error on Volerio&apos;s part or transit
                  damage verified by an unboxing video, Volerio bears the return
                  delivery charge (up to{" "}
                  <strong>৳{config.insideDhakaCharge}</strong> inside Dhaka and{" "}
                  <strong>৳{config.outsideDhakaCharge}</strong> outside Dhaka).
                </li>
                <li>
                  <strong>Change of Mind:</strong> If an unopened, eligible
                  return is requested due to a change of mind, the customer is
                  responsible for all round-trip courier charges and any
                  applicable payment settlement fees.
                </li>
              </ul>
            </section>

            {/* 8. Gifts & Discounts */}
            <section
              id="gifts"
              className="scroll-mt-24 rounded-2xl border border-[#DFD7CC] bg-white p-6 shadow-xs sm:p-8"
            >
              <h2 className="text-xl font-bold text-[#171717] sm:text-2xl">
                8. Promotional Discounts and Free Gift Adjustments
              </h2>
              <p className="mt-3">
                If your order included any free promotional gift, bundle bonus,
                or cashback benefit, those items must be returned alongside the
                main product. Otherwise, the retail value of the unreturned
                gift or cashback benefit will be deducted from the final refund
                amount.
              </p>
            </section>

            {/* Part 2: Bengali Version */}
            <section
              id="bengali-policy"
              className="scroll-mt-24 rounded-2xl border-2 border-[#1B5E4A]/30 bg-white p-6 shadow-xs sm:p-8"
            >
              <span className="inline-block rounded-md bg-[#EEF4F1] px-3 py-1 text-xs font-bold tracking-wider text-[#144738] uppercase">
                বাংলা সংস্করণ (Bengali)
              </span>
              <h2 className="mt-3 text-2xl font-bold text-[#171717]">
                ভলেরিও (Volerio)-এর বিস্তারিত রিটার্ন ও রিফান্ড নীতিমালা
              </h2>
              <p className="mt-3">
                <strong>ভলেরিওর অঙ্গীকার:</strong> আমাদের মূল লক্ষ্য হলো আপনার
                প্রতিটি বিউটি ও স্কিনকেয়ার কেনাকাটা যেন শতভাগ অথেনটিক এবং
                ত্রুটিমুক্ত হয়। এরপরেও যদি কোনো পণ্যে তৈরিগত ত্রুটি (manufacturing
                fault) থাকে, ডেলিভারির সময় ভেঙে যায়, অথবা আপনার অর্ডার করা পণ্যের
                বদলে ভিন্ন পণ্য যায়, তাহলে নিচের শর্তাবলি অনুযায়ী আপনি পণ্যটি
                রিপ্লেসমেন্ট বা রিটার্ন করতে পারবেন।
              </p>

              <div className="mt-6 space-y-5">
                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ১. আনবক্সিং ভিডিও ধারণের বাধ্যতামূলক নিয়ম
                  </h3>
                  <p className="mt-1.5">
                    ডেলিভারি নেওয়ার সময় ডেলিভারি রাইডারের সামনে পার্সেলটি যাচাই
                    করুন <strong>অথবা</strong> পার্সেল খোলার শুরু থেকে শেষ পর্যন্ত
                    একটি নিরবচ্ছিন্ন (unedited) আনবক্সিং ভিডিও ধারণ করুন। আনবক্সিং
                    ভিডিও ছাড়া প্যাকেটে পণ্য কম থাকা, ভেঙে যাওয়া বা ভুল পণ্য পাওয়ার
                    অভিযোগ গ্রহণযোগ্য হবে না।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ২. অভিযোগের সময়সীমা ও রিপ্লেসমেন্ট সুবিধা
                  </h3>
                  <p className="mt-1.5">
                    পণ্য ভাঙা, লিকেজ বা ভুল হলে ডেলিভারির <strong>২৪ ঘণ্টার মধ্যে</strong>{" "}
                    আমাদের জানাতে হবে। আর সম্পূর্ণ অক্ষত ও সিল-ইনট্যাক্ট পণ্য
                    নির্দিষ্ট শর্ত সাপেক্ষে <strong>৭ দিনের মধ্যে</strong> রিটার্ন
                    বা রিপ্লেসমেন্টের জন্য আবেদন করা যাবে।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৩. যে সকল ক্ষেত্রে রিটার্ন বা রিফান্ড প্রযোজ্য হবে না
                  </h3>
                  <ul className="mt-1.5 list-disc space-y-1.5 pl-6">
                    <li>
                      কসমেটিকস বা স্কিনকেয়ার পণ্যের হাইজিন সিল, স্টিকার বা প্লাস্টিক
                      র‍্যাপিং খোলা বা ব্যবহার করা হলে।
                    </li>
                    <li>
                      ডেলিভারির পর ক্রেতার অসাবধানতায় পণ্য ভেঙে গেলে বা ক্ষতিগ্রস্ত
                      হলে।
                    </li>
                    <li>ক্লিয়ারেন্স সেল বা বিশেষ অফারের নন-রিটার্নেবল পণ্য।</li>
                    <li>
                      মূল বক্স বা প্যাকেজিং নষ্ট হলে এবং পণ্যটি পুনরায় বিক্রিযোগ্য
                      অবস্থায় না থাকলে।
                    </li>
                  </ul>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৪. অভিযোগ জানানোর প্রক্রিয়া
                  </h3>
                  <p className="mt-1.5">
                    অর্ডার নম্বর ও আনবক্সিং ভিডিওসহ আমাদের{" "}
                    <Link
                      href="/contact"
                      className="font-semibold text-[#1B5E4A] underline underline-offset-4"
                    >
                      Contact Us পেজের
                    </Link>{" "}
                    মাধ্যমে লিখিত অভিযোগ পাঠান। প্রয়োজনে আমাদের সাপোর্ট ইমেইল বা
                    হোয়াটসঅ্যাপে যোগাযোগ করতে পারেন।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৫. রিটার্ন প্যাকেজিং ও কুরিয়ার নিয়ম
                  </h3>
                  <p className="mt-1.5">
                    রিটার্ন অনুমোদিত হলে পণ্যের সাথে পাওয়া ইনভয়েস, মূল বক্স, সিল ও
                    যেকোনো ফ্রি গিফটসহ সুরক্ষিতভাবে বক্স করে পাঠাতে হবে।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৬. কোয়ালিটি কন্ট্রোল (QC) ও রিফান্ড সময়সীমা
                  </h3>
                  <p className="mt-1.5">
                    পণ্যটি আমাদের অফিসে পৌঁছানোর পর কোয়ালিটি কন্ট্রোল চেক করা হবে।
                    সবকিছু ঠিক থাকলে পরবর্তী <strong>৭২ ঘণ্টার মধ্যে</strong> রিফান্ড
                    বা রিপ্লেসমেন্ট সম্পন্ন করা হবে।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৭. ডেলিভারি চার্জ ও পেমেন্ট সেটেলমেন্ট
                  </h3>
                  <p className="mt-1.5">
                    ভলেরিওর ভুল বা পণ্যের ত্রুটির কারণে রিটার্ন হলে ডেলিভারি চার্জ
                    ভলেরিও বহন করবে (ঢাকার ভেতরে সর্বোচ্চ{" "}
                    <strong>৳{config.insideDhakaCharge}</strong> এবং ঢাকার বাইরে{" "}
                    <strong>৳{config.outsideDhakaCharge}</strong>)। তবে মত
                    পরিবর্তনের (Change of Mind) কারণে রিটার্ন করলে সম্পূর্ণ কুরিয়ার
                    চার্জ ক্রেতাকে বহন করতে হবে।
                  </p>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-[#171717]">
                    ৮. গিফট ও ডিসকাউন্ট সমন্বয়
                  </h3>
                  <p className="mt-1.5">
                    অর্ডারের সাথে কোনো ফ্রি গিফট বা ক্যাশব্যাক থাকলে তা ফেরত দিতে
                    হবে, নতুবা রিফান্ড অ্যামাউন্ট থেকে সমপরিমাণ মূল্য সমন্বয় করা
                    হবে।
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
