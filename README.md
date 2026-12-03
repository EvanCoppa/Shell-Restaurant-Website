# Website template

The starting point for a client's marketing site: Astro for the pages, React
for the parts that need to be interactive, Tailwind for the look, and every
form wired to Altora's lead intake. Clone it, fill in `src/site.config.ts`,
re-theme `src/styles/global.css`, and write the pages.

## Run it

```bash
npm install
```

```bash
npm run dev
```

The site is at <http://localhost:4321>. With nothing configured, a submitted
form is logged to the terminal instead of being sent anywhere.

## What you get

| Piece        | Where                                    | What it is                                                                                                 |
| ------------ | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| The business | `src/site.config.ts`                     | Name, tagline, address, phone, hours, navigation. Every page, the footer and the metadata read it.         |
| The look     | `src/styles/global.css`                  | Colors, type and radii as Tailwind tokens, light and dark. Components never use a raw color.               |
| The frame    | `src/layouts/BaseLayout.astro`           | Head, header, footer, skip link, analytics.                                                                |
| Sections     | `src/components/*.astro`                 | `Hero`, `Section`, `PageIntro`, `Faq`, `CtaBand`, `Button`. Static HTML, no JavaScript.                    |
| Islands      | `src/components/react/*.tsx`             | `LeadForm`, `MobileMenu`, `Reveal` (scroll-in motion), `SmoothScroll` (Lenis, off by default).             |
| Lead forms   | `src/lib/leads.ts`, `pages/api/lead.ts`  | One schema for browser and server, a honeypot, a rate limit, delivery to Altora.                           |
| Attribution  | `src/lib/attribution.ts`                 | The landing page, campaign tags, referrer and channel of each visit, sent with its lead.                   |
| SEO          | `src/components/Seo.astro`, `lib/seo.ts` | Titles, canonical URLs, link previews, `LocalBusiness` and FAQ structured data, sitemap, robots.txt.       |
| Analytics    | `src/lib/analytics.ts`                   | Google Tag Manager, loaded only when `PUBLIC_GTM_ID` is set; `generate_lead`, `phone_call`, `email_click`. |
| Pages        | `src/pages/`                             | Home, About, Contact, Privacy, Terms, 404.                                                                 |

Pages are prerendered to static HTML. The only code that runs on a server is
`/api/lead`.

## Starting a new site

1. **`src/site.config.ts`**: the business's details, navigation and live URL.
2. **`src/styles/global.css`**: the brand color, grounds and fonts. To use
   another typeface, install its `@fontsource` package and change
   `--font-sans` / `--font-display`.
3. **`public/`**: replace `favicon.svg` and `og.svg` (the link-preview image;
   use a 1200 × 630 PNG or JPG for the real one and point
   `SITE.socialImage` at it).
4. **Pages**: rewrite the copy in `src/pages/`. A new page is a new `.astro`
   file wrapped in `BaseLayout` with its own `title` and `description`, and a
   line in `SITE.nav` if it belongs in the menu.
5. **Privacy and Terms** are placeholders. Replace them with the client's own
   text before launch.
6. **Environment**: copy `.env.example` to `.env` and fill it in (below).

## Building it with Claude

The steps above can be handed to Claude Code. Fill in [`BRIEF.md`](BRIEF.md)
(who the client is, their photos, one reference design, where the colors come
from) and run `/build-site`, or just ask it to build the site.

It follows `.claude/skills/build-site/SKILL.md`. Before writing code it
settles one idea for the site and a signature moment for the home page. It
builds from the client's own facts, photos and words, then improves the site
over rounds of screenshots at desktop and phone sizes. That file is the
standard every site is built to: edit it here, and each site started from the
template afterwards inherits the change.

## Lead forms and Altora

```
<LeadForm> ──► POST /api/lead (this site) ──► POST <ALTORA_URL>/api/intake/leads
               checks, honeypot, rate limit      Authorization: Bearer <key>
                                                 { orgId, lead }
```

The form never posts to Altora directly, because the intake key must stay on
the server. Altora files the lead in the organization's inbox, finds or makes
the person and their company, and records how they arrived.

| Variable                 | What it is                                            |
| ------------------------ | ----------------------------------------------------- |
| `ALTORA_URL`             | Altora's base URL.                                    |
| `ALTORA_ORG_ID`          | The organization the leads belong to.                 |
| `ALTORA_LEAD_INTAKE_KEY` | The shared key Altora checks (`LEAD_INTAKE_API_KEY`). |
| `PUBLIC_GTM_ID`          | Optional. A Google Tag Manager container id.          |

Without the three `ALTORA_*` variables, development logs each lead and reports
success; **production refuses the form** and asks the visitor to call or
email, so a misconfigured deploy cannot silently lose leads.

**Adding a form.** Add an entry to `LEAD_FORMS` in `src/lib/leads.ts` (its
title and subject in Altora), then place `<LeadForm client:load form="…" />`
on a page. Extra questions are passed as `extraFields`; to store an answer in
one of the organization's custom fields, map it in the form's `customFields`
(`{ answerName: 'altora_field_key' }`). Every answer is kept on the lead's
timeline either way.

**Attribution.** The first page of each visit is remembered for the tab, and
the lead carries its address, title, `utm_*` tags, referrer and a channel in
Altora's vocabulary (`paid_search`, `organic_social`, `ai_assistant`…). A link
with `?ref=<id>` credits the lead to that member, person or business in
Altora. To file every lead under one of the organization's own sources, set
`SITE.leads.source`.

## Scripts

```bash
npm run check   # astro check: types in .astro, .ts and .tsx
npm run lint    # prettier + eslint
npm test        # vitest
npm run build   # production build
npm run format  # prettier --write
```

## Deploying

Set up for Vercel (`@astrojs/vercel`): import the repository and add the
environment variables. For Netlify, replace the adapter in `astro.config.mjs`
with `@astrojs/netlify`; nothing else changes.

## Before launch

- `SITE.url` is the live domain, and the Privacy and Terms pages are real.
- The three `ALTORA_*` variables are set in production; send a test of every
  form and find it in Altora.
- `PUBLIC_GTM_ID` is set, and `generate_lead` is marked as a conversion.
- The link-preview image, favicon and `themeColor` are the client's.
