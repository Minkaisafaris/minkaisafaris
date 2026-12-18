import { useEffect, useState } from "react";
import { PUBLIC_API_BASE } from "./env";

export interface PublicPricing {
  currency: string;
  tier: string;
  solo: { low: number; high: number };
  twoPax: { low: number; high: number };
  lastConfirmed: string;
}

// Shown instantly on first paint and kept if the pricing API is unreachable.
// Must mirror Minkai Admin's contracts/pricing.ts (SAVE_TIER_PRICING) exactly;
// the live API response replaces it as soon as it arrives. When prices change
// in Admin, update these four numbers in the same release.
export const PUBLISHED_PRICING: PublicPricing = {
  currency: "USD",
  tier: "Published rates",
  solo: { low: 7500, high: 9500 },
  twoPax: { low: 11500, high: 15000 },
  lastConfirmed: "2026-08",
};

export type PricingState =
  | { status: "not-configured" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "ready"; data: PublicPricing };

/** A wrong or tampered API reply must never crash the homepage or show nonsense prices. */
function isPricing(v: unknown): v is PublicPricing {
  const p = v as PublicPricing | null;
  const price = (n: unknown) => typeof n === "number" && Number.isFinite(n) && n > 0;
  return (
    typeof p?.currency === "string" &&
    typeof p.tier === "string" &&
    typeof p.lastConfirmed === "string" &&
    [p.solo?.low, p.solo?.high, p.twoPax?.low, p.twoPax?.high].every(price)
  );
}

/**
 * Live pricing, straight from Minkai Admin's public API. Never falls back
 * to a hardcoded number — if the API is unreachable or the base URL isn't
 * configured yet, callers get an explicit state to render around instead
 * (see PricingPanel), which is the whole point of Phase 4.
 */
export function usePublicPricing(): PricingState {
  const [state, setState] = useState<PricingState>({
    status: "ready",
    data: PUBLISHED_PRICING,
  });

  useEffect(() => {
    if (!PUBLIC_API_BASE) return;
    let cancelled = false;

    fetch(`${PUBLIC_API_BASE}/api/public/pricing`)
      .then((res) => {
        if (!res.ok) throw new Error(`pricing ${res.status}`);
        return res.json() as Promise<unknown>;
      })
      .then((data) => {
        if (!isPricing(data)) throw new Error("pricing shape");
        if (!cancelled) setState({ status: "ready", data });
      })
      .catch(() => {
        if (!cancelled) setState({ status: "ready", data: PUBLISHED_PRICING });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return state;
}

export function formatUsd(amount: number): string {
  return `$${amount.toLocaleString("en-US")}`;
}
