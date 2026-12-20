#!/usr/bin/env node
/**
 * Automated 100% URL Parity & Asset Integrity Verifier (`scripts/verify-url-parity.mjs`):
 * 1. Verifies every single one of the 355 baseline Docusaurus routes (`scripts/docusaurus-routes-baseline.json`)
 *    AND all 18 `/tools/...` routes + `/api/search` + `.nojekyll` exist in `out/`.
 * 2. Scans all exported `.html` files in `out/` to verify 0 double `/shareme/shareme/` prefixes,
 *    0 missing local images, and 0 broken internal `/shareme/...` links.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'out');
const BASELINE_PATH = path.join(ROOT, 'scripts', 'docusaurus-routes-baseline.json');

const TOOL_ROUTES = [
  '/tools',
  '/tools/servo-axis-calculator',
  '/tools/vd3e-homing-simulator',
  '/tools/pid-simulator',
  '/tools/analog-scaling',
  '/tools/electrical-calculator',
  '/tools/voltage-drop',
  '/tools/resistor-calculator',
  '/tools/cable-cutting',
  '/tools/wecon-modbus-map',
  '/tools/bit-word-devices-fx',
  '/tools/inverter-faults',
  '/tools/rs485-hex',
  '/tools/data-conversion',
  '/tools/qr-generator',
  '/tools/qr-scanner',
  '/tools/hmi-intro',
  '/tools/inverter-intro',
];

const routeCache = new Map();

function routeExistsInOut(route) {
  if (routeCache.has(route)) return routeCache.get(route);
  let exists = false;
  if (route === '/') {
    exists = fs.existsSync(path.join(OUT_DIR, 'index.html'));
  } else {
    const clean = decodeURIComponent(route).replace(/^\/+|\/+$/g, '');
    const directFile = path.join(OUT_DIR, clean);
    if (fs.existsSync(directFile) && fs.statSync(directFile).isFile()) {
      exists = true;
    } else {
      const htmlFile = path.join(OUT_DIR, `${clean}.html`);
      const indexHtmlFile = path.join(OUT_DIR, clean, 'index.html');
      if (fs.existsSync(directFile) && fs.statSync(directFile).isDirectory()) {
        exists = fs.existsSync(indexHtmlFile);
      } else {
        exists = fs.existsSync(htmlFile) || fs.existsSync(indexHtmlFile);
      }
    }
  }
  routeCache.set(route, exists);
  return exists;
}

function collectHtmlFiles(dir, list = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectHtmlFiles(full, list);
    } else if (entry.name.endsWith('.html')) {
      list.push(full);
    }
  }
  return list;
}

function main() {
  if (!fs.existsSync(OUT_DIR)) {
    console.error('Error: out/ directory not found. Run `npm run build` first.');
    process.exit(1);
  }

  if (!fs.existsSync(path.join(OUT_DIR, '.nojekyll'))) {
    console.error('❌ FAILED: out/.nojekyll is missing!');
    process.exit(1);
  }

  const baseline = JSON.parse(fs.readFileSync(BASELINE_PATH, 'utf8'));
  const allRequired = [...new Set([...baseline.routes, ...TOOL_ROUTES, '/api/search'])];

  const missing = [];
  for (const r of allRequired) {
    if (!routeExistsInOut(r)) {
      missing.push(r);
    }
  }

  console.log('=== 1. URL Parity Audit ===');
  console.log(
    `Checked ${allRequired.length} required routes (${baseline.routes.length} baseline + ${TOOL_ROUTES.length} tools + /api/search).`,
  );
  if (missing.length > 0) {
    console.error(`❌ FAILED: ${missing.length} routes missing in out/:`);
    for (const m of missing.slice(0, 50)) console.error(`   - ${m}`);
    process.exit(1);
  }
  console.log('✅ 100% PASS! Zero missing routes in out/!');

  console.log('=== 2. Exported HTML Link & Asset Audit ===');
  const htmlFiles = collectHtmlFiles(OUT_DIR);
  let doubleBaseCount = 0;
  const missingAssets = new Set();
  const brokenLinks = new Set();

  for (const file of htmlFiles) {
    const html = fs.readFileSync(file, 'utf8');
    const relHtml = path.relative(OUT_DIR, file);

    if (html.includes('/shareme/shareme/')) {
      doubleBaseCount++;
    }

    const imgRegex = /<img\b[^>]+?\bsrc="(\/shareme\/[^"?#]+)"/g;
    let m;
    while ((m = imgRegex.exec(html)) !== null) {
      const relAsset = decodeURIComponent(m[1].replace(/^\/shareme\//, ''));
      if (!fs.existsSync(path.join(OUT_DIR, relAsset))) {
        missingAssets.add(`${m[1]} (referenced in ${relHtml})`);
      }
    }

    const hrefRegex = /<a\b[^>]+?\bhref="(\/shareme(?:\/[^"?#]*)?)"/g;
    while ((m = hrefRegex.exec(html)) !== null) {
      const routePath = m[1].replace(/^\/shareme/, '') || '/';
      if (!routeExistsInOut(routePath)) {
        brokenLinks.add(`${m[1]} (referenced in ${relHtml})`);
      }
    }
  }

  console.log(
    `Scanned ${htmlFiles.length} HTML files -> Double /shareme/shareme/: ${doubleBaseCount}, Missing local images: ${missingAssets.size}, Broken internal links: ${brokenLinks.size}`,
  );

  if (missingAssets.size > 0) {
    console.warn('Missing local images:', [...missingAssets].slice(0, 20));
  }
  if (brokenLinks.size > 0) {
    console.warn('Broken internal links:', [...brokenLinks].slice(0, 20));
  }

  if (doubleBaseCount > 0 || missingAssets.size > 0 || brokenLinks.size > 0) {
    process.exit(1);
  }

  console.log('✅ 100% PASS! Zero broken internal links or missing local images across all HTML pages!');
}

main();
