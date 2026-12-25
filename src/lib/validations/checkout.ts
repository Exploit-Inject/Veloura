import { z } from "zod";
import { objectIdStringSchema } from "@/lib/validations/database";

export const checkoutSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  phone: z.string().trim().min(7, "Valid phone number is required").max(20),
  email: z.string().trim().email("Valid email address is required"),
  addressLine: z.string().trim().min(5, "Delivery address is required").max(300),
  city: z.string().trim().min(2, "City or district is required").max(100),
  area: z.string().trim().min(2, "Area or upazila is required").max(100),
  postalCode: z.string().trim().max(20).optional().or(z.literal("")),
  deliveryInstructions: z
    .string()
    .trim()
    .max(500)
    .optional()
    .or(z.literal("")),
  shippingZone: z.enum(["INSIDE_DHAKA", "OUTSIDE_DHAKA"]),
  paymentMethod: z.literal("COD").default("COD"),
  couponCode: z.string().trim().max(32).optional().or(z.literal("")),
  idempotencyKey: z.string().trim().min(8).max(128).optional(),
  items: z
    .array(
      z.object({
        productId: objectIdStringSchema,
        quantity: z.number().int().min(1).max(99),
        size: z.string().trim().max(60).optional(),
      })
    )
    .min(1, "At least one item is required"),
});
