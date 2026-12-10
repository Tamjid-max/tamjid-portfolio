# Tamjid Tahmid — portfolio

Personal portfolio of Tamjid Tahmid (B.Sc. EEE, AUST). Live: https://tamjid-tahmid.vercel.app — admin: `/admin`.
The owner gives short prompts, often in Bangla/Banglish ("leadership a eta add koro"). Do the whole change, verify it, deploy it.

## Stack
- Next.js 16 (App Router, `cacheComponents`), React 19, Tailwind 4, TypeScript strict.
- Sanity 7 Studio at `/admin` (project `hus9jg4t`, dataset `production`, public dataset). Content is fetched with `sanityFetch` + `'use cache'` tag `sanity`; a Sanity webhook hits `/api/revalidate`, so content edits go live in seconds without a deploy.
- Hosting: Vercel project `tamjid-portfolio`. GitHub: `main` branch.

## Where things live
- Pages: `app/(site)/(pages)/*` (all share the left profile sidebar via `(pages)/layout.tsx`); home is `app/(site)/(pages)/page.tsx`.
- Queries: `sanity/lib/queries.ts` (run `npm run typegen` after changing a query or schema). Schemas: `sanity/schemas/`.
- Admin: `sanity.config.ts` (tools), `sanity/structure.ts` (menu), `sanity/components/` (Dashboard, AI Assistant, Undo/Redo History).
- AI Assistant API: `app/api/agent/route.ts` (Gemini free tier, key `GEMINI_API_KEY` in Vercel); safety filter `sanity/lib/agent-validate.ts`; undo/redo `sanity/lib/changes.ts`.
- Theme colours: `app/globals.css` (`:root` light, `:root[data-theme="dark"]` dark).

## Content vs code
- Text, dates, roles, projects, images → change CONTENT in Sanity (a script with `@sanity/client` and `SANITY_API_WRITE_TOKEN` from `.env.local`, or tell the owner to use the admin AI Assistant). No deploy needed.
- Layout, design, new sections, new fields → change CODE, then deploy.

## Content rules (from the owner)
- Never invent dates, awards, publications, grades, job titles or promotion sequences. Ask when a fact is missing.
- Keep ongoing research separate from published research. Phone number never goes on the site; email is public.
- Leadership is shown LinkedIn-style: roles grouped by organization, newest role first (admin `order`, then start date).
- Everything must stay editable from the admin.

## Checks and deploy
```
npm run lint && npm run typecheck && npm run build
npm run check:agent        # AI assistant safety filter self-check
git add -A && git commit -m "..." && git push origin main
npx --yes vercel@latest deploy --prod --yes
```
Then verify on https://tamjid-tahmid.vercel.app (curl the page or open it in the browser).

## Never
- Commit `.env.local` or tokens; force-push; delete branches; enable paid plans.
- Expose `inbox.*`, `history.*` or `agentauth.*` documents (ids with a dot stay private).
