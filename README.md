# Website Boilerplate

A production-ready website boilerplate built with Next.js 15 and Payload CMS 3.

**Tech stack:** Next.js 15 (App Router), Payload CMS 3, MongoDB, Tailwind CSS, Cloudflare R2 (S3-compatible media storage), Resend (email), Lexical (rich text editor)

## Prerequisites

- Node.js ^18.20.2 or >=20.9.0
- pnpm
- MongoDB (local or [Atlas](https://www.mongodb.com/atlas))

## Quick Start

```bash
# 1. Clone the repo
git clone <your-repo-url> my-project
cd my-project

# 2. Install dependencies
pnpm install

# 3. Set up environment variables
cp .env.example .env
# Edit .env with your values (see .env.example for descriptions)

# 4. Start MongoDB (if running locally)
mongod

# 5. Seed demo content
pnpm seed

# 6. Start development server
pnpm dev
```

Visit `http://localhost:3000` for the site and `http://localhost:3000/admin` for the CMS.

In development, the admin panel auto-logs in with `dev@payloadcms.com` / `test`.

## Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm devsafe` | Clean `.next` cache and start dev |
| `pnpm build` | Production build |
| `pnpm start` | Start production server |
| `pnpm lint` | Run ESLint |
| `pnpm seed` | Seed demo content (admin user, address, pages, posts, categories, navigation) |
| `pnpm generate:types` | Regenerate TypeScript types from Payload config |
| `pnpm payload migrate` | Run database migrations |
| `pnpm ci` | CI/CD: migrate + build |

## Customization Checklist

When starting a new project from this boilerplate:

- [ ] `.env` — update all environment variables (see `.env.example`)
- [ ] `package.json` — change the `name` field
- [ ] `src/app/(app)/global.css` — update CSS color variables
- [ ] Upload logos via admin panel at **Global Settings > Logos**
- [ ] Update **Navigation** and **Footer** content via admin panel
- [ ] Update **Global Settings** — business name, domain, phone, addresses
- [ ] `src/payload.config.ts` — update admin icon/logo references if needed
- [ ] `src/app/(app)/components/Schema/index.tsx` — review organization schema defaults

## Project Structure

```
src/
├── app/
│   ├── (app)/              # Public site (pages, blog, search, components)
│   └── (payload)/          # CMS admin panel + REST API
├── blocks/                 # Page content blocks (each has config.ts + Component/)
├── collections/            # Payload CMS collections and globals
├── components/             # Shared Payload field configurations
├── scripts/                # Seed script and standalone utilities
├── utilities/              # Helper functions
├── payload.config.ts       # Payload CMS configuration
└── payload-types.ts        # Auto-generated TypeScript types
```

## Media Storage (CDN)

Media files are stored in an S3-compatible bucket (e.g., Cloudflare R2, AWS S3). The S3 plugin generates public media URLs using the `MEDIA_URL` environment variable, which should point to a CDN domain fronting your bucket.

**How it works:**
- The `@payloadcms/storage-s3` plugin's `generateFileURL` writes the full CDN URL to each media document's `url` field
- `getImageUrl()` reads `media.url` first, falling back to `MEDIA_URL` + filename construction

**Removing the CDN requirement:**

If you don't need a CDN and want Payload to serve media from its own API instead:

1. In `src/payload.config.ts`, simplify the s3Storage config by removing `generateFileURL`:
   ```diff
    s3Storage({
      collections: {
   -    ['media']:
   -      {generateFileURL: ({filename}) => {
   -        return `${mediaUrl}/${filename}`
   -      }},
   +    ['media']: true,
      },
      bucket: process.env.S3_BUCKET_NAME || '',
      config: { ... },
    }),
   ```
2. Remove the `MEDIA_URL` variable from your `.env` and `.env.example`
3. Remove the `mediaUrl` const at the top of `payload.config.ts`
4. Payload will serve media via its API at `/api/media/file/:filename`

## Deployment

This project is Vercel-compatible. For production builds:

```bash
pnpm ci   # Runs migrations + builds
```

Ensure all environment variables are set in your deployment platform. Auto-login is disabled in production (`NODE_ENV=production`).
