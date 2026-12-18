# minkaisafaris.com

The public marketing site for Minkai Safaris. A static Vite/React app deployed
to Cloudflare Pages.

```bash
npm ci
npm run dev        # local dev server (port 5173 unless PORT is set)
npm run typecheck  # full TypeScript check
npm run build      # production build -> dist/public
npm run serve    # serve the production build locally
```

Pricing and booking verification come from Minkai Admin's public API
(`VITE_PUBLIC_API_BASE`). See `DEPLOY_GUIDE.md` for site specifics,
`MINKAI-DEPLOY-RUNBOOK.md` for the full go-live sequence, and `claude.md`
for project context.
