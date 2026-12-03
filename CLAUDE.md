# CLAUDE.md

A client's **marketing site**: Astro pages, React islands, Tailwind 4, and
lead forms that deliver to Altora (the CRM). It began as the website template
(`README.md`).

## The rules

1. **Match what is here.** Before writing anything, find how this repo already
   does it and do it that way. One way per problem.
2. **Astro first, React only for interaction.** A section is an `.astro`
   component and ships no JavaScript. Something that needs state or events is
   a React component under `src/components/react/`, mounted with the lightest
   directive that works: `client:visible` for what is below the fold,
   `client:idle` or `client:media` otherwise, `client:load` only for what must
   work at once (a form).
3. **Facts about the business live in `src/site.config.ts`.** A name, a phone
   number, an address or a menu entry is never typed into a page or a
   component.
4. **Colors and type are tokens in `src/styles/global.css`.** Components paint
   with `bg-ground`, `text-ink`, `text-muted`, `bg-brand`, `border-line`,
   never a raw color or an arbitrary value. Both themes are checked.
5. **Every page goes through `BaseLayout`** with its own `title` and
   `description`. Structured data is built in `src/lib/seo.ts` and passed as
   `schema`.
6. **Every form is `LeadForm` posting to `/api/lead`.** The browser never
   talks to Altora and never sees the intake key. `src/lib/leads.ts` is the
   one schema, used on both sides; a new form is an entry in `LEAD_FORMS`.
7. **A lead is never lost quietly.** An unconfigured or failing delivery tells
   the visitor how else to reach the business. Logs name a form and a status,
   never what somebody typed.
8. **Content works without JavaScript.** Text is in the HTML, a disclosure is
   a `<details>`, and anything animated in is visible with scripts off.
9. **Accessible by default.** One `<h1>` a page, labelled controls, visible
   focus, real links and buttons, `prefers-reduced-motion` respected.

## Building the site

When the job is to build or redesign the site from a brief (`BRIEF.md`),
follow the `build-site` skill in `.claude/skills/build-site/`.

## Conventions

- TypeScript strict (`astro/tsconfigs/strictest`); imports from `src` use `@/`.
- Environment variables are declared in `astro.config.mjs` (`env.schema`) and
  imported from `astro:env/server` or `astro:env/client`, never read from
  `process.env`.
- Pure logic lives in `src/lib/` with a `*.test.ts` beside it.
- Icons are `lucide-react`. Images go through `astro:assets` (`<Image>`) from
  `src/assets/`, not `public/`, so they are sized and compressed at build.
- An analytics event is `track()` from `src/lib/analytics.ts`, or
  `data-track="…"` on a link.

## Commands

```bash
npm run dev     # http://localhost:4321
npm run check   # astro check — keep at ZERO
npm run lint    # prettier + eslint — keep at ZERO
npm test        # vitest
npm run build
```
