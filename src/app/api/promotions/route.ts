import { NextRequest, NextResponse } from "next/server";
import { getPromotions, recordPromotionEvent } from "@/lib/catalog-service";

export async function GET() {
  return NextResponse.json({ promotions: getPromotions(false) });
}

export async function POST(req: NextRequest) {
  let body: { id?: number; type?: "impression" | "click" };
  try {
    body = (await req.json()) as { id?: number; type?: "impression" | "click" };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  if (!body.id || (body.type !== "impression" && body.type !== "click")) {
    return NextResponse.json({ error: "Invalid promotion event" }, { status: 400 });
  }
  recordPromotionEvent(body.id, body.type);
  return NextResponse.json({ ok: true });
}
