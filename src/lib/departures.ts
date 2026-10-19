/**
 * Minkai's fixed-departure model, confirmed directly by Alfred (Sep 2026):
 *
 *   Day 1  Fri  — arrival buffer, Nairobi
 *   Day 2  Sat  — Nairobi half-day tour
 *   Day 3  Sun  — each experience's own road route begins
 *   Days 3–8    — the experience-specific route
 *   Day 8  Fri  — every experience converges back in Nairobi for the night
 *   Day 9  Sat  — departure buffer, client leaves per their own flight
 *
 * Concrete dates are anchored near the 1st and 15th of each month
 * (24 nominal annual slots) — Day 1 always lands on a Friday, so the
 * actual date is the Friday NEAREST the 1st/15th (confirmed: nearest in
 * either direction, not always-forward or always-back). Because Day 1 is
 * always Friday, Day 9 always lands on a Saturday — this is why Admin/
 * mailer materials call these "departure Saturdays".
 *
 * Minimum lead time — T+37 days from the inquiry date — confirmed by
 * Alfred: an invoice is valid a minimum of 7 days, plus the standard
 * 30-day balance-due-before-departure buffer. A departure Friday earlier
 * than that isn't offered at all, even if it's still technically in the
 * future.
 *
 * Alfred's own four on-ground experiential trips (Root/Pulse/Frame/
 * Drift, Nov–Dec 2026) start on Saturday instead of Friday — he's
 * already in Kenya and skips the arrival-buffer day. That's specific to
 * his personal schedule, not the public booking rule, so it doesn't
 * change the logic below.
 */

export const MIN_LEAD_DAYS = 37;

export interface Departure {
  /** ISO yyyy-mm-dd — Day 1, the arrival Friday. */
  date: string;
  arrivalLabel: string; // Day 1, Friday
  departureLabel: string; // Day 2, Saturday — the safari's own "departs" date
  returnLabel: string; // Day 9, Saturday — back in Kenya-departure terms
}

const fmt = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });

function toIso(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function addDays(d: Date, n: number): Date {
  const copy = new Date(d);
  copy.setDate(copy.getDate() + n);
  return copy;
}

/** The Friday nearest `target`, in either direction (never a tie — 7 is odd). */
function nearestFriday(target: Date): Date {
  const dow = target.getDay(); // 0=Sun..6=Sat
  const forward = (5 - dow + 7) % 7; // days forward to the next Friday (0-6)
  const offset = forward <= 3 ? forward : forward - 7;
  return addDays(target, offset);
}

/**
 * Upcoming departure dates (Day 1s) for the next `monthsAhead` months,
 * starting no earlier than MIN_LEAD_DAYS from today.
 */
export function getUpcomingDepartures(monthsAhead = 15): Departure[] {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const earliest = addDays(today, MIN_LEAD_DAYS);

  const out: Departure[] = [];
  for (let m = 0; m <= monthsAhead; m++) {
    for (const anchorDay of [1, 15]) {
      const anchor = new Date(today.getFullYear(), today.getMonth() + m, anchorDay);
      const day1 = nearestFriday(anchor);
      if (day1 < earliest) continue;

      const day2 = addDays(day1, 1); // Sat — "departs"
      const day9 = addDays(day1, 8); // Sat — back / Kenya departure

      out.push({
        date: toIso(day1),
        arrivalLabel: fmt.format(day1),
        departureLabel: fmt.format(day2),
        returnLabel: fmt.format(day9),
      });
    }
  }
  // Anchors 14 days apart can occasionally generate out of calendar order
  // across a month boundary — keep the list chronological either way.
  return out.sort((a, b) => (a.date < b.date ? -1 : 1));
}

/** True if `month` (1-based, Jan=1) falls in Minkai's commercial high season. */
export function isHighSeasonMonth(month: number): boolean {
  return [1, 2, 7, 8, 9, 12].includes(month);
}
