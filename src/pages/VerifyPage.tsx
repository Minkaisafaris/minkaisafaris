import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PUBLIC_API_BASE, WHATSAPP_URL } from "@/lib/env";
import { verifyReference, type VerifyResult } from "@/lib/verify";

type Phase = "idle" | "loading" | "done" | "error";

export function VerifyPage() {
  const [ref, setRef] = useState("");
  const [phase, setPhase] = useState<Phase>("idle");
  const [result, setResult] = useState<VerifyResult | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!ref.trim()) return;
    setPhase("loading");
    try {
      const data = await verifyReference(ref.trim());
      setResult(data);
      setPhase("done");
    } catch {
      setPhase("error");
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-minkai-cream">
      <a href="/" className="flex items-center gap-2.5 px-5 py-6 sm:px-8">
        <img src="/logo-mark.png" alt="Minkai Safaris" className="h-12 w-auto" />
        <span className="font-display text-base text-minkai-forest">Minkai Safaris</span>
      </a>

      <div className="mx-auto w-full max-w-sm flex-1 px-5 pb-20 pt-4 sm:px-8">
        <h1 className="font-display text-2xl text-minkai-forest">Verify a booking</h1>
        <p className="mt-2 text-sm text-minkai-charcoal/60">
          Enter the reference from your Minkai booking confirmation.
        </p>

        {!PUBLIC_API_BASE ? (
          <p className="mt-8 border-l-2 border-minkai-gold bg-minkai-forest/5 px-4 py-3 text-sm text-minkai-charcoal/70">
            Verification is temporarily unavailable here.{" "}
            <a href={WHATSAPP_URL} className="font-medium text-minkai-forest underline">
              Message us on WhatsApp
            </a>{" "}
            and we'll confirm directly.
          </p>
        ) : (
          <>
            <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3">
              <div>
                <Label htmlFor="ref">Reference number</Label>
                <Input
                  id="ref"
                  className="mt-1.5"
                  placeholder="MKS-2026-1012-CE20R4"
                  value={ref}
                  onChange={(e) => setRef(e.target.value)}
                />
              </div>
              <Button type="submit" disabled={phase === "loading"}>
                {phase === "loading" ? "Checking..." : "Verify"}
              </Button>
            </form>

            {phase === "error" && (
              <p className="mt-5 text-sm text-destructive">
                 Couldn't check that right now. Try again shortly, or reach us on{" "}
                <a href={WHATSAPP_URL} className="underline">
                  WhatsApp
                </a>
                .
              </p>
            )}

            {phase === "done" && result && (
              <div className="mt-6 rounded-sm border border-minkai-forest/10 bg-white p-5">
                {result.found ? (
                  <dl className="flex flex-col gap-3 text-sm">
                    <Row label="Reference" value={result.reference} />
                    <Row label="Status" value={result.status} />
                    <Row label="Departure" value={result.departure} />
                  </dl>
                ) : (
                  <p className="text-sm text-minkai-charcoal/70">
                    No booking found for that reference. Double-check it against your confirmation, or
                    reach us on{" "}
                    <a href={WHATSAPP_URL} className="font-medium text-minkai-forest underline">
                      WhatsApp
                    </a>
                    .
                  </p>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <dt className="text-minkai-charcoal/50">{label}</dt>
       <dd className="font-medium text-minkai-forest">{value ?? "Not available"}</dd>
    </div>
  );
}
