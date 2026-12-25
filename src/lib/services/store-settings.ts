import { getDatabase } from "@/lib/mongodb";

export const DEFAULT_COMPANY_NAME = "Volerio";

export interface PublicStoreSettings {
  companyName: string;
  logoUrl: string;
  faviconUrl: string;
  baseDistrict: string;
  whatsappNumber: string;
  supportEmail: string;
  instagramUrl: string;
  facebookUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
}

export async function getPublicStoreSettings(): Promise<PublicStoreSettings> {
  if (!process.env.MONGODB_URI) {
    return {
      companyName: DEFAULT_COMPANY_NAME,
      logoUrl: "/images/logo/logo.png",
      faviconUrl: "/icon.svg",
      baseDistrict: "Dhaka",
      whatsappNumber: "",
      supportEmail: "",
      instagramUrl: "",
      facebookUrl: "",
      tiktokUrl: "",
      youtubeUrl: "",
    };
  }

  try {
    const db = await getDatabase();
    const [doc, shippingDoc] = await Promise.all([
      db.collection("site_settings").findOne({ key: "support" }),
      db.collection("site_settings").findOne({ key: "shipping" }),
    ]);
    const rawName =
      typeof doc?.companyName === "string" ? doc.companyName.trim() : "";

    return {
      companyName: rawName || DEFAULT_COMPANY_NAME,
      logoUrl:
        typeof doc?.logoUrl === "string" && doc.logoUrl.trim()
          ? doc.logoUrl.trim()
          : "/images/logo/logo.png",
      faviconUrl:
        typeof doc?.faviconUrl === "string" && doc.faviconUrl.trim()
          ? doc.faviconUrl.trim()
          : "/icon.svg",
      baseDistrict:
        typeof shippingDoc?.baseDistrict === "string" &&
        shippingDoc.baseDistrict.trim()
          ? shippingDoc.baseDistrict.trim()
          : "Dhaka",
      whatsappNumber:
        typeof doc?.whatsappNumber === "string" ? doc.whatsappNumber : "",
      supportEmail:
        typeof doc?.supportEmail === "string" ? doc.supportEmail : "",
      instagramUrl:
        typeof doc?.instagramUrl === "string" ? doc.instagramUrl : "",
      facebookUrl:
        typeof doc?.facebookUrl === "string" ? doc.facebookUrl : "",
      tiktokUrl: typeof doc?.tiktokUrl === "string" ? doc.tiktokUrl : "",
      youtubeUrl: typeof doc?.youtubeUrl === "string" ? doc.youtubeUrl : "",
    };
  } catch {
    return {
      companyName: DEFAULT_COMPANY_NAME,
      logoUrl: "/images/logo/logo.png",
      faviconUrl: "/icon.svg",
      baseDistrict: "Dhaka",
      whatsappNumber: "",
      supportEmail: "",
      instagramUrl: "",
      facebookUrl: "",
      tiktokUrl: "",
      youtubeUrl: "",
    };
  }
}
