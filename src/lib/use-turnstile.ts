import { useCallback, useEffect, useRef } from "react";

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
          execution?: "render" | "execute";
          appearance?: "always" | "execute" | "interaction-only";
        },
      ) => string;
      reset: (id?: string) => void;
    };
  }
}

/**
 * Renders an invisible ("interaction-only") Turnstile widget the first time
 * the form is opened, and hands back a getToken()/reset() pair for the
 * submit handler to use. Same site key and behavior as before — this used
 * to be a raw <script> block in index.html that injected a DOM node by
 * hand; it's a hook now so it lives with the component that uses it.
 */
export function useTurnstile() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const widgetId = useRef<string | null>(null);
  const token = useRef<string | null>(null);

  const ensureRendered = useCallback(() => {
    if (widgetId.current || !window.turnstile) return;
    const container = document.createElement("div");
    container.style.position = "absolute";
    container.style.opacity = "0";
    container.style.pointerEvents = "none";
    container.style.height = "0";
    document.body.appendChild(container);
    containerRef.current = container;

    widgetId.current = window.turnstile.render(container, {
      sitekey: SITE_KEY,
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
      execution: "render",
      appearance: "interaction-only",
    });
  }, []);

  useEffect(() => {
    return () => {
      containerRef.current?.remove();
    };
  }, []);

  const getToken = useCallback(() => token.current, []);
  const reset = useCallback(() => {
    token.current = null;
    if (widgetId.current) window.turnstile?.reset(widgetId.current);
  }, []);

  return { ensureRendered, getToken, reset };
}
