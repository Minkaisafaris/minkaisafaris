const POINTS = [
  {
    title: "Private, always",
    body: "Every journey is designed for you, or for the people you choose to bring. You are never folded into a group of strangers on a fixed bus route.",
  },
  {
    title: "One guide, the whole way",
    body: "The same driver-guide from Nairobi to Nairobi, personally vetted by Minkai. Your guide is not rotated at every park gate.",
  },
  {
    title: "Before we are sold out",
    body: "Minkai runs limited slots for every departure. Expressing your interest in advance gives you the best chance of securing your slot.",
  },
];

export function Difference() {
  return (
    <section className="bg-minkai-cream py-20 sm:py-28">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div>
          <p className="minkai-eyebrow text-minkai-gold-deep">Why Minkai</p>
          <h2 className="mt-4 max-w-lg font-display text-4xl leading-[.98] text-minkai-forest sm:text-5xl">
            The route is only the beginning.
          </h2>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-[1.08fr_.92fr]">
          {POINTS.map((p, index) => {
            const featured = index === 0;
            return (
              <article
                key={p.title}
                className={
                  featured
                    ? "border border-minkai-forest bg-minkai-forest p-7 text-minkai-cream sm:p-9 lg:row-span-2"
                    : "border-t border-minkai-forest/15 py-6 lg:px-7 lg:py-7"
                }
              >
                <div className="flex items-start justify-between gap-4">
                  <span className={featured ? "h-px w-8 bg-minkai-gold" : "h-px w-8 bg-minkai-gold-deep"} />
                  <span className={featured ? "font-display text-4xl text-minkai-gold/70" : "font-display text-4xl text-minkai-forest/15"}>
                    0{index + 1}
                  </span>
                </div>
                <h3 className={featured ? "mt-16 font-display text-3xl text-minkai-cream sm:text-4xl" : "mt-8 font-display text-2xl text-minkai-forest"}>
                  {p.title}
                </h3>
                <p className={featured ? "mt-3 max-w-md text-sm leading-relaxed text-minkai-cream/70" : "mt-2 max-w-md text-sm leading-relaxed text-minkai-charcoal/70"}>
                  {p.body}
                </p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
