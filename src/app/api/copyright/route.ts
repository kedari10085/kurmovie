import { NextRequest, NextResponse } from "next/server";
import { fileCopyrightReport } from "@/lib/catalog-service";
import { extractClientIp } from "@/lib/device-cookie";
import { checkRateLimit } from "@/lib/rate-limit";
import { copyrightReportSchema } from "@/lib/validation";

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req);
  const limit = checkRateLimit(`copyright:${ip}`, 5, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Too many submissions. Please wait a minute." }, { status: 429 });
  }

  let json: unknown;
  try {
    json = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = copyrightReportSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "Please complete all required takedown fields.", details: parsed.error.flatten() }, { status: 400 });
  }

  const report = fileCopyrightReport(parsed.data);
  return NextResponse.json({ ok: true, report }, { status: 201 });
}
