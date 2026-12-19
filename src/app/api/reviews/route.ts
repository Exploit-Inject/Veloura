import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireApiAuth, requireApiPermission } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { reviewInputSchema } from "@/lib/validations/database";

export async function GET() {
  const { errorResponse } = await requireApiPermission("reviews:moderate");
  if (errorResponse) return errorResponse;

  const [reviewsCol, productsCol] = await Promise.all([
    dbCollections.reviews(),
    dbCollections.products(),
  ]);

  const [docs, products] = await Promise.all([
    reviewsCol.find({}).sort({ createdAt: -1 }).limit(100).toArray(),
    productsCol.find({}, { projection: { name: 1 } }).toArray(),
  ]);

  const prodMap = new Map(products.map((p) => [p._id.toString(), p.name]));

  return NextResponse.json({
    reviews: docs.map((r) => ({
      ...r,
      id: r._id.toString(),
      productId: r.productId.toString(),
      productName: prodMap.get(r.productId.toString()) ?? "",
    })),
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = reviewInputSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const [reviewsCol, ordersCol] = await Promise.all([
    dbCollections.reviews(),
    dbCollections.orders(),
  ]);

  const productId = new ObjectId(parsed.data.productId);
  const userId = new ObjectId(session.user.id);

  const duplicate = await reviewsCol.findOne({ productId, userId });
  if (duplicate) {
    return NextResponse.json(
      { error: "You have already submitted a review for this product." },
      { status: 409 }
    );
  }

  const purchasedOrder = await ordersCol.findOne({
    userId,
    orderStatus: "DELIVERED",
    "items.productId": productId,
  });

  const now = new Date();
  const doc = {
    _id: new ObjectId(),
    productId,
    userId,
    orderId: purchasedOrder?._id ?? null,
    rating: parsed.data.rating,
    title: parsed.data.title ?? null,
    comment: parsed.data.comment,
    isVerifiedPurchase: Boolean(purchasedOrder),
    status: "PENDING" as const,
    isReported: false,
    createdAt: now,
    updatedAt: now,
  };

  await reviewsCol.insertOne(doc);
  return NextResponse.json(
    { message: "Review submitted for moderation.", id: doc._id.toString() },
    { status: 201 }
  );
}
