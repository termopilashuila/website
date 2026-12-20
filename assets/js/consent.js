(function () {
  'use strict';

  var key = 'termopilas_cookie_consent';
  // Production hosts only: local previews must not contaminate GA4 or Meta.
  if (['termopilas.co', 'www.termopilas.co', 'blog.termopilas.co', 'eventos.termopilas.co', 'tienda.termopilas.co'].indexOf(location.hostname) === -1) return;

  var gaId = 'G-2406CNRCX9';
  var metaId = '760911966545667';
  var scriptTag = document.currentScript;
  var gaEnabled = !scriptTag || scriptTag.getAttribute('data-ga') !== 'false';
  var metaEnabled = !scriptTag || scriptTag.getAttribute('data-meta') !== 'false';
  var choice;
  var loaded = false;
  var banner;

  try { choice = localStorage.getItem(key); } catch (_) { choice = null; }
  if (choice !== 'accepted' && choice !== 'rejected') choice = null;

  // Keep existing page event calls harmless until visitors opt in.
  window.gtag = function () {};
  window.fbq = function () {};

  function loadTrackers() {
    if (loaded) return;
    loaded = true;

    if (gaEnabled) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', gaId, { cookie_domain: 'termopilas.co' });
      var ga = document.createElement('script');
      ga.async = true;
      ga.src = 'https://www.googletagmanager.com/gtag/js?id=' + gaId;
      document.head.appendChild(ga);
      var journey = document.createElement('script');
      journey.src = 'https://termopilas.co/assets/js/store-journey.js?v=1';
      journey.defer = true;
      document.head.appendChild(journey);
      window.dispatchEvent(new Event('termopilas:analytics-ready'));
    }

    if (metaEnabled) {
      var fbq = function () { fbq.callMethod ? fbq.callMethod.apply(fbq, arguments) : fbq.queue.push(arguments); };
      fbq.queue = [];
      fbq.loaded = true;
      fbq.version = '2.0';
      window.fbq = fbq;
      window._fbq = fbq;
      fbq('init', metaId);
      fbq('track', 'PageView');
      var meta = document.createElement('script');
      meta.async = true;
      meta.src = 'https://connect.facebook.net/en_US/fbevents.js';
      document.head.appendChild(meta);
    }
  }

  function clearTrackingCookies() {
    document.cookie.split(';').forEach(function (item) {
      var name = item.split('=')[0].trim();
      if (name !== '_fbp' && name !== '_fbc' && name !== '_ga' && name.indexOf('_ga_') !== 0) return;
      document.cookie = name + '=; Max-Age=0; Path=/';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=.termopilas.co';
    });
  }

  function showBanner() {
    if (!document.body || banner) return;
    banner = document.createElement('div');
    banner.className = 'cookie-consent';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', 'Preferencias de cookies');
    banner.innerHTML = '<div class="cookie-consent__content"><p><strong>Tu privacidad importa.</strong> Usamos cookies de análisis y publicidad solo si las aceptas. Puedes usar el sitio sin ellas. <a href="/privacidad.html">Política de privacidad</a>.</p><div class="cookie-consent__actions"><button type="button" data-cookie-choice="rejected">Rechazar</button><button type="button" data-cookie-choice="accepted">Aceptar</button></div></div>';
    banner.addEventListener('click', function (event) {
      var button = event.target.closest('[data-cookie-choice]');
      if (!button) return;
      var next = button.getAttribute('data-cookie-choice');
      var wasLoaded = loaded;
      choice = next;
      try { localStorage.setItem(key, next); } catch (_) {}
      banner.remove();
      banner = null;
      if (next === 'accepted') loadTrackers();
      if (next === 'rejected') {
        clearTrackingCookies();
        if (wasLoaded) location.reload();
      }
    });
    document.body.appendChild(banner);
  }

  window.termopilasCookieConsent = {
    openPreferences: showBanner,
    getChoice: function () { return choice; }
  };

  if (choice === 'accepted') loadTrackers();
  else if (!choice) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', showBanner);
    else showBanner();
  }
})();
