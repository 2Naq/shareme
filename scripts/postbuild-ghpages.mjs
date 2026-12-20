#!/usr/bin/env node
/**
 * Post-build Enhancer for GitHub Pages (`out/`):
 * 1. Ensures `out/.nojekyll` exists so GitHub Pages serves `/_next/` assets without 404.
 * 2. Mirrors `out/<path>.html` -> `out/<path>/index.html` whenever `out/<path>/` directory also exists!
 *    Why: With `trailingSlash: false`, routes like `/plc/wecon` (which is BOTH a page `wecon/index.mdx`
 *    AND a parent folder `wecon/04-program-flow.mdx`) emit `out/plc/wecon.html` + `out/plc/wecon/`.
 *    On GitHub Pages static hosting, navigating to `/shareme/plc/wecon` or `/shareme/plc/wecon/`
 *    when a directory `plc/wecon/` exists looks for `plc/wecon/index.html`! Copying `<path>.html`
 *    to `<path>/index.html` guarantees 200 OK for BOTH `/shareme/plc/wecon` and `/shareme/plc/wecon/`!
 * 3. Injects the current build timestamp into `out/sw.js` (`__BUILD_TIMESTAMP__`) so PWA caches auto-refresh on deploy.
 */

import fs from 'node:fs';
import path from 'node:path';

const OUT_DIR = path.join(process.cwd(), 'out');

function mirrorDualFileFolderRoutes(dir) {
  let mirrored = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const siblingHtml = `${fullPath}.html`;
      const targetIndex = path.join(fullPath, 'index.html');
      if (fs.existsSync(siblingHtml) && !fs.existsSync(targetIndex)) {
        fs.copyFileSync(siblingHtml, targetIndex);
        mirrored++;
      }
      mirrored += mirrorDualFileFolderRoutes(fullPath);
    }
  }
  return mirrored;
}

function main() {
  if (!fs.existsSync(OUT_DIR)) {
    console.error('Error: out/ directory does not exist. Run `next build` first.');
    process.exit(1);
  }

  // 1. Ensure `.nojekyll`
  fs.writeFileSync(path.join(OUT_DIR, '.nojekyll'), '');

  // 2. Mirror `<dir>.html` -> `<dir>/index.html` for dual folder+page routes
  const mirroredCount = mirrorDualFileFolderRoutes(OUT_DIR);

  // 3. Inject build version timestamp into `out/sw.js`
  const swPath = path.join(OUT_DIR, 'sw.js');
  if (fs.existsSync(swPath)) {
    const buildId = new Date().toISOString().replace(/[-:T.Z]/g, '').slice(0, 14);
    let swContent = fs.readFileSync(swPath, 'utf8');
    swContent = swContent.replace(/__SHAREME_BUILD_ID__/g, buildId);
    fs.writeFileSync(swPath, swContent, 'utf8');
  }

  console.log(`[postbuild-ghpages] out/.nojekyll ready, mirrored ${mirroredCount} dual folder/page index.html files, stamped sw.js.`);
}

main();
