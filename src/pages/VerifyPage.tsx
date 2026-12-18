import { useEffect, useRef, useState, type FormEvent } from "react";
import { Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Confetti } from "@/components/Confetti";
import { Footer } from "@/components/Footer";
import { PUBLIC_API_BASE, WHATSAPP_URL } from "@/lib/env";
import {
  EXPERIENCE_KEYS,
  TIER_KEYS,
  cellKey,
  verifyBookingCode,
  type CellStatus,
  type VerifiedBooking,
} from "@/lib/verify";

type View =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "short" }
  | { kind: "miss" }
  | { kind: "rate-limited" }
  | { kind: "unreachable" }
  | { kind: "hit"; booking: VerifiedBooking; run: number };

const EXPERIENCE_NAMES: Record<string, string> = {
  Frame: "The Frame",
  Root: "The Root",
  Pulse: "The Pulse",
  Drift: "The Drift",
};

const STATUS_WORD: Record<string, string> = { complete: "complete", confirmed: "confirmed" };

function longDate(iso?: string): string {
  if (!iso) return "";
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
}

export function VerifyPage() {
  const [code, setCode] = useState("");
  const [view, setView] = useState<View>({ kind: "idle" });
  const runs = useRef(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const loading = view.kind === "loading";

  useEffect(() => {
    if (view.kind !== "hit") return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const el = resultRef.current;
    if (!el) return;
    const fits = el.getBoundingClientRect().height + 32 <= window.innerHeight;
    el.scrollIntoView({ behavior: calm ? "auto" : "smooth", block: fits ? "nearest" : "start" });
  }, [view]);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (loading) return;
    const clean = code.trim().toUpperCase();
    if (clean.length < 8) {
      setView({ kind: "short" });
      return;
    }
    setView({ kind: "loading" });
    const outcome = await verifyBookingCode(clean);
    if (outcome.kind === "hit") {
      runs.current += 1;
      setView({ kind: "hit", booking: outcome.booking, run: runs.current });
    } else {
      setView({ kind: outcome.kind });
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-minkai-cream">
      <header className="bg-minkai-forest px-5 py-4 sm:px-8">
        <a href="/" className="mx-auto flex max-w-6xl items-center gap-3" aria-label="Minkai Safaris home">
          <img src="/logo-mark.png" alt="" className="h-12 w-auto sm:h-14" />
          <span className="font-display text-lg tracking-wide text-minkai-cream">Minkai Safaris</span>
        </a>
      </header>

      <main className="mx-auto w-full max-w-xl flex-1 px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        <p className="minkai-eyebrow text-minkai-gold-deep">Booking verification</p>
        <h1 className="mt-3 font-display text-4xl text-minkai-forest sm:text-5xl">Verify your booking</h1>
        <p className="mt-3 text-sm leading-relaxed text-minkai-charcoal/65 sm:text-base">
          Enter the booking code printed on your Minkai agreement. It starts with <strong className="font-semibold">MKS</strong>.
        </p>

        {!PUBLIC_API_BASE ? (
          <Notice>
            Verification is temporarily unavailable here.{" "}
            <a href={WHATSAPP_URL} className="font-medium text-minkai-forest underline">
              Message us on WhatsApp
            </a>{" "}
            and we'll confirm directly.
          </Notice>
        ) : (
          <>
            <form onSubmit={onSubmit} noValidate className="mt-8">
              <Label htmlFor="booking-code">Booking code</Label>
              <div className="mt-1.5 flex flex-col gap-3 sm:flex-row">
                <Input
                  id="booking-code"
                  name="booking-code"
                  className="h-12 sm:flex-1 font-medium uppercase tracking-wider placeholder:normal-case placeholder:tracking-normal"
                  placeholder="MKS-YYYY-MMDD-XXXXXX"
                  autoComplete="off"
                  autoCapitalize="characters"
                  autoCorrect="off"
                  spellCheck={false}
                  maxLength={40}
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  aria-invalid={view.kind === "short"}
                  aria-describedby="verify-status"
                />
                <Button type="submit" size="lg" className="h-12 sm:min-w-[8.5rem]" disabled={loading}>
                  {loading ? "Checking..." : "Verify"}
                </Button>
              </div>
            </form>

            <div id="verify-status" aria-live="polite" className="mt-6">
              {view.kind === "short" && <Notice>Please enter the full booking code from your agreement.</Notice>}
              {view.kind === "miss" && (
                <Notice>
                  We could not verify that code. Please check it, or{" "}
                  <a href={WHATSAPP_URL} className="font-medium text-minkai-forest underline">
                    message us on WhatsApp
                  </a>{" "}
                  and we will help.
                </Notice>
              )}
              {view.kind === "rate-limited" && <Notice>Too many attempts. Please wait a minute and try again.</Notice>}
              {view.kind === "unreachable" && (
                <Notice>We could not reach our system just now. Please try again in a moment.</Notice>
              )}
              {view.kind === "hit" && (
                <div ref={resultRef} className="scroll-mt-4">
                  <Result booking={view.booking} />
                  {view.booking.complete && <Confetti key={view.run} />}
                </div>
              )}
            </div>
          </>
        )}
      </main>

      <Footer />
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <p className="mt-6 border-l-2 border-minkai-gold bg-minkai-forest/5 px-4 py-3 text-sm leading-relaxed text-minkai-charcoal/75 first:mt-0">
      {children}
    </p>
  );
}

function Result({ booking }: { booking: VerifiedBooking }) {
  const { complete, experience, tier, departure, passport } = booking;
  const when = complete ? "A safari well travelled." : departure && longDate(departure) ? `Departing ${longDate(departure)}` : "Your safari is confirmed.";
  const trip = experience ? `${EXPERIENCE_NAMES[experience] ?? experience}${tier ? ` · ${tier} edition` : ""}` : "";

  return (
    <section aria-label="Booking verified" className="border border-minkai-forest/15 bg-white px-5 py-8 text-center shadow-[0_2px_18px_rgba(27,58,45,0.08)] sm:px-8">
      <span
        className={
          complete
            ? "inline-flex items-center gap-1.5 bg-minkai-gold-deep px-5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-minkai-charcoal"
            : "inline-flex items-center gap-1.5 border border-minkai-forest bg-minkai-forest/5 px-5 py-2 text-xs font-bold uppercase tracking-[0.16em] text-minkai-forest"
        }
      >
        {complete ? <Star size={13} fill="currentColor" aria-hidden="true" /> : <Check size={14} strokeWidth={3} aria-hidden="true" />}
        {complete ? "Complete" : "Confirmed"}
      </span>
      {trip && <h2 className="mt-5 font-display text-2xl text-minkai-forest sm:text-3xl">{trip}</h2>}
      <p className={`${trip ? "mt-1" : "mt-5"} text-sm text-minkai-charcoal/65`}>{when}</p>
      {passport && <PassportGrid passport={passport} />}
    </section>
  );
}

function PassportGrid({ passport }: { passport: NonNullable<VerifiedBooking["passport"]> }) {
  const { grid, explored, completed, tripCount, of } = passport;
  return (
    <div className="mt-8 border-t border-minkai-forest/10 pt-6">
      <h3 className="minkai-eyebrow font-body text-minkai-charcoal/55">Your Kenya passport</h3>
      <table className="mx-auto mt-4 w-full max-w-md table-fixed border-separate border-spacing-1.5 sm:border-spacing-2">
        <caption className="sr-only">Your Kenya passport: the twelve Minkai journeys, and which you have confirmed or completed.</caption>
        <thead>
          <tr>
            <th scope="col" className="w-[3.4rem] sm:w-16">
              <span className="sr-only">Edition</span>
            </th>
            {EXPERIENCE_KEYS.map((e) => (
              <th key={e} scope="col" className="pb-0.5 text-[11px] font-bold text-minkai-forest sm:text-xs">
                {e}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {TIER_KEYS.map((t) => (
            <tr key={t}>
              <th scope="row" className="pr-1 text-left text-[11px] font-bold text-minkai-charcoal/55 sm:text-xs">
                {t}
              </th>
              {EXPERIENCE_KEYS.map((e) => (
                <td key={e} className="p-0">
                  <Tile experience={e} tier={t} status={grid[cellKey(e, t)] ?? null} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-minkai-charcoal/55" aria-hidden="true">
        <span className="inline-flex items-center gap-1">
          <Star size={11} fill="currentColor" className="text-minkai-gold-deep" /> Complete
        </span>
        <span className="inline-flex items-center gap-1">
          <Check size={12} strokeWidth={3} className="text-minkai-forest" /> Confirmed
        </span>
        <span>· Not yet</span>
      </p>
      <p className="mt-5 font-display text-2xl text-minkai-forest">
        {explored} of {of} Kenya trips
      </p>
      <p className="mt-0.5 text-sm text-minkai-charcoal/60">
        {completed ? `${completed} complete` : "None complete yet"}
        {tripCount > explored ? `, ${tripCount} journeys in all` : ""}
      </p>
    </div>
  );
}

function Tile({ experience, tier, status }: { experience: string; tier: string; status: CellStatus }) {
  const base = "flex h-11 items-center justify-center rounded-sm sm:h-14";
  const look =
    status === "complete"
      ? "border-2 border-minkai-gold-deep bg-minkai-gold-deep text-minkai-charcoal"
      : status === "confirmed"
        ? "border-2 border-minkai-forest bg-minkai-forest/5 text-minkai-forest"
        : "border border-dashed border-minkai-forest/25 text-minkai-forest/30";
  return (
    <div className={`${base} ${look}`}>
      <span className="sr-only">
        {EXPERIENCE_NAMES[experience]}, {tier} edition: {status ? STATUS_WORD[status] : "not yet"}
      </span>
      <span aria-hidden="true">
        {status === "complete" ? <Star size={20} fill="currentColor" /> : status === "confirmed" ? <Check size={20} strokeWidth={3} /> : "·"}
      </span>
    </div>
  );
}
