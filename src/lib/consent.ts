/**
 * Cookie consent — first-party, versioned, revocable.
 *
 * Only the "necessary" bucket is on by default (it stores this decision).
 * Analytics and precise geolocation stay off until the visitor opts in, as the
 * Angolan data-protection law (Lei 22/11) and the GDPR require.
 */

export type ConsentCategory = "necessary" | "analytics" | "geolocation";

export interface ConsentState {
  necessary: true;
  analytics: boolean;
  geolocation: boolean;
  version: number;
  decidedAt: string;
}

const COOKIE = "ncs_consent";
const VERSION = 1;
const MAX_AGE_DAYS = 180;
export const CONSENT_EVENT = "ncs:consent";
export const OPEN_PREFERENCES_EVENT = "ncs:consent-open";

const readCookie = (name: string): string | null => {
  if (typeof document === "undefined") return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
};

const writeCookie = (name: string, value: string, days: number) => {
  const expires = new Date(Date.now() + days * 86_400_000).toUTCString();
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${days * 86400}; Expires=${expires}; SameSite=Lax${secure}`;
};

const deleteCookie = (name: string) => {
  document.cookie = `${name}=; Path=/; Max-Age=0; SameSite=Lax`;
};

export function readConsent(): ConsentState | null {
  const raw = readCookie(COOKIE);
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    if (parsed.version !== VERSION) return null;
    return {
      necessary: true,
      analytics: Boolean(parsed.analytics),
      geolocation: Boolean(parsed.geolocation),
      version: VERSION,
      decidedAt: parsed.decidedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveConsent(input: { analytics: boolean; geolocation: boolean }): ConsentState {
  const state: ConsentState = {
    necessary: true,
    analytics: input.analytics,
    geolocation: input.geolocation,
    version: VERSION,
    decidedAt: new Date().toISOString(),
  };

  writeCookie(COOKIE, JSON.stringify(state), MAX_AGE_DAYS);

  // Revoking analytics must remove the identifiers it created.
  if (!state.analytics) {
    deleteCookie("ncs_vid");
    try {
      window.sessionStorage.removeItem("ncs_sid");
    } catch {
      /* storage may be blocked */
    }
  }

  window.dispatchEvent(new CustomEvent<ConsentState>(CONSENT_EVENT, { detail: state }));
  return state;
}

export function hasConsent(category: ConsentCategory): boolean {
  const state = readConsent();
  if (!state) return false;
  return category === "necessary" ? true : Boolean(state[category]);
}

export const openConsentPreferences = () => {
  window.dispatchEvent(new Event(OPEN_PREFERENCES_EVENT));
};

export const consentEventName = CONSENT_EVENT;
