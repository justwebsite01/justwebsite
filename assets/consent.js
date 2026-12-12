(function () {
  'use strict';
  var key = 'da-analytics-consent';
  var choice = '';
  var defaults = {
    analytics_storage: 'denied',
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    wait_for_update: 500
  };
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { window.dataLayer.push(arguments); };
  window.gtag('consent', 'default', defaults);
  try { choice = window.localStorage.getItem(key) || ''; } catch (error) {}
  window.daAnalyticsAllowed = choice === 'accept';
  function applyConsent(value, announce) {
    try {
      window.daAnalyticsAllowed = value === 'accept';
      window.gtag('consent', 'update', {
        analytics_storage: value === 'accept' ? 'granted' : 'denied',
        ad_storage: 'denied',
        ad_user_data: 'denied',
        ad_personalization: 'denied'
      });
      if (value === 'accept' && announce) {
        window.dataLayer.push({
          event: 'consent_granted',
          page_type: location.pathname === '/' || /\/index\.html?$/.test(location.pathname) ? 'home' : 'other',
          practice_area: 'general',
          language: document.documentElement.lang.toLowerCase().indexOf('mr') === 0 ? 'mr' : 'en'
        });
      }
    } catch (error) {}
  }
  if (choice === 'accept' || choice === 'decline') applyConsent(choice);
  function init() {
    var style = document.createElement('style');
    style.textContent = '#da-consent{position:fixed;z-index:9998;left:1rem;right:1rem;bottom:1rem;max-width:760px;margin:auto;padding:1rem 1.15rem;background:var(--p900,#1A0D3B);color:var(--white,#fff);border:1px solid var(--gold,#C9A84C);border-radius:12px;box-shadow:0 8px 30px #1a0d3b44;font:400 14px/1.5 var(--ff-u,Arial,sans-serif);display:flex;align-items:center;justify-content:space-between;gap:1rem;pointer-events:none}#da-consent[hidden]{display:none}#da-consent p{margin:0;flex:1}#da-consent-actions{pointer-events:auto}#da-consent button{font:600 13px var(--ff-u,Arial,sans-serif);border:1px solid var(--gold,#C9A84C);border-radius:6px;padding:.55rem .8rem;cursor:pointer}#da-consent-accept{background:var(--gold,#C9A84C);color:var(--p900,#1A0D3B)}#da-consent-decline{background:transparent;color:var(--white,#fff)}#da-consent a{color:inherit}@media(max-width:480px){#da-consent{left:.5rem;right:.5rem;bottom:.5rem;align-items:stretch;flex-direction:column;gap:.65rem}#da-consent-actions{display:flex;gap:.5rem}#da-consent-actions button{flex:1}}';
    document.head.appendChild(style);
    var footer = document.querySelector('footer');
    if (!footer) {
      footer = document.createElement('footer');
      footer.style.cssText = 'position:fixed;right:1rem;bottom:.35rem;z-index:9997;font:12px var(--ff-u,Arial,sans-serif);color:inherit';
      document.body.appendChild(footer);
    }
    if (footer && !footer.querySelector('[data-cookie-settings]')) {
      var link = document.createElement('a');
      link.href = '#cookie-settings';
      link.textContent = 'Cookie settings';
      link.setAttribute('data-cookie-settings', '');
      link.style.cssText = 'display:inline-block;margin:.5rem;color:inherit;text-decoration:underline';
      link.addEventListener('click', function (event) {
        event.preventDefault();
        banner.hidden = false;
        accept.focus();
      });
      footer.appendChild(link);
    }
    var banner = document.createElement('section');
    banner.id = 'da-consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Analytics cookie settings');
    banner.setAttribute('aria-live', 'polite');
    banner.hidden = true;
    banner.innerHTML = '<p>We use analytics cookies to improve this site.</p><div id="da-consent-actions"><button type="button" id="da-consent-accept">Accept</button><button type="button" id="da-consent-decline">Decline</button></div>';
    document.body.appendChild(banner);
    var accept = banner.querySelector('#da-consent-accept');
    var decline = banner.querySelector('#da-consent-decline');
    function choose(value) {
      choice = value;
      try { window.localStorage.setItem(key, value); } catch (error) {}
      applyConsent(value, true);
      banner.hidden = true;
    }
    accept.addEventListener('click', function () { choose('accept'); });
    decline.addEventListener('click', function () { choose('decline'); });
    function revealWhenReady() {
      var overlay = document.getElementById('disclaimer-overlay');
      if (!overlay || overlay.classList.contains('hidden')) {
        if (choice !== 'accept' && choice !== 'decline') banner.hidden = false;
        return;
      }
      var observer = new MutationObserver(function () {
        if (overlay.classList.contains('hidden')) {
          observer.disconnect();
          if (choice !== 'accept' && choice !== 'decline') banner.hidden = false;
        }
      });
      observer.observe(overlay, { attributes: true, attributeFilter: ['class'] });
    }
    revealWhenReady();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
}());
