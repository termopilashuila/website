const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const code = fs.readFileSync(`${__dirname}/../assets/js/consent.js`, 'utf8');
function run(host = 'termopilas.co', choice = 'accepted') {
  const scripts = [];
  const context = {
    location: { hostname: host }, Event: class { constructor(type) { this.type = type; } },
    localStorage: { getItem: () => choice },
    dispatchEvent() {},
    document: {
      currentScript: { getAttribute: name => name === 'data-meta' ? 'false' : null },
      head: { appendChild: node => scripts.push(node) },
      createElement: () => ({}),
      readyState: 'loading', addEventListener() {},
    },
  };
  context.window = context;
  vm.runInNewContext(code, context);
  return { context, scripts };
}
test('consented production loads GA and the journey companion exactly once, with shared cookie domain', () => {
  const { context, scripts } = run();
  assert.equal(scripts.length, 2);
  assert(scripts[0].src.startsWith('https://www.googletagmanager.com/'));
  assert.equal(scripts[1].src, 'https://termopilas.co/assets/js/store-journey.js?v=1');
  const config = context.dataLayer.find(e => e[0] === 'config');
  assert.equal(config[2].cookie_domain, 'termopilas.co');
  assert.equal(context.termopilasCookieConsent.getChoice(), 'accepted');
});
test('local previews, rejection and missing consent load neither GA nor journey', () => {
  for (const [host, choice] of [['localhost', 'accepted'], ['127.0.0.1', 'accepted'], ['termopilas.co.attacker.test', 'accepted'], ['termopilas.co', 'rejected'], ['termopilas.co', null]]) {
    assert.equal(run(host, choice).scripts.length, 0);
  }
});
test('events and blog can use the consent loader without adding a Meta pixel', () => {
  for (const host of ['eventos.termopilas.co', 'blog.termopilas.co']) {
    const { scripts } = run(host);
    assert.equal(scripts.length, 2);
    assert(!scripts.some(s => s.src.includes('facebook')));
  }
});
