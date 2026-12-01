@AGENTS.md

# Blindside website

Marketing site for **Blindside**, a Nigerian psychological drama (125 min) and fraud-awareness movement.
Built with Next.js 16 (App Router) + React 19 + TypeScript. Deploy target: Vercel.

## Where things live

- `src/app/blindside-site.tsx` — the whole page as one typed client component (`"use client"`).
  Content (stats, film details, partners, roadmap, etc.) sits in typed arrays at the top of the file; edit those to change copy.
- `src/app/page.tsx` — renders `<BlindsideSite />`.
- `src/app/layout.tsx` — metadata + fonts via `next/font/google`: DM Sans (body, `--font-dm-sans`),
  Manrope (headings, `--font-manrope`), Cinzel (BLINDSIDE wordmark, `--font-cinzel`).
- `src/app/globals.css` — all site styles (plain CSS, no Tailwind utilities; the Tailwind import was removed on purpose
  because its base reset changes the design). Later blocks at the bottom override earlier ones:
  header rearrangement, larger Cinzel logo, hero layout.
- `public/assets/blindside-poster.jpg` — hero/poster image (cropped: the original had a white strip and black bar baked into the top).
- `public/assets/nigeria-map.png` — map in "Our reach". Looks like it contains part of a screenshot (a heading inside the image); needs a clean version.
- `index.html` — the original static HTML the app was converted from. Reference only; not served.

## Design decisions agreed with Paul (keep these)

- Three layouts: phone (≤600px), tablet portrait (601–800px), desktop/tablet landscape (801px+).
  Upright tall tablets (801–1100px, portrait orientation) get a taller poster so there's no empty band.
- No hamburger menu. All header items always visible.
  - Desktop and tablet (601px+): one row — links left, BLINDSIDE centred, Support Us + Request a screening right.
  - Phone (≤600px): row 1 = BLINDSIDE left + Request a screening right; thin full-width divider; row 2 = Explore The Film / Our Reach / Support Us spread evenly.
- BLINDSIDE wordmark in Cinzel 700, compact letter-spacing (~.05em), 27px desktop / 22px mobile. Footer logo matches.
  Note: `.nav a` sets 10px on all nav links, so logo rules must use `.nav .nav-logo` to win.
- Hero: full poster visible (all three cast) at the top, fading into a blurred copy of itself (`.hero-backdrop`); headline block sits low in the hero.
  Phone and tablet portrait: poster strip under the header (175px phone, 300px tablet), text below it.
- Play Trailer button sits near the top of the hero, clear of the text.

## Not wired up yet

- Donations: amount/currency picker works, but no payment provider. Connect Paystack (or similar) in `handleDonate`.
- Screening request form: validates and logs to console. Needs a backend/API route (e.g. `src/app/api/screening/route.ts`) or a form service. Payload type: `ScreeningRequest`.
- Trailer: button shows a toast; needs the official trailer URL.
- Social and legal footer links are `#` placeholders.

## Open questions

- An updated `index.html` was uploaded to `main` (commit 1a43b45) that moves "Beyond the screen, a movement" right after the film details
  and "The road ahead" after "Screening highlights". Not yet applied to the React version — ask Paul.
- Poster shows a small "OFFICIAL TRAILER" label top-left on desktop; crop if Paul wants it gone.

## Commands

```bash
npm install
npm run dev     # http://localhost:3000
npm run build
npm run lint
```

The conversion was checked by rendering the component and comparing screenshots against the original HTML,
but `next build` has not been run yet (no network in the session that did the conversion) — run it first.
