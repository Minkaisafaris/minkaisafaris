import QRCode from "react-qr-code";
import { MINKAI_EMAIL, WHATSAPP_URL } from "@/lib/env";

const VCARD = [
  "BEGIN:VCARD",
  "VERSION:3.0",
  "FN:Minkai Safaris",
  "ORG:Minkai Safaris",
  "TEL:+254117678557",
  `EMAIL:${MINKAI_EMAIL}`,
  `URL:${WHATSAPP_URL}`,
  "NOTE:Lost in Kenya, on purpose. Private safari experiences.",
  "END:VCARD",
].join("\n");

export function DigitalCard() {
  return (
    <section className="bg-minkai-cream-warm py-20 sm:py-28">
      <div className="mx-auto grid max-w-5xl grid-cols-1 items-center gap-10 px-5 sm:grid-cols-2 sm:gap-16 sm:px-8">
        <div>
          <h2 className="font-display text-3xl text-minkai-forest sm:text-4xl">
            Keep Minkai in your pocket.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-minkai-charcoal/70 sm:text-base">
            Scan the card to save Minkai's contact straight to your phone. No typing, no app. It's the
            fastest way to pick the conversation back up, wherever you meet us next.
          </p>
        </div>

        <div className="mx-auto flex w-full max-w-[280px] flex-col items-center rounded-md border border-minkai-forest/10 bg-white p-7 shadow-sm">
          <QRCode value={VCARD} size={168} fgColor="#1B3A2D" bgColor="#FFFFFF" />
          <p className="mt-5 font-display text-lg text-minkai-forest">Minkai Safaris</p>
          <p className="text-xs text-minkai-charcoal/50">Scan to save the contact</p>
        </div>
      </div>
    </section>
  );
}
