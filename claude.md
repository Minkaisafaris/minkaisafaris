# minkaisafaris.com: project context

Public marketing site for Minkai Safaris ("Lost in Kenya. On Purpose.").
Static Vite/React app on Cloudflare Pages. Owner: Alfred Maina Kingori.

## What talks to what
- Pricing: `GET {VITE_PUBLIC_API_BASE}/api/public/pricing` (Minkai Admin public API).
- Booking verification (/verify): `GET {VITE_PUBLIC_API_BASE}/api/public/verify/:ref`.
- Booking inquiries: POST to the minkai-mailer Worker
  (`https://minkai-mailer.minkaisafaris.workers.dev`), Turnstile-protected.
- The Admin API origin must ALSO appear in `public/_headers` `connect-src`, or
  the browser silently blocks the fetches.

## Pricing fallback (deliberate)
`src/lib/pricing.ts` PUBLISHED_PRICING shows on first paint and if the API is
unreachable. It must mirror Admin's `contracts/pricing.ts` exactly
(solo 7,500 / 9,500; two guests 11,500 / 15,000, USD, Aug 2026). Update both in
the same release whenever prices change.

## Build facts
- `npm run build` -> `dist/public` (deploy that folder, not `dist/`).
- Node 22. `PORT`/`BASE_PATH` are optional (dev/preview only).
- `npm run typecheck` is `tsc -b` (it used to check nothing; do not revert).
- Departure dates are generated client-side in `src/lib/departures.ts`
  (nearest Friday to the 1st/15th, 37-day minimum lead).

## Brand
Forest green #1B3A2D, gold #C9A84C, cream #FAF7F2. Fonts: Cormorant Garamond
(display) + DM Sans (body) from Google Fonts. TRA licence is intentionally absent
from the footer until issued.

## Build log
- Phase 4: rebuilt as a real source tree against Admin's public API.
- Oct 2, 2026: fixed build abort without PORT/BASE_PATH, removed missing
  og-image references, corrected the pricing fallback to Admin truth, removed
  Replit scaffolding and 41 unused template components, made `typecheck` real.


## Oct 13, 2026: real 404
- `public/404.html` is the branded 404 (HTML + CSS only; CSP blocks inline scripts). Assets in `public/404/`.
  `public/_redirects` has no `/*` catch-all, so every unknown URL gets Cloudflare's real 404 status.
  `/verify` is a real file: `scripts/postbuild.mjs` copies `dist/public/index.html` to `verify.html`, which
  Pages serves at `/verify` (200). Never rewrite to `/index.html` in `_redirects`: Pages 308s it to `/`.
- `npm run build` runs `scripts/check-404.mjs` first and fails if a 404 button points at a missing
  anchor or file. If a new top-level route is ever added to App.tsx, add a matching copy in `scripts/postbuild.mjs`.

## Logo and footer
- `public/logo-mark.png` = polished emblem (2x, 614x442, transparent, halo removed). Used in header (h-12 mobile / h-16 desktop),
  footer centre (280px wide), footer brand row (h-8), and /verify. `public/logo-wordmark-light.svg` = MINKAI SAFARIS wordmark
  reversed (cream letters) for the dark footer, 272px wide; `public/logo-wordmark.svg` = same mark in brand colours for light backgrounds (404 page). `public/logo.png` (full padded logo)
  stays for favicon and JSON-LD only. Both logos are also the concept art for the safari vehicle tyre covers.
- Footer layout is a 3-column grid (emblem sits on the divider line, wordmark below it). Keep the 280px / 272px sizes: Alfred
  wants the artwork detail visible. On phones everything stacks and centres, with bottom padding for the sticky CTA bar.
- Tailwind gotcha: opacity steps like `/12` do not generate (the scale is multiples of 5), so `border-minkai-cream/12` silently falls
  back to the default light border. The footer divider is now an explicit `bg-[#dcd3c6]`. Many other `/12` uses still render the
  default border colour; that look is accepted, so don't "fix" them without asking.
- Visible phone labels say "Phone number" (form) and "Text / call" (footer). The number link still opens wa.me. The form field
  key `phone` and `WHATSAPP_*` constants are unchanged (API contract).

---

## Oct 17 2026
- `public/_headers` `connect-src` MUST list the Admin API origin (`https://minkai-api-production.up.railway.app`),
  because /verify and live pricing call it. The earlier headers allowed only the mailer Worker and Turnstile, so a
  browser would block both API calls. If the API ever moves (custom domain), change it here AND in the Admin
  `ADMIN_APP_ORIGINS`/CSP.
- Backups: `scripts/backup-web.sh` + `.github/workflows/web-backup.yml` snapshot the source and record the live Pages
  deployment id into R2 under `web/YYYY/MM/DD/`. Needs repo secrets R2_ACCOUNT_ID, R2_BUCKET, R2_ACCESS_KEY_ID,
  R2_SECRET_ACCESS_KEY, CF_API_TOKEN (Cloudflare Pages: Read).
- The site builds to `dist/public` (not `dist`); postbuild writes `verify.html` so /verify returns 200.

---

## Nov 6 2026: HTML-first delivery (prerendered homepage)
- `npm run build` is now 4 steps: check-404 -> `vite build` (client) -> `vite build --ssr src/entry-server.tsx`
  (server bundle in `dist/server`, never deployed) -> `scripts/postbuild.mjs`.
- postbuild renders `MainSite` to HTML and injects it into `dist/public/index.html`. `src/main.tsx` hydrates it
  (`hydrateRoot`) when `#root` has children and falls back to `createRoot` when empty (dev server, /verify).
- **SSR rule:** nothing in `MainSite` or its children may touch `window`/`document`/`localStorage` during render
  (effects and event handlers are fine). Anything that differs between server and client render breaks hydration.
- `verify.html` is the same shell with an EMPTY root, its own title, `noindex, nofollow` and canonical `/verify`.
  `_headers` also sends `X-Robots-Tag: noindex, nofollow` for `/verify`.
- JSON-LD (TravelAgency + WebSite + a TouristTrip per experience) and `sitemap.xml` are GENERATED in postbuild from
  `src/lib/experiences.ts` and the last git commit date. Do not hand-edit them or re-add `public/sitemap.xml`.
  JSON-LD deliberately carries no prices (they would drift from Admin's pricing truth).
- postbuild fails the build if the homepage regresses to an empty shell: it asserts one `<h1>`, `<main>`, all four
  experience names/taglines/descriptions in the HTML, valid JSON-LD, og:image present, and verify.html noindex.
- All four experience descriptions and all three "before you say yes" notes are always in the DOM; the inactive ones
  carry the `hidden` attribute. Do not go back to conditional rendering (`{active && ...}`): crawlers would lose them.
- Header/Hero nav are real `<a href="#id">` anchors with a smooth-scroll click handler.
- Title is now "Private 9-Day Kenya Safaris | Minkai Safaris" (keywords for search); og:title keeps the tagline.
- `public/og-image.jpg` (1200x630, brand cream, emblem + wordmark) is back; index.html references it for og:image and
  twitter:image (summary_large_image). Fonts load from a `<link>` in index.html, not a CSS `@import`.
- robots.txt (Alfred's call, Nov 6): AI assistant crawlers are ALLOWED on the public site (OpenAI: GPTBot, OAI-SearchBot,
  ChatGPT-User; Anthropic: ClaudeBot, Claude-SearchBot, Claude-User, anthropic-ai; Perplexity: PerplexityBot,
  Perplexity-User) so assistants can see Minkai. They are kept out of /verify only. CCBot and Bytespider stay blocked.
  Cloudflare's own AI-bot settings (Security > Bots / AI Crawl Control) can block at the edge BEFORE robots.txt is read:
  keep Search and Agent allowed there, and check the live file with `curl.exe -s https://minkaisafaris.com/robots.txt`
  (a Cloudflare-managed block prepended above ours means Managed robots.txt is still on).
- If a new top-level route is added: App.tsx, `scripts/postbuild.mjs` (page + checks), `scripts/check-404.mjs`, sitemap.


---

## Dec 9 2026: /verify rebuilt (v4 change prompt)
- `/verify` now shows the Kenya passport: badge (Confirmed green outline / Complete gold), "The Pulse · Spend edition",
  departure line or "A safari well travelled.", a 4 x 3 grid (experiences across, Save/Spend/Splurge down), and
  "N of 12 Kenya trips" / "X complete" / ", Y journeys in all" (only when tripCount > explored).
- Files: `src/lib/verify.ts` (typed API layer: hit / miss / rate-limited / unreachable, 12 s timeout, tolerant of the old
  shape with no `passport`), `src/pages/VerifyPage.tsx`, `src/components/Confetti.tsx`. `scripts/postbuild.mjs` only got the
  new verify.html title/description.
- API origin is still `PUBLIC_API_BASE` (Railway, allowed in `_headers` connect-src). The reference page used
  `api.minkaisafaris.com`: that origin is NOT in the CSP, so do not switch to it without editing `_headers` first.
- Confetti only when `complete` is true: 140 pieces, speeds scale with viewport height, canvas unmounts when the last piece
  leaves the bottom (~6.3 s measured), `pointer-events: none`, skipped for `prefers-reduced-motion`.
- The grid never renders names, emails, dates or codes; a miss, 429 and network failure each have their own calm message,
  and a miss never says whether a code exists.
- Old API shape (no `stage`/`complete`) is shown as Confirmed, never Complete, so a client is never wrongly told they are done.
- Route distances: none exist anywhere in v4 (`experiences.ts` says no km by design). Not added.
- Prices: shown only in `PricingPanel`/`pricing.ts` fallback; the 1.5% bank processing fee is not mentioned on the site yet.

---

## Dec 12 2026: wordmark v2 (crisp SVG) replaces the PNG wordmarks
- Source: Alfred's `minkai-wordmark-v2.svg`. It is a traced polygon, so the swoosh tail was rebuilt with Bezier curves (rounded tip,
  no flat cap, no underside nick, no faceting); letters left exactly as supplied. C2PA metadata blob stripped (it was stale after editing).
- `public/logo-wordmark.svg` (brand colours, tight viewBox) -> 404 page. `public/logo-wordmark-light.svg` (letters #FAF8F4, SAFARIS #CFC6B6,
  swoosh gradient cream -> #AE7C3D) -> footer, because brand green #1B4A31 is nearly invisible on the footer's #132A21.
- Removed `public/logo-wordmark.png` and `public/404/minkai-wordmark.png`. `public/og-image.jpg` regenerated with the new wordmark (emblem untouched).
- Footer wordmark img is now 272 x 75 (was 272 x 85): the new mark is cropped tighter.

---

## Dec 16 2026: adversarial security review
- Turnstile had never rendered (it hung off `onOpenChange(true)`, which a controlled dialog never fires), so no booking sent a
  token. The widget now lives inside the form. Do not move it back to `document.body`.
- Booking success requires the mailer's OK, not just the animation. 20 s timeout; late replies are ignored.
- Pricing API replies are shape-checked before use. CSP no longer allows images from any https host; `object-src 'none'`.
- Dev and preview servers listen on localhost only. Dependencies patched with `npm audit fix`.
- OPEN: the minkai-mailer Worker and Admin `server/public-api.ts` were not in the zip and are NOT reviewed. The Worker must
  verify Turnstile server-side and must not trust client-sent contact details, links or labels.

---

## Dec 18 2026: CSP opened for Cloudflare Web Analytics
- `public/_headers` script-src now also allows `https://static.cloudflareinsights.com` (the auto-injected
  Web Analytics beacon). Alfred is keeping Analytics on and handling Email Address Obfuscation separately
  at the Cloudflare dashboard (Scrape Shield), so no hash was added for that inline snippet — if it's
  later left on, a second CSP entry would be needed for it specifically.
- v7 approved to go live. Next scope: "Spend" and "Splurge" edition tiers (not started).
