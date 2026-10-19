import { usePublicPricing, formatUsd } from "@/lib/pricing";
import { WHATSAPP_URL } from "@/lib/env";

export function PricingPanel() {
  const pricing = usePublicPricing();

  return (
    <section id="included" className="bg-minkai-forest py-20 text-minkai-cream sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-lg">
          <p className="minkai-eyebrow text-minkai-gold">A clear place to start</p>
          <h2 className="mt-4 font-display text-4xl sm:text-5xl">What it costs.</h2>
          <p className="mt-3 text-sm text-minkai-cream/65 sm:text-base">
            The same investment across all four experiences. Frame, Root, Pulse, and Drift are
            deliberately priced the same. Nine days, eight nights, fully designed.
          </p>
        </div>

        <div className="mt-10 grid gap-12 lg:grid-cols-[1fr_.85fr] lg:gap-20">
          <div>
          {pricing.status === "ready" && (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <PriceCard
                  label="Solo, private"
                  note="For one traveller"
                  low={pricing.data.solo.low}
                  high={pricing.data.solo.high}
                />
                <PriceCard
                  label="Two guests, sharing"
                  note="Total for the two of you"
                  low={pricing.data.twoPax.low}
                  high={pricing.data.twoPax.high}
                />
              </div>
              <p className="mt-6 text-xs text-minkai-cream/45">
                Low season: Mar, Apr, May, Jun, Oct, Nov. High season: Jan, Feb, Jul, Aug, Sep, Dec. Published
                rates in USD. Final details are confirmed during your conversation.
              </p>
            </>
          )}

          {pricing.status === "loading" && (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {[0, 1].map((i) => (
                <div key={i} className="h-28 animate-pulse rounded-sm border border-minkai-cream/15" />
              ))}
            </div>
          )}

          {(pricing.status === "error" || pricing.status === "not-configured") && (
            <div className="border-l-2 border-minkai-gold bg-minkai-cream/5 px-5 py-4 text-sm text-minkai-cream/80">
              Live pricing is temporarily unavailable here.{" "}
              <a href={WHATSAPP_URL} className="font-medium text-minkai-gold underline">
                Message us on WhatsApp
              </a>{" "}
                for current rates. We'd rather send you there than guess.
            </div>
          )}
          </div>
          <div className="border-t border-minkai-cream/15 pt-5">
            <p className="minkai-eyebrow text-minkai-gold">Included in the conversation</p>
            <ul className="mt-5 space-y-4">
              {["Private vehicle and driver-guide for the full road journey", "The nine-day / eight-night route, from Nairobi back to Nairobi", "Accommodation and the planned experience across your selected route", "A proper pre-trip conversation about fit, timing, and practicalities"].map((item) => <li key={item} className="flex gap-3 text-sm leading-relaxed text-minkai-cream/75"><span className="mt-3 h-px w-5 shrink-0 bg-minkai-gold" aria-hidden="true" />{item}</li>)}
            </ul>
            <div className="mt-8 border-t border-minkai-cream/15 pt-5">
              <p className="text-xs uppercase tracking-[.16em] text-minkai-cream/45">Not assumed</p>
               <p className="mt-3 text-sm leading-relaxed text-minkai-cream/65">International flights, personal insurance, and spending outside the agreed route are discussed clearly before booking.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function PriceCard({ label, note, low, high }: { label: string; note: string; low: number; high: number }) {
  return (
    <div className="rounded-sm border border-minkai-cream/15 p-6">
      <p className="text-sm text-minkai-cream/60">{label}</p>
      <p className="mt-0.5 text-xs text-minkai-cream/40">{note}</p>
      <div className="mt-3 flex items-baseline gap-2">
        <span className="font-display text-3xl text-minkai-gold">{formatUsd(low)}</span>
        <span className="text-sm text-minkai-cream/50">low season</span>
      </div>
      <div className="mt-1 flex items-baseline gap-2">
        <span className="font-display text-2xl text-minkai-cream/85">{formatUsd(high)}</span>
        <span className="text-sm text-minkai-cream/50">high season</span>
      </div>
    </div>
  );
}
