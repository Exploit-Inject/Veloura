import { NextResponse } from "next/server";
import { z } from "zod";
import { requireApiPermission } from "@/lib/auth-server";
import { getDatabase } from "@/lib/mongodb";
import { logAuditEvent } from "@/lib/services/audit";

export const dynamic = "force-dynamic";

const DEFAULT_FAQS = [
  {
    question: "What payment methods are accepted?",
    answer:
      "We currently accept Cash on Delivery (COD) across Bangladesh in BDT (৳). You can pay in cash when your order arrives at your doorstep.",
    category: "Orders & Payment",
    sortOrder: 1,
    isPublished: true,
  },
  {
    question: "Do I need an account to place an order?",
    answer:
      "No, you can check out as a guest without creating an account. However, creating a free Volerio account lets you track orders, save delivery addresses, and manage your wishlist.",
    category: "Orders & Payment",
    sortOrder: 2,
    isPublished: true,
  },
  {
    question: "Where are Volerio products sourced from?",
    answer:
      "Volerio specializes in authentic beauty and cosmetics products imported from around the world. Country-of-origin details are listed on each product page.",
    category: "Products & Authenticity",
    sortOrder: 3,
    isPublished: true,
  },
  {
    question: "How long does delivery take inside and outside Dhaka?",
    answer:
      "Orders inside Dhaka are typically delivered within 1–3 business days. Orders outside Dhaka usually arrive within 3–5 business days via our courier partners.",
    category: "Delivery & Shipping",
    sortOrder: 4,
    isPublished: true,
  },
];

const createFaqSchema = z.object({
  question: z.string().trim().min(5, "Question must be at least 5 characters").max(300),
  answer: z.string().trim().min(5, "Answer must be at least 5 characters").max(2000),
  category: z.string().trim().min(2).max(80).default("General"),
  sortOrder: z.number().int().min(0).max(9999).default(0),
  isPublished: z.boolean().default(true),
});

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope");

  if (scope === "admin") {
    const { errorResponse } = await requireApiPermission("settings:manage");
    if (errorResponse) return errorResponse;
  }

  const db = await getDatabase();
  const collection = db.collection("faqs");

  const totalCount = await collection.countDocuments();
  if (totalCount === 0) {
    const now = new Date();
    await collection.insertMany(
      DEFAULT_FAQS.map((item) => ({
        ...item,
        createdAt: now,
        updatedAt: now,
      }))
    );
  }

  const filter = scope === "admin" ? {} : { isPublished: true };
  const docs = await collection
    .find(filter)
    .sort({ sortOrder: 1, createdAt: -1 })
    .toArray();

  return NextResponse.json({
    faqs: docs.map((doc) => ({
      id: doc._id.toString(),
      question: doc.question as string,
      answer: doc.answer as string,
      category: (doc.category as string | undefined) ?? "General",
      sortOrder: (doc.sortOrder as number | undefined) ?? 0,
      isPublished: doc.isPublished !== false,
      createdAt:
        doc.createdAt instanceof Date
          ? doc.createdAt.toISOString()
          : new Date().toISOString(),
    })),
  });
}

export async function POST(request: Request) {
  const { session, errorResponse } = await requireApiPermission("settings:manage");
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = createFaqSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const db = await getDatabase();
  const now = new Date();
  const doc = {
    question: parsed.data.question,
    answer: parsed.data.answer,
    category: parsed.data.category,
    sortOrder: parsed.data.sortOrder,
    isPublished: parsed.data.isPublished,
    createdAt: now,
    updatedAt: now,
  };

  const result = await db.collection("faqs").insertOne(doc);

  await logAuditEvent({
    actorId: session.user.id,
    actorRole: session.user.role,
    action: "CREATE_FAQ",
    entityType: "faqs",
    entityId: result.insertedId.toString(),
  });

  return NextResponse.json(
    {
      faq: {
        id: result.insertedId.toString(),
        ...doc,
        createdAt: now.toISOString(),
      },
    },
    { status: 201 }
  );
}
