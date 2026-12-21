import { NextRequest, NextResponse } from "next/server";
import { activateLicense, checkLicense } from "@/lib/license";

export async function GET(req: NextRequest) {
  const domain = req.headers.get("host") || "localhost";
  const status = await checkLicense(domain);
  return NextResponse.json(status);
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const licenseKey = String(body.license_key || "").trim();
    const domain = req.headers.get("host") || "localhost";
    const result = await activateLicense(licenseKey, domain);
    return NextResponse.json(result, { status: result.success ? 200 : 400 });
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid request payload." },
      { status: 400 }
    );
  }
}
