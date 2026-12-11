#!/usr/bin/env node
/**
 * Script kiểm tra cú pháp Tailwind CSS v4 chuẩn (phát hiện sớm cảnh báo `suggestCanonicalClasses`).
 * Chạy:
 *   node scripts/lint-tailwind.js
 *   node scripts/lint-tailwind.js --strict   (exit 1 nếu có cảnh báo)
 */

const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..");
const TARGET_DIRS = [
  path.join(ROOT, "apps/tools/src"),
  path.join(ROOT, "apps/docs/src"),
];
const EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx"]);
const STRICT = process.argv.includes("--strict");

const SPACING_PREFIXES = new Set([
  "w",
  "min-w",
  "max-w",
  "h",
  "min-h",
  "max-h",
  "size",
  "p",
  "px",
  "py",
  "pt",
  "pr",
  "pb",
  "pl",
  "ps",
  "pe",
  "m",
  "mx",
  "my",
  "mt",
  "mr",
  "mb",
  "ml",
  "ms",
  "me",
  "gap",
  "gap-x",
  "gap-y",
  "space-x",
  "space-y",
  "top",
  "right",
  "bottom",
  "left",
  "inset",
  "inset-x",
  "inset-y",
  "translate-x",
  "translate-y",
]);

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "dist" || entry.name === "build") {
        continue;
      }
      walkFiles(full, out);
    } else if (EXTENSIONS.has(path.extname(entry.name))) {
      out.push(full);
    }
  }
  return out;
}

/** Tách bỏ tiền tố responsive/state (sm:, hover:, dark:, ...) để kiểm tra tên utility gốc. */
function stripVariants(token) {
  let depth = 0;
  let lastColon = -1;
  for (let i = 0; i < token.length; i++) {
    const ch = token[i];
    if (ch === "[") depth++;
    else if (ch === "]") depth = Math.max(0, depth - 1);
    else if (ch === ":" && depth === 0) lastColon = i;
  }
  return lastColon >= 0
    ? { prefix: token.slice(0, lastColon + 1), core: token.slice(lastColon + 1) }
    : { prefix: "", core: token };
}

function checkToken(rawToken) {
  const { prefix, core } = stripVariants(rawToken);
  if (!core) return null;

  // 1. Utilities v3 cũ đã đổi tên ở v4
  const gradMatch = core.match(/^bg-gradient-to-(t|tr|r|br|b|bl|l|tl)$/);
  if (gradMatch) {
    return `${rawToken} → ${prefix}bg-linear-to-${gradMatch[1]}`;
  }
  if (core === "flex-shrink-0" || core === "flex-shrink") {
    return `${rawToken} → ${prefix}${core.replace("flex-", "")}`;
  }
  if (core === "flex-grow-0" || core === "flex-grow") {
    return `${rawToken} → ${prefix}${core.replace("flex-", "")}`;
  }
  if (core === "overflow-ellipsis") {
    return `${rawToken} → ${prefix}text-ellipsis`;
  }

  // 2. Opacity modifier dạng /[0.xx] hoặc /[xx%]
  const opDecMatch = core.match(/^(.+)\/\[0?\.(\d+)\]$/);
  if (opDecMatch) {
    const pct = Number(`0.${opDecMatch[2]}`) * 100;
    if (Number.isInteger(pct)) {
      return `${rawToken} → ${prefix}${opDecMatch[1]}/${pct}`;
    }
  }
  const opPctMatch = core.match(/^(.+)\/\[(\d+)%\]$/);
  if (opPctMatch) {
    return `${rawToken} → ${prefix}${opPctMatch[1]}/${opPctMatch[2]}`;
  }

  // 3. CSS variable trong ngoặc vuông: w-[--my-var] hoặc w-[var(--my-var)]
  const varMatch = core.match(/^([a-z0-9-]+)-\[(?:var\()?(--[a-zA-Z0-9_-]+)\)?\]$/);
  if (varMatch) {
    return `${rawToken} → ${prefix}${varMatch[1]}-(${varMatch[2]})`;
  }

  // 4. Spacing / kích thước [Npx] hoặc [Nrem] chia hết cho 2px (0.5 đơn vị Tailwind)
  const spMatch = core.match(/^(-?[a-z-]+)-\[(\d+(?:\.\d+)?)(px|rem)\]$/);
  if (spMatch) {
    const neg = spMatch[1].startsWith("-");
    const base = neg ? spMatch[1].slice(1) : spMatch[1];
    if (SPACING_PREFIXES.has(base)) {
      const val = Number(spMatch[2]);
      const units = spMatch[3] === "px" ? val / 4 : val * 4;
      if (Number.isInteger(units * 2) && units > 0) {
        return `${rawToken} → ${prefix}${neg ? "-" : ""}${base}-${units}`;
      }
    }
  }

  // 5. Số nguyên / scale trực tiếp không cần ngoặc vuông
  const zMatch = core.match(/^z-\[(\d+)\]$/);
  if (zMatch) return `${rawToken} → ${prefix}z-${zMatch[1]}`;

  const clampMatch = core.match(/^line-clamp-\[(\d+)\]$/);
  if (clampMatch) return `${rawToken} → ${prefix}line-clamp-${clampMatch[1]}`;

  const scaleMatch = core.match(/^scale-\[(0|1)\.(\d{2})\]$/);
  if (scaleMatch) {
    return `${rawToken} → ${prefix}scale-${scaleMatch[1] === "0" ? scaleMatch[2] : `1${scaleMatch[2]}`}`;
  }

  return null;
}

const findings = [];

for (const dir of TARGET_DIRS) {
  for (const file of walkFiles(dir)) {
    const content = fs.readFileSync(file, "utf-8");
    const lines = content.split(/\r?\n/);

    lines.forEach((line, idx) => {
      // Chỉ quét chuỗi bên trong className=... hoặc cn(...) để tránh nhầm SVG/comment/text
      const isClassContext =
        line.includes("className") ||
        /\bcn\s*\(/.test(line) ||
        /\bcva\s*\(/.test(line);
      if (!isClassContext) return;

      const tokens = line.match(/[a-zA-Z0-9_:/.-]+(?:-\[[^\]]+\]|\/\[[^\]]+\])/g);
      const legacyTokens = line.match(
        /\b(?:bg-gradient-to-(?:t|tr|r|br|b|bl|l|tl)|flex-shrink(?:-0)?|flex-grow(?:-0)?|overflow-ellipsis)\b/g,
      );

      for (const tok of [...(tokens || []), ...(legacyTokens || [])]) {
        const suggestion = checkToken(tok);
        if (suggestion) {
          findings.push({
            file: path.relative(ROOT, file).replace(/\\/g, "/"),
            line: idx + 1,
            suggestion,
          });
        }
      }
    });
  }
}

if (findings.length === 0) {
  console.log("✅ Không phát hiện lỗi cú pháp Tailwind CSS v4 (canonical classes).");
  process.exit(0);
}

console.log(`⚠️  Phát hiện ${findings.length} class nên viết theo chuẩn Tailwind CSS v4:`);
for (const f of findings) {
  console.log(`  ${f.file}:${f.line}  ${f.suggestion}`);
}
process.exit(STRICT ? 1 : 0);
