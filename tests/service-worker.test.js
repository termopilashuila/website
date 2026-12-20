const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
function worker() {
  const handlers = {};
  const calls = [];
  const response = { status: 200, type: 'basic', clone() { return this; } };
  const context = {
    URL,
    self: { location: { origin: 'https://termopilas.co' }, addEventListener: (name, fn) => { handlers[name] = fn; } },
    caches: {
      match: async () => { calls.push('cache'); return undefined; },
      open: async () => ({ put: async () => {} }),
    },
    fetch: async () => { calls.push('fetch'); return response; },
  };
  vm.runInNewContext(fs.readFileSync(`${__dirname}/../service-worker.js`, 'utf8'), context);
  return { handlers, calls, response };
}
test('third-party collection and POST requests bypass the service worker completely', () => {
  for (const [url, method] of [
    ['https://www.google-analytics.com/g/collect', 'POST'],
    ['https://region1.google-analytics.com/g/collect', 'GET'],
    ['https://www.googletagmanager.com/gtag/js?id=G-2406CNRCX9', 'GET'],
    ['https://termopilas.co/form', 'POST'],
    ['https://eventos.termopilas.co/api/orders', 'POST'],
  ]) {
    const w = worker();
    let intercepted = false;
    w.handlers.fetch({ request: { url, method, mode: 'cors' }, respondWith() { intercepted = true; } });
    assert.equal(intercepted, false, `${method} ${url}`);
    assert.equal(w.calls.length, 0);
  }
});
test('same-origin static GET requests retain cache/network behavior', async () => {
  const w = worker();
  let response;
  w.handlers.fetch({ request: { url: 'https://termopilas.co/styles/main.css', method: 'GET', mode: 'cors' }, respondWith(promise) { response = promise; } });
  assert.equal(await response, w.response);
  assert.deepEqual(w.calls, ['cache', 'fetch']);
});
test('same-origin navigation retains network-first behavior', async () => {
  const w = worker();
  let response;
  w.handlers.fetch({ request: { url: 'https://termopilas.co/tour.html', method: 'GET', mode: 'navigate' }, respondWith(promise) { response = promise; } });
  assert.equal(await response, w.response);
  assert.equal(w.calls[0], 'fetch');
});
