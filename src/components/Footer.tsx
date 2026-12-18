import { MINKAI_EMAIL, WHATSAPP_URL, WHATSAPP_DISPLAY } from "@/lib/env";

/**
 * Footer layout (desktop): three columns. The emblem sits on the divider line like a
 * horizon, the wordmark sits under it, brand/contact on the left and right.
 * Mobile: everything stacks and centres, emblem first, wordmark right under it.
 * Sizes are fixed on purpose so the artwork detail stays visible: emblem 280px, wordmark 272px.
 * The wordmark is the reversed (cream) SVG because the footer is dark; the colour version is /logo-wordmark.svg.
 */
export function Footer() {
  return (
    <footer className="bg-minkai-forest-deep pb-28 pt-14 text-minkai-cream/70 sm:pb-8">
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-y-6 px-5 sm:grid-cols-[1fr_auto_1fr] sm:gap-x-8 sm:gap-y-0 sm:px-8">
        {/* Emblem */}
        <img
          src="/logo-mark.png"
          alt="Minkai Safaris"
          width={280}
          height={202}
          className="order-1 mx-auto h-auto w-[280px] max-w-full sm:col-start-2 sm:row-start-1"
        />

        {/* Wordmark */}
        <img
          src="/logo-wordmark-light.svg"
          alt="Minkai Safaris"
          width={272}
          height={75}
          className="order-2 mx-auto h-auto w-[272px] max-w-full sm:col-start-2 sm:row-start-3 sm:pt-8"
        />

        {/* Brand */}
        <div className="order-3 text-center sm:col-start-1 sm:row-start-1 sm:self-end sm:pb-10 sm:text-left">
          <div className="flex items-center justify-center gap-2.5 sm:justify-start">
            <img src="/logo-mark.png" alt="" className="h-8 w-auto" />
            <span className="font-display text-base text-minkai-cream">Minkai Safaris</span>
          </div>
          <p className="mt-2 text-sm">Lost in Kenya, on purpose.</p>
        </div>

        {/* Contact */}
        <div className="order-4 text-center sm:col-start-3 sm:row-start-1 sm:self-end sm:pb-10 sm:text-right">
          <p className="minkai-eyebrow text-minkai-gold">Continue the conversation</p>
          <a href={WHATSAPP_URL} className="mt-2 block font-display text-2xl text-minkai-cream hover:text-minkai-gold">
            {WHATSAPP_DISPLAY}
          </a>
          <p className="mt-1 text-xs text-minkai-cream/45">Text / call · Nairobi, Kenya</p>
          <a href={`mailto:${MINKAI_EMAIL}`} className="mt-3 block text-sm text-minkai-cream/75 hover:text-minkai-gold">
            {MINKAI_EMAIL}
          </a>
        </div>

        {/* Divider */}
        <div className="order-5 h-px bg-[#dcd3c6] sm:col-span-3 sm:row-start-2" />

        {/* Bottom row */}
        <div className="order-6 flex flex-col gap-3 text-center text-xs text-minkai-cream/35 sm:col-start-1 sm:row-start-3 sm:self-start sm:pt-8 sm:text-left">
          <span>Private experiences across Kenya.</span>
          <span className="text-minkai-cream/30" suppressHydrationWarning>© {new Date().getFullYear()} Minkai Safaris. All rights reserved.</span>
        </div>
        <div className="order-7 text-center text-xs text-minkai-cream/35 sm:col-start-3 sm:row-start-3 sm:self-start sm:pt-8 sm:text-right">
          <a href="/verify" className="hover:text-minkai-gold">Verify a booking</a>
        </div>
      </div>
    </footer>
  );
}
