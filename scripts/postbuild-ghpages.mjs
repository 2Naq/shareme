#!/usr/bin/env node
/**
 * Post-build Enhancer for GitHub Pages (`out/`):
 * 1. Ensures `out/.nojekyll` exists so GitHub Pages serves `/_next/` assets without 404.
 * 2. Mirrors `out/<path>.html` -> `out/<path>/index.html` whenever `out/<path>/` directory also exists.
 * 3. Syncs `public/version.json` -> `out/version.json` and stamps `out/sw.js` (`__SHAREME_BUILD_ID__`)
 *    with `version_name` so PWA cache and version badge always match 1:1.
 */

import fs from "node:fs";
import path from "node:path";
import { updateAppVersion } from "./bump-version.mjs";

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, "out");

function mirrorDualFileFolderRoutes(dir) {
  let mirrored = 0;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      const siblingHtml = `${fullPath}.html`;
      const targetIndex = path.join(fullPath, "index.html");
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
    console.error(
      "Error: out/ directory does not exist. Run `next build` first.",
    );
    process.exit(1);
  }

  // 1. Ensure `.nojekyll`
  fs.writeFileSync(path.join(OUT_DIR, ".nojekyll"), "");

  // 2. Mirror `<dir>.html` -> `<dir>/index.html` for dual folder+page routes
  const mirroredCount = mirrorDualFileFolderRoutes(OUT_DIR);

  // 3. Read `public/version.json` generated at the start of `next build` (so bundled
  //    `NEXT_PUBLIC_APP_VERSION_NAME`, `out/version.json`, and `out/sw.js` match 1:1:1)
  const publicVerPath = path.join(ROOT, "public", "version.json");
  const outVerPath = path.join(OUT_DIR, "version.json");
  let verInfo = null;
  if (fs.existsSync(publicVerPath)) {
    try {
      verInfo = JSON.parse(fs.readFileSync(publicVerPath, "utf8"));
    } catch {
      verInfo = null;
    }
  }
  if (!verInfo) {
    verInfo = updateAppVersion(ROOT);
  }
  if (fs.existsSync(publicVerPath)) {
    fs.copyFileSync(publicVerPath, outVerPath);
  }

  // 4. Stamp `out/sw.js` with `version_name` (or fallback timestamp)
  const swPath = path.join(OUT_DIR, "sw.js");
  if (fs.existsSync(swPath)) {
    const buildId =
      verInfo?.version_name ||
      new Date()
        .toISOString()
        .replace(/[-:T.Z]/g, "")
        .slice(0, 14);
    let swContent = fs.readFileSync(swPath, "utf8");
    swContent = swContent.replace(/__SHAREME_BUILD_ID__/g, buildId);
    fs.writeFileSync(swPath, swContent, "utf8");
  }

  console.log(
    `[postbuild-ghpages] out/.nojekyll ready, mirrored ${mirroredCount} dual folder/page index.html files, stamped sw.js (${verInfo?.version_name || "custom"}).`,
  );
}

main();
