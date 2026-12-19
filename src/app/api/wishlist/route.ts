import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { requireApiAuth } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";

const wishlistBodySchema = z.object({
  productId: z.string().regex(/^[a-fA-F0-9]{24}$/),
});

export async function GET() {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  const [wishlistsCol, productsCol] = await Promise.all([
    dbCollections.wishlists(),
    dbCollections.products(),
  ]);

  const userId = new ObjectId(session.user.id);
  const wishlist = await wishlistsCol.findOne({ userId });
  if (!wishlist || wishlist.productIds.length === 0) {
    return NextResponse.json({ products: [] });
  }

  const products = await productsCol
    .find({
      _id: { $in: wishlist.productIds },
      isPublished: true,
      isArchived: false,
    })
    .toArray();

  return NextResponse.json({
    products: products.map((p) => ({
      id: p._id.toString(),
      name: p.name,
      slug: p.slug,
      regularPrice: p.regularPrice,
      salePrice: p.salePrice ?? null,
      stockQuantity: p.stockQuantity,
      imageUrl: p.images[0]?.url ?? null,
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

  const parsed = wishlistBodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid productId" }, { status: 400 });
  }

  const wishlistsCol = await dbCollections.wishlists();
  const userId = new ObjectId(session.user.id);
  const productId = new ObjectId(parsed.data.productId);
  const now = new Date();

  const existing = await wishlistsCol.findOne({ userId });
  const alreadySaved = existing?.productIds.some((id) => id.equals(productId));

  if (alreadySaved) {
    await wishlistsCol.updateOne(
      { userId },
      { $pull: { productIds: productId }, $set: { updatedAt: now } }
    );
    return NextResponse.json({ saved: false, message: "Removed from wishlist" });
  }

  await wishlistsCol.updateOne(
    { userId },
    {
      $addToSet: { productIds: productId },
      $set: { updatedAt: now },
      $setOnInsert: { _id: new ObjectId(), createdAt: now },
    },
    { upsert: true }
  );

  return NextResponse.json({ saved: true, message: "Added to wishlist" });
}
