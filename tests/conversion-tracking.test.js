const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const source = fs.readFileSync(path.join(__dirname, '../src/ts/utils/conversionTracking.ts'), 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2019 },
}).outputText;
const moduleObject = { exports: {} };
vm.runInNewContext(compiled, { module: moduleObject, exports: moduleObject.exports, URL });
const { classifyConversionLink } = moduleObject.exports;

test('booking, WhatsApp and events links have stable distinct event names', () => {
  assert.deepEqual({ ...classifyConversionLink('https://engine.lobbypms.com/finca-termopilas', '/alojamiento.html') }, {
    eventName: 'booking_engine_open', productArea: 'alojamiento', destinationHost: 'engine.lobbypms.com',
  });
  assert.equal(classifyConversionLink('/whatsapp.html?utm_campaign=tour', '/tour.html').eventName, 'whatsapp_link_open');
  assert.equal(classifyConversionLink('https://eventos.termopilas.co/events/1', '/tour.html').eventName, 'events_platform_open');
  assert.equal(classifyConversionLink('https://example.com/', '/tour.html'), null);
});
