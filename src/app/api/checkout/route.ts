import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import {
  calculateDeliveryCharge,
  getShippingConfig,
} from "@/config/shipping";
import { getServerSession } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { checkDistributedRateLimit } from "@/lib/security/distributed-rate-limit";
import { getClientIp } from "@/lib/security/rate-limit";
import { checkoutSchema } from "@/lib/validations/checkout";
import type { OrderItem } from "@/types/database";

function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const randPart = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `VEL-${datePart}-${randPart}`;
}

export async function GET() {
  const shipping = await getShippingConfig();
  return NextResponse.json({ shipping });
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = await checkDistributedRateLimit(`checkout:${ip}`, 15, 60_000, {
    outagePolicy: "fail-closed",
  });
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          rate.mode === "fail-closed"
            ? "Checkout temporarily unavailable. Please try again shortly."
            : "Too many checkout attempts. Please wait a moment.",
      },
      {
        status: rate.mode === "fail-closed" ? 503 : 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = checkoutSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const [session, shippingConfig, productsCol, ordersCol, couponsCol, paymentsCol, movementsCol, notificationsCol] =
    await Promise.all([
      getServerSession(),
      getShippingConfig(),
      dbCollections.products(),
      dbCollections.orders(),
      dbCollections.coupons(),
      dbCollections.payments(),
      dbCollections.inventoryMovements(),
      dbCollections.notifications(),
    ]);

  // Prevent duplicate order submission
  if (parsed.data.idempotencyKey) {
    const existingOrder = await ordersCol.findOne({
      idempotencyKey: parsed.data.idempotencyKey,
    });
    if (existingOrder) {
      return NextResponse.json(
        {
          orderNumber: existingOrder.orderNumber,
          totalAmount: existingOrder.totalAmount,
          orderStatus: existingOrder.orderStatus,
          paymentStatus: existingOrder.paymentStatus,
          duplicate: true,
        },
        { status: 200 }
      );
    }
  }

  // Merge duplicate productIds in request
  const qtyByProductId = new Map<string, number>();
  for (const item of parsed.data.items) {
    qtyByProductId.set(
      item.productId,
      (qtyByProductId.get(item.productId) ?? 0) + item.quantity
    );
  }

  const productIds = Array.from(qtyByProductId.keys()).map(
    (id) => new ObjectId(id)
  );
  const productDocs = await productsCol
    .find({ _id: { $in: productIds }, isPublished: true, isArchived: false })
    .toArray();

  if (productDocs.length !== productIds.length) {
    return NextResponse.json(
      { error: "One or more products are unavailable." },
      { status: 400 }
    );
  }

  const productMap = new Map(productDocs.map((p) => [p._id.toString(), p]));
  const reservedItems: Array<{
    productId: ObjectId;
    quantity: number;
    previousStock: number;
    newStock: number;
  }> = [];
  const orderItems: OrderItem[] = [];
  let subtotal = 0;

  // Atomic stock reservation per item with rollback on failure
  for (const [idStr, qty] of qtyByProductId.entries()) {
    const prod = productMap.get(idStr);
    if (!prod) continue;

    const updated = await productsCol.findOneAndUpdate(
      {
        _id: prod._id,
        isPublished: true,
        isArchived: false,
        stockQuantity: { $gte: qty },
      },
      {
        $inc: { stockQuantity: -qty },
        $set: { updatedAt: new Date() },
      },
      { returnDocument: "before" }
    );

    if (!updated) {
      // Rollback previously reserved items
      for (const resv of reservedItems) {
        await productsCol.updateOne(
          { _id: resv.productId },
          { $inc: { stockQuantity: resv.quantity } }
        );
      }
      return NextResponse.json(
        { error: `Insufficient stock for '${prod.name}'.` },
        { status: 409 }
      );
    }

    const selectedSize = parsed.data.items.find(
      (i) => i.productId === idStr
    )?.size;
    const matchedVariant = selectedSize
      ? updated.sizeVariants?.find(
          (v) =>
            v.size.trim().toLowerCase() === selectedSize.trim().toLowerCase()
        )
      : undefined;

    const baseUnitPrice =
      updated.salePrice && updated.salePrice < updated.regularPrice
        ? updated.salePrice
        : updated.regularPrice;

    const unitPrice = matchedVariant
      ? matchedVariant.salePrice &&
        matchedVariant.salePrice < matchedVariant.regularPrice
        ? matchedVariant.salePrice
        : matchedVariant.regularPrice
      : baseUnitPrice;
    const lineTotal = unitPrice * qty;
    subtotal += lineTotal;

    reservedItems.push({
      productId: updated._id,
      quantity: qty,
      previousStock: updated.stockQuantity,
      newStock: updated.stockQuantity - qty,
    });

    orderItems.push({
      productId: updated._id,
      productName: selectedSize
        ? `${updated.name} (${selectedSize})`
        : updated.name,
      sku: updated.sku,
      slug: updated.slug,
      image: updated.images[0]?.url ?? null,
      quantity: qty,
      unitPrice,
      lineTotal,
    });
  }

  // Validate optional coupon on server
  let discountAmount = 0;
  let appliedCoupon: string | null = null;
  if (parsed.data.couponCode?.trim()) {
    const code = parsed.data.couponCode.trim().toUpperCase();
    const now = new Date();
    const coupon = await couponsCol.findOne({
      code,
      isActive: true,
      startDate: { $lte: now },
      expirationDate: { $gte: now },
    });

    if (
      !coupon ||
      subtotal < coupon.minimumOrderAmount ||
      (coupon.usageLimit !== null &&
        coupon.usageLimit !== undefined &&
        coupon.usedCount >= coupon.usageLimit)
    ) {
      for (const resv of reservedItems) {
        await productsCol.updateOne(
          { _id: resv.productId },
          { $inc: { stockQuantity: resv.quantity } }
        );
      }
      return NextResponse.json(
        { error: `Coupon '${code}' is invalid or not eligible.` },
        { status: 400 }
      );
    }

    if (
      coupon.perCustomerLimit !== null &&
      coupon.perCustomerLimit !== undefined
    ) {
      const customerIdentityOr: Record<string, unknown>[] = [
        { customerEmail: parsed.data.email.toLowerCase() },
        { customerPhone: parsed.data.phone },
      ];
      if (session) {
        customerIdentityOr.push({ userId: new ObjectId(session.user.id) });
      }
      const customerUses = await ordersCol.countDocuments({
        couponCode: code,
        orderStatus: { $ne: "CANCELLED" },
        $or: customerIdentityOr,
      });
      if (customerUses >= coupon.perCustomerLimit) {
        for (const resv of reservedItems) {
          await productsCol.updateOne(
            { _id: resv.productId },
            { $inc: { stockQuantity: resv.quantity } }
          );
        }
        return NextResponse.json(
          { error: `Coupon '${code}' usage limit reached for this customer.` },
          { status: 400 }
        );
      }
    }

    // Atomically claim coupon usage slot to prevent concurrent race conditions
    const claimFilter =
      coupon.usageLimit !== null && coupon.usageLimit !== undefined
        ? {
            _id: coupon._id,
            isActive: true,
            $expr: { $lt: ["$usedCount", coupon.usageLimit] },
          }
        : { _id: coupon._id, isActive: true };

    const claimedCoupon = await couponsCol.findOneAndUpdate(
      claimFilter,
      { $inc: { usedCount: 1 }, $set: { updatedAt: now } },
      { returnDocument: "after" }
    );

    if (!claimedCoupon) {
      for (const resv of reservedItems) {
        await productsCol.updateOne(
          { _id: resv.productId },
          { $inc: { stockQuantity: resv.quantity } }
        );
      }
      return NextResponse.json(
        { error: `Coupon '${code}' is no longer available.` },
        { status: 400 }
      );
    }

    discountAmount =
      coupon.discountType === "PERCENTAGE"
        ? Math.round((subtotal * coupon.discountValue) / 100)
        : coupon.discountValue;
    if (
      coupon.maximumDiscount !== null &&
      coupon.maximumDiscount !== undefined
    ) {
      discountAmount = Math.min(discountAmount, coupon.maximumDiscount);
    }
    discountAmount = Math.min(discountAmount, subtotal);
    appliedCoupon = code;
  }

  const deliveryCharge = calculateDeliveryCharge(
    parsed.data.shippingZone,
    subtotal - discountAmount,
    shippingConfig
  );
  const totalAmount = Math.max(0, subtotal - discountAmount + deliveryCharge);
  const now = new Date();
  const orderId = new ObjectId();
  const orderNumber = generateOrderNumber();
  const actorObjectId = session ? new ObjectId(session.user.id) : null;

  await ordersCol.insertOne({
    _id: orderId,
    orderNumber,
    userId: actorObjectId,
    customerEmail: parsed.data.email.toLowerCase(),
    customerPhone: parsed.data.phone,
    items: orderItems,
    shippingAddress: {
      fullName: parsed.data.fullName,
      phone: parsed.data.phone,
      email: parsed.data.email.toLowerCase(),
      addressLine: parsed.data.addressLine,
      city: parsed.data.city,
      area: parsed.data.area,
      postalCode: parsed.data.postalCode || null,
      deliveryInstructions: parsed.data.deliveryInstructions || null,
    },
    shippingZone: parsed.data.shippingZone,
    subtotal,
    discountAmount,
    couponCode: appliedCoupon,
    deliveryCharge,
    totalAmount,
    currency: "BDT",
    orderStatus: "PENDING",
    paymentMethod: "COD",
    paymentStatus: "PENDING",
    statusHistory: [
      {
        status: "PENDING",
        note: "Order placed via Cash on Delivery.",
        updatedBy: actorObjectId,
        updatedAt: now,
      },
    ],
    idempotencyKey: parsed.data.idempotencyKey ?? null,
    createdAt: now,
    updatedAt: now,
  });

  await Promise.all([
    paymentsCol.insertOne({
      _id: new ObjectId(),
      orderId,
      orderNumber,
      method: "COD",
      status: "PENDING",
      amount: totalAmount,
      currency: "BDT",
      createdAt: now,
      updatedAt: now,
    }),
    ...reservedItems.map((resv) =>
      movementsCol.insertOne({
        _id: new ObjectId(),
        productId: resv.productId,
        orderId,
        movementType: "SALE",
        quantity: -resv.quantity,
        previousStock: resv.previousStock,
        newStock: resv.newStock,
        reason: `Order ${orderNumber}`,
        performedBy: actorObjectId ?? orderId,
        createdAt: now,
      })
    ),
    notificationsCol.insertOne({
      _id: new ObjectId(),
      userId: actorObjectId,
      targetRole: "ADMIN",
      type: "ORDER_CONFIRMED",
      title: `New Order ${orderNumber}`,
      message: `COD order placed for BDT ${totalAmount}.`,
      referenceId: orderNumber,
      isRead: false,
      createdAt: now,
    }),
  ]);

  return NextResponse.json(
    {
      orderNumber,
      subtotal,
      discountAmount,
      deliveryCharge,
      totalAmount,
      orderStatus: "PENDING",
      paymentMethod: "COD",
      paymentStatus: "PENDING",
    },
    { status: 201 }
  );
}
