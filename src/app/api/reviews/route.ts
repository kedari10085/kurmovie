import { NextRequest, NextResponse } from "next/server";
import {
  getMovieReviews,
  moderateMemberReview,
  submitMemberReview,
} from "@/lib/catalog-service";
import { extractClientIp } from "@/lib/device-cookie";
import { checkRateLimit } from "@/lib/rate-limit";
import { memberReviewSchema } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const movieIdParam = req.nextUrl.searchParams.get("movieId");
  const movieId = movieIdParam ? Number(movieIdParam) : undefined;
  return NextResponse.json({ reviews: getMovieReviews(movieId) });
}

export async function POST(req: NextRequest) {
  const ip = extractClientIp(req);
  const limit = checkRateLimit(`review:${ip}`, 10, 60_000);
  if (!limit.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded. Try again shortly." }, { status: 429 });
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  if (body.action === "report" || body.action === "approved" || body.action === "hidden") {
    const reviewId = Number(body.review_id);
    if (!Number.isInteger(reviewId)) {
      return NextResponse.json({ error: "Invalid review_id" }, { status: 400 });
    }
    const updated = moderateMemberReview(reviewId, body.action);
    if (!updated) return NextResponse.json({ error: "Review not found" }, { status: 404 });
    return NextResponse.json({ ok: true, review: updated });
  }

  // Basic honeypot spam protection
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ error: "Submission rejected" }, { status: 400 });
  }

  const parsed = memberReviewSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Validation failed", details: parsed.error.flatten() }, { status: 400 });
  }

  const authorName = typeof body.author_name === "string" && body.author_name.trim()
    ? body.author_name.trim().slice(0, 60)
    : "KurMovie Member";

  const review = submitMemberReview({
    ...parsed.data,
    author_name: authorName,
  });

  return NextResponse.json({ ok: true, review }, { status: 201 });
}
