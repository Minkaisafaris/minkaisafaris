import { useEffect, useState } from "react";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { ExperienceShowcase } from "@/components/ExperienceShowcase";
import { Structure } from "@/components/Structure";
import { PricingPanel } from "@/components/PricingPanel";
import { Difference } from "@/components/Difference";
import { DigitalCard } from "@/components/DigitalCard";
import { Footer } from "@/components/Footer";
import { BookingForm } from "@/components/BookingForm";
import { VerifyPage } from "@/pages/VerifyPage";
import { Button } from "@/components/ui/button";

/**
 * Also rendered on the server at build time (src/entry-server.tsx), so nothing in here may touch
 * window/document during render. Browser APIs belong in effects and event handlers only.
 */
export function MainSite() {
  const [bookingOpen, setBookingOpen] = useState(false);
  const [preselected, setPreselected] = useState<string | undefined>();

  function openBooking(experienceId?: string) {
    setPreselected(experienceId);
    setBookingOpen(true);
  }

  return (
    <div className="min-h-screen bg-minkai-cream">
      <Header onBook={() => openBooking()} />
      <main>
        <Hero onBook={() => openBooking()} />
        <ExperienceShowcase onBook={openBooking} />
        <Structure />
        <PricingPanel />
        <Difference />
        <DigitalCard />
      </main>
      <Footer />
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-minkai-forest/10 bg-minkai-cream/95 p-3 backdrop-blur md:hidden">
        <Button variant="gold" className="w-full" onClick={() => openBooking()}>Start a safari conversation</Button>
      </div>
      <BookingForm open={bookingOpen} onOpenChange={setBookingOpen} preselectedExperience={preselected} />
    </div>
  );
}

/**
 * Production never reaches this: Cloudflare serves "/" (index.html) and "/verify" (verify.html, written by
 * scripts/postbuild.mjs), so any other URL is answered by Cloudflare with public/404.html and a real
 * 404 status. This covers the Vite dev/preview servers, which fall back to index.html.
 */
function NotFoundRedirect() {
  useEffect(() => {
    window.location.replace("/404.html");
  }, []);
  return null;
}

export default function App() {
  const path = window.location.pathname.replace(/\/$/, "") || "/";
  if (path === "/verify") return <VerifyPage />;
  if (path === "/" || path === "/index.html") return <MainSite />;
  return <NotFoundRedirect />;
}
