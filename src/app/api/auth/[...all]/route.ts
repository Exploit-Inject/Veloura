import { NextResponse } from "next/server";
import { toNextJsHandler } from "better-auth/next-js";
import { getAuth } from "@/lib/auth";
import { checkDistributedRateLimit } from "@/lib/security/distributed-rate-limit";
import { getClientIp } from "@/lib/security/rate-limit";

export async function GET(request: Request) {
  return toNextJsHandler(getAuth()).GET(request);
}

export async function POST(request: Request) {
  const ip = getClientIp(request);
  const rate = await checkDistributedRateLimit(`auth:${ip}`, 30, 60_000, {
    outagePolicy: "fail-closed",
  });
  if (!rate.allowed) {
    return NextResponse.json(
      {
        error:
          rate.mode === "fail-closed"
            ? "Authentication temporarily unavailable. Please try again shortly."
            : "Too many authentication requests. Please try again later.",
      },
      {
        status: rate.mode === "fail-closed" ? 503 : 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }
  return toNextJsHandler(getAuth()).POST(request);
}
