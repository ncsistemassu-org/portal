import { useEffect } from "react";
import { useLocation } from "react-router-dom";

const recentlySent = new Map<string, number>();

/**
 * Records page views for consented visitors. Deduplicated for a second so
 * React's development double-mount does not inflate the counters.
 */
export function useVisitorTracking() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    let cancelled = false;
    const path = `${pathname}${search}`;
    const last = recentlySent.get(path) ?? 0;
    if (Date.now() - last < 1000) return;
    recentlySent.set(path, Date.now());

    void (async () => {
      try {
        const { collectContext, trackEvent } = await import("@/lib/visitor");
        const context = collectContext();
        if (cancelled) return;

        if (context.sessionIsNew) {
          await trackEvent("session_start", { referrer: context.page?.referrer ?? null });
        }
        if (!cancelled) {
          await trackEvent("page_view", { path, title: document.title });
        }
      } catch {
        /* analytics must never break navigation */
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [pathname, search]);
}
