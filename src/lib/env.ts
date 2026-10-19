/**
 * Site-wide configuration.
 *
 * PUBLIC_API_BASE is the public, unauthenticated Minkai Admin API used
 * for published pricing and booking verification.
 *
 * Configure VITE_PUBLIC_API_BASE in the deployment environment.
 * Use the API origin only, with no trailing slash.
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
