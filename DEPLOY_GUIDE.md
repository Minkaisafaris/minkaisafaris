# Quick ship (PowerShell): build, check, push

Git is connected to Cloudflare Pages, so a push to the production branch deploys.

```powershell
cd path\to\minkai-web
npm ci
npm run typecheck
npm run build        # must end with: postbuild: index.html prerendered ... verify.html (noindex) ...
npm run serve        # open http://localhost:5173, look it over, Ctrl+C
git add -A
git status           # sanity check: no node_modules, no dist
git commit -m "Prerender homepage, SEO polish"
git push
```

If `npm run build` fails, do not push. Watch the build under Cloudflare -> Workers & Pages -> minkaisafaris -> Deployments.

Check it is live (PowerShell: use `curl.exe`, plain `curl` is a different command there):

```powershell
curl.exe -s https://minkaisafaris.com/ | Select-String -SimpleMatch "Samburu"      # content is in the raw HTML
curl.exe -sI https://minkaisafaris.com/verify | Select-String -SimpleMatch "x-robots-tag"
curl.exe -s -o NUL -w "%{http_code}" https://minkaisafaris.com/does-not-exist       # 404
curl.exe -s https://minkaisafaris.com/robots.txt                                    # must start with "# Minkai Safaris: public site..."
curl.exe -s -o NUL -w "%{http_code}" -A "GPTBot" https://minkaisafaris.com/         # 200 (not 403)
curl.exe -s -o NUL -w "%{http_code}" -A "ClaudeBot" https://minkaisafaris.com/      # 200
curl.exe -s -o NUL -w "%{http_code}" -A "PerplexityBot" https://minkaisafaris.com/  # 200
```

If robots.txt shows a Cloudflare block above ours, or an AI bot gets 403: Cloudflare is overriding the file at the
edge. In the Cloudflare dashboard open the minkaisafaris.com zone -> Security -> Bots, find the AI bot settings
(Cloudflare renamed these in 2026: Search / Agent / Training policies, and "Managed robots.txt" is being replaced by
Bot Preference Sync), keep Search and Agent on Allow, and turn the managed robots.txt off. Also check AI Crawl Control
-> Crawlers and WAF -> Custom rules for blocks on GPTBot, ClaudeBot or PerplexityBot. Labels move around, so go by
what you see on screen. robots.txt is cached for 24 hours, so bots may take up to a day to notice.

Rollback: Deployments -> the last good "Success" deployment before your push -> Rollback to this deployment.

One-time Pages setting: Settings -> Builds -> build command `npm ci && npm run build`, output directory
`dist/public`, variable `NODE_VERSION=22`. (A wrong build command or output directory is what serves raw source and
shows a blank page with a "MIME type application/octet-stream" console error.)

---

# Deploying minkaisafaris.com (Phase 4 rebuild)

This is a static Vite/React site, deployed to Cloudflare Pages exactly like
the previous build. Nothing about the *hosting* changed — what changed is
that pricing and booking-verification now come from Minkai Admin's public
API instead of being hardcoded, and there's a real source tree instead of
a hand-edited bundle.

> The full go-live sequence for all three systems (Mailer Worker, Admin on
> Railway, this site) lives in MINKAI-DEPLOY-RUNBOOK.md. This file only
> covers what is specific to the website.

## 1. Local build

```bash
npm ci
npm run build      # outputs to dist/public (deploy THAT folder, not dist/)
npm run serve    # sanity-check the production build locally
```

`npm run build` needs no `PORT` or `BASE_PATH`; both are optional and only
matter for the dev/preview servers. Cloudflare Pages settings: build command
`npm ci && npm run build`, output directory `dist/public`, environment
variable `NODE_VERSION=22`.

## 2. The one env var that matters: VITE_PUBLIC_API_BASE

Without this variable the /verify page shows its "temporarily unavailable"
state, and pricing falls back to the PUBLISHED_PRICING block in
src/lib/pricing.ts, so the variable must be set on the production build.

**Now that Railway is live**, do exactly this:

1. In Cloudflare Pages → this project → Settings → Environment variables,
   add:
   ```
   VITE_PUBLIC_API_BASE = https://<your-railway-app>.up.railway.app
   ```
   (no trailing slash)
2. Also add it to `.env` locally if you want to test against the real API
   before deploying:
   ```
   VITE_PUBLIC_API_BASE=https://<your-railway-app>.up.railway.app
   ```
3. **Update `public/_headers`** — add that same origin to the
   `connect-src` line in the Content-Security-Policy, or the browser will
   silently block every pricing/verify fetch even though the code is
   correct:
   ```
   connect-src 'self' https://minkai-mailer.minkaisafaris.workers.dev https://challenges.cloudflare.com https://<your-railway-app>.up.railway.app;
   ```
4. Redeploy (Cloudflare Pages rebuilds on push, or trigger a manual
   deploy). No code changes needed beyond steps 1–3.

Nothing else in the codebase references a hardcoded API URL — this is the
only swap-in point, by design.

## 3. What talks to what

- **Pricing** (`src/lib/pricing.ts`) → `GET {VITE_PUBLIC_API_BASE}/api/public/pricing`
- **Booking verification** (`src/lib/verify.ts`, the `/verify` page) →
  `GET {VITE_PUBLIC_API_BASE}/api/public/verify/:ref`
- **Booking inquiries** (`src/components/BookingForm.tsx`) → POST directly
  to the existing minkai-mailer Worker
  (`https://minkai-mailer.minkaisafaris.workers.dev`) — unchanged from
  before, hardcoded intentionally since that Worker isn't part of this
  swap-in

## 4. Departure-date generation

`src/lib/departures.ts` generates the bookable dates shown in the booking
form. No API call — it's pure date math, confirmed directly by Alfred:

- Day 1 (arrival) is always a **Friday**, anchored near the 1st and 15th
  of each month — specifically the *nearest* Friday to that date, in
  either direction
- Minimum lead time: **37 days** from today (7-day invoice validity + the
  standard 30-day balance-due buffer)
- Day 2 = Saturday (Nairobi half-day tour), Day 9 = Saturday (Kenya
  departure) — both derived from Day 1, not separately configured

If any of these rules change, this is the only file that needs editing.

## 5. Verify before you trust it

Same standard as every other phase: after any change, run `npm run build`
and `npm run serve`, then actually click through — open the booking
form, open the date dropdown, submit a test inquiry, and load `/verify`
directly. Don't ship on "it compiled."
