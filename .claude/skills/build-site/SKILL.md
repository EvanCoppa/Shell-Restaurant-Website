---
name: build-site
description: Build or redesign this client's marketing site from a brief, so that it is memorable and specific to the business. Sets the order of work - read the brief, settle one idea and a signature moment, take the look from the client's references, build with their own photos and words, then improve it over rounds of screenshots. Use when asked to build, design or redesign the site, or when BRIEF.md has been filled in.
---

# Build the site

`CLAUDE.md` says how code is written in this repo. This says what to build
and how good it has to be.

The brief is `BRIEF.md` at the root of the repo, or whatever the person gave
you in their message.

## What it is for

A marketing site earns its keep when a visitor remembers it and does the one
thing the business wants: orders, books, calls. The template on its own makes
a correct, quiet site that could belong to anyone. The work here is the
difference: a site that could only belong to this business, where within a
few seconds a visitor knows what the place is, what it feels like to be
there, and what to do next.

## 1. Read the brief and collect what is true

Open everything the brief points to: the current site, the social accounts,
the photos, the reference design, the palette source, the inspiration sites.
Look at the photos themselves, one by one. They decide more than anything
else.

Put the facts in `src/site.config.ts`: the name, address, hours, prices,
services, the owner's own words. Nothing is invented: not a fact, a quote, a
review, a price, or a promise such as "we reply within a day". A made-up
detail on a business's site is a lie told in its name, so what is missing is
left out and listed at the end.

A blank line in the brief is not a reason to stop. Work from what is there
and say what you assumed. If the photos are few or weak, say so at the start
and plan around it: a design led by type and color, with generated imagery
only where the person agrees to it.

## 2. Settle the idea before writing code

Write one paragraph: the single idea the site is built on, taken from what
this business physically does or makes. Then name the signature moment, the
one thing on the home page that carries the idea and that a visitor would
describe to someone else. Everything else on the site stays quieter than it.

The kind of thing meant, from three different businesses:

- A pizzeria: scrolling pushes the camera past the name and into the lit
  oven.
- A roofer: the page starts above the street and comes down onto one roof,
  which opens layer by layer as it is scrolled.
- A law firm: no film at all. The question a client arrives with, set very
  large, and answered in plain words one line at a time.

These show the range, from loud to quiet. They are not a menu to pick from:
the idea has to come out of this business, and a calm business gets a calm
one.

Tell the person the concept and the signature moment in a few lines, then
start. They can redirect once they see it.

## 3. Set the look

- **Color** comes from the palette source, matched exactly, as tokens in
  `src/styles/global.css`. An accent chosen by taste when the client already
  has one gets sent back.
- **Type** is a display face with character and a plain face for text, both
  installed from `@fontsource`. One loud accent, used sparingly.
- **From the reference design** take its attitude: the scale, the density,
  the contrast, how type and image sit on each other. Not its content, and
  not its layout copied. From each inspiration site take a single idea.
- **Light and dark.** The template ships both. If the design is one of them
  only, set that on purpose in `global.css` and say so there, instead of
  leaving the other half-styled.

## 4. Build

- Start with the home page, and on it the signature moment. If that does not
  work, the idea needs changing, and that is cheapest to learn first.
- Use the client's own photographs before anything else. If a video tool is
  connected (Higgsfield), turn the best ones into short silent loops where
  something in the picture would naturally move: steam, a pour, hands at
  work. Check the balance and say what it will cost before generating, and
  use a cheaper model for small loops. A film is compressed, looped without a
  visible jump, given a still to stand in for it, and played only while it is
  on screen.
- Write the copy from the client's own words: short, specific, in their
  voice.
- Design the phone as its own layout, not a narrowed desktop, with the main
  action within reach of a thumb.
- Build every page in the navigation to the standard of the home page.

## 5. Look at it, then make it better

The first version that works is a draft. Most of what makes a site good comes
from looking at it and fixing what is weak, so this is more than one pass.

- Build it, then screenshot every page at a desktop size and a phone size,
  scrolling a screen at a time. A single full-page capture never triggers
  what waits to be scrolled to, so it shows a page nobody will see.
- Look at the screenshots and write down what is weak: generic, cramped,
  empty, off balance, hard to read, one thing sitting on another. Fix it and
  screenshot again. Do at least three rounds.
- Of each section ask whether it would look the same on a competitor's site.
  If it would, rework it.
- Look at the awkward sizes too: a short laptop, a tablet, a small phone.
- Look at it with scripts off and with reduced motion. Everything is there
  and readable in both.
- If `astro preview` will not start, serve `.vercel/output/static` with any
  static file server after `npm run build`; the pages are all in it.
- Finish with `npm run check`, `npm run lint`, `npm test` and `npm run build`
  clean.

## 6. Hand it over

Push, then give the person the preview link and screenshots of the main
screens at both sizes. Tell them:

- what was built, and the idea behind it;
- which footage or imagery is generated, and what it cost;
- what content was missing or assumed;
- what is theirs to set up: the Altora variables for the forms, the real
  Privacy and Terms text, the domain.
