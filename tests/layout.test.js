const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../src/ts/components/layout.ts'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 },
}).outputText;
const layoutModule = { exports: {} };
vm.runInNewContext(compiled, {
  module: layoutModule,
  exports: layoutModule.exports,
  require: (id) => { throw new Error(`Unexpected runtime import: ${id}`); },
  encodeURIComponent,
  JSON,
}, { filename: 'layout.ts' });
const layout = layoutModule.exports;

test('home and section pages activate the correct navigation link', () => {
  for (const [pathname, href] of [
    ['/', '/'],
    ['/alojamiento.html', '/alojamiento.html#main-content'],
    ['/trabajo/cocinero.html', '/trabajo.html#main-content'],
    ['/eventos/parrillada/', '/salon.html#main-content'],
  ]) {
    const active = layout.resolveHeaderConfig(pathname).navItems.filter((item) => item.isActive);
    assert.deepEqual(active.map((item) => item.href), [href], pathname);
  }
  assert.equal(layout.resolveHeaderConfig('/blog/post.html'), null);
  assert.equal(layout.resolveHeaderConfig('/404.html'), null);
});

test('page configuration is isolated between renders', () => {
  const first = layout.resolveHeaderConfig('/tour.html');
  first.heroContent.title = 'Changed by a caller';
  first.navItems[0].text = 'Changed by a caller';
  const second = layout.resolveHeaderConfig('/tour.html');
  assert.notEqual(second.heroContent.title, first.heroContent.title);
  assert.notEqual(second.navItems[0].text, first.navItems[0].text);
});

test('shared header retains a navigable mobile menu and page CTA', () => {
  const config = layout.resolveHeaderConfig('/alojamiento.html');
  const nav = layout.renderNavbar(config);
  const hero = layout.renderHeroContent(config);
  assert.match(nav, /<nav[^>]+aria-label="Navegación principal"/);
  assert.match(nav, /<button[^>]+aria-expanded="false"[^>]+aria-controls="nav-menu"/);
  assert.match(nav, /<ul[^>]+id="nav-menu"/);
  assert.match(hero, /<h1>Alojamiento<\/h1>/);
  assert.match(hero, /href="#main-content"/);
});

test('hero image has a fallback before modern formats', () => {
  const values = layout.heroBackgroundImages('/assets/images/alojamiento/header.png');
  assert.match(values[0], /^url\('/);
  assert.match(values[1], /image-set\(/);
  assert.match(values[1], /image\/avif/);
  assert.match(values[1], /image\/webp/);
  assert.deepEqual(Array.from(layout.heroBackgroundImages('/other/photo.png')), ["url('/other/photo.png')"]);
});

test('footer contact links retain page-specific WhatsApp context', () => {
  const footer = layout.resolveFooterConfig('/alojamiento.html');
  const phoneUrl = new URL(footer.whatsappPhoneUrl, 'https://termopilas.co');
  assert.equal(phoneUrl.pathname, '/whatsapp.html');
  assert.equal(phoneUrl.searchParams.get('utm_campaign'), 'alojamiento');
  assert.match(phoneUrl.searchParams.get('text'), /Alojamiento/);
  const html = layout.renderFooter(footer);
  assert.ok(html.includes(footer.whatsappPhoneUrl));
  assert.match(html, /href="mailto:[^"]+"/);
});
