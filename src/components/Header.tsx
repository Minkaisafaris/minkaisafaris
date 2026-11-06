
import { Button } from "@/components/ui/button";
import { Menu, X } from "lucide-react";
import { useState } from "react";

const NAV = [
  ["experiences", "Experiences"],
  ["route", "The practical bit"],
  ["included", "What is included"],
] as const;

export function Header({ onBook }: { onBook: () => void }) {
  const [open, setOpen] = useState(false);

  const closeMenu = () => setOpen(false);

  return (
    <header className="absolute inset-x-0 top-0 z-40 px-5 py-5 sm:px-8">
      <div className="mx-auto flex max-w-6xl items-center justify-between">
        <a
          href="#top"
          onClick={closeMenu}
          className="flex items-center gap-3 text-left"
          aria-label="Minkai Safaris home"
        >
          <img src="/logo-mark.png" alt="" className="h-12 w-auto sm:h-16" />
          <span className="font-display text-lg tracking-wide text-minkai-cream">
            Minkai Safaris
          </span>
        </a>

        <nav className="hidden items-center gap-7 md:flex" aria-label="Main navigation">
          {NAV.map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="text-xs font-medium text-minkai-cream/75 transition-colors hover:text-minkai-gold"
            >
              {label}
            </a>
          ))}
          <Button variant="gold" size="sm" onClick={onBook}>
            Start a conversation
          </Button>
        </nav>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className="rounded-sm p-2 text-minkai-cream md:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {open && (
        <div className="mx-auto mt-4 max-w-6xl border-t border-minkai-cream/15 bg-minkai-forest-deep/95 px-1 py-5 backdrop-blur md:hidden">
          <div className="flex flex-col gap-1">
            {NAV.map(([id, label]) => (
              <a
                key={id}
                href={`#${id}`}
                onClick={closeMenu}
                className="px-3 py-3 text-left text-sm text-minkai-cream/80 hover:text-minkai-gold"
              >
                {label}
              </a>
            ))}
            <Button
              variant="gold"
              className="mt-3 w-full"
              onClick={() => {
                setOpen(false);
                onBook();
              }}
            >
              Start a conversation
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
