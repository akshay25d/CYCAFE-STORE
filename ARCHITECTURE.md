# Cycafe Store — Architecture Blueprint

## Stack
- **Framework**: Next.js 15 (App Router) + TypeScript
- **Styling**: Tailwind CSS v4 + CSS custom properties (Dark default, Light toggle)
- **Icons**: `lucide-react`
- **Validation**: `zod`
- **Persistence**: Local atomic JSON store (`data/cycafe-store.json`) seeded on first access; production Supabase PostgreSQL migration included at `supabase/migrations/001_initial_schema.sql`.
- **File Storage**: Controlled download endpoint (`/api/download/[slug]`) with Cloudflare R2 / S3 URL support and SHA-256 checksums.
- **Admin Security**: Server-only HMAC-SHA256 signed `HttpOnly`, `SameSite=Lax` cookie session (`src/lib/auth.ts`).

## Disjoint Module Boundaries
1. **Database & Seed (`database-architect`)**:
   - `supabase/migrations/001_initial_schema.sql`
   - `src/lib/db/seed-data.ts`
   - `src/lib/db/store.ts`
   - `src/lib/db/queries.ts`
2. **Auth & Security (`auth-security-specialist`)**:
   - `src/lib/auth.ts`
   - `src/lib/security.ts`
   - `src/app/api/admin/auth/login/route.ts`
   - `src/app/api/admin/auth/logout/route.ts`
   - `src/app/api/admin/auth/me/route.ts`
3. **REST API Routes (`backend-engineer`)**:
   - `src/app/api/apps/**`
   - `src/app/api/categories/**`
   - `src/app/api/download/**`
   - `src/app/api/contact/**`
   - `src/app/api/admin/apps/**`
   - `src/app/api/admin/releases/**`
   - `src/app/api/admin/categories/**`
   - `src/app/api/admin/reviews/**`
   - `src/app/api/admin/overview/**`
   - `src/app/api/admin/upload/**`
4. **Design System, Layout & SVG Assets (`ui-ux-specialist`)**:
   - `src/app/globals.css`
   - `src/app/layout.tsx`
   - `src/components/layout/**`
   - `src/components/ui/**`
   - `src/components/providers/**`
   - `scripts/generate-assets.mjs` + generated `public/images/**`
5. **Public Storefront Pages (`frontend-engineer`)**:
   - `src/app/page.tsx`
   - `src/app/apps/page.tsx`
   - `src/app/app/[slug]/page.tsx`
   - `src/app/categories/page.tsx`
   - `src/app/category/[slug]/page.tsx`
   - `src/app/search/page.tsx`
   - `src/app/download/[slug]/page.tsx`
   - `src/app/account/page.tsx`
   - `src/app/about/page.tsx`
   - `src/components/store/**`
6. **Admin Dashboard, SEO & Docs (`app-module-worker`)**:
   - `src/app/admin/page.tsx`
   - `src/app/admin/login/page.tsx`
   - `src/components/admin/**`
   - `src/app/sitemap.ts`
   - `src/app/robots.ts`
   - `src/app/not-found.tsx`
   - `README.md`
