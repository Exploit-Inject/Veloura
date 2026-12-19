import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { dbCollections } from "@/lib/db/collections";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(3000),
});

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Please fill in all fields accurately." },
      { status: 400 }
    );
  }

  const notificationsCol = await dbCollections.notifications();
  await notificationsCol.insertOne({
    _id: new ObjectId(),
    targetRole: "ADMIN",
    type: "SYSTEM",
    title: `Contact Inquiry: ${parsed.data.subject}`,
    message: `From ${parsed.data.name} (${parsed.data.email}): ${parsed.data.message}`,
    isRead: false,
    createdAt: new Date(),
  });

  return NextResponse.json(
    { message: "Your message has been received by our support team." },
    { status: 201 }
  );
}
