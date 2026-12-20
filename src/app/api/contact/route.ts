import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { z } from "zod";
import { dbCollections } from "@/lib/db/collections";
import { checkDistributedRateLimit } from "@/lib/security/distributed-rate-limit";
import { getClientIp } from "@/lib/security/rate-limit";

const contactSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(3000),
});

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = await checkDistributedRateLimit(`contact:${ip}`, 5, 60_000, {
    outagePolicy: "fallback-memory",
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many messages sent. Please wait before trying again." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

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
