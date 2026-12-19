import crypto from "node:crypto";

export interface UploadedImageResult {
  url: string;
  publicId: string;
}

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    return "Unsupported image format. Allowed types: JPEG, PNG, WebP.";
  }
  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image file size must be between 1 byte and 5 MB.";
  }
  return null;
}

/**
 * Uploads an image buffer to Cloudinary when configured.
 * Throws a clear error if Cloudinary credentials are not configured.
 */
export async function uploadProductImage(
  file: File,
  folder = "veloura/products"
): Promise<UploadedImageResult> {
  const validationError = validateImageFile(file);
  if (validationError) {
    throw new Error(validationError);
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET, or provide direct image URLs."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(signaturePayload)
    .digest("hex");

  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", apiKey);
  formData.append("timestamp", timestamp);
  formData.append("folder", folder);
  formData.append("signature", signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    { method: "POST", body: formData }
  );

  if (!response.ok) {
    throw new Error("Cloud image upload failed.");
  }

  const data = (await response.json()) as {
    secure_url?: string;
    public_id?: string;
  };

  if (!data.secure_url || !data.public_id) {
    throw new Error("Invalid response from cloud image provider.");
  }

  return {
    url: data.secure_url,
    publicId: data.public_id,
  };
}
