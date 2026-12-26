export type Platform = "windows" | "android" | "web";

export type PriceType = "free" | "paid" | "freemium";

export type AppStatus = "draft" | "published" | "unpublished";

export type ScanStatus = "pending" | "clean" | "flagged" | "sample";

export type ModerationStatus = "pending" | "approved" | "rejected";

export type SortOption = "newest" | "popular" | "top-rated" | "alphabetical";

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  icon: string; // lucide icon key
  accentFrom: string; // hex
  accentTo: string; // hex
  appCount?: number;
}

export interface Release {
  id: string;
  application_id: string;
  version: string;
  platform: Platform;
  file_key: string;
  file_url: string;
  file_name: string;
  file_size_bytes: number;
  checksum_sha256: string;
  minimum_os: string;
  release_notes: string;
  scan_status: ScanStatus;
  published_at: string;
  status: "active" | "archived" | "draft";
}

export interface Review {
  id: string;
  application_id: string;
  author_name: string;
  rating: number; // 1..5
  title?: string;
  comment: string;
  created_at: string;
  moderation_status: ModerationStatus;
  is_sample?: boolean;
}

export interface DownloadEvent {
  id: string;
  application_id: string;
  release_id: string;
  platform: Platform;
  created_at: string;
  source: "download_page" | "manual_link" | "web_launch";
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  topic: "support" | "report" | "submission" | "feedback";
  app_slug?: string;
  message: string;
  created_at: string;
  status: "open" | "reviewed";
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  action: string;
  target_type: "application" | "release" | "category" | "review" | "auth" | "upload";
  target_id: string;
  summary: string;
  created_at: string;
}

export interface Application {
  id: string;
  name: string;
  slug: string;
  short_description: string;
  full_description: string;
  developer: string;
  category_id: string;
  platforms: Platform[];
  price_type: PriceType;
  price_label?: string;
  icon_url: string;
  screenshots: string[];
  features: string[];
  tags: string[];
  web_url?: string;
  is_third_party?: boolean;
  official_source_url?: string;
  license?: string;
  status: AppStatus;
  featured: boolean;
  is_sample: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApplicationSummary extends Application {
  category?: Category;
  latest_release?: Release | null;
  releases: Release[];
  rating_avg: number | null;
  rating_count: number;
  download_count: number;
}

export interface ApplicationDetail extends ApplicationSummary {
  reviews: Review[];
  related_apps: ApplicationSummary[];
}

export interface StoreStats {
  total_apps: number;
  total_categories: number;
  total_downloads: number;
  total_reviews: number;
  has_sample_data: boolean;
  platforms: Platform[];
}

export interface AppsQueryResponse {
  items: ApplicationSummary[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  facets: {
    categories: Array<Category & { count: number }>;
    platforms: Record<Platform, number>;
    priceTypes: Record<PriceType, number>;
  };
}

export interface AdminOverviewResponse {
  stats: {
    totalApps: number;
    publishedApps: number;
    draftApps: number;
    unpublishedApps: number;
    totalCategories: number;
    totalReleases: number;
    totalDownloads: number;
    pendingReviews: number;
    openMessages: number;
  };
  recentDownloads: DownloadEvent[];
  recentAuditLogs: AuditLogEntry[];
}

export interface StoreDatabase {
  categories: Category[];
  applications: Application[];
  releases: Release[];
  reviews: Review[];
  downloadEvents: DownloadEvent[];
  contactSubmissions: ContactSubmission[];
  auditLogs: AuditLogEntry[];
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: string;
  details?: unknown;
}
