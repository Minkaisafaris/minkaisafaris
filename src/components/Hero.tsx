import { Button } from "@/components/ui/button";
import { CruiserIdle } from "@/components/cruiser/CruiserIdle";
import { ArrowDown, Clock3, MapPinned } from "lucide-react";
import type { ReactNode } from "react";

export function Hero({ onBook }: { onBook: () => void }) {
  return (
    <section id="top" className="minkai-grain relative flex min-h-[min(900px,100dvh)] flex-col justify-end overflow-hidden bg-minkai-forest text-minkai-cream">
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 30% 0%, rgba(201,168,76,0.18), transparent 60%), radial-gradient(ellipse 60% 50% at 100% 100%, rgba(19,42,33,0.9), transparent 70%)",
        }}
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl flex-1 items-center gap-12 px-5 pb-8 pt-24 sm:px-8 lg:grid-cols-[1.1fr_.9fr] lg:gap-20 lg:pb-0">
        <div className="minkai-rise">
        <p className="minkai-eyebrow text-minkai-gold">Private Kenya · 9 days / 8 nights</p>
        <h1 className="mt-5 max-w-2xl font-display text-[3.45rem] font-medium leading-[.91] tracking-[-.02em] sm:text-7xl lg:text-[6.1rem]">
          Lost in Kenya,
          <br />
          <span className="text-minkai-gold">on purpose.</span>
        </h1>
        <p className="mt-6 max-w-lg text-base leading-relaxed text-minkai-cream/72 sm:text-lg">
          Four private road journeys, shaped around the way you want to meet the country. 
          Come prepared, travel slowly, and leave with more than photographs.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Button variant="gold" size="lg" onClick={onBook}>
            Find your experience
          </Button>
          <a href="#experiences" onClick={(e) => { e.preventDefault(); document.getElementById("experiences")?.scrollIntoView({ behavior: "smooth" }); }} className="inline-flex h-14 items-center gap-2 px-3 text-sm text-minkai-cream/65 transition-colors hover:text-minkai-cream">
            See the four routes <ArrowDown size={15} />
          </a>
        </div>
        </div>
        <div className="minkai-rise relative lg:mt-16" style={{ animationDelay: "160ms" }}>
          <div className="border border-minkai-cream/15 bg-minkai-forest-deep/50 p-5 backdrop-blur-sm sm:p-6">
            <div className="flex items-center justify-between border-b border-minkai-cream/12 pb-4">
              <span className="minkai-eyebrow text-minkai-cream/55">The Minkai brief</span>
              <span className="text-xs text-minkai-gold">Nairobi → Nairobi</span>
            </div>
            <div className="grid grid-cols-2 gap-y-5 py-5">
              <Fact icon={<Clock3 size={16} />} label="The rhythm" value="9 days, 8 nights" />
              <Fact icon={<MapPinned size={16} />} label="The format" value="Private road trip" />
              <Fact icon={<span className="mt-1 block h-1.5 w-1.5 bg-minkai-gold" />} label="The start" value="Friday arrival" />
              <Fact icon={<span className="mt-1 block h-1.5 w-1.5 bg-minkai-gold" />} label="The pace" value="One guide, all the way" />
            </div>
            <p className="border-t border-minkai-cream/12 pt-4 text-xs leading-relaxed text-minkai-cream/55">
              Fixed departures near the 1st and 15th. We will talk through the route, the real road days, and the right fit before anything is booked.
            </p>
          </div>
        </div>
      </div>

      <div className="relative z-10 mx-auto flex w-full max-w-6xl flex-col items-center px-5 pb-7 sm:px-8">
        <CruiserIdle />
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-minkai-gold/75">
          Ready for safari.
        </p>
      </div>
    </section>
  );
}

function Fact({ icon, label, value }: { icon: ReactNode; label: string; value: string }) {
  return <div className="flex items-start gap-3"><span className="mt-0.5 text-minkai-gold">{icon}</span><div><p className="text-[10px] uppercase tracking-[.16em] text-minkai-cream/45">{label}</p><p className="mt-1 text-sm text-minkai-cream/85">{value}</p></div></div>;
}
