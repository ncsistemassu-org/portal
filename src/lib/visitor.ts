import { hasConsent, readConsent } from "@/lib/consent";

/**
 * Visitor context collected in the browser — only after consent.
 *
 * What we can actually obtain:
 *   - IP: no (only the server sees it, in the Edge Function);
 *   - MAC address: no — browsers have no API for it, by design;
 *   - precise location: only with the visitor's explicit permission;
 *   - device/browser fingerprint: partially, from consented signals — hashed
 *     here into `deviceHash` and documented as an identifier, not a MAC.
 */

export interface GeoPoint {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface VisitorContext {
  visitorId?: string;
  sessionId?: string;
  sessionIsNew?: boolean;
  consent?: { necessary: boolean; analytics: boolean; geolocation: boolean };
  device?: {
    userAgent?: string;
    platform?: string;
    language?: string;
    timezone?: string;
    screen?: string;
    pixelRatio?: number;
    deviceType?: "mobile" | "tablet" | "desktop" | "bot" | "unknown";
    deviceHash?: string;
  };
  geo?: GeoPoint & { source: "browser" };
  page?: { path?: string; referrer?: string; utm?: Record<string, string> };
  /** Chat personalisation: the first name the visitor chose to share. */
  visitor?: { name?: string };
}

const VISITOR_COOKIE = "ncs_vid";
const SESSION_KEY = "ncs_sid";
const GEO_KEY = "ncs_geo";

const readCookie = (name: string): string | null => {
  const match = document.cookie.match(new RegExp(`(?:^|; )${name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
};

const uuid = () =>
  typeof crypto.randomUUID === "function"
    ? crypto.randomUUID()
    : `xxxx-${Date.now()}-${Math.random().toString(16).slice(2)}`;

/** Stable device id from consented signals (NOT a MAC address). */
const hashString = (value: string): string => {
  let hash = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, "0");
};

const deviceType = (): "mobile" | "tablet" | "desktop" | "unknown" => {
  const width = window.innerWidth;
  if (/Mobi|Android|iPhone/i.test(navigator.userAgent)) return "mobile";
  if (/iPad|Tablet/i.test(navigator.userAgent) || (width >= 640 && width <= 1024)) return "tablet";
  if (width > 0) return "desktop";
  return "unknown";
};

export function getVisitorId(): string | null {
  if (!hasConsent("analytics")) return null;

  const existing = readCookie(VISITOR_COOKIE);
  if (existing) return existing;

  const id = uuid();
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${VISITOR_COOKIE}=${id}; Path=/; Max-Age=${365 * 86400}; SameSite=Lax${secure}`;
  return id;
}

export function getSessionId(): string {
  try {
    const existing = window.sessionStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const id = uuid();
    window.sessionStorage.setItem(SESSION_KEY, id);
    return id;
  } catch {
    return uuid();
  }
}

const isNewSession = (): boolean => {
  try {
    return !window.sessionStorage.getItem(`${SESSION_KEY}_started`);
  } catch {
    return false;
  }
};

/** Persists the "already counted" flag — called only once consent exists. */
const markSessionStarted = () => {
  try {
    window.sessionStorage.setItem(`${SESSION_KEY}_started`, "1");
  } catch {
    /* storage may be blocked */
  }
};

const utmFromUrl = (): Record<string, string> => {
  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  for (const key of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "ref"]) {
    const value = params.get(key);
    if (value) utm[key] = value.slice(0, 120);
  }
  return utm;
};

const readCachedGeo = (): (GeoPoint & { source: "browser" }) | undefined => {
  try {
    const raw = window.sessionStorage.getItem(GEO_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as GeoPoint;
    if (typeof parsed.latitude !== "number" || typeof parsed.longitude !== "number") return undefined;
    return { ...parsed, source: "browser" };
  } catch {
    return undefined;
  }
};

/** Asks the browser for a precise position — resolves null on denial/timeout. */
export function requestGeolocation(timeoutMs = 8_000): Promise<GeoPoint | null> {
  if (!hasConsent("geolocation")) return Promise.resolve(null);
  if (!("geolocation" in navigator)) return Promise.resolve(null);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (value: GeoPoint | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    const timer = window.setTimeout(() => finish(null), timeoutMs);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        window.clearTimeout(timer);
        const point: GeoPoint = {
          latitude: Number(position.coords.latitude.toFixed(6)),
          longitude: Number(position.coords.longitude.toFixed(6)),
          accuracy: Math.round(position.coords.accuracy),
        };
        try {
          window.sessionStorage.setItem(GEO_KEY, JSON.stringify(point));
        } catch {
          /* ignore */
        }
        finish(point);
      },
      () => {
        window.clearTimeout(timer);
        finish(null);
      },
      { enableHighAccuracy: false, timeout: timeoutMs, maximumAge: 10 * 60_000 },
    );
  });
}

export function collectContext(overrides: Partial<VisitorContext> = {}): VisitorContext {
  const consent = readConsent();
  const visitorId = getVisitorId();

  return {
    visitorId: visitorId ?? undefined,
    sessionId: getSessionId(),
    sessionIsNew: overrides.sessionIsNew ?? isNewSession(),
    consent: consent
      ? { necessary: true, analytics: consent.analytics, geolocation: consent.geolocation }
      : { necessary: true, analytics: false, geolocation: false },
    device: {
      userAgent: navigator.userAgent.slice(0, 400),
      platform: (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ??
        navigator.platform ??
        undefined,
      language: navigator.language,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      screen: `${window.screen.width}x${window.screen.height}`,
      pixelRatio: window.devicePixelRatio,
      deviceType: deviceType(),
      deviceHash: hashString(
        [navigator.userAgent, navigator.language, window.screen.width, window.screen.height, Intl.DateTimeFormat().resolvedOptions().timeZone].join("|"),
      ),
    },
    geo: readCachedGeo(),
    page: {
      path: window.location.pathname + window.location.search,
      referrer: document.referrer || undefined,
      utm: utmFromUrl(),
    },
    ...overrides,
  };
}

/** Fire-and-forget event to the `visitor` Edge Function. */
export async function trackEvent(
  event: "page_view" | "session_start" | "chat_open" | "chat_message" | "geo_granted" | "form_start" | "cta_click",
  meta: Record<string, unknown> = {},
): Promise<void> {
  const consent = readConsent();
  if (!consent?.analytics) return;

  const context = collectContext();
  if (context.sessionIsNew) markSessionStarted();

  try {
    const { sendVisitorEvent } = await import("@/lib/edge");
    await sendVisitorEvent({ event, path: context.page?.path, meta, context });
  } catch {
    /* analytics must never break the UI */
  }
}
