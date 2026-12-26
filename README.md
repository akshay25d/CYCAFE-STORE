# Cycafe Store

A dark-premium, multi-platform application marketplace built for **`cycafe.in`** using **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS v4**, and **Zod**.

> **Discover • Download • Install** — Built to replace `cycafe.in` with one unified, responsive app-store experience for Windows installers, Android APKs, and instant Web Apps.

## Features Implemented (MVP + Modular Phase 2 Ready)

- **Dark-first Premium UI** with optional **Light Mode** toggle and persistent local theme preference.
- **9 Storefront Routes**:
  - `/` — Hero showcase, honest live catalog stats, category shortcuts, Featured, Popular, New Releases, Top Rated, and Multi-Platform banner.
  - `/apps` — Searchable catalog with persistent desktop filter sidebar, mobile slide-over filter drawer, Grid/List view toggle, sorting, and pagination.
  - `/app/[slug]` — Platform switcher (Windows / Android / Web), screenshots gallery with full-screen keyboard-accessible lightbox, overview, changelog & rollback links, reviews submission, related apps, and SHA-256 sidebar.
  - `/categories` & `/category/[slug]` — Gradient category directory and themed category detail pages.
  - `/search` — Instant live search across names, descriptions, tags, and categories with suggested empty-state queries.
  - `/download/[slug]` — Progress state, manual download button, honest installation guide, SHA-256 copy + `certutil`/`sha256sum` commands, and version rollback list.
  - `/account` — Local-first User Dashboard (recent downloads, saved wishlist, profile name, theme toggle, clear history). No sign-in required for browsing/downloading.
  - `/about` — Mission, Malware/Redistribution policies, interactive FAQ accordion, and Contact/Report/Submit App form.
- **Protected Owner Admin Dashboard (`/admin`)**:
  - HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax` cookie session with timing-safe credential comparison and login rate-limiting.
  - Create / Edit / Publish / Unpublish / Feature / Delete apps (with confirmation dialogs).
  - Image & Installer uploads (`/api/admin/upload`) with extension, MIME, size, and magic-byte validation + real SHA-256 checksum computation.
  - Release version history and one-click rollback.
  - Category CRUD, review moderation (`Approve` / `Reject` / `Delete`), Contact Inbox, and Audit Log.
- **SEO & Production Readiness**: Dynamic `sitemap.ts`, `robots.ts`, styled 404 page, and Supabase PostgreSQL migration at `supabase/migrations/001_initial_schema.sql`.

## Local Development

```bash
cd cycafe-store
cp .env.example .env.local
npm install
node scripts/generate-assets.mjs # optional: regenerate SVG icons & screenshots
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000).

On first run, the app seeds `data/cycafe-store.json` with 7 categories, 12 published sample apps (plus 1 draft), sample releases with rollback history, sample reviews (including 2 pending moderation), sample messages, and audit logs.

## Default Admin Login (Local Dev Only)

Configure via `.env.local` (never expose server secrets in client code):

```env
ADMIN_EMAIL=admin@cycafe.in
ADMIN_PASSWORD=CycafeAdmin!2026
ADMIN_SESSION_SECRET=replace-with-a-random-64-char-hex-string-for-production
```

Visit [http://localhost:3000/admin](http://localhost:3000/admin). In production (`NODE_ENV=production`), the app fails closed unless all three env vars are explicitly configured.

## Production Setup (Supabase + Cloudflare R2 + Vercel)

1. **Supabase PostgreSQL**: Run `supabase/migrations/001_initial_schema.sql` in your Supabase SQL Editor and add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY` to your hosting environment.
2. **Cloudflare R2 / S3 Object Storage**: Store large `.exe`, `.msi`, `.apk`, and `.zip` binaries in R2/S3 (never in the database or frontend repo) and set their signed/public CDN URLs on releases.
3. **Vercel Deployment**: Import this repository into Vercel, add all production environment variables, and verify on a temporary preview URL before pointing `cycafe.in` DNS.

## First Release Rollout Checklist

- [ ] Confirm final Cycafe Store logo & brand colors
- [ ] Replace sample listings with the first 5–10 real apps
- [ ] Upload real icons, screenshots, release notes, and verified packages
- [ ] Connect Supabase PostgreSQL & Cloudflare R2 storage
- [ ] Test protected `/admin` routes & upload validation in production
- [ ] Scan all downloadable binaries for malware before publishing
- [ ] Point `cycafe.in` DNS only after staging QA passes
- [ ] Verify downloads on Windows, Android, and mobile browsers

---

*Cycafe Store — Build • Share • Grow*
