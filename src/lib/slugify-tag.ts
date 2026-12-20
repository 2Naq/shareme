/**
 * Docusaurus-compatible tag slugifier (`lodash.kebabCase` + Vietnamese diacritic stripping
 * + `blog/tags.yml` explicit permalink support).
 *
 * Examples verified against `scripts/docusaurus-routes-baseline.json`:
 * - "FX3U" -> "fx-3-u"
 * - "3G3JX" -> "3-g-3-jx"
 * - "VD3E" -> "vd-3-e"
 * - "CiA 402" -> "cia-402"
 * - "Tự Động Hóa" -> "tu-dong-hoa"
 * - "crc16" (with tags.yml permalink `/crc16`) -> "crc16"
 */

export function docusaurusKebabCase(input: string): string {
  const deburred = String(input || "")
    .trim()
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  // Split words following lodash.words / lodash.kebabCase rules:
  // - split camelCase (`aB` -> `a B`)
  // - split acronym before capitalized word (`ABc` -> `A Bc`)
  // - split letter <-> digit (`FX3U` -> `FX 3 U`, `3G3JX` -> `3 G 3 JX`)
  const words = deburred
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1 $2")
    .replace(/([a-zA-Z])(\d)/g, "$1 $2")
    .replace(/(\d)([a-zA-Z])/g, "$1 $2")
    .split(/[^a-zA-Z0-9]+/)
    .filter(Boolean)
    .map((w) => w.toLowerCase());

  return words.join("-");
}

export function slugifyTag(
  rawTag: string,
  tagsMeta?: Record<
    string,
    { label?: string; permalink?: string; description?: string }
  >,
): string {
  const trimmed = String(rawTag || "").trim();
  if (!trimmed) return "untagged";

  if (tagsMeta) {
    const direct = tagsMeta[trimmed] || tagsMeta[trimmed.toLowerCase()];
    if (direct?.permalink) {
      return String(direct.permalink).replace(/^\/+|\/+$/g, "");
    }
  }

  return docusaurusKebabCase(trimmed);
}
