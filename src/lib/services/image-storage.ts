import crypto from "node:crypto";
import sharp from "sharp";

export interface UploadedImageResult {
  url: string;
  publicId: string;
}

export interface SanitizedImageResult {
  buffer: Buffer;
  mimeType: "image/jpeg" | "image/png" | "image/webp";
  extension: ".jpg" | ".png" | ".webp";
  width: number;
  height: number;
}

const ALLOWED_MIME_TO_EXT: Record<string, readonly string[]> = {
  "image/jpeg": [".jpg", ".jpeg"],
  "image/png": [".png"],
  "image/webp": [".webp"],
};

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MAX_IMAGE_DIMENSION = 10_000;
const MAX_INPUT_PIXELS = 100_000_000; // 100 MP decompression bomb guard

export function isImgbbConfigured(): boolean {
  return Boolean(process.env.IMGBB_API_KEY);
}

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

export function isImageStorageConfigured(): boolean {
  return isImgbbConfigured() || isCloudinaryConfigured();
}

export function validateImageFile(file: File): string | null {
  if (!(file.type in ALLOWED_MIME_TO_EXT)) {
    return "Unsupported image format. Allowed types: JPEG, PNG, WebP.";
  }

  if (file.name) {
    const lowerName = file.name.trim().toLowerCase();
    if (
      lowerName.endsWith(".svg") ||
      lowerName.endsWith(".html") ||
      lowerName.endsWith(".exe") ||
      lowerName.endsWith(".js") ||
      lowerName.endsWith(".php")
    ) {
      return "SVG, HTML, and executable files are not permitted.";
    }
    const allowedExts = ALLOWED_MIME_TO_EXT[file.type];
    if (!allowedExts.some((ext) => lowerName.endsWith(ext))) {
      return "File extension does not match image MIME type.";
    }
  }

  if (file.size <= 0 || file.size > MAX_IMAGE_SIZE_BYTES) {
    return "Image file size must be between 1 byte and 5 MB.";
  }
  return null;
}

function validatePngStructure(bytes: Uint8Array): boolean {
  if (bytes.length < 33) return false;
  const sig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  for (let i = 0; i < sig.length; i++) {
    if (bytes[i] !== sig[i]) return false;
  }
  if (
    bytes[12] !== 0x49 ||
    bytes[13] !== 0x48 ||
    bytes[14] !== 0x44 ||
    bytes[15] !== 0x52
  ) {
    return false;
  }
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const width = view.getUint32(16, false);
  const height = view.getUint32(20, false);
  return (
    width > 0 &&
    height > 0 &&
    width <= MAX_IMAGE_DIMENSION &&
    height <= MAX_IMAGE_DIMENSION
  );
}

function validateJpegStructure(bytes: Uint8Array): boolean {
  if (bytes.length < 12) return false;
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8 || bytes[2] !== 0xff) {
    return false;
  }
  let offset = 2;
  while (offset + 3 < bytes.length) {
    if (bytes[offset] !== 0xff) return false;
    const marker = bytes[offset + 1];
    if (marker === 0x00 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd9)) {
      if (marker === 0xd9) break;
      offset += 2;
      continue;
    }
    if (offset + 4 > bytes.length) return false;
    const segLen = (bytes[offset + 2] << 8) | bytes[offset + 3];
    if (segLen < 2) return false;

    const isSof =
      (marker >= 0xc0 && marker <= 0xc3) ||
      (marker >= 0xc5 && marker <= 0xc7) ||
      (marker >= 0xc9 && marker <= 0xcb) ||
      (marker >= 0xcd && marker <= 0xcf);
    if (isSof) {
      if (offset + 9 > bytes.length) return false;
      const height = (bytes[offset + 5] << 8) | bytes[offset + 6];
      const width = (bytes[offset + 7] << 8) | bytes[offset + 8];
      return (
        width > 0 &&
        height > 0 &&
        width <= MAX_IMAGE_DIMENSION &&
        height <= MAX_IMAGE_DIMENSION
      );
    }

    if (marker === 0xda) return false;
    offset += 2 + segLen;
  }
  return false;
}

function validateWebpStructure(bytes: Uint8Array): boolean {
  if (bytes.length < 24) return false;
  if (
    bytes[0] !== 0x52 ||
    bytes[1] !== 0x49 ||
    bytes[2] !== 0x46 ||
    bytes[3] !== 0x46 ||
    bytes[8] !== 0x57 ||
    bytes[9] !== 0x45 ||
    bytes[10] !== 0x42 ||
    bytes[11] !== 0x50
  ) {
    return false;
  }
  const isVp8 = bytes[12] === 0x56 && bytes[13] === 0x50 && bytes[14] === 0x38;
  const validSub =
    bytes[15] === 0x20 || bytes[15] === 0x4c || bytes[15] === 0x58;
  return isVp8 && validSub;
}

/**
 * Verifies file extension, magic bytes, structural headers/dimensions,
 * and rejects embedded HTML/SVG script payloads.
 */
export async function validateImageMagicBytes(
  file: File
): Promise<string | null> {
  const basicError = validateImageFile(file);
  if (basicError) return basicError;

  const bytes = new Uint8Array(await file.arrayBuffer());
  const fullSample = new TextDecoder("utf-8", { fatal: false })
    .decode(bytes.slice(0, Math.min(bytes.length, 65_536)))
    .toLowerCase();
  if (fullSample.includes("<svg") || fullSample.includes("<script")) {
    return "Embedded script or SVG content is not permitted.";
  }

  let valid = false;
  if (file.type === "image/png") {
    valid = validatePngStructure(bytes);
  } else if (file.type === "image/jpeg") {
    valid = validateJpegStructure(bytes);
  } else if (file.type === "image/webp") {
    valid = validateWebpStructure(bytes);
  }

  if (!valid) {
    return "Invalid or malformed image file. Upload a genuine JPEG, PNG, or WebP image.";
  }
  return null;
}

/**
 * Decodes an uploaded image with Sharp, validates its decoded format and dimensions,
 * strips all EXIF/ICC/XMP metadata, and re-encodes it into a clean raster buffer.
 */
export async function sanitizeAndReencodeImage(
  file: File
): Promise<SanitizedImageResult> {
  const preCheckError = await validateImageMagicBytes(file);
  if (preCheckError) {
    throw new Error(preCheckError);
  }

  const inputBuffer = Buffer.from(await file.arrayBuffer());
  const pipeline = sharp(inputBuffer, {
    failOn: "error",
    limitInputPixels: MAX_INPUT_PIXELS,
  });

  const meta = await pipeline.metadata();
  if (
    !meta.format ||
    !["jpeg", "png", "webp"].includes(meta.format) ||
    !meta.width ||
    !meta.height ||
    meta.width > MAX_IMAGE_DIMENSION ||
    meta.height > MAX_IMAGE_DIMENSION
  ) {
    throw new Error("Decoded image format or dimensions are invalid.");
  }

  // Omitting `.withMetadata()` strips EXIF, GPS, XMP, and ICC profiles.
  const oriented = pipeline.rotate();

  if (meta.format === "png") {
    const buffer = await oriented.png({ compressionLevel: 9 }).toBuffer();
    return {
      buffer,
      mimeType: "image/png",
      extension: ".png",
      width: meta.width,
      height: meta.height,
    };
  }

  if (meta.format === "webp") {
    const buffer = await oriented.webp({ quality: 90 }).toBuffer();
    return {
      buffer,
      mimeType: "image/webp",
      extension: ".webp",
      width: meta.width,
      height: meta.height,
    };
  }

  const buffer = await oriented.jpeg({ quality: 90, mozjpeg: true }).toBuffer();
  return {
    buffer,
    mimeType: "image/jpeg",
    extension: ".jpg",
    width: meta.width,
    height: meta.height,
  };
}

/**
 * Decodes, sanitizes, and uploads a validated image to ImgBB or Cloudinary when configured.
 */
export async function uploadProductImage(
  file: File,
  folder = "veloura/products"
): Promise<UploadedImageResult> {
  const sanitized = await sanitizeAndReencodeImage(file);

  const imgbbKey = process.env.IMGBB_API_KEY;
  if (imgbbKey) {
    const formData = new FormData();
    formData.append("image", sanitized.buffer.toString("base64"));

    const response = await fetch(
      `https://api.imgbb.com/1/upload?key=${encodeURIComponent(imgbbKey)}`,
      { method: "POST", body: formData }
    );

    if (!response.ok) {
      throw new Error("ImgBB image upload failed.");
    }

    const data = (await response.json()) as {
      success?: boolean;
      data?: { url?: string; id?: string };
    };

    if (!data.success || !data.data?.url) {
      throw new Error("Invalid response from ImgBB.");
    }

    return {
      url: data.data.url,
      publicId: data.data.id ?? `imgbb-${Date.now()}`,
    };
  }

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Image storage is not configured. Set IMGBB_API_KEY or Cloudinary credentials, or provide direct image URLs."
    );
  }

  const timestamp = Math.floor(Date.now() / 1000).toString();
  const signaturePayload = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
  const signature = crypto
    .createHash("sha1")
    .update(signaturePayload)
    .digest("hex");

  const safeBlob = new Blob([new Uint8Array(sanitized.buffer)], {
    type: sanitized.mimeType,
  });
  const formData = new FormData();
  formData.append("file", safeBlob, `upload${sanitized.extension}`);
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
