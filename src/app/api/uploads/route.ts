import { NextResponse } from "next/server";
import { requireApiPermission } from "@/lib/auth-server";
import {
  isCloudinaryConfigured,
  uploadProductImage,
  validateImageFile,
} from "@/lib/services/image-storage";

export async function GET() {
  const { errorResponse } = await requireApiPermission("products:write");
  if (errorResponse) return errorResponse;

  return NextResponse.json({
    configured: isCloudinaryConfigured(),
    provider: isCloudinaryConfigured() ? "cloudinary" : "none",
  });
}

export async function POST(request: Request) {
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

  const validationError = validateImageFile(file);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        error:
          "Cloud image storage (Cloudinary) is not configured in environment variables. You can enter hosted image URLs directly.",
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
