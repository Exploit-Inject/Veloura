import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { requireApiAuth } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { updateProfileSchema } from "@/lib/validations/auth";

export async function GET() {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  return NextResponse.json({
    user: {
      id: session.user.id,
      name: session.user.name,
      email: session.user.email,
      phone: session.user.phone ?? null,
      role: session.user.role,
    },
  });
}

export async function PATCH(request: Request) {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = updateProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: "Validation failed",
        details: parsed.error.flatten().fieldErrors,
      },
      { status: 400 }
    );
  }

  const users = await dbCollections.users();
  const normalizedPhone = parsed.data.phone ? parsed.data.phone : null;

  await users.updateOne(
    { _id: new ObjectId(session.user.id) },
    {
      $set: {
        name: parsed.data.name,
        phone: normalizedPhone,
        updatedAt: new Date(),
      },
    }
  );

  return NextResponse.json({
    message: "Profile updated",
    user: {
      id: session.user.id,
      name: parsed.data.name,
      email: session.user.email,
      phone: normalizedPhone,
      role: session.user.role,
    },
  });
}
