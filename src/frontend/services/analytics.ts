/**
 * Google Tag Manager, loaded only after the visitor agrees to analytics. Nothing is requested from Google before
 * that, so do not add the GTM snippet (or its noscript iframe) back to index.html.
 */
import { getAnalyticsConsent, subscribeConsent } from './localStore';

const GTM_ID = 'GTM-N3NW2QCK';

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

let loaded = false;
let granted = false;

/** Google Consent Mode command; gtag.js expects the arguments object itself, not an array */
function gtag(..._args: unknown[]): void {
  // eslint-disable-next-line prefer-rest-params
  window.dataLayer!.push(arguments);
}

/** Only analytics is asked for; advertising uses stay denied */
const consentState = (analytics: 'granted' | 'denied') => ({
  analytics_storage: analytics,
  ad_storage: 'denied',
  ad_user_data: 'denied',
  ad_personalization: 'denied',
});

/** Delete the Google cookies, which may sit on this host or on a parent domain */
function removeAnalyticsCookies(): void {
  const labels = location.hostname.split('.');
  const domains = ['', ...labels.slice(0, -1).map((_, i) => `; domain=.${labels.slice(i).join('.')}`)];
  for (const cookie of document.cookie.split(';')) {
    const name = cookie.split('=')[0]!.trim();
    if (!/^_(ga|gid|gat|gcl)/.test(name)) continue;
    domains.forEach((domain) => (document.cookie = `${name}=; max-age=0; path=/${domain}`));
  }
}

function apply(): void {
  const allowed = getAnalyticsConsent() === true;
  if (allowed === granted) return;
  granted = allowed;

  if (!allowed) {
    // The script stays until the page is closed; Consent Mode stops Google tags from using cookies meanwhile
    gtag('consent', 'update', consentState('denied'));
    removeAnalyticsCookies();
    return;
  }
  if (loaded) {
    gtag('consent', 'update', consentState('granted'));
    return;
  }
  loaded = true;
  window.dataLayer = window.dataLayer ?? [];
  gtag('consent', 'default', consentState('granted'));
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`;
  document.head.appendChild(script);
}

/** Call once at startup */
export function initAnalytics(): void {
  subscribeConsent(apply);
  apply();
}
