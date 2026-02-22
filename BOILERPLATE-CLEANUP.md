# Boilerplate Cleanup Plan

> **Prompt for Claude Code:** "Execute the boilerplate cleanup plan in BOILERPLATE-CLEANUP.md. Work through each step sequentially, verify with `pnpm build` after each step, and create a PR when done. This is a Next.js 15.3 + Payload CMS 3.39 project using pnpm, MongoDB, and Cloudflare R2 for media storage. The project path is the current working directory."

---

## Context

This is a Next.js 15 + Payload CMS 3.39 boilerplate meant to be cloned for new projects. Several issues make it difficult to set up a fresh instance: no `.env.example`, no seed data, broken Schema markup when addresses are missing, image URLs manually constructed with scattered env var usage, an insecure example API route, hardcoded business-specific values, and a minimal README.

---

## Step 1: Fix image URL handling — create utility, unify env var

**Problem:** 7 files manually construct `${process.env.CLOUDFLARE_BUCKET}/${filename}`. Two redundant env vars (`CLOUDFLARE_BUCKET` and `R2_SERVER`) both hold the same value `https://images.midlomark.com`. Hardcoded `images.midlomark.com` appears in `payload.config.ts` (lines 52-54) and `next.config.mjs`.

**Changes:**

1. Create `src/utilities/getImageUrl.ts`:
   - Export `getImageUrl(media: Media | string | null | undefined): string`
   - If `media` is a `Media` object, return `${process.env.MEDIA_URL}/${media.filename}`
   - If `media` is a string (filename), return `${process.env.MEDIA_URL}/${media}`
   - Return empty string for null/undefined
   - Uses the `Media` type from `@/payload-types`

2. Replace all 7 occurrences of `${process.env.CLOUDFLARE_BUCKET}/${...filename}` with `getImageUrl()`:
   - `src/components/Icon.tsx` — admin icon URLs
   - `src/components/Logo.tsx` — admin logo URLs
   - `src/app/(app)/components/Media/Media/ImageObject.tsx` — `<Image src={...}>`
   - `src/app/(app)/components/Schema/index.tsx` — JSON-LD image URLs (multiple occurrences: article image, image object, video thumbnail, org logo)
   - `src/app/(app)/components/Metadata/index.tsx` — OpenGraph image
   - `src/app/(app)/layout.tsx` — favicon href
   - `src/app/(app)/(pages)/blog/feed/route.ts` — RSS feed image/enclosure URLs

3. Replace `process.env.R2_SERVER` in `src/collections/Media.ts` `adminThumbnail` with `${process.env.MEDIA_URL}/${doc.filename}`

4. Consolidate env vars: rename `CLOUDFLARE_BUCKET` and `R2_SERVER` → single `MEDIA_URL`

5. Update `next.config.mjs`: replace hardcoded `hostname: 'images.midlomark.com'` with dynamic hostname parsed from `process.env.MEDIA_URL`

6. Replace hardcoded admin icon/logo URLs in `payload.config.ts` (lines 52-54) with `${process.env.MEDIA_URL}/filename.webp` pattern or remove them (they reference MidloMark-specific images)

**Files to modify:**
- `src/utilities/getImageUrl.ts` (new)
- `src/components/Icon.tsx`
- `src/components/Logo.tsx`
- `src/app/(app)/components/Media/Media/ImageObject.tsx`
- `src/app/(app)/components/Schema/index.tsx`
- `src/app/(app)/components/Metadata/index.tsx`
- `src/app/(app)/layout.tsx`
- `src/app/(app)/(pages)/blog/feed/route.ts`
- `src/collections/Media.ts`
- `src/payload.config.ts`
- `next.config.mjs`

**Verify:** `pnpm build` succeeds. Grep for `CLOUDFLARE_BUCKET` and `R2_SERVER` — should be zero results outside `.env.example`.

---

## Step 2: Fix address issues — null safety + display bug

**Problem:**
1. `src/app/(app)/components/Schema/index.tsx` line 115: `const {streetAddress, city, state, zip} = props.footerAddresses?.addresses?.[0] as Address` — crashes or produces invalid JSON-LD when no address exists in the database
2. `src/blocks/ContentWithMap/Component/Address/index.tsx` line 7: renders the literal string `"optionalAdditionalStreetAddress"` instead of the variable value — it says `<p>optionalAdditionalStreetAddress</p>` but should say `<p>{address.optionalAdditionalStreetAddress}</p>`
3. Schema `addLogo()` has hardcoded description `'This is a boilerplate NextJS and Payload CMS project'` (line 132) and hardcoded email `'nick@midlowebdesign.com'` (line 143)

**Changes:**

1. **`src/app/(app)/components/Schema/index.tsx` `addLogo()` function:**
   - Replace unsafe destructuring with null guard:
     ```ts
     const firstAddress = props.footerAddresses?.addresses?.[0]
     const address = typeof firstAddress === 'object' && firstAddress !== null ? firstAddress as Address : null
     ```
   - Conditionally include `address` and `contactPoint` in the schema only if data exists
   - Replace hardcoded description with something derived from `props.businessName`
   - Replace hardcoded email with `process.env.DEFAULT_CONTACT_EMAIL`

2. **`src/blocks/ContentWithMap/Component/Address/index.tsx` line 7:**
   - Change `<p>optionalAdditionalStreetAddress</p>` to `<p>{address.optionalAdditionalStreetAddress}</p>`

**Files to modify:**
- `src/app/(app)/components/Schema/index.tsx`
- `src/blocks/ContentWithMap/Component/Address/index.tsx`

**Verify:** `pnpm build` succeeds.

---

## Step 3: Security & best practices fixes

**Problem:** Insecure example route at `src/app/my-route/route.ts` exposes all users without auth. Hardcoded credentials, emails, and business names throughout config. Unused project-specific code. Commented-out unused Next-Auth integration.

**Changes:**

1. **`src/app/my-route/route.ts`** — Secure the example API route:
   - Import `getPayload` and check for authenticated user via headers/cookies
   - Return 401 if no authenticated user
   - Only return non-sensitive user fields (id, name, email — not password hash)
   - Add a comment explaining it's a sample route

2. **`src/payload.config.ts`** — Remove hardcoded values:
   - Wrap `autoLogin` (lines 228-231) with `...(process.env.NODE_ENV !== 'production' ? { autoLogin: { email: 'dev@payloadcms.com', password: 'test' } } : {})`
   - Wrap `onInit` seed user (lines 241-259) with same production guard
   - Replace `nick@midlowebdesign.com` in `formBuilderPlugin.defaultToEmail` (line 110) with `process.env.DEFAULT_CONTACT_EMAIL || ''`
   - Replace `nick@midlowebdesign.com` in `resendAdapter.defaultFromAddress` (line 237) with `process.env.DEFAULT_FROM_EMAIL || ''`
   - Replace `'Nick'` in `resendAdapter.defaultFromName` (line 238) with `process.env.DEFAULT_FROM_NAME || ''`
   - Replace `'Boilerplate'` in `generateTitle` (line 35) with `process.env.NEXT_PUBLIC_SITE_NAME || 'Site'`
   - Replace `titleSuffix: '- MidloMark'` (line 198) with `titleSuffix: \`- \${process.env.NEXT_PUBLIC_SITE_NAME || 'Admin'}\``
   - Replace admin meta description (lines 199-200) with generic text
   - Replace `siteName: 'MidloMark'` (line 219) with `process.env.NEXT_PUBLIC_SITE_NAME`
   - Remove commented-out `authjsPlugin` code (lines 86-88)
   - Remove `authConfig` import if it exists

3. **`src/collections/Redirects.ts`** — Fix empty `companyDomain`:
   - Change line 5 from `const companyDomain = \`\`` to `const companyDomain = process.env.NEXT_PUBLIC_SITE_URL || 'your-domain.com'`

4. **`src/app/(app)/utils/fetchData.ts`** — Delete this file (project-specific Planning Center Online API code, not boilerplate)

5. **`package.json`** — Remove unused auth dependencies:
   - Remove `next-auth` from dependencies
   - Remove `payload-authjs` from dependencies
   - Run `pnpm install` to update lockfile

**Files to modify:**
- `src/app/my-route/route.ts`
- `src/payload.config.ts`
- `src/collections/Redirects.ts`
- `src/app/(app)/utils/fetchData.ts` (delete)
- `package.json`

**Verify:** `pnpm install && pnpm build` succeeds.

---

## Step 4: Create seed script with full demo content

**Problem:** Fresh clone has no content — broken Schema markup, empty pages, no navigation.

**Existing pattern to follow:** `src/scripts/blurDataUrlsMigrationScript.ts` uses:
```ts
import { getPayload } from 'payload'
import { loadEnv } from 'payload/node'
loadEnv()
const payload = await getPayload({
  config: await import('../payload.config').then((m) => m.default),
})
// ... operations ...
process.exit(0)
```

**Changes:**

1. Create `src/scripts/seed.ts` that seeds (idempotently — checks before creating):
   - **Admin user**: email `dev@payloadcms.com`, password `test`, role `admin` (only if no users exist)
   - **Address**: placeholder — locationName: "Main Office", streetAddress: "123 Main St", city: "Richmond", state: "VA", zip: "23220"
   - **Categories**: "Technology", "Business", "Design"
   - **GlobalSettings global**: businessName from `NEXT_PUBLIC_SITE_NAME` env var, domain from `NEXT_PUBLIC_SITE_URL`, footerAddresses referencing the seeded address
   - **Home Page**: title "Home", slug "home", status "Published", hero with headline, one ContentNoMedia block with welcome text
   - **Sample Blog Post**: title, slug, date, category reference, basic content, status "Published"
   - **Nav global**: single Home link pointing to internal pages relationship

2. Add to `package.json` scripts: `"seed": "tsx ./src/scripts/seed.ts"`

**Key considerations for the seed script:**
- Use `payload.find()` to check if docs exist before `payload.create()`
- For globals, use `payload.updateGlobal()` (globals always exist, just may be empty)
- Rich text fields use Lexical format — seed with simple Lexical JSON structure:
  ```json
  { "root": { "children": [{ "children": [{ "text": "..." }], "type": "paragraph" }], "type": "root" } }
  ```
- Reference the `Page`, `Post`, `Address`, `Category`, `Nav` types from `@/payload-types`
- The Page collection uses `_status` for draft/published (Payload versions)
- Posts use a `status` select field with value `'Published'`

**Files to create/modify:**
- `src/scripts/seed.ts` (new)
- `package.json` (add script)

**Verify:** Drop the test database, run `pnpm seed` — should complete without errors. Run `pnpm dev`, visit `localhost:3000` — home page renders. Visit `/admin` — data visible in all collections.

---

## Step 5: Create .env.example and clean up .env

**Problem:** No `.env.example` exists. Current `.env` has values that look like real secrets and several unused vars.

**Changes:**

1. Create `.env.example` with all required env vars, grouped and commented:

```env
# ===========================================
# Database
# ===========================================
MONGODB_URI=mongodb://127.0.0.1/my-project

# ===========================================
# Payload CMS
# ===========================================
# Secret used for encrypting Payload tokens
PAYLOAD_SECRET=your-payload-secret-here

# ===========================================
# Site Configuration
# ===========================================
# Base URL of the site (used for CORS, CSRF, canonical URLs, sitemap)
NEXT_PUBLIC_SITE_URL=http://localhost:3000
# Display name used in titles, admin panel, and schema markup
NEXT_PUBLIC_SITE_NAME=My Site

# ===========================================
# Media Storage (S3-compatible, e.g. Cloudflare R2, AWS S3)
# ===========================================
S3_ENDPOINT=https://your-account-id.r2.cloudflarestorage.com
S3_REGION=auto
S3_BUCKET_NAME=your-bucket-name
S3_ACCESS_KEY_ID=your-access-key
S3_SECRET_ACCESS_KEY=your-secret-key
# Public URL where media files are served (CDN domain)
MEDIA_URL=https://your-media-domain.com

# ===========================================
# Email (Resend)
# ===========================================
RESEND_API_KEY=your-resend-api-key
# Email address for receiving form submissions
DEFAULT_CONTACT_EMAIL=you@example.com
# Sender email and name for outgoing emails
DEFAULT_FROM_EMAIL=noreply@example.com
DEFAULT_FROM_NAME=Your Name
```

2. Replace `.env` content with the same placeholder template

3. Ensure `.gitignore` includes `.env` (check — it likely already does via the Next.js template)

4. In `payload.config.ts`, replace `PAYLOAD_PUBLIC_SERVER_URL` references in CORS/CSRF config with `NEXT_PUBLIC_SITE_URL`

**Removed env vars (unused in codebase):**
- `API_KEY_UNSPLASH`, `API_KEY_PEXELS`, `API_KEY_PIXABAY` — never referenced
- `SMTP_API_KEY` — never referenced
- `PCO_EP`, `SECRET` — only used in deleted `fetchData.ts`
- `AUTH_GITHUB_ID`, `AUTH_GITHUB_SECRET`, `AUTH_SECRET` — authjs removed
- `API_BASE_URL` — never referenced
- `NEXT_PUBLIC_CMS_URL` — never referenced in code
- `PAYLOAD_PUBLIC_SERVER_URL` — consolidated into `NEXT_PUBLIC_SITE_URL`
- `CLOUDFLARE_BUCKET`, `R2_SERVER` — consolidated into `MEDIA_URL`

**Files to create/modify:**
- `.env.example` (new)
- `.env` (replace with placeholders)
- `.gitignore` (verify `.env` is listed)
- `src/payload.config.ts` (update CORS/CSRF to use `NEXT_PUBLIC_SITE_URL`)
- `src/scripts/blurDataUrlsMigrationScript.ts` (update `PAYLOAD_PUBLIC_SERVER_URL` → `NEXT_PUBLIC_SITE_URL`)

**Verify:** `.env.example` exists with clear comments. No real secrets in tracked files. `pnpm build` succeeds.

---

## Step 6: Rewrite README.md

**Problem:** README is 3 lines and doesn't explain how to use the boilerplate.

**Changes:** Replace `README.md` with comprehensive setup guide:

- **Header**: Project name + one-line description (Next.js + Payload CMS boilerplate)
- **Tech Stack**: Brief list (Next.js 15, Payload CMS 3, MongoDB, Tailwind, Cloudflare R2)
- **Prerequisites**: Node.js >=18.20.2, pnpm, MongoDB (local or Atlas)
- **Quick Start**:
  1. Clone the repo
  2. `pnpm install`
  3. `cp .env.example .env` and fill in values
  4. Start MongoDB
  5. `pnpm seed` to populate demo content
  6. `pnpm dev` to start development server
  7. Visit `http://localhost:3000` (site) and `http://localhost:3000/admin` (CMS, auto-login: dev@payloadcms.com / test)
- **Commands**: Table of all pnpm scripts
- **Customization Checklist** (what to change for a new project):
  - [ ] `.env` — all environment variables
  - [ ] `src/payload.config.ts` — admin meta icons/logos (upload your own to S3 first)
  - [ ] `src/app/(app)/components/Schema/index.tsx` — organization schema defaults
  - [ ] `src/app/(app)/global.css` — color variables
  - [ ] Upload logos via admin panel → Global Settings
  - [ ] Update Navigation and Footer via admin panel
- **Project Structure**: Brief overview of `src/` directories
- **Deployment**: Note about Vercel compatibility, `pnpm ci` for production

**Files to modify:**
- `README.md`

**Verify:** Read through the README — instructions should be complete and accurate for a fresh clone.

---

## Final Verification Checklist

After all steps complete:

1. `pnpm build` succeeds with zero errors
2. `pnpm seed` populates a fresh MongoDB database with demo content
3. `pnpm dev` starts and the site renders the seeded home page at `/`
4. `/admin` panel shows seeded data (user, address, pages, posts, categories, nav)
5. Schema markup (`addLogo`) renders valid JSON-LD when addresses exist, and gracefully omits address fields when they don't
6. Address display component shows the actual `optionalAdditionalStreetAddress` value
7. `/my-route` returns 401 without authentication
8. No hardcoded `midlomark`, `midlowebdesign`, or `MidloMark` references remain in code (only in git history)
9. No real API keys or secrets in any tracked file
10. `.env.example` documents all required environment variables
11. `README.md` provides clear clone-to-running instructions
12. Grep for `CLOUDFLARE_BUCKET`, `R2_SERVER`, `PAYLOAD_PUBLIC_SERVER_URL` returns zero results in source files
13. `next-auth` and `payload-authjs` are removed from `package.json`
14. `src/app/(app)/utils/fetchData.ts` is deleted
