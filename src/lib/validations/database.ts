import { z } from "zod";
import {
  DISCOUNT_TYPES,
  INVENTORY_MOVEMENT_TYPES,
  USER_ROLES,
} from "@/constants/collections";

export const objectIdStringSchema = z
  .string()
  .regex(/^[a-fA-F0-9]{24}$/, "Invalid ObjectId format");

export const productImageSchema = z.object({
  url: z.string().url("Image URL must be valid"),
  publicId: z.string().optional(),
  alt: z.string().min(1, "Image alt text is required").max(200),
  order: z.number().int().min(0),
});

const productSizeVariantSchema = z.object({
  size: z.string().trim().min(1).max(60),
  regularPrice: z.number().positive("Variant regular price must be positive"),
  salePrice: z.number().positive().nullable().optional(),
  imageUrl: z.string().trim().max(1000).nullable().optional(),
  imageUrls: z.array(z.string().trim().max(1000)).optional(),
});

export const productInputSchema = z
  .object({
    name: z.string().trim().min(2).max(200),
    slug: z
      .string()
      .trim()
      .min(2)
      .max(220)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case"),
    brandId: objectIdStringSchema,
    categoryId: objectIdStringSchema,
    description: z.string().trim().min(10).max(10000),
    shortDescription: z.string().trim().min(5).max(500),
    regularPrice: z.number().positive("Regular price must be positive"),
    salePrice: z.number().positive().nullable().optional(),
    currency: z.literal("BDT").default("BDT"),
    images: z.array(productImageSchema).min(1, "At least one product image is required"),
    sku: z.string().trim().min(2).max(64),
    stockQuantity: z.number().int().min(0),
    lowStockThreshold: z.number().int().min(0).default(5),
    ingredients: z.string().trim().max(5000).default(""),
    benefits: z.array(z.string().trim().min(1)).default([]),
    usageInstructions: z.string().trim().max(3000).default(""),
    skinTypes: z.array(z.string().trim().min(1)).default([]),
    productSize: z.string().trim().min(1).max(100),
    sizeVariants: z.array(productSizeVariantSchema).optional(),
    countryOfOrigin: z.string().trim().min(2).max(100).default("USA"),
    batchInformation: z.string().trim().max(200).nullable().optional(),
    expiryDate: z.coerce.date().nullable().optional(),
    isFeatured: z.boolean().default(false),
    isFlashSale: z.boolean().default(false),
    isPublished: z.boolean().default(false),
  })
  .refine(
    (data) =>
      data.salePrice === undefined ||
      data.salePrice === null ||
      data.salePrice < data.regularPrice,
    {
      message: "Sale price must be less than regular price",
      path: ["salePrice"],
    }
  );

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case"),
  description: z.string().trim().max(1000).nullable().optional(),
  parentId: objectIdStringSchema.nullable().optional(),
  image: z.string().url().nullable().optional(),
  sortOrder: z.number().int().min(0).default(0),
  isActive: z.boolean().default(true),
});

export const brandInputSchema = z.object({
  name: z.string().trim().min(2).max(120),
  slug: z
    .string()
    .trim()
    .min(2)
    .max(140)
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase kebab-case"),
  description: z.string().trim().max(1000).nullable().optional(),
  logo: z.string().url().nullable().optional(),
  countryOfOrigin: z.string().trim().min(2).max(100).default("USA"),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export const addressInputSchema = z.object({
  label: z.string().trim().min(1).max(50),
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(5).max(20),
  addressLine: z.string().trim().min(3).max(300),
  city: z.string().trim().min(2).max(100),
  area: z.string().trim().min(2).max(100),
  postalCode: z.string().trim().max(20).nullable().optional(),
  isDefault: z.boolean().default(false),
});

export const couponInputSchema = z
  .object({
    code: z
      .string()
      .trim()
      .toUpperCase()
      .min(3)
      .max(32)
      .regex(/^[A-Z0-9_-]+$/, "Coupon code must be alphanumeric"),
    description: z.string().trim().max(300).nullable().optional(),
    discountType: z.enum(DISCOUNT_TYPES),
    discountValue: z.number().positive(),
    minimumOrderAmount: z.number().min(0).default(0),
    maximumDiscount: z.number().positive().nullable().optional(),
    startDate: z.coerce.date(),
    expirationDate: z.coerce.date(),
    usageLimit: z.number().int().positive().nullable().optional(),
    perCustomerLimit: z.number().int().positive().nullable().optional(),
    isActive: z.boolean().default(true),
  })
  .refine((data) => data.expirationDate > data.startDate, {
    message: "Expiration date must be after start date",
    path: ["expirationDate"],
  });

export const reviewInputSchema = z.object({
  productId: objectIdStringSchema,
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).nullable().optional(),
  comment: z.string().trim().min(5).max(2000),
});

export const supplierInputSchema = z.object({
  name: z.string().trim().min(2).max(150),
  contactName: z.string().trim().max(120).nullable().optional(),
  email: z.string().email().nullable().optional(),
  phone: z.string().trim().max(30).nullable().optional(),
  country: z.string().trim().min(2).max(100).default("USA"),
  address: z.string().trim().max(300).nullable().optional(),
  notes: z.string().trim().max(1000).nullable().optional(),
  isActive: z.boolean().default(true),
});

export const inventoryMovementInputSchema = z.object({
  productId: objectIdStringSchema,
  inventoryId: objectIdStringSchema.nullable().optional(),
  movementType: z.enum(INVENTORY_MOVEMENT_TYPES),
  quantity: z.number().int().refine((n) => n !== 0, "Quantity cannot be zero"),
  reason: z.string().trim().min(3).max(500),
});

export const userRoleSchema = z.enum(USER_ROLES);
