import { useState } from "react";
import { ArrowRight, CircleDot, Map } from "lucide-react";
import { EXPERIENCES } from "@/lib/experiences";
import { Button } from "@/components/ui/button";

export function ExperienceShowcase({ onBook }: { onBook: (experienceId: string) => void }) {
  const [active, setActive] = useState(EXPERIENCES[1].id);

  return (
    <section id="experiences" className="bg-minkai-cream py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-[.7fr_1.3fr] lg:gap-20">
          <div className="max-w-lg">
            <p className="minkai-eyebrow text-minkai-gold-deep">Choose your reason to go</p>
            <h2 className="mt-4 font-display text-4xl leading-[.98] text-minkai-forest sm:text-5xl">Curated for who you are.</h2>
            <p className="mt-5 text-sm leading-relaxed text-minkai-charcoal/65 sm:text-base">
              Every other safari company starts with the destination. Minkai starts with you: four journeys, each built around a different way of experiencing Kenya.
            </p>
            <div className="mt-8 hidden border-l border-minkai-gold/50 pl-5 lg:block">
              <p className="font-display text-xl italic text-minkai-forest/80">“The best route is the one that feels like it was waiting for you.”</p>
              <p className="mt-3 text-xs uppercase tracking-[.15em] text-minkai-charcoal/45">The Minkai approach</p>
            </div>
          </div>
          <div>
            <div className="grid grid-cols-2 border-y border-minkai-forest/12 sm:grid-cols-4">
              {EXPERIENCES.map((exp, index) => (
                <button key={exp.id} type="button" onClick={() => setActive(exp.id)} aria-pressed={active === exp.id} aria-controls={`experience-${exp.id}`} className={`group border-b-2 px-3 py-4 text-left transition-colors sm:border-b-0 sm:border-r sm:px-4 ${active === exp.id ? "border-minkai-gold bg-minkai-cream-warm" : "border-transparent hover:bg-minkai-cream-warm/60"} ${index === 1 ? "border-r-0 sm:border-r" : ""}`}>
                  <span className="text-[10px] font-semibold tracking-[.16em] text-minkai-charcoal/35">0{index + 1}</span>
                  <span className="mt-2 block font-display text-2xl text-minkai-forest">{exp.name.replace("The ", "")}</span>
                </button>
              ))}
            </div>
            {/* All four panels are always in the HTML (crawlers and no-JS readers see every journey);
                only the selected one is shown. */}
            {EXPERIENCES.map((exp) => (
              <div key={exp.id} id={`experience-${exp.id}`} hidden={active !== exp.id} className="border-b border-minkai-forest/12 bg-minkai-cream-warm/45 p-6 sm:p-9">
                <div className="flex flex-wrap items-start justify-between gap-5">
                  <div>
                    <p className="minkai-eyebrow text-minkai-gold-deep">{exp.archetype}</p>
                    <h3 className="mt-3 font-display text-4xl text-minkai-forest sm:text-5xl">{exp.name}</h3>
                    <p className="mt-3 max-w-xl font-medium leading-relaxed text-minkai-charcoal/80">{exp.tagline}</p>
                  </div>
                  <Button variant="gold" size="sm" onClick={() => onBook(exp.id)}>Ask about {exp.name.replace("The ", "")} <ArrowRight size={15} /></Button>
                </div>
                <p className="mt-7 max-w-2xl text-sm leading-[1.8] text-minkai-charcoal/70">{exp.description}</p>
                <div className="mt-8 grid gap-4 border-t border-minkai-forest/10 pt-5 sm:grid-cols-[1fr_auto] sm:items-center">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-2">
                    <Map size={16} className="mr-1 text-minkai-gold-deep" />
                    {exp.waypoints.map((waypoint, index) => <span key={waypoint} className="flex items-center gap-2 text-xs font-medium text-minkai-forest"><span>{waypoint}</span>{index < exp.waypoints.length - 1 && <CircleDot size={8} className="text-minkai-gold-deep" />}</span>)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
