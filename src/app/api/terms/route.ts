import { NextRequest, NextResponse } from "next/server";
import { hashIpAddress, recordTermsAcceptance } from "@/lib/catalog-service";
import {
  CURRENT_TERMS_VERSION,
  DEVICE_COOKIE_NAME,
  extractClientIp,
  getOrCreateDeviceId,
  TERMS_COOKIE_NAME,
} from "@/lib/device-cookie";
import { termsAcceptanceSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = termsAcceptanceSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Terms and privacy acceptance required" }, { status: 400 });
  }

  const { deviceId, isNew } = await getOrCreateDeviceId();
  const ipHash = hashIpAddress(extractClientIp(req));

  recordTermsAcceptance({
    anonymous_id: deviceId,
    document_version: parsed.data.document_version || CURRENT_TERMS_VERSION,
    context: parsed.data.context,
    ip_hash: ipHash,
  });

  const res = NextResponse.json({
    ok: true,
    document_version: parsed.data.document_version,
  });
  res.cookies.set(TERMS_COOKIE_NAME, parsed.data.document_version, {
    httpOnly: false,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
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
