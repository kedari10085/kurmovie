import crypto from "node:crypto";
import { cookies } from "next/headers";
import type { NextRequest } from "next/server";
import { DEVICE_COOKIE_NAME } from "@/lib/constants";

export {
  CURRENT_TERMS_VERSION,
  DEVICE_COOKIE_NAME,
  TASTE_COOKIE_NAME,
  TERMS_COOKIE_NAME,
} from "@/lib/constants";

export async function getOrCreateDeviceId(): Promise<{ deviceId: string; isNew: boolean }> {
  const store = await cookies();
  const existing = store.get(DEVICE_COOKIE_NAME)?.value;
  if (existing && /^[a-f0-9-]{16,64}$/i.test(existing)) {
    return { deviceId: existing, isNew: false };
  }
  return { deviceId: crypto.randomUUID(), isNew: true };
}

export function extractClientIp(req: NextRequest): string {
  const fwd = req.headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "127.0.0.1";
}
