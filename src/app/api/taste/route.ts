import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { getTasteProfile, saveTasteProfile } from "@/lib/catalog-service";
import {
  DEVICE_COOKIE_NAME,
  getOrCreateDeviceId,
  TASTE_COOKIE_NAME,
} from "@/lib/device-cookie";
import { tasteProfileSchema } from "@/lib/validation";

export async function GET() {
  const cookieStore = await cookies();
  const rawCookie = cookieStore.get(TASTE_COOKIE_NAME)?.value;
  if (rawCookie) {
    try {
      return NextResponse.json({ taste: JSON.parse(rawCookie) });
    } catch {
      // fall through
    }
  }
  const { deviceId } = await getOrCreateDeviceId();
  return NextResponse.json({ taste: getTasteProfile(deviceId) });
}

export async function POST(req: NextRequest) {
  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = tasteProfileSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid taste profile" }, { status: 400 });
  }

  const { deviceId, isNew } = await getOrCreateDeviceId();
  const saved = saveTasteProfile(deviceId, parsed.data);

  const res = NextResponse.json({ ok: true, taste: saved });
  res.cookies.set(TASTE_COOKIE_NAME, JSON.stringify(saved), {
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
