import { z } from "zod";

export const platformSchema = z.enum(["windows", "android", "web"]);
export const priceTypeSchema = z.enum(["free", "paid", "freemium"]);
export const appStatusSchema = z.enum(["draft", "published", "unpublished"]);
export const scanStatusSchema = z.enum(["pending", "clean", "flagged", "sample"]);
export const moderationStatusSchema = z.enum(["pending", "approved", "rejected"]);

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(80)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must contain only lowercase letters, numbers, and hyphens.");

export const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => {
      if (!val) return true;
      if (val.startsWith("/")) return true;
      try {
        const parsed = new URL(val);
        return parsed.protocol === "https:" || parsed.protocol === "http:";
      } catch {
        return false;
      }
    },
    { message: "URL must be a valid http(s) URL or a relative path starting with /." }
  );

export const createAppSchema = z.object({
  name: z.string().trim().min(2).max(100),
  slug: slugSchema,
  short_description: z.string().trim().min(10).max(220),
  full_description: z.string().trim().min(20).max(5000),
  developer: z.string().trim().min(2).max(100).default("Cycafe Labs"),
  category_id: z.string().trim().min(1),
  platforms: z.array(platformSchema).min(1),
  price_type: priceTypeSchema.default("free"),
  price_label: z.string().trim().max(40).optional(),
  icon_url: safeUrlSchema.default("/images/icons/cycafe-default.svg"),
  screenshots: z.array(safeUrlSchema).max(10).default([]),
  features: z.array(z.string().trim().min(2).max(140)).max(20).default([]),
  tags: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
  web_url: safeUrlSchema.optional(),
  is_third_party: z.boolean().optional().default(false),
  official_source_url: safeUrlSchema.optional(),
  license: z.string().trim().max(80).optional().default("Proprietary (Freeware)"),
  status: appStatusSchema.default("draft"),
  featured: z.boolean().default(false),
  is_sample: z.boolean().default(false),
});

export const updateAppSchema = createAppSchema.partial();

export const createReleaseSchema = z.object({
  application_id: z.string().trim().min(1),
  version: z.string().trim().min(1).max(40),
  platform: platformSchema,
  file_key: z.string().trim().max(255).default(""),
  file_url: safeUrlSchema.default(""),
  file_name: z.string().trim().min(1).max(180),
  file_size_bytes: z.number().int().min(0).max(2_000_000_000),
  checksum_sha256: z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{64}$/, "SHA-256 checksum must be 64 hexadecimal characters."),
  minimum_os: z.string().trim().min(2).max(120),
  release_notes: z.string().trim().min(4).max(3000),
  scan_status: scanStatusSchema.default("pending"),
  status: z.enum(["active", "archived", "draft"]).default("active"),
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: slugSchema,
  description: z.string().trim().min(5).max(300),
  icon: z.string().trim().min(1).max(40).default("grid"),
  accentFrom: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default("#2563eb"),
  accentTo: z.string().trim().regex(/^#[0-9a-fA-F]{6}$/).default("#7c3aed"),
});

export const updateCategorySchema = createCategorySchema.partial();

export const createReviewSchema = z.object({
  author_name: z.string().trim().min(2).max(60),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(100).optional(),
  comment: z.string().trim().min(6).max(1500),
});

export const moderateReviewSchema = z.object({
  moderation_status: moderationStatusSchema,
});

export const contactSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(120),
  topic: z.enum(["support", "report", "submission", "feedback"]).default("support"),
  app_slug: z.string().trim().max(80).optional(),
  message: z.string().trim().min(10).max(2500),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1).max(200),
});
