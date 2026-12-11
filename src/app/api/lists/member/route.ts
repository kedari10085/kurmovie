import { NextRequest, NextResponse } from "next/server";
import { getMemberLists, toggleMemberList } from "@/lib/catalog-service";
import { DEVICE_COOKIE_NAME, getOrCreateDeviceId } from "@/lib/device-cookie";
import type { MemberListType } from "@/types/kurmovie";

export async function GET() {
  const { deviceId } = await getOrCreateDeviceId();
  return NextResponse.json({ lists: getMemberLists(deviceId) });
}

export async function POST(req: NextRequest) {
  let body: { movie_id?: number; list_type?: MemberListType };
  try {
    body = (await req.json()) as { movie_id?: number; list_type?: MemberListType };
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (
    !body.movie_id ||
    !Number.isInteger(body.movie_id) ||
    !body.list_type ||
    !["watchlist", "watched", "favourites"].includes(body.list_type)
  ) {
    return NextResponse.json({ error: "Invalid movie_id or list_type" }, { status: 400 });
  }

  const { deviceId, isNew } = await getOrCreateDeviceId();
  const lists = toggleMemberList(deviceId, body.movie_id, body.list_type);
  const res = NextResponse.json({ ok: true, lists });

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
