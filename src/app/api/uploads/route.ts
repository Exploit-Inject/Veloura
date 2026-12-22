import { NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/auth-server";
import { checkDistributedRateLimit } from "@/lib/security/distributed-rate-limit";
import { getClientIp } from "@/lib/security/rate-limit";
import {
  isCloudinaryConfigured,
  isImageStorageConfigured,
  isImgbbConfigured,
  sanitizeAndReencodeImage,
  uploadProductImage,
} from "@/lib/services/image-storage";

export async function GET() {
  const { errorResponse } = await requireApiPermission("products:write");
  if (errorResponse) return errorResponse;

  return NextResponse.json({
    configured: isImageStorageConfigured(),
    provider: isImgbbConfigured()
      ? "imgbb"
      : isCloudinaryConfigured()
        ? "cloudinary"
        : "none",
  });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = await checkDistributedRateLimit(`upload:${ip}`, 20, 60_000, {
    outagePolicy: "fail-closed",
  });
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          rate.mode === "fail-closed"
            ? "Service temporarily unavailable for security verification."
            : "Too many upload requests. Please wait.",
      },
      {
        status: rate.mode === "fail-closed" ? 503 : 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  const { errorResponse } = await requireApiPermission("products:write");
  if (errorResponse) return errorResponse;

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Expected multipart/form-data request." },
      { status: 400 }
    );
  }

  const file = formData.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json(
      { error: "Image file field 'file' is required." },
      { status: 400 }
    );
  }

  try {
    await sanitizeAndReencodeImage(file);
  } catch (err) {
    return NextResponse.json(
      {
        error:
          err instanceof Error ? err.message : "Invalid or malformed image.",
      },
      { status: 400 }
    );
  }

  if (!isImageStorageConfigured()) {
    return NextResponse.json(
      {
        error:
          "Image storage (ImgBB or Cloudinary) is not configured in environment variables. You can enter hosted image URLs directly.",
      },
      { status: 503 }
    );
  }

  try {
    const uploaded = await uploadProductImage(file);
    return NextResponse.json(uploaded, { status: 201 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Upload failed." },
      { status: 500 }
    );
  }
}
