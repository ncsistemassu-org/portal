import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Cookie, Settings } from "lucide-react";
import { cn } from "@/lib/utils";
import { OPEN_PREFERENCES_EVENT, readConsent, saveConsent } from "@/lib/consent";
import { trackEvent } from "@/lib/visitor";

/**
 * Consent banner.
 *
 * Collapsed by default: one clear action ("Aceitar tudo") plus a gear that
 * reveals the granular options. Nothing non-essential is collected until the
 * visitor decides; the footer can reopen it at any time.
 */
export function ConsentBanner() {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [geolocation, setGeolocation] = useState(false);
  const reduce = useReducedMotion();

  useEffect(() => {
    const existing = readConsent();
    if (!existing) {
      setOpen(true);
    } else {
      setAnalytics(existing.analytics);
      setGeolocation(existing.geolocation);
    }

    const reopen = () => {
      const current = readConsent();
      setAnalytics(current?.analytics ?? false);
      setGeolocation(current?.geolocation ?? false);
      setExpanded(true);
      setOpen(true);
    };

    window.addEventListener(OPEN_PREFERENCES_EVENT, reopen);
    return () => window.removeEventListener(OPEN_PREFERENCES_EVENT, reopen);
  }, []);

  const decide = (choice: { analytics: boolean; geolocation: boolean }) => {
    saveConsent(choice);
    setAnalytics(choice.analytics);
    setGeolocation(choice.geolocation);
    setOpen(false);
    setExpanded(false);

    if (choice.analytics) {
      // The visit starts being recorded from the moment consent is given.
      void trackEvent("session_start", { source: "consent" });
      void trackEvent("page_view", { path: window.location.pathname, source: "consent" });
    }
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-label="Preferências de cookies"
      className="fixed inset-x-3 bottom-3 z-50 mx-auto max-w-3xl rounded-2xl border border-border bg-background/95 p-4 shadow-lift backdrop-blur-md sm:inset-x-6 sm:p-5"
    >
      <div className="flex items-start gap-3">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
          <Cookie className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-foreground">Cookies e privacidade</p>
          <p className="mt-1 text-[12.5px] leading-relaxed text-muted-foreground">
            Usamos cookies essenciais para o site funcionar. Com o seu consentimento, registamos também dados de
            navegação e localização aproximada para melhorar o atendimento.{" "}
            <Link to="/privacidade" className="font-medium text-foreground underline underline-offset-2">
              Política de Privacidade
            </Link>
            .
          </p>

          <AnimatePresence initial={false}>
            {expanded && (
              <motion.div
                id="consent-options"
                key="consent-options"
                initial={reduce ? false : { height: 0, opacity: 0 }}
                animate={reduce ? undefined : { height: "auto", opacity: 1 }}
                exit={reduce ? undefined : { height: 0, opacity: 0 }}
                transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="overflow-hidden"
              >
                <div className="grid gap-2 pt-3 sm:grid-cols-2">
                  <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 text-[12.5px]">
                    <span className="text-foreground">Análise de navegação</span>
                    <input
                      type="checkbox"
                      checked={analytics}
                      onChange={(event) => setAnalytics(event.target.checked)}
                      className="h-4 w-4 accent-[hsl(var(--brand-500))]"
                    />
                  </label>
                  <label className="flex items-center justify-between gap-3 rounded-xl border border-border px-3 py-2 text-[12.5px]">
                    <span className="text-foreground">Localização precisa</span>
                    <input
                      type="checkbox"
                      checked={geolocation}
                      onChange={(event) => setGeolocation(event.target.checked)}
                      className="h-4 w-4 accent-[hsl(var(--brand-500))]"
                    />
                  </label>
                </div>

                <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-end">
                  <button
                    type="button"
                    onClick={() => decide({ analytics: false, geolocation: false })}
                    className="btn btn-ghost btn-sm"
                  >
                    Só essenciais
                  </button>
                  <button
                    type="button"
                    onClick={() => decide({ analytics, geolocation })}
                    className="btn btn-outline btn-sm"
                  >
                    Guardar preferências
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="mt-3 flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setExpanded((value) => !value)}
              aria-expanded={expanded}
              aria-controls="consent-options"
              aria-label={expanded ? "Ocultar opções de cookies" : "Mostrar opções de cookies"}
              className={cn(
                "group relative grid h-9 w-9 place-items-center rounded-full border border-border text-muted-foreground transition-colors",
                "hover:border-foreground/20 hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              )}
            >
              {!expanded && (
                <motion.span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full ring-1 ring-brand-400/40"
                  animate={reduce ? undefined : { scale: [1, 1.18, 1], opacity: [0.5, 0, 0.5] }}
                  transition={reduce ? { duration: 0 } : { duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
                />
              )}
              <Settings className={cn("h-4 w-4 transition-transform duration-300", expanded && "rotate-45")} />
              <motion.span
                aria-hidden="true"
                className="absolute -bottom-2 left-1/2 -translate-x-1/2 text-brand-500"
                animate={reduce || expanded ? undefined : { y: [0, 3, 0], opacity: [0.4, 1, 0.4] }}
                transition={reduce ? { duration: 0 } : { duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
              >
                <ChevronDown className="h-3 w-3" />
              </motion.span>
            </button>

            <button
              type="button"
              onClick={() => decide({ analytics: true, geolocation: true })}
              className="btn btn-primary btn-sm"
            >
              Aceitar tudo
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
