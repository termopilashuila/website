#!/usr/bin/env node
/** Keep the consent controller's GA4 ID in sync with site-config.json. */
const fs = require('fs');
const path = require('path');

const config = require('./site-config.json');
if (!/^G-[A-Z0-9]+$/.test(config.gaId)) throw new Error('Invalid gaId in site-config.json');
const file = path.join(__dirname, '../assets/js/consent.js');
const source = fs.readFileSync(file, 'utf8');
const pattern = /var gaId = 'G-[A-Z0-9]+';/g;
if ([...source.matchAll(pattern)].length !== 1) throw new Error('Missing GA4 ID in consent.js');
fs.writeFileSync(file, source.replace(pattern, `var gaId = '${config.gaId}';`));
console.log('GA4 ID updated in consent.js');
