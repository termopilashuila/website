#!/usr/bin/env node
/** Keep the consent controller's Meta Pixel ID in sync with site-config.json. */
const fs = require('fs');
const path = require('path');

const config = require('./site-config.json');
if (!/^\d+$/.test(config.fbPixelId)) throw new Error('Invalid fbPixelId in site-config.json');
const file = path.join(__dirname, '../assets/js/consent.js');
const source = fs.readFileSync(file, 'utf8');
const pattern = /var metaId = '\d+';/g;
if ([...source.matchAll(pattern)].length !== 1) throw new Error('Missing Meta Pixel ID in consent.js');
fs.writeFileSync(file, source.replace(pattern, `var metaId = '${config.fbPixelId}';`));
console.log('Meta Pixel ID updated in consent.js');
