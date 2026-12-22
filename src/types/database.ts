import type { ObjectId } from "mongodb";
import type {
  DiscountType,
  InventoryMovementType,
  NotificationType,
  OrderStatus,
  PaymentMethod,
  PaymentStatus,
  ReviewStatus,
  UserRole,
} from "@/constants/collections";

export interface UserDocument {
  _id: ObjectId;
  name: string;
  email: string;
  emailVerified: boolean;
  image?: string | null;
  role: UserRole;
  phone?: string | null;
  isActive: boolean;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface SessionDocument {
  _id: ObjectId;
  expiresAt: Date;
  token: string;
  createdAt: Date;
  updatedAt: Date;
  ipAddress?: string | null;
  userAgent?: string | null;
  userId: ObjectId;
}

export interface AccountDocument {
  _id: ObjectId;
  accountId: string;
  providerId: string;
  userId: ObjectId;
  accessToken?: string | null;
  refreshToken?: string | null;
  idToken?: string | null;
  accessTokenExpiresAt?: Date | null;
  refreshTokenExpiresAt?: Date | null;
  scope?: string | null;
  password?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface VerificationDocument {
  _id: ObjectId;
  identifier: string;
  value: string;
  expiresAt: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ProductImage {
  url: string;
  publicId?: string;
  alt: string;
  order: number;
}

export interface ProductSizeVariant {
  size: string;
  regularPrice: number;
  salePrice?: number | null;
  imageUrl?: string | null;
  imageUrls?: string[];
}

export interface ProductDocument {
  _id: ObjectId;
  name: string;
  slug: string;
  brandId: ObjectId;
  categoryId: ObjectId;
  description: string;
  shortDescription: string;
  regularPrice: number;
  salePrice?: number | null;
  currency: "BDT";
  images: ProductImage[];
  sku: string;
  stockQuantity: number;
  lowStockThreshold: number;
  ingredients: string;
  benefits: string[];
  usageInstructions: string;
  skinTypes: string[];
  productSize: string;
  sizeVariants?: ProductSizeVariant[];
  countryOfOrigin: string;
  batchInformation?: string | null;
  expiryDate?: Date | null;
  isFeatured: boolean;
  isFlashSale: boolean;
  isPublished: boolean;
  isArchived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CategoryDocument {
  _id: ObjectId;
  name: string;
  slug: string;
  description?: string | null;
  parentId?: ObjectId | null;
  image?: string | null;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BrandDocument {
  _id: ObjectId;
  name: string;
  slug: string;
  description?: string | null;
  logo?: string | null;
  countryOfOrigin: string;
  isFeatured: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface OrderItem {
  productId: ObjectId;
  productName: string;
  sku: string;
  slug: string;
  image?: string | null;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderShippingAddress {
  fullName: string;
  phone: string;
  email: string;
  addressLine: string;
  city: string;
  area: string;
  postalCode?: string | null;
  deliveryInstructions?: string | null;
}

export interface OrderStatusHistoryEntry {
  status: OrderStatus;
  note?: string | null;
  updatedBy?: ObjectId | null;
  updatedAt: Date;
}

export interface OrderDocument {
  _id: ObjectId;
  orderNumber: string;
  userId?: ObjectId | null;
  customerEmail: string;
  customerPhone: string;
  items: OrderItem[];
  shippingAddress: OrderShippingAddress;
  shippingZone: "INSIDE_DHAKA" | "OUTSIDE_DHAKA";
  subtotal: number;
  discountAmount: number;
  couponCode?: string | null;
  deliveryCharge: number;
  totalAmount: number;
  currency: "BDT";
  orderStatus: OrderStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  courierName?: string | null;
  trackingNumber?: string | null;
  internalNotes?: string | null;
  statusHistory: OrderStatusHistoryEntry[];
  idempotencyKey?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryDocument {
  _id: ObjectId;
  productId: ObjectId;
  sku: string;
  batchNumber?: string | null;
  supplierId?: ObjectId | null;
  quantityOnHand: number;
  reservedQuantity: number;
  purchaseCost?: number | null;
  purchaseDate?: Date | null;
  expiryDate?: Date | null;
  importReference?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryMovementDocument {
  _id: ObjectId;
  productId: ObjectId;
  inventoryId?: ObjectId | null;
  orderId?: ObjectId | null;
  movementType: InventoryMovementType;
  quantity: number;
  previousStock: number;
  newStock: number;
  reason: string;
  performedBy: ObjectId;
  createdAt: Date;
}

export interface SupplierDocument {
  _id: ObjectId;
  name: string;
  contactName?: string | null;
  email?: string | null;
  phone?: string | null;
  country: string;
  address?: string | null;
  notes?: string | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface CouponDocument {
  _id: ObjectId;
  code: string;
  description?: string | null;
  discountType: DiscountType;
  discountValue: number;
  minimumOrderAmount: number;
  maximumDiscount?: number | null;
  startDate: Date;
  expirationDate: Date;
  usageLimit?: number | null;
  perCustomerLimit?: number | null;
  usedCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface ReviewDocument {
  _id: ObjectId;
  productId: ObjectId;
  userId: ObjectId;
  orderId?: ObjectId | null;
  rating: number;
  title?: string | null;
  comment: string;
  isVerifiedPurchase: boolean;
  status: ReviewStatus;
  isReported: boolean;
  moderatedBy?: ObjectId | null;
  moderatedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WishlistDocument {
  _id: ObjectId;
  userId: ObjectId;
  productIds: ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

export interface AddressDocument {
  _id: ObjectId;
  userId: ObjectId;
  label: string;
  fullName: string;
  phone: string;
  addressLine: string;
  city: string;
  area: string;
  postalCode?: string | null;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface BannerDocument {
  _id: ObjectId;
  title: string;
  subtitle?: string | null;
  imageUrl: string;
  linkUrl?: string | null;
  placement: "HERO" | "PROMO" | "ANNOUNCEMENT";
  sortOrder: number;
  startDate?: Date | null;
  endDate?: Date | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface NotificationDocument {
  _id: ObjectId;
  userId?: ObjectId | null;
  targetRole?: UserRole | null;
  type: NotificationType;
  title: string;
  message: string;
  referenceId?: string | null;
  isRead: boolean;
  createdAt: Date;
}

export interface PaymentDocument {
  _id: ObjectId;
  orderId: ObjectId;
  orderNumber: string;
  method: PaymentMethod;
  status: PaymentStatus;
  amount: number;
  currency: "BDT";
  transactionReference?: string | null;
  collectedBy?: ObjectId | null;
  collectedAt?: Date | null;
  notes?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuditLogDocument {
  _id: ObjectId;
  actorId: ObjectId;
  actorRole: UserRole;
  action: string;
  entityType: string;
  entityId?: string | null;
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
  createdAt: Date;
}
