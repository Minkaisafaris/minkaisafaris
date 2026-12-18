/**
 * Site-wide config constants.
 *
 * PUBLIC_API_BASE — Minkai Admin's public, unauthenticated API
 * (server/public-api.ts: GET /pricing, GET /verify/:ref). This is a
 * PLACEHOLDER until Alfred's Railway deploy is live — see DEPLOY_GUIDE.md
 * "Swapping in the real Admin API URL" for the one-line change + redeploy
 * steps. Until it's set, PricingPanel and the /verify page show a clear
 * "temporarily unavailable" state — never a stale or invented number.
 *
 * Set at build time via Cloudflare Pages env var VITE_PUBLIC_API_BASE
 * (or a local .env for dev). No trailing slash.
 */
export const PUBLIC_API_BASE: string = (import.meta.env.VITE_PUBLIC_API_BASE as string | undefined)?.replace(
  /\/$/,
  "",
) ?? "";

export const MAILER_URL = "https://minkai-mailer.minkaisafaris.workers.dev";

export const WHATSAPP_DIGITS = "254117678557";
export const WHATSAPP_DISPLAY = "+254 117 678 557";
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_DIGITS}`;
export const MINKAI_EMAIL = "info@minkaisafaris.com";
