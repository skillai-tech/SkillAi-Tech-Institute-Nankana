export interface CookieConsentState {
  essential: true;
  analytics: boolean;
  updatedAt: string;
}

const CONSENT_KEY = 'skillai_cookie_consent_v1';

export function getCookieConsent(): CookieConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(CONSENT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CookieConsentState>;
    if (typeof parsed.analytics !== 'boolean') return null;
    return {
      essential: true,
      analytics: parsed.analytics,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString()
    };
  } catch {
    return null;
  }
}

export function saveCookieConsent(analytics: boolean): CookieConsentState {
  const state: CookieConsentState = {
    essential: true,
    analytics,
    updatedAt: new Date().toISOString()
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CONSENT_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
    if (analytics) {
      initOptionalGa4IfConfigured();
      trackAnalyticsEvent('consent_granted', { path: window.location.pathname });
    }
  }
  return state;
}

let gaLoaded = false;

export function initOptionalGa4IfConfigured(): void {
  if (typeof window === 'undefined' || typeof document === 'undefined' || gaLoaded) return;
  const consent = getCookieConsent();
  if (!consent?.analytics) return;

  const measurementId = (import.meta.env?.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();
  if (!measurementId || !/^(G|GT|AW)-[A-Z0-9]+$/i.test(measurementId)) return;

  gaLoaded = true;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);

  const w = window as unknown as { dataLayer?: unknown[]; gtag?: (...args: unknown[]) => void };
  w.dataLayer = w.dataLayer || [];
  w.gtag = function (...args: unknown[]) {
    w.dataLayer?.push(args);
  };
  w.gtag('js', new Date());
  w.gtag('config', measurementId, { anonymize_ip: true });
}

export function trackAnalyticsEvent(
  eventName: string,
  metadata: Record<string, string | number | boolean> = {}
): void {
  if (typeof window === 'undefined') return;
  const consent = getCookieConsent();
  if (!consent?.analytics) return;

  const cleanEvent = eventName.replace(/[^a-zA-Z0-9_:-]/g, '').slice(0, 64);
  if (!cleanEvent) return;

  try {
    const w = window as unknown as { gtag?: (...args: unknown[]) => void };
    if (typeof w.gtag === 'function') {
      w.gtag('event', cleanEvent, metadata);
    }
  } catch {
    // Non-fatal
  }

  try {
    const payload = JSON.stringify({
      event: cleanEvent,
      path: window.location.pathname || '/',
      metadata,
      timestamp: Date.now()
    });
    if (navigator.sendBeacon) {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics/event', blob);
    } else {
      fetch('/api/analytics/event', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true
      }).catch(() => {});
    }
  } catch {
    // Non-fatal
  }
}
