import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Drawer, DrawerContent } from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useMediaQuery } from "@/lib/use-media-query";
import { useTurnstile } from "@/lib/use-turnstile";
import { EXPERIENCES, findExperience } from "@/lib/experiences";
import { getUpcomingDepartures } from "@/lib/departures";
import { MAILER_URL, WHATSAPP_URL, WHATSAPP_DISPLAY } from "@/lib/env";
import { CruiserDriving } from "@/components/cruiser/CruiserDriving";

const schema = z.object({
  name: z.string().trim().min(2, "Full name required").max(100, "Name is too long"),
  email: z.string().trim().max(254, "Email is too long").email("Valid email required"),
  phone: z
    .string()
    .trim()
    .min(7, "Valid phone number required")
    .max(20)
    .regex(/^[\d\s+\-()]{7,20}$/, "Valid phone number required"),
  experience: z
    .string()
    .refine((v) => ["frame", "root", "pulse", "drift"].includes(v), "Choose an experience"),
  departureDate: z.string().min(1, "Choose a departure date"),
  guests: z.string().refine((v) => ["1", "2", "3", "4", "5", "6"].includes(v)),
  notes: z.string().max(1000).optional(),
});

type FormValues = z.infer<typeof schema>;

type Phase = "form" | "sending" | "driving" | "success" | "error";

export function BookingForm({
  open,
  onOpenChange,
  preselectedExperience,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  preselectedExperience?: string;
}) {
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [phase, setPhase] = useState<Phase>("form");
  const [errorMessage, setErrorMessage] = useState("");
  const [arrived, setArrived] = useState(false);
  const [sent, setSent] = useState(false);
  const [checkPending, setCheckPending] = useState(false);
  // Bumped on every submit and reset, so a late reply from an abandoned attempt is ignored.
  const attempt = useRef(0);
  const turnstile = useTurnstile();
  const departures = useMemo(() => getUpcomingDepartures(), []);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      experience: preselectedExperience ?? "",
      departureDate: "",
      guests: "2",
      notes: "",
    },
  });

  useEffect(() => {
    if (open) {
      form.reset({
        name: "",
        email: "",
        phone: "",
        experience: preselectedExperience ?? "",
        departureDate: "",
        guests: "2",
        notes: "",
      });
      attempt.current += 1;
      setPhase("form");
      setErrorMessage("");
      setCheckPending(false);
    }
  }, [open, preselectedExperience, form.reset]);

  // "Success" needs both: the animation has finished AND the mailer has accepted the request.
  useEffect(() => {
    if (phase === "driving" && arrived && sent) setPhase("success");
  }, [phase, arrived, sent]);

  const onDrivingComplete = useCallback(() => setArrived(true), []);

  async function onSubmit(values: FormValues) {
    const token = turnstile.getToken();
    if (!token) {
      setCheckPending(true);
      return;
    }
    setCheckPending(false);
    const current = ++attempt.current;
    setArrived(false);
    setSent(false);
    const dep = departures.find((d) => d.date === values.departureDate);
    const experience = findExperience(values.experience);

    const payload = {
      client_name: values.name,
      client_email: values.email,
      client_phone: values.phone,
      experience_name: experience?.name ?? values.experience,
      experience_id: values.experience,
      arrival_friday: dep?.arrivalLabel ?? values.departureDate,
      departure_sat: dep?.departureLabel ?? "",
      return_date: dep?.returnLabel ?? "",
      guests: values.guests,
      notes: values.notes?.trim() || "None provided",
      minkai_whatsapp: WHATSAPP_URL,
      minkai_phone: WHATSAPP_DISPLAY,
      submitted_at: new Date().toLocaleString("en-US", { timeZone: "Africa/Nairobi" }),
      cf_turnstile_response: token,
    };

    setPhase("driving");
    try {
      const res = await fetch(MAILER_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20000),
      });
      if (current !== attempt.current) return;
      if (!res.ok) {
        setErrorMessage(
          res.status === 429
            ? "Too many requests just now. Please wait a few minutes and try again."
            : "We could not send your request.",
        );
        setPhase("error");
        return;
      }
      setSent(true);
    } catch {
      if (current !== attempt.current) return;
      setErrorMessage("We could not send your request.");
      setPhase("error");
    }
  }

  function reset() {
    attempt.current += 1;
    form.reset();
    setCheckPending(false);
    setPhase("form");
    setErrorMessage("");
  }

  function handleOpenChange(next: boolean) {
    if (!next) reset();
    onOpenChange(next);
  }

  const body = (
    <BookingFormBody
      form={form}
      phase={phase}
      errorMessage={errorMessage}
      departures={departures}
      onSubmit={onSubmit}
      onDrivingComplete={onDrivingComplete}
      turnstileRef={turnstile.containerRef}
      checkPending={checkPending}
      onRetry={() => setPhase("form")}
      onDone={() => handleOpenChange(false)}
    />
  );

  if (isDesktop) {
    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className="p-6">{body}</DialogContent>
      </Dialog>
    );
  }

  return (
    <Drawer open={open} onOpenChange={handleOpenChange}>
      <DrawerContent>{body}</DrawerContent>
    </Drawer>
  );
}

function BookingFormBody({
  form,
  phase,
  errorMessage,
  departures,
  onSubmit,
  onDrivingComplete,
  onRetry,
  onDone,
  turnstileRef,
  checkPending,
}: {
  form: ReturnType<typeof useForm<FormValues>>;
  phase: Phase;
  errorMessage: string;
  departures: ReturnType<typeof getUpcomingDepartures>;
  onSubmit: (v: FormValues) => void;
  onDrivingComplete: () => void;
  onRetry: () => void;
  onDone: () => void;
  turnstileRef: (node: HTMLDivElement | null) => void;
  checkPending: boolean;
}) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = form;

  if (phase === "driving") {
    return (
      <div className="py-6">
        <CruiserDriving onComplete={onDrivingComplete} />
        <p className="mt-2 text-center text-sm text-minkai-charcoal/60">Sending your safari request...</p>
      </div>
    );
  }

  if (phase === "success") {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <h3 className="font-display text-2xl text-minkai-forest">Your cruiser is on its way.</h3>
        <p className="max-w-xs text-sm text-minkai-charcoal/70">
          A Minkai guide will personally review your request and reach out within 24 hours. Keep your
           phone close. We usually respond fastest on WhatsApp.
        </p>
        <Button variant="outline" size="sm" onClick={onDone} className="mt-2">
          Close
        </Button>
      </div>
    );
  }

  if (phase === "error") {
    return (
      <div className="flex flex-col items-center gap-3 py-8 text-center">
        <p className="text-sm text-destructive">{errorMessage}</p>
        <p className="text-sm text-minkai-charcoal/70">
          Reach us directly on{" "}
          <a href={WHATSAPP_URL} className="font-medium text-minkai-forest underline">
            WhatsApp
          </a>{" "}
          in the meantime.
        </p>
        <Button variant="outline" size="sm" onClick={onRetry}>
          Try again
        </Button>
      </div>
    );
  }

  const guests = watch("guests");
  const experience = watch("experience");

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex max-h-[82dvh] flex-col gap-4 overflow-y-auto pr-1">
      <div className="border-b border-minkai-forest/10 pb-4">
        <p className="minkai-eyebrow text-minkai-gold-deep">A conversation, not a checkout</p>
        <h3 className="mt-2 font-display text-3xl text-minkai-forest">Design your safari</h3>
        <p className="mt-1 text-sm text-minkai-charcoal/60">
          Tell us who you are and what you're looking for. We'll design the rest.
        </p>
      </div>

      <div>
        <Label htmlFor="name">Full name</Label>
        <Input id="name" maxLength={100} className="mt-1.5" {...register("name")} />
        {errors.name && <p className="mt-1 text-xs text-destructive">{errors.name.message}</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" maxLength={254} className="mt-1.5" {...register("email")} />
          {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
        </div>
        <div>
          <Label htmlFor="phone">Phone number</Label>
          <Input id="phone" type="tel" maxLength={20} className="mt-1.5" {...register("phone")} />
          {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone.message}</p>}
        </div>
      </div>

      <div>
        <Label>Choose your experience <span className="text-minkai-charcoal/40">(we'll carry this into the conversation)</span></Label>
        <Select value={experience} onValueChange={(v) => setValue("experience", v)}>
          <SelectTrigger className="mt-1.5">
            <SelectValue placeholder="Select an experience" />
          </SelectTrigger>
          <SelectContent>
            {EXPERIENCES.map((e) => (
              <SelectItem key={e.id} value={e.id}>
                {e.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {errors.experience && <p className="mt-1 text-xs text-destructive">{errors.experience.message}</p>}
        {experience && <p className="mt-2 text-xs leading-relaxed text-minkai-forest/70">You have selected <span className="font-semibold">{findExperience(experience)?.name}</span>. Not sure yet? Choose the closest fit. We can refine it together.</p>}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <Label>Departure date</Label>
          <Select value={watch("departureDate")} onValueChange={(v) => setValue("departureDate", v)}>
            <SelectTrigger className="mt-1.5">
              <SelectValue placeholder="Fixed monthly departure" />
            </SelectTrigger>
            <SelectContent>
              {departures.map((d) => (
                <SelectItem key={d.date} value={d.date}>
                  Arrive {d.arrivalLabel}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {errors.departureDate && (
            <p className="mt-1 text-xs text-destructive">{errors.departureDate.message}</p>
          )}
        </div>
        <div>
          <Label>Guests</Label>
          <Select value={guests} onValueChange={(v) => setValue("guests", v)}>
            <SelectTrigger className="mt-1.5">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {["1", "2", "3", "4", "5", "6"].map((n) => (
                <SelectItem key={n} value={n}>
                  {n} guest{n === "1" ? "" : "s"}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="border-l-2 border-minkai-gold/60 bg-minkai-forest/5 px-4 py-3 text-xs text-minkai-charcoal/70">
         Minkai runs fixed departures. You arrive on a Friday near the 1st or 15th of the month, and
         every trip is 9 days / 8 nights.
      </div>

      <div>
        <Label htmlFor="notes">Anything else? (optional)</Label>
        <Textarea id="notes" maxLength={1000} className="mt-1.5" {...register("notes")} />
      </div>

      <div ref={turnstileRef} />
      {checkPending && (
        <p role="alert" className="text-xs text-destructive">
          The security check has not finished. Try again in a moment, or{" "}
          <a href={WHATSAPP_URL} className="underline">message us on WhatsApp</a>.
        </p>
      )}

      <Button type="submit" size="lg" className="mt-1">
        Start the conversation
      </Button>
      <p className="text-center text-[11px] text-minkai-charcoal/50">
        Your inquiry goes directly to Minkai. No spam. No third parties.
      </p>
    </form>
  );
}
