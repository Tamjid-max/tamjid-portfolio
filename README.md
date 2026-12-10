# Tamjid Tahmid — Academic & Engineering Portfolio

Personal portfolio of Tamjid Tahmid (B.Sc. EEE, Ahsanullah University of Science and Technology). Every piece of content (profile, education, research, publications, projects, experience, leadership, achievements, certifications, skills, activities and talks) is managed in a CMS admin at `/admin`. Nothing manageable is hardcoded.

## Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router, Cache Components / PPR), TypeScript | Static-fast pages with on-demand refresh |
| Styling | Tailwind CSS 4, Motion (subtle reveal animations, reduced-motion aware) | |
| CMS | Sanity (free plan) + embedded Sanity Studio at `/admin` | Hosted auth, drafts and publishing, image/file CDN, revision history, roles. No custom auth or database to maintain |
| Queries | GROQ via `next-sanity`, Sanity TypeGen for typed results | |
| Hosting | Vercel (Hobby) | |

**Deviations from the original brief.** None in the stack. Two design decisions are worth knowing:
- Images are served straight from Sanity's image CDN through a custom `next/image` loader. This avoids Vercel's image-optimization quota on the free plan.
- `/admin` uses Sanity's own login (Google, GitHub or e-mail), so there is no password stored in the code. Only people you invite to the Sanity project can edit.

## How content gets to the site

1. You edit in `/admin`. Changes are saved as **drafts**, which are never shown on the public site.
2. **Publish** makes the document public. A Sanity webhook calls `/api/revalidate` (HMAC-signed), and the site's cache is refreshed within seconds. No redeploy is needed.
3. **Preview** (the "Preview" tool in the admin) shows drafts on the real site using Next.js draft mode.
4. Unpublish or delete removes the item from the site the same way.

## Using the admin (`/admin`)

- **Sign in** with Google (tamjidtahmid711@gmail.com, Administrator) or the original GitHub owner account. To give someone else access, invite them at sanity.io/manage → project → Members.
- **Dashboard** shows how many published and draft items each section has, the number of contact messages, and recently edited items. Use "+ Add new" to create content.
- **Content** has one list per section. Open an item, edit it, then click **Publish**. Use the ⋯ menu for **Unpublish**, **Duplicate** or **Delete** (delete asks for confirmation).
- **Profile & biography** holds the photo, CV (PDF), bio, research interests, social links and whether your e-mail is shown publicly (off by default).
- **Website settings** holds the site title, description and SEO image.
- **Featured** and **Order** fields control what appears on the home page and the sort order.
- **Inbox** lists messages sent through the contact form. They are stored privately and are not readable through the public API.
- Required fields and invalid links or dates are flagged before you can publish.
- **AI Assistant** (top menu): type a request in English or Bangla, optionally attach an image/PDF. It shows exactly what it will change; nothing is saved until you click **Apply changes**. Needs `GEMINI_API_KEY` (free, see below).
- **Undo / Redo** (top menu): every AI change is listed with an **Undo** button (and **Redo** after undoing). Hand edits: open the item → clock icon → pick a version → **Restore**.
- **Media** (top menu): every image, logo and PDF in one place — upload, search, tag, see where a file is used, delete unused ones. To replace a photo, open the item and choose **Replace** on the image field.

### Turning on the AI Assistant (free)
1. Go to https://aistudio.google.com/apikey, sign in with Google and click **Create API key** (free tier, no card).
2. In Vercel: project **tamjid-portfolio** → Settings → Environment Variables → add `GEMINI_API_KEY` (Production) with that key → Save.
3. Vercel → Deployments → ⋯ on the latest → **Redeploy**. Optional: `GEMINI_MODEL` to pick another Gemini model.

The free tier is rate-limited and Google may use free-tier prompts to improve its models; only your public portfolio content is sent.

## Local development

```bash
npm install
cp .env.example .env.local   # then fill in the values (see below)
npm run dev                  # http://localhost:3000, admin at /admin
```

Other scripts: `npm run build`, `npm run lint`, `npm run typecheck`, `npm run typegen` (re-run after schema changes), `npm run seed` (creates the factual starter content and never overwrites existing documents).

## Environment variables

| Variable | Where | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SANITY_PROJECT_ID` | public | Sanity project id |
| `NEXT_PUBLIC_SANITY_DATASET` | public | `production` |
| `NEXT_PUBLIC_SANITY_API_VERSION` | public | `2025-10-01` |
| `NEXT_PUBLIC_SITE_URL` | public | Canonical URL (sitemap, Open Graph) |
| `SANITY_API_READ_TOKEN` | **server only** | Viewer token used for draft previews |
| `SANITY_API_WRITE_TOKEN` | **server only** | Editor token used to store contact messages (and by `npm run seed`) |
| `SANITY_REVALIDATE_SECRET` | **server only** | Shared secret that verifies the publish webhook |
| `GEMINI_API_KEY` | **server only** | Google Gemini key for the admin AI Assistant (free tier) |
| `GEMINI_MODEL` | server only, optional | Gemini model name (default `gemini-2.5-flash`) |

Create tokens at sanity.io/manage → API → Tokens. Never commit `.env.local` (it is git-ignored).

## Deployment (Vercel)

1. Import the GitHub repo into Vercel and add every variable above for Production (set `NEXT_PUBLIC_SITE_URL` to the live URL).
2. In sanity.io/manage → API:
   - **CORS origins:** add the live URL with "Allow credentials" (needed for `/admin`).
   - **Webhooks:** POST to `https://<live-url>/api/revalidate`, dataset `production`, trigger on create/update/delete, filter empty, secret = `SANITY_REVALIDATE_SECRET`.
3. Each push to `main` redeploys. Content changes do not need a redeploy.

## Project structure

```
app/(site)/           public pages (one folder per section, [slug] detail pages)
app/admin/            embedded Sanity Studio
app/api/              revalidate webhook, draft-mode enable/disable
components/           UI building blocks (cards, timeline, filters, rich text)
sanity/schemas/       content model + validation
sanity/lib/           client, cached fetch helper, GROQ queries, image loader
sanity/components/    admin dashboard
scripts/seed.mjs      factual starter content
```

## Content policy

The starter content contains only verified facts. Anything unknown (school names for HSC/SSC, dates for leadership roles, publications and awards) is left empty for the owner to fill in. Empty sections show a neutral "nothing here yet" message instead of invented content.

## Known notes

- `npm audit` reports advisories in CLI/build tooling dependencies (Sanity CLI and Vercel CLI transitive packages). They are not part of the deployed runtime bundle.
- An unknown `/projects/<slug>` or `/research/<slug>` renders the 404 page with `noindex`, but the HTTP status is 200. This is because the page shell streams before the lookup (partial prerendering).
