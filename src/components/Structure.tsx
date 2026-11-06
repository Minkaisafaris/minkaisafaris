import { useState } from "react";
import { ChevronDown, CircleHelp, SunMedium } from "lucide-react";

const STEPS = [
  { n: "Day 1 · Fri", title: "Arrival", body: "You land, your driver-guide is there to welcome you, and you settle in for a full briefing over your first Nairobi night. No route pressure on day one." },
  { n: "Day 2 · Sat", title: "Nairobi", body: "A half-day in Nairobi before the road trip proper. Still one more night in the city, no rush." },
  { n: "Days 3 to 8", title: "The route", body: "Sunday morning, the road opens up into your chosen experience. Your driver-guide can route around the day's sightings, with no rigid in-park script, and by Friday night, everyone's back in Nairobi." },
  { n: "Day 9 · Sat", title: "Departure", body: "A final morning, an airport transfer timed to your flight, and a proper send-off. No long speeches, just a good one." },
];

const NOTES = [
  ["A road trip, not a resort hop", "The road is part of the experience. Expect early starts, changing landscapes, and some long drives between the places that make Kenya worth crossing."],
  ["Fixed departures", "Arrive on a Friday near the 1st or 15th of the month. We recommend starting the conversation at least 37 days ahead so there is room for payments and enough time for us to prepare what truly matters to you."],
  ["Come as you are, prepared", "Plan for warm days, cool early starts, and a few colder-season layers. Comfortable clothing, closed shoes, sun protection, and curiosity do more work than a suitcase full of gear. We will cover the route details before you travel."],
];

export function Structure() {
  const [openNote, setOpenNote] = useState(0);
  return (
    <section id="route" className="bg-minkai-cream-warm py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <p className="minkai-eyebrow text-minkai-gold-deep">Know the shape of your days</p>
            <h2 className="mt-4 font-display text-4xl leading-[.98] text-minkai-forest sm:text-5xl">Every journey, built the same way.</h2>
            <p className="mt-4 text-sm leading-relaxed text-minkai-charcoal/65 sm:text-base">Nine days, eight nights, whichever of the four you choose. The destination changes. The care around it does not.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-minkai-charcoal/55"><SunMedium size={16} className="text-minkai-gold-deep" /> Plan for warm days, cool early starts, and colder-season layers</div>
        </div>
        <div className="mt-12 grid grid-cols-1 gap-0 border-y border-minkai-forest/12 sm:grid-cols-4">
          {STEPS.map((s, index) => (
            <div key={s.n} className="relative border-b border-minkai-forest/12 py-7 sm:border-b-0 sm:border-r sm:px-5 sm:first:pl-0 sm:last:border-r-0">
              <span className="font-display text-5xl text-minkai-gold/60">0{index + 1}</span>
              <p className="mt-4 text-[10px] font-semibold uppercase tracking-[.16em] text-minkai-forest/55">{s.n}</p>
              <h3 className="mt-2 font-display text-2xl text-minkai-forest">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-minkai-charcoal/70">{s.body}</p>
            </div>
          ))}
        </div>
        <div className="mt-16 grid gap-10 lg:grid-cols-[.75fr_1.25fr] lg:gap-20">
          <div>
            <p className="minkai-eyebrow text-minkai-gold-deep">Before you say yes</p>
            <h3 className="mt-4 font-display text-3xl text-minkai-forest sm:text-4xl">The honest version is the useful version.</h3>
            <p className="mt-4 text-sm leading-relaxed text-minkai-charcoal/65">A good safari conversation includes the practical bits. Here are the things worth knowing before we talk dates.</p>
          </div>
          <div className="border-t border-minkai-forest/12">
            {NOTES.map(([title, body], index) => (
              <div key={title} className="border-b border-minkai-forest/12">
                <button type="button" onClick={() => setOpenNote(openNote === index ? -1 : index)} aria-expanded={openNote === index} className="flex w-full items-center justify-between gap-5 py-5 text-left">
                  <span className="flex items-center gap-3 text-sm font-medium text-minkai-forest"><CircleHelp size={17} className="text-minkai-gold-deep" /> {title}</span>
                  <ChevronDown size={17} className={`shrink-0 text-minkai-forest/50 transition-transform ${openNote === index ? "rotate-180" : ""}`} />
                </button>
                <p hidden={openNote !== index} className="pb-5 pl-8 text-sm leading-relaxed text-minkai-charcoal/65">{body}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="mt-12 flex items-center gap-3 border-l-2 border-minkai-gold bg-minkai-cream px-4 py-4 text-sm text-minkai-charcoal/70">
           <span className="h-px w-5 shrink-0 bg-minkai-forest" aria-hidden="true" />
          <span>Every inquiry is a conversation first. We will help you decide whether the route, pace, and season are right before you commit.</span>
        </div>
      </div>
    </section>
  );
}