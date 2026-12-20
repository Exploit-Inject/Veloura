import { NextResponse } from "next/server";
import { getPublicStoreSettings } from "@/lib/services/store-settings";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getPublicStoreSettings();
  return NextResponse.json(settings);
}
