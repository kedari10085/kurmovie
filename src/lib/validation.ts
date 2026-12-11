import { z } from "zod";

export const audiencePulseSchema = z.object({
  movie_id: z.number().int().positive(),
  score: z.number().int().min(1).max(10),
  tags: z.array(z.string().min(1).max(32)).max(8).default([]),
  would_rewatch: z.boolean().nullable().default(null),
  viewer_type: z.string().max(40).optional().default("General viewer"),
  comment: z.string().max(500).optional().default(""),
});

export const memberReviewSchema = z.object({
  movie_id: z.number().int().positive(),
  stars: z.number().int().min(1).max(5),
  title: z.string().min(2).max(120),
  body: z.string().min(10).max(2000),
  contains_spoilers: z.boolean().default(false),
});

export const copyrightReportSchema = z.object({
  reporter_name: z.string().min(2).max(120),
  reporter_email: z.string().email(),
  work_concerned: z.string().min(2).max(240),
  page_url: z.string().min(1).max(500),
  movie_id: z.number().int().positive().nullable().optional(),
  image_id: z.number().int().positive().nullable().optional(),
  statement_of_ownership: z.string().min(20).max(2500),
});

export const termsAcceptanceSchema = z.object({
  document_version: z.string().min(1).max(40),
  accepted_terms: z.literal(true),
  accepted_privacy: z.literal(true),
  accepted_cookies: z.boolean().default(true),
  context: z.enum(["first_visit", "signup", "taste_profile"]).default("first_visit"),
});

export const movieImageSchema = z.object({
  image_url: z.string().url(),
  image_source: z.enum(["tmdb", "itunes", "sponsor", "owned"]),
  credit_text: z.string().min(2).max(240),
  licence_note: z.string().min(2).max(300),
  added_by: z.string().min(1).max(120),
});

export const promotionCreateSchema = z.object({
  title: z.string().min(3).max(140),
  target_url: z.string().url(),
  placement: z.string().min(2).max(60),
  is_affiliate: z.boolean().default(false),
  start_date: z.string().min(8),
  end_date: z.string().min(8),
  sponsor_image_url: z.string().url(),
  sponsor_name: z.string().min(2).max(120),
  sponsor_contact: z.string().min(3).max(180),
  sponsor_warranty_accepted: z.boolean(),
  publish: z.boolean().default(false),
});

export const tasteProfileSchema = z.object({
  completed: z.boolean().default(true),
  skipped: z.boolean().default(false),
  tags: z.array(z.string().max(40)).max(12).default([]),
  languages: z.array(z.string().max(12)).max(16).default([]),
  favorite_movie_ids: z.array(z.number().int().positive()).max(8).default([]),
});
