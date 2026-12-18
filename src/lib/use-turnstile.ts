import { useCallback, useRef } from "react";

const SITE_KEY = "0x4AAAAAADRvaTz0SvJFkDR4";

declare global {
  interface Window {
    turnstile?: {
      render: (
        el: HTMLElement,
        opts: {
          sitekey: string;
          callback: (token: string) => void;
          "error-callback"?: () => void;
          "expired-callback"?: () => void;
          appearance?: "always" | "execute" | "interaction-only";
        },
      ) => string;
      reset: (id?: string) => void;
      remove: (id: string) => void;
    };
  }
}

/**
 * Turnstile lives INSIDE the booking form: mount `containerRef` there. A widget is rendered when the
 * form appears and removed when it leaves, so every attempt gets a fresh single-use token and any
 * challenge is visible and clickable. The token only proves something if the mailer Worker verifies it.
 */
export function useTurnstile() {
  const token = useRef<string | null>(null);
  const widgetId = useRef<string | null>(null);
  const poll = useRef<number | undefined>(undefined);

  const containerRef = useCallback((node: HTMLDivElement | null) => {
    window.clearInterval(poll.current);
    if (widgetId.current) window.turnstile?.remove(widgetId.current);
    widgetId.current = null;
    token.current = null;
    if (!node) return;

    const render = () => {
      if (!window.turnstile) return false;
      widgetId.current = window.turnstile.render(node, {
        sitekey: SITE_KEY,
        appearance: "interaction-only",
        callback: (t) => {
          token.current = t;
        },
        "error-callback": () => {
          token.current = null;
        },
        "expired-callback": () => {
          token.current = null;
          if (widgetId.current) window.turnstile?.reset(widgetId.current);
        },
      });
      return true;
    };

    // The Turnstile script loads async, so it may not be there yet.
    if (!render()) {
      poll.current = window.setInterval(() => {
        if (render()) window.clearInterval(poll.current);
      }, 250);
    }
  }, []);

  const getToken = useCallback(() => token.current, []);

  return { containerRef, getToken };
}
