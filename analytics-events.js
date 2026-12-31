(() => {
  'use strict';

  function trackEvent(eventName, parameters = {}) {
    if (typeof window.gtag !== 'function') return;
    try {
      window.gtag('event', eventName, parameters);
    } catch (error) {
      console.warn('[Analytics] Event tracking failed:', eventName, error);
    }
  }

  window.trackEvent = trackEvent;

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href]');
    if (!link) return;

    let url;
    try {
      url = new URL(link.href, window.location.href);
    } catch {
      return;
    }

    if (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com') {
      const label =
        link.textContent.trim() ||
        link.getAttribute('aria-label') ||
        link.getAttribute('title') ||
        '';
      trackEvent('whatsapp_click', {
        link_text: label.slice(0, 100),
        link_url: url.origin + url.pathname,
        page_location: window.location.href
      });
    } else if (url.protocol === 'tel:') {
      const section = link.closest('section');
      trackEvent('phone_click', {
        link_location: section && section.id ? section.id : 'site_navigation',
        page_location: window.location.href
      });
    } else if (url.protocol === 'mailto:') {
      trackEvent('email_click', {
        page_location: window.location.href
      });
    }
  });
})();
