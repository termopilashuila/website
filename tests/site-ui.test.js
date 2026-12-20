const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const puppeteer = require('puppeteer-core');

const siteRoot = path.resolve(__dirname, '../_site');
const mime = {
  '.css': 'text/css', '.html': 'text/html', '.js': 'application/javascript',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.avif': 'image/avif', '.woff2': 'font/woff2', '.ico': 'image/x-icon',
};
let server;
let browser;
let baseUrl;

function chromePath() {
  const candidates = [
    process.env.CHROME_PATH,
    process.env.PUPPETEER_EXECUTABLE_PATH,
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/snap/bin/chromium',
  ];
  const executable = candidates.find((candidate) => candidate && fs.existsSync(candidate));
  assert.ok(executable, 'Install Chrome/Chromium or set CHROME_PATH for browser tests');
  return executable;
}

async function openPage(route, viewport = { width: 1280, height: 800 }) {
  const page = await browser.newPage();
  await page.setViewport(viewport);
  await page.setBypassServiceWorker(true);
  await page.setRequestInterception(true);
  page.on('request', (request) => {
    const url = request.url();
    if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) {
      request.continue();
    } else {
      request.abort(); // Analytics, booking, forms, and other external services stay untouched.
    }
  });
  const response = await page.goto(`${baseUrl}${route}`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  assert.equal(response.status(), 200, route);
  return page;
}

test.before(async () => {
  assert.ok(fs.existsSync(path.join(siteRoot, 'index.html')), 'Run npm run build:site first');
  server = http.createServer((request, response) => {
    let pathname;
    try { pathname = decodeURIComponent(new URL(request.url, 'http://localhost').pathname); }
    catch { response.writeHead(400).end(); return; }
    const absolute = path.resolve(siteRoot, `.${pathname === '/' ? '/index.html' : pathname}`);
    if (!absolute.startsWith(`${siteRoot}${path.sep}`)) { response.writeHead(403).end(); return; }
    fs.stat(absolute, (error, stat) => {
      if (error || !stat.isFile()) { response.writeHead(404).end(); return; }
      response.writeHead(200, { 'Content-Type': mime[path.extname(absolute)] || 'application/octet-stream' });
      fs.createReadStream(absolute).pipe(response);
    });
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  // Resolve a production hostname to the local fixture, so consent tests cover
  // the production guard without contacting any external service.
  baseUrl = `http://termopilas.co:${server.address().port}`;
  browser = await puppeteer.launch({
    executablePath: chromePath(),
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--no-proxy-server',
      '--host-resolver-rules=MAP termopilas.co 127.0.0.1'],
  });
});

test.after(async () => {
  if (browser) await browser.close();
  if (server) await new Promise((resolve) => server.close(resolve));
});

test('analytics and Meta load only after cookie consent, and the choice persists', async () => {
  const page = await openPage('/');
  const trackerRequests = [];
  page.on('request', (request) => {
    if (/googletagmanager\.com\/gtag\/js|connect\.facebook\.net\/en_US\/fbevents\.js|facebook\.com\/tr\?/.test(request.url())) {
      trackerRequests.push(request.url());
    }
  });
  try {
    await page.evaluate(() => localStorage.removeItem('termopilas_cookie_consent'));
    await page.reload({ waitUntil: 'load' });
    assert.equal(trackerRequests.length, 0, 'first visit must not request trackers');
    assert.ok(await page.$('.cookie-consent'), 'first visit should show the banner');
    await page.click('[data-cookie-choice="rejected"]');
    await page.reload({ waitUntil: 'load' });
    assert.equal(trackerRequests.length, 0, 'rejection must persist without tracking');
    assert.equal(await page.$('.cookie-consent'), null, 'banner should stay hidden after rejection');

    await page.evaluate(() => window.termopilasCookieConsent.openPreferences());
    await page.click('[data-cookie-choice="accepted"]');
    await page.waitForFunction(() => window.termopilasCookieConsent.getChoice() === 'accepted');
    assert.ok(trackerRequests.some((url) => url.includes('googletagmanager.com/gtag/js')), 'GA4 should load after acceptance');
    assert.ok(trackerRequests.some((url) => url.includes('connect.facebook.net/en_US/fbevents.js')), 'Meta should load after acceptance');
    await page.reload({ waitUntil: 'load' });
    assert.equal(await page.$('.cookie-consent'), null, 'acceptance should persist');
    const requestsBeforeRevocation = trackerRequests.length;
    await page.evaluate(() => { document.cookie = '_ga=example; Path=/'; document.cookie = '_fbp=example; Path=/'; });
    await page.evaluate(() => window.termopilasCookieConsent.openPreferences());
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'load' }),
      page.click('[data-cookie-choice="rejected"]'),
    ]);
    assert.equal(trackerRequests.length, requestsBeforeRevocation, 'revocation must stop tracking on reload');
    assert.equal(await page.evaluate(() => window.termopilasCookieConsent.getChoice()), 'rejected');
    assert.equal(await page.evaluate(() => document.cookie.includes('_ga=') || document.cookie.includes('_fbp=')), false, 'revocation should clear first-party tracking cookies');
  } finally {
    await page.evaluate(() => localStorage.removeItem('termopilas_cookie_consent'));
    await page.close();
  }
});

test('consent loader respects pages that only use GA4 or Meta', async () => {
  for (const [disabled, expected, excluded] of [
    ['meta', 'googletagmanager.com/gtag/js', 'connect.facebook.net/en_US/fbevents.js'],
    ['ga', 'connect.facebook.net/en_US/fbevents.js', 'googletagmanager.com/gtag/js'],
  ]) {
    const page = await openPage('/offline.html');
    try {
      const scripts = await page.evaluate(async (provider) => {
        localStorage.setItem('termopilas_cookie_consent', 'accepted');
        const script = document.createElement('script');
        script.src = '/assets/js/consent.js';
        script.setAttribute(`data-${provider}`, 'false');
        const done = new Promise((resolve) => { script.onload = resolve; });
        document.head.appendChild(script);
        await done;
        return [...document.querySelectorAll('script[src]')].map((element) => element.src);
      }, disabled);
      assert.ok(scripts.some((url) => url.includes(expected)), `${expected} should load`);
      assert.ok(!scripts.some((url) => url.includes(excluded)), `${excluded} should stay blocked`);
    } finally {
      await page.evaluate(() => localStorage.removeItem('termopilas_cookie_consent'));
      await page.close();
    }
  }
});

test('key pages keep a hero, main content and contact footer on desktop and mobile', async () => {
  for (const viewport of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    for (const route of ['/', '/alojamiento.html', '/tour.html', '/salon.html']) {
      const page = await openPage(route, viewport);
      try {
        const result = await page.evaluate(() => ({
          heading: document.querySelector('header h1')?.textContent.trim(),
          main: Boolean(document.querySelector('main')),
          footer: Boolean(document.querySelector('footer a[href^="mailto:"]')),
          overflow: document.documentElement.scrollWidth - window.innerWidth,
        }));
        assert.ok(result.heading, `${route}: missing hero heading`);
        assert.ok(result.main, `${route}: missing main content`);
        assert.ok(result.footer, `${route}: missing contact footer`);
        assert.ok(result.overflow <= 2, `${route} at ${viewport.width}px: ${result.overflow}px horizontal overflow`);
      } finally { await page.close(); }
    }
  }
});

test('mobile menu opens and closes with its accessibility state', async () => {
  const page = await openPage('/alojamiento.html', { width: 390, height: 844 });
  try {
    await page.click('.nav-toggle');
    assert.equal(await page.$eval('.nav-toggle', (element) => element.getAttribute('aria-expanded')), 'true');
    assert.equal(await page.$eval('.nav-menu', (element) => element.classList.contains('active')), true);
    await page.evaluate(() => document.body.click());
    assert.equal(await page.$eval('.nav-toggle', (element) => element.getAttribute('aria-expanded')), 'false');
    assert.equal(await page.$eval('.nav-menu', (element) => element.classList.contains('active')), false);
  } finally { await page.close(); }
});

test('room filters, carousel and booking links remain usable', async () => {
  const page = await openPage('/alojamiento.html');
  try {
    const total = await page.$$eval('.room-card', (cards) => cards.length);
    assert.ok(total > 1, 'Expected multiple rooms');
    await page.click('.filter-button[data-filter="luxury"]');
    const filtered = await page.$$eval('.room-card', (cards) => cards.filter((card) => getComputedStyle(card).display !== 'none').map((card) => card.dataset.category));
    assert.ok(filtered.length > 0 && filtered.length < total);
    assert.ok(filtered.every((category) => category.includes('luxury')));
    await page.click('.filter-button[data-filter="all"]');
    assert.equal(await page.$$eval('.room-card', (cards) => cards.filter((card) => getComputedStyle(card).display !== 'none').length), total);

    const before = await page.$eval('.room-card .carousel-image.active', (image) => image.getAttribute('src'));
    await page.click('.room-card .carousel-button.next');
    const after = await page.$eval('.room-card .carousel-image.active', (image) => image.getAttribute('src'));
    assert.notEqual(after, before, 'Next button should change the displayed room image');
    const bookingLinks = await page.$$eval('.room-card .book-button', (links) => links.map((link) => link.href));
    assert.equal(bookingLinks.length, total);
    assert.ok(bookingLinks.every((href) => href.startsWith('https://engine.lobbypms.com/')));
  } finally { await page.close(); }
});

test('carousel navigation reports one event name with direction and method', async () => {
  const page = await openPage('/alojamiento.html');
  try {
    const events = await page.evaluate(() => {
      const observed = [];
      window.gtag = (...args) => observed.push(args);
      const carousel = document.querySelector('.room-card .room-carousel');
      carousel.querySelector('.carousel-button.next').click();
      carousel.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowLeft', bubbles: true }));
      carousel.querySelectorAll('.dot')[2].click();
      const start = new Event('touchstart');
      Object.defineProperty(start, 'touches', { value: [{ clientX: 200 }] });
      carousel.dispatchEvent(start);
      const end = new Event('touchend');
      Object.defineProperty(end, 'changedTouches', { value: [{ clientX: 100 }] });
      carousel.dispatchEvent(end);
      return observed;
    });
    assert.equal(events.length, 4);
    assert.ok(events.every((event) => event[1] === 'alojamiento_carousel_navigate'));
    assert.deepEqual(events.map((event) => event[2].method), ['click', 'keyboard', 'dot', 'swipe']);
    assert.deepEqual(events.map((event) => event[2].direction), ['next', 'previous', 'next', 'next']);
    assert.ok(events.every((event) => event[2].room_name));
  } finally { await page.close(); }
});

test('booking CTA reports intent without reporting a completed sale', async () => {
  const page = await openPage('/alojamiento.html');
  try {
    const events = await page.evaluate(() => {
      const observed = [];
      window.gtag = (...args) => observed.push(args);
      document.addEventListener('click', (event) => event.preventDefault(), true);
      document.querySelector('.room-card .book-button').click();
      return observed;
    });
    assert.equal(events.filter((event) => event[1] === 'booking_engine_open').length, 1);
    assert.ok(events.every((event) => event[1] !== 'purchase' && event[1] !== 'generate_lead'));
  } finally { await page.close(); }
});

test('guide arrival and booking intent are attributed after cookie consent', async () => {
  const page = await openPage('/alojamiento.html?ref=restaurantes_rivera');
  try {
    const before = await page.evaluate(() => (window.dataLayer || []).filter((item) => item[1] === 'blog_guide_arrival').length);
    assert.equal(before, 0, 'arrival must wait for analytics consent');
    await page.click('[data-cookie-choice="accepted"]');
    const events = await page.evaluate(() => {
      document.addEventListener('click', (event) => event.preventDefault(), true);
      document.querySelector('.room-card .book-button').click();
      return [...window.dataLayer].map((item) => [...item]);
    });
    const arrivals = events.filter((event) => event[1] === 'blog_guide_arrival');
    const bookings = events.filter((event) => event[1] === 'booking_engine_open');
    assert.equal(arrivals.length, 1);
    assert.equal(arrivals[0][2].destination, 'alojamiento');
    assert.equal(bookings.length, 1);
    assert.equal(bookings[0][2].article_slug, 'lugares-para-comer-rivera');
  } finally { await page.close(); }
});

test('guest notices stay after the room list', async () => {
  const page = await openPage('/alojamiento.html');
  try {
    const order = await page.evaluate(() => {
      const rooms = document.querySelector('.rooms-grid');
      const details = document.querySelector('.accommodation-details');
      const blog = document.querySelector('.blog-posts');
      return {
        afterRooms: Boolean(rooms && details && (rooms.compareDocumentPosition(details) & Node.DOCUMENT_POSITION_FOLLOWING)),
        beforeBlog: Boolean(details && blog && (details.compareDocumentPosition(blog) & Node.DOCUMENT_POSITION_FOLLOWING)),
        food: details?.textContent.includes('Alimentación:'),
        checkin: details?.textContent.includes('Check-in nocturno:'),
      };
    });
    assert.deepEqual(order, { afterRooms: true, beforeBlog: true, food: true, checkin: true });
  } finally { await page.close(); }
});

test('tour booking contact remains available for groups', async () => {
  const page = await openPage('/tour.html');
  try {
    const booking = await page.$eval('#reserva .cta-button', (link) => ({
      href: link.getAttribute('href'),
      visible: getComputedStyle(link).display !== 'none',
    }));
    assert.ok(booking.visible);
    const url = new URL(booking.href, baseUrl);
    assert.equal(url.pathname, '/whatsapp.html');
    assert.equal(url.searchParams.get('utm_campaign'), 'tour');
    assert.match(url.searchParams.get('text'), /10 o más personas/);
  } finally { await page.close(); }
});

test('event quote buttons select the matching form and show its fields', async () => {
  const page = await openPage('/salon.html');
  try {
    await page.click('.quote-button[data-event-type="bodas"]');
    assert.equal(await page.$eval('#tipo_evento', (select) => select.value), 'Boda');
    assert.ok(await page.$eval('#dynamic-fields', (fields) => fields.querySelectorAll('input, select, textarea').length > 0));
    assert.equal(await page.$eval('#unified-event-form', (form) => form.checkValidity()), false);
  } finally { await page.close(); }
});

test('discount popup validates email and confirms a mocked successful response', async () => {
  const page = await openPage('/');
  try {
    await page.evaluate(() => window.discountPopupHandler.show());
    assert.equal(await page.$eval('#discount-popup', (popup) => getComputedStyle(popup).display), 'flex');
    await page.evaluate(() => {
      document.querySelector('#discount-popup-email').value = 'invalid';
      document.querySelector('#discount-popup-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    assert.equal(await page.$eval('#discount-popup-error', (error) => getComputedStyle(error).display), 'block');
    await page.evaluate(() => {
      window.fetch = async () => ({ ok: true, status: 200, statusText: 'OK', text: async () => '{"result":"success"}' });
      document.querySelector('#discount-popup-email').value = 'guest@example.com';
      document.querySelector('#discount-popup-form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    await page.waitForFunction(() => getComputedStyle(document.querySelector('#discount-popup-success')).display === 'block');
    await page.click('#discount-popup-close');
    assert.equal(await page.$eval('#discount-popup', (popup) => getComputedStyle(popup).display), 'none');
  } finally { await page.close(); }
});
