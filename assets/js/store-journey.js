/* Canonical source: selfhost/projects/termopilas/website/analytics/store-journey.js.
 * Copy to website/assets/js/store-journey.js when changing this contract. */
(function () {
    'use strict';
    var hosts = ['termopilas.co', 'www.termopilas.co', 'blog.termopilas.co', 'eventos.termopilas.co', 'tienda.termopilas.co'];
    if (hosts.indexOf(location.hostname) === -1 || window.termopilasStoreJourney) return;
    if (/bot|crawler|spider|meta-webindexer|headless/i.test(navigator.userAgent)) return;
    window.termopilasStoreJourney = true;

    function enabled() {
        try {
            var consent = window.termopilasCookieConsent;
            var accepted = consent ? consent.getChoice() === 'accepted'
                : localStorage.getItem('termopilas_cookie_consent') === 'accepted';
            // A no-op gtag before consent is not evidence that GA initialized.
            return accepted && typeof window.gtag === 'function' &&
                (window.dataLayer || []).some(function (entry) {
                    return entry[0] === 'config' && entry[1] === 'G-2406CNRCX9';
                });
        } catch (_) { return false; }
    }
    function publicPath(path) {
        // Never send checkout keys, order IDs, account routes, query strings or hashes.
        if (/^\/(checkout|order|my-account|wp-admin|wp-json)(\/|$)/i.test(path)) return '/private';
        return path.slice(0, 100);
    }
    function placement(link) {
        var explicit = link.getAttribute('data-store-placement');
        if (explicit && /^[a-z0-9_-]{1,40}$/.test(explicit)) return explicit;
        if (link.closest('header, nav, .navbar')) return 'navigation';
        if (link.closest('footer, .footer')) return 'footer';
        return 'content';
    }
    function click(event) {
        if (event.type === 'auxclick' && event.button !== 1) return;
        if (!enabled() || !event.target || !event.target.closest) return;
        var link = event.target.closest('a[href]');
        if (!link) return;
        var target;
        try { target = new URL(link.href, location.href); } catch (_) { return; }
        if (target.protocol !== 'https:' || target.hostname !== 'tienda.termopilas.co' || location.hostname === target.hostname) return;
        window.gtag('event', 'store_link_click', {
            origin_host: location.hostname,
            source_path: publicPath(location.pathname),
            destination_path: publicPath(target.pathname),
            link_placement: placement(link),
            transport_type: 'beacon'
        });
        // Keep navigation and the original acquisition parameters untouched.
    }
    document.addEventListener('click', click);
    document.addEventListener('auxclick', click);

    var arrivalSent = false;
    function arrival() {
        if (arrivalSent || location.hostname !== 'tienda.termopilas.co' || !enabled()) return;
        var referrerHost = '(unavailable)';
        try { if (document.referrer) referrerHost = new URL(document.referrer).hostname; } catch (_) {}
        arrivalSent = true;
        window.gtag('event', 'store_visit', {
            origin_host: hosts.indexOf(referrerHost) !== -1 ? referrerHost : '(external-or-unavailable)',
            destination_path: publicPath(location.pathname)
        });
    }
    window.addEventListener('termopilas:analytics-ready', arrival);
    arrival();
})();
