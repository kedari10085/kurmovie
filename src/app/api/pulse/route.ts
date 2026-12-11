import { NextRequest, NextResponse } from "next/server";
import { submitAudiencePulse } from "@/lib/catalog-service";
import { DEVICE_COOKIE_NAME, extractClientIp, getOrCreateDeviceId } from "@/lib/device-cookie";
import { checkRateLimit } from "@/lib/rate-limit";
import { audiencePulseSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req);
  const limit = checkRateLimit(`pulse:${ip}`, 20, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many rating attempts. Please wait a minute." }, { status: 429 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = audiencePulseSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const { deviceId, isNew } = await getOrCreateDeviceId();
  const updated = submitAudiencePulse({
    ...parsed.data,
    device_id: deviceId,
  });

  if (!updated) {
    return NextResponse.json({ error: "Movie not found" }, { status: 404 });
  }

  const res = NextResponse.json({
    ok: true,
    audience_pulse: updated.audience_pulse,
    comment_held_for_moderation: Boolean(parsed.data.comment.trim()),
  });

  if (isNew) {
    res.cookies.set(DEVICE_COOKIE_NAME, deviceId, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
  }
  return res;
}
