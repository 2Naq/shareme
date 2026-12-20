#!/usr/bin/env node
/**
 * Auto-Version on Save & Build (follows global skill `auto-version-on-save`).
 * - Target file: `public/version.json` (served at `/shareme/version.json`, outside `src/` to avoid watch loops)
 * - `version`:      `${baseVer}.${minuteOfDay}` (strict 4 integers 0..65535, no leading zeros)
 * - `version_name`: `${baseVer}.${YYYY}${MM}${DD}${HH}${mm}`
 * - Respects `KEEP_VERSION=1` bypass, idempotent same-minute skip, 250ms debounce watcher, and non-fatal try/catch.
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export function readAppVersion(rootDir = process.cwd()) {
  const versionPath = path.join(rootDir, "public", "version.json");
  if (fs.existsSync(versionPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(versionPath, "utf8"));
      if (parsed && (parsed.version_name || parsed.version)) {
        return parsed;
      }
    } catch {
      // Fallback to updateAppVersion below
    }
  }
  return updateAppVersion(rootDir);
}

export function updateAppVersion(rootDir = process.cwd()) {
  const versionPath = path.join(rootDir, "public", "version.json");
  const pkgPath = path.join(rootDir, "package.json");

  try {
    let existing = null;
    if (fs.existsSync(versionPath)) {
      try {
        existing = JSON.parse(fs.readFileSync(versionPath, "utf8"));
      } catch {
        existing = null;
      }
    }

    let fallbackBase = "2.0.0";
    if (fs.existsSync(pkgPath)) {
      try {
        const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));
        if (pkg.version) fallbackBase = String(pkg.version);
      } catch {
        // ignore
      }
    }

    if (process.env.KEEP_VERSION === "1") {
      if (existing && (existing.version_name || existing.version)) {
        const current = existing.version_name || existing.version;
        console.log(`[Build Version] Keeping repository version: ${current}`);
        return existing;
      }
      const preserved = {
        version: fallbackBase,
        version_name: fallbackBase,
      };
      console.log(
        `[Build Version] Keeping repository version: ${preserved.version_name}`,
      );
      return preserved;
    }

    const now = new Date();
    const pad = (n) => String(n).padStart(2, "0");
    const timestamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}`;
    const minuteOfDay = now.getHours() * 60 + now.getMinutes();

    const rawSourceVer = String(existing?.version || fallbackBase || "0.0.1");
    const parts = rawSourceVer
      .split(".")
      .map((p) => Number.parseInt(p, 10))
      .map((n) => (Number.isFinite(n) && n >= 0 ? String(n) : "0"));
    const baseVer = [parts[0] || "0", parts[1] || "0", parts[2] || "1"].join(
      ".",
    );

    const nextVersion = `${baseVer}.${minuteOfDay}`;
    const nextVersionName = `${baseVer}.${timestamp}`;

    if (
      existing &&
      existing.version === nextVersion &&
      existing.version_name === nextVersionName
    ) {
      return existing;
    }

    const nextPayload = {
      version: nextVersion,
      version_name: nextVersionName,
      updated_at: now.toISOString(),
    };

    fs.mkdirSync(path.dirname(versionPath), { recursive: true });
    fs.writeFileSync(
      versionPath,
      JSON.stringify(nextPayload, null, 2) + "\n",
      "utf8",
    );
    console.log(
      `[Build Version] Updated: ${nextVersionName} (numeric: ${nextVersion})`,
    );
    return nextPayload;
  } catch (err) {
    console.warn("[Build Version] Failed to update version:", err.message);
    return {
      version: "2.0.0.0",
      version_name: "2.0.0",
    };
  }
}

export function startDevVersionWatcher(rootDir = process.cwd()) {
  if (process.env.KEEP_VERSION === "1") return;
  if (globalThis.__sharemeVersionWatcherStarted) return;
  globalThis.__sharemeVersionWatcherStarted = true;

  const watchTargets = ["src", "content"]
    .map((dir) => path.join(rootDir, dir))
    .filter((full) => fs.existsSync(full));

  let timer = null;
  const triggerDebounced = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      updateAppVersion(rootDir);
    }, 250);
  };

  for (const target of watchTargets) {
    try {
      const watcher = fs.watch(
        target,
        { recursive: true },
        (_eventType, filename) => {
          if (!filename) return;
          const norm = String(filename).replace(/\\/g, "/");
          if (
            norm.endsWith("~") ||
            norm.endsWith(".tmp") ||
            norm.includes(".git/")
          ) {
            return;
          }
          triggerDebounced();
        },
      );
      if (typeof watcher.unref === "function") {
        watcher.unref();
      }
    } catch (err) {
      console.warn(
        `[Build Version] Could not watch ${target} for auto-version:`,
        err.message,
      );
    }
  }
}

const isDirectCli =
  process.argv[1] &&
  path.resolve(process.argv[1]) ===
    path.resolve(fileURLToPath(import.meta.url));

if (isDirectCli) {
  updateAppVersion(process.cwd());
}
