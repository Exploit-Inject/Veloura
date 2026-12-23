const BANGLA_TO_ENGLISH_KEYWORDS: Record<string, string[]> = {
  "শ্যাম্পু": ["shampoo"],
  "কন্ডিশনার": ["conditioner"],
  "সিরাম": ["serum"],
  "ক্লিনজার": ["cleanser"],
  "ফেসওয়াশ": ["face wash", "cleanser"],
  "ময়েশ্চারাইজার": ["moisturizer"],
  "সানস্ক্রিন": ["sunscreen", "spf", "sun"],
  "টোনার": ["toner"],
  "ক্রিম": ["cream"],
  "লোশন": ["lotion"],
  "অয়েল": ["oil"],
  "তেল": ["oil"],
  "মাস্ক": ["mask"],
  "স্ক্রাব": ["scrub"],
  "জেল": ["gel"],
  "সাবান": ["soap"],
  "লিপ": ["lip"],
  "লিপস্টিক": ["lipstick"],
  "ঠোঁট": ["lip"],
  "চুল": ["hair"],
  "ত্বক": ["skin"],
  "মুখ": ["face"],
  "চোখ": ["eye"],
  "নখ": ["nail"],
  "বডি": ["body"],
  "পারফিউম": ["perfume", "fragrance"],
  "ফাউন্ডেশন": ["foundation"],
  "কনসিলার": ["concealer"],
  "প্রাইমার": ["primer"],
  "ব্লাশ": ["blush"],
  "পাউডার": ["powder"],
  "মাসকারা": ["mascara"],
  "ব্রণ": ["acne", "blemish"],
  "অ্যাকনে": ["acne"],
  "খুশকি": ["dandruff"],
  "ব্রাইটেনিং": ["brightening", "glow"],
  "নাইট": ["night"],
  "ডে": ["day"],
  "হাইড্রেটিং": ["hydrating", "hyaluronic"],
  "ভিটামিন": ["vitamin"],
  "নায়াসিনামাইড": ["niacinamide"],
  "সেরাভি": ["cerave"],
  "অর্ডিনারি": ["ordinary"],
  "রোড": ["rhode"],
};

export function expandBilingualSearchTerms(rawQuery: string): string[] {
  const trimmed = rawQuery.trim();
  if (!trimmed) return [];

  const terms = new Set<string>([trimmed]);
  for (const [bn, enList] of Object.entries(BANGLA_TO_ENGLISH_KEYWORDS)) {
    if (trimmed.includes(bn)) {
      for (const en of enList) {
        terms.add(en);
      }
    }
  }
  return Array.from(terms);
}
