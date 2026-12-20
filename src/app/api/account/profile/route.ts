import { NextResponse } from "next/server";
import { ObjectId } from "mongodb";
import { auth } from "@/lib/auth";
import { requireApiAuth } from "@/lib/auth-server";
import { dbCollections } from "@/lib/db/collections";
import { updateProfileSchema } from "@/lib/validations/auth";

export async function GET() {
  const { session, errorResponse } = await requireApiAuth();
  if (errorResponse) return errorResponse;

  let name = session.user.name;
  let phone: string | null = session.user.phone ?? null;

  try {
    const users = await dbCollections.users();
    const dbUser = await users.findOne(
      { _id: new ObjectId(session.user.id) },
      { projection: { name: 1, phone: 1 } }
    );
    if (dbUser) {
      if (typeof dbUser.name === "string" && dbUser.name.trim()) {
        name = dbUser.name;
      }
      phone = typeof dbUser.phone === "string" && dbUser.phone ? dbUser.phone : null;
    }
  } catch {
    // Fallback to session user
  }

  return NextResponse.json({
    user: {
      id: session.user.id,
      name,
      email: session.user.email,
      phone,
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

  // Refresh Better Auth cookie cache so subsequent getSession() calls reflect updated fields
  try {
    await auth.api.updateUser({
      headers: request.headers,
      body: {
        name: parsed.data.name,
        phone: normalizedPhone ?? "",
      },
    });
  } catch {
    // MongoDB is already updated; cookie cache will expire naturally if updateUser is unavailable
  }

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
