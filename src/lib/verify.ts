import { PUBLIC_API_BASE } from "./env";

export type ExperienceKey = "Frame" | "Root" | "Pulse" | "Drift";
export type TierKey = "Save" | "Spend" | "Splurge";
export type CellStatus = "complete" | "confirmed" | null;

export const EXPERIENCE_KEYS: readonly ExperienceKey[] = ["Frame", "Root", "Pulse", "Drift"];
export const TIER_KEYS: readonly TierKey[] = ["Save", "Spend", "Splurge"];

export interface Passport {
  grid: Record<string, CellStatus>;
  explored: number;
  completed: number;
  tripCount: number;
  of: number;
}

export interface VerifiedBooking {
  complete: boolean;
  experience?: string;
  tier?: string;
  departure?: string;
  passport?: Passport;
}

export type VerifyOutcome =
  | { kind: "hit"; booking: VerifiedBooking }
  | { kind: "miss" }
  | { kind: "rate-limited" }
  | { kind: "unreachable" };

export const cellKey = (experience: string, tier: string) => `${experience}|${tier}`;

const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;
const asCount = (v: unknown): number | undefined => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : undefined);

function readPassport(raw: unknown): Passport | undefined {
  if (!isObject(raw) || !Array.isArray(raw.grid)) return undefined;
  const grid: Record<string, CellStatus> = {};
  for (const cell of raw.grid) {
    if (!isObject(cell)) continue;
    const { experience, tier, status } = cell;
    if (typeof experience !== "string" || typeof tier !== "string") continue;
    if (!EXPERIENCE_KEYS.includes(experience as ExperienceKey) || !TIER_KEYS.includes(tier as TierKey)) continue;
    grid[cellKey(experience, tier)] = status === "complete" || status === "confirmed" ? status : null;
  }
  const filled = Object.values(grid).filter(Boolean).length;
  const done = Object.values(grid).filter((s) => s === "complete").length;
  return {
    grid,
    explored: asCount(raw.explored) ?? filled,
    completed: asCount(raw.completed) ?? done,
    tripCount: asCount(raw.tripCount) ?? filled,
    of: asCount(raw.of) ?? EXPERIENCE_KEYS.length * TIER_KEYS.length,
  };
}

function readBooking(body: Record<string, unknown>): VerifiedBooking {
  return {
    complete: body.complete === true || body.stage === "Complete",
    experience: typeof body.experience === "string" ? body.experience : undefined,
    tier: typeof body.tier === "string" ? body.tier : undefined,
    departure: typeof body.departure === "string" ? body.departure : undefined,
    passport: readPassport(body.passport),
  };
}

export async function verifyBookingCode(code: string): Promise<VerifyOutcome> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 12000);
  try {
    const res = await fetch(`${PUBLIC_API_BASE}/api/public/verify/${encodeURIComponent(code)}`, {
      signal: controller.signal,
    });
    if (res.status === 429) return { kind: "rate-limited" };
    let body: unknown;
    try {
      body = await res.json();
    } catch {
      return { kind: "unreachable" };
    }
    if (!isObject(body)) return { kind: "unreachable" };
    if (body.found === false) return { kind: "miss" };
    if (!res.ok || body.found !== true) return { kind: "unreachable" };
    return { kind: "hit", booking: readBooking(body) };
  } catch {
    return { kind: "unreachable" };
  } finally {
    window.clearTimeout(timer);
  }
}
