/* Satin Graphic customer app layer (all public pages; linked by hp/seo_pass.py app_head()).
   - registers the customer service worker /sw.js (scope "/": installable app + offline screen; it caches no pages)
   - remembers that the visitor came from an app (?source=app|android|ios, installed PWA, or the iOS app's user agent)
     and marks <html data-app="…"> so CSS/JS can adapt; the ?source= parameter is removed from the address afterwards
   - iOS app: navigator.share() → the native share sheet, through the app's "satinShare" message handler
   No tracking here (Google Ads tag is added at the end of this file), no storage beyond sessionStorage["satin-app"]. */
(() => {
  'use strict';
  let app = '';
  try {
    const u = new URL(location.href), src = u.searchParams.get('source');
    if (/^(app|android|ios)$/.test(src || '')) {
      sessionStorage.setItem('satin-app', src);
      u.searchParams.delete('source');
      history.replaceState(history.state, '', u.pathname + (u.search === '?' ? '' : u.search) + u.hash);
    }
    app = sessionStorage.getItem('satin-app') || '';
  } catch {}
  if (/\bSatinGraphicApp\/[\d.]+ \(iOS\)/.test(navigator.userAgent)) app = 'ios';
  else if (!app && (matchMedia('(display-mode: standalone)').matches || navigator.standalone === true)) app = 'app';
  if (app) document.documentElement.dataset.app = app;

  const bridge = window.webkit && window.webkit.messageHandlers && window.webkit.messageHandlers.satinShare;
  if (bridge && !navigator.share) {
    try {
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: data => { bridge.postMessage({ title: String(data?.title || ''), text: String(data?.text || ''), url: String(data?.url || location.href) }); return Promise.resolve(); }
      });
    } catch {}
  }

  if ('serviceWorker' in navigator && window.isSecureContext) {
    addEventListener('load', () => {
      navigator.serviceWorker.register('/sw.js', { scope: '/', updateViaCache: 'none' }).catch(() => {});
    }, { once: true });
  }
})();


/* Google Ads conversion tracking (added 2026-10-20): Google tag AW-338848431 on every public page,
   plus conversion events when a visitor taps a WhatsApp link or a phone (tel:) link. */
(() => {
  'use strict';
  if (window.__satinGads) return; window.__satinGads = 1;
  const ID = 'AW-338848431';
  const s = document.createElement('script'); s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', ID);
  document.addEventListener('click', e => {
    const a = e.target && e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    const h = a.getAttribute('href') || '';
    if (/wa\.me|whatsapp/i.test(h)) gtag('event', 'conversion', { send_to: ID + '/D0-wCM2Z0aMdEK_VyaEB' });
    else if (/^tel:/i.test(h)) gtag('event', 'conversion', { send_to: ID + '/yr-tCNCZ0aMdEK_VyaEB' });
  }, true);
})();
