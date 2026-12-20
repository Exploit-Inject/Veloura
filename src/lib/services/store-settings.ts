import { getDatabase } from "@/lib/mongodb";

export const DEFAULT_COMPANY_NAME = "Volerio";

export interface PublicStoreSettings {
  companyName: string;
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
    const doc = await db.collection("site_settings").findOne({ key: "support" });
    const rawName =
      typeof doc?.companyName === "string" ? doc.companyName.trim() : "";

    return {
      companyName: rawName || DEFAULT_COMPANY_NAME,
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
      whatsappNumber: "",
      supportEmail: "",
      instagramUrl: "",
      facebookUrl: "",
      tiktokUrl: "",
      youtubeUrl: "",
    };
  }
}
