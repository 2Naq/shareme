import {
  BRAND_REGISTRY,
  resolveBrandMeta,
  resolveDeviceCategoryMeta,
} from "@/constants/brands";
import { type DocSectionId, getSectionSource } from "@/lib/source";

export interface CatalogChapter {
  id: string;
  label: string;
  title: string;
  permalink: string;
  subCount: number;
}

export interface CatalogManual {
  id: string;
  title: string;
  sidebarLabel: string;
  description: string;
  permalink: string;
  brandId: string;
  brandName: string;
  deviceCategoryId: string;
  deviceCategoryLabel: string;
  deviceCategoryFullLabel: string;
  isSeries: boolean;
  chapterCount: number;
  totalPages: number;
  sidebarPosition: number;
  tags: string[];
  chapters: CatalogChapter[];
  searchableChapters: { label: string; title: string; permalink: string }[];
  searchText: string;
}

export interface CatalogBrand {
  id: string;
  name: string;
  shortName: string;
  country: string;
  tagline: string;
  logo: string | null;
  logoDark: string | null;
  logoFit: string;
  accent: string;
  order: number;
  manualCount: number;
  totalDocCount: number;
  deviceCategories: {
    id: string;
    label: string;
    fullLabel: string;
    count: number;
  }[];
  highlightTags: string[];
  manuals: CatalogManual[];
}

export interface CatalogDeviceCategory {
  id: string;
  label: string;
  fullLabel: string;
  description: string;
  order: number;
  manualCount: number;
  docCount: number;
  brandCount: number;
}

export interface DocsCatalogData {
  stats: {
    totalBrands: number;
    totalManuals: number;
    totalDocs: number;
    totalCategories: number;
  };
  deviceCategories: CatalogDeviceCategory[];
  brands: CatalogBrand[];
}

function normalizeFolderBrandKey(rawFolder: string): string {
  const lower = String(rawFolder || "")
    .trim()
    .toLowerCase();
  if (!lower) return "general";
  if (BRAND_REGISTRY[lower]) return lower;
  const prefix = lower.split(/[-_\s]/)[0];
  if (prefix && BRAND_REGISTRY[prefix]) return prefix;
  return lower;
}

function cleanDisplayTags(
  tags: string[],
  brandKey: string,
  deviceCatKey: string,
): string[] {
  const ignored = new Set([
    brandKey.toLowerCase(),
    deviceCatKey.toLowerCase(),
    "manual",
    "plc",
    "inverter",
    "servo",
    "temperature",
    "other",
    `${brandKey.toLowerCase()}-inverter`,
    `${brandKey.toLowerCase()}-manual`,
  ]);
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags || []) {
    const t = String(raw || "").trim();
    if (!t) continue;
    const low = t.toLowerCase();
    if (ignored.has(low) || seen.has(low)) continue;
    seen.add(low);
    out.push(t);
  }
  return out.slice(0, 5);
}

let cachedCatalog: DocsCatalogData | null = null;

export function getDocsCatalogData(): DocsCatalogData {
  if (cachedCatalog) return cachedCatalog;

  const sections: { id: DocSectionId; label: string }[] = [
    { id: "plc", label: "PLC" },
    { id: "inverter", label: "Inverter" },
    { id: "other", label: "Other" },
  ];

  interface DocEntry {
    url: string;
    slugs: string[];
    title: string;
    description: string;
    sidebarLabel: string;
    sidebarPosition: number;
    tags: string[];
    brand?: string;
    manualRoot?: boolean;
    sourcePath: string;
    subDir: string;
    isIndex: boolean;
  }

  const buckets = new Map<
    string,
    {
      sectionId: DocSectionId;
      deviceCatKey: string;
      deviceCatFallbackLabel: string;
      brandKey: string;
      folderScopeKey: string;
      entries: DocEntry[];
    }
  >();

  for (const sec of sections) {
    const src = getSectionSource(sec.id);
    for (const page of src.getPages()) {
      const data = page.data as Record<string, any>;
      const slugs = page.slugs || [];

      // Skip top-level placeholder `/plc/intro`, `/inverter/intro`, `/other/intro`
      if (
        slugs.length === 1 &&
        slugs[0].toLowerCase() === "intro" &&
        !data.manual_root
      ) {
        continue;
      }
      if (slugs.length === 0) continue;

      const sourcePath = String(data.source_path || "");
      const srcFile = sourcePath.split("/").pop() || "";
      const isIndex =
        Boolean(data.manual_root) ||
        /^(index|readme)\.(mdx?|markdown)$/i.test(srcFile);

      let deviceCatKey = sec.id.toLowerCase();
      let deviceCatFallbackLabel = sec.label;
      let brandKey = "general";
      let folderScopeKey = "root";
      let subDir = "";

      if (sec.id !== "other") {
        folderScopeKey = slugs[0].toLowerCase();
        brandKey = normalizeFolderBrandKey(slugs[0]);
        subDir =
          isIndex && slugs.length === 1
            ? ""
            : slugs.slice(1, isIndex ? slugs.length : -1).join("/");
      } else {
        deviceCatKey = slugs[0].toLowerCase();
        deviceCatFallbackLabel = slugs[0];
        if (slugs.length >= 2) {
          folderScopeKey = `${slugs[0].toLowerCase()}/${slugs[1].toLowerCase()}`;
          brandKey = normalizeFolderBrandKey(slugs[1]);
          subDir =
            isIndex && slugs.length === 2
              ? ""
              : slugs.slice(2, isIndex ? slugs.length : -1).join("/");
        } else {
          folderScopeKey = slugs[0].toLowerCase();
        }
      }

      if (data.brand) {
        brandKey = String(data.brand).trim().toLowerCase();
      } else if (brandKey === "general" || !BRAND_REGISTRY[brandKey]) {
        const lowerTitle = String(data.title || "").toLowerCase();
        const lowerTags = ((data.tags as string[]) || []).map((t) =>
          t.toLowerCase(),
        );
        for (const bk of Object.keys(BRAND_REGISTRY)) {
          if (lowerTags.includes(bk) || lowerTitle.includes(bk)) {
            brandKey = bk;
            break;
          }
        }
      }

      const bucketKey = `${sec.id}::${deviceCatKey}::${brandKey}::${folderScopeKey}`;
      if (!buckets.has(bucketKey)) {
        buckets.set(bucketKey, {
          sectionId: sec.id,
          deviceCatKey,
          deviceCatFallbackLabel,
          brandKey,
          folderScopeKey,
          entries: [],
        });
      }

      buckets.get(bucketKey)!.entries.push({
        url: page.url,
        slugs,
        title: data.title,
        description: data.description || "",
        sidebarLabel: data.sidebar_label || data.title,
        sidebarPosition:
          typeof data.sidebar_position === "number"
            ? data.sidebar_position
            : 9999,
        tags: Array.isArray(data.tags) ? data.tags : [],
        brand: data.brand,
        manualRoot: data.manual_root,
        sourcePath,
        subDir,
        isIndex,
      });
    }
  }

  const brandsMap = new Map<
    string,
    Omit<CatalogBrand, "deviceCategories" | "highlightTags"> & {
      deviceCategoryIds: Set<string>;
    }
  >();
  const deviceCategoriesMap = new Map<
    string,
    Omit<CatalogDeviceCategory, "brandCount"> & { brandIds: Set<string> }
  >();
  let totalDocsCount = 0;
  let totalManualsCount = 0;

  function makeManual(
    id: string,
    root: DocEntry,
    children: DocEntry[],
    brandMeta: ReturnType<typeof resolveBrandMeta>,
    catMeta: ReturnType<typeof resolveDeviceCategoryMeta>,
    isSeries: boolean,
  ): CatalogManual {
    const sortedChildren = [...children].sort((a, b) => {
      if (a.sidebarPosition !== b.sidebarPosition)
        return a.sidebarPosition - b.sidebarPosition;
      return a.sourcePath.localeCompare(b.sourcePath, undefined, {
        numeric: true,
      });
    });

    const chapters: CatalogChapter[] = isSeries
      ? sortedChildren.map((d) => ({
          id: d.url,
          label: d.sidebarLabel || d.title,
          title: d.title,
          permalink: d.url,
          subCount: 0,
        }))
      : [];

    const displayTags = cleanDisplayTags(root.tags, brandMeta.id, catMeta.id);
    const searchTokens = new Set<string>([
      brandMeta.id,
      brandMeta.name,
      brandMeta.shortName,
      catMeta.id,
      catMeta.label,
      catMeta.fullLabel,
    ]);
    for (const d of [root, ...sortedChildren]) {
      if (d.title) searchTokens.add(d.title);
      if (d.sidebarLabel) searchTokens.add(d.sidebarLabel);
      if (d.description) searchTokens.add(d.description);
      d.tags.forEach((t) => searchTokens.add(t));
    }

    return {
      id,
      title: root.title,
      sidebarLabel: root.sidebarLabel || root.title,
      description:
        root.description ||
        `Tài liệu kỹ thuật ${catMeta.label} hãng ${brandMeta.shortName}.`,
      permalink: root.url,
      brandId: brandMeta.id,
      brandName: brandMeta.shortName,
      deviceCategoryId: catMeta.id,
      deviceCategoryLabel: catMeta.label,
      deviceCategoryFullLabel: catMeta.fullLabel,
      isSeries,
      chapterCount: isSeries ? chapters.length : 1,
      totalPages: 1 + sortedChildren.length,
      sidebarPosition: root.sidebarPosition,
      tags: displayTags,
      chapters,
      searchableChapters: sortedChildren.map((d) => ({
        label: d.sidebarLabel || d.title,
        title: d.title,
        permalink: d.url,
      })),
      searchText: Array.from(searchTokens).join(" ").toLowerCase(),
    };
  }

  for (const bucket of buckets.values()) {
    const {
      sectionId,
      deviceCatKey,
      deviceCatFallbackLabel,
      brandKey,
      folderScopeKey,
      entries,
    } = bucket;
    if (entries.length === 0) continue;

    const brandMeta = resolveBrandMeta(brandKey);
    const catMeta = resolveDeviceCategoryMeta(
      deviceCatKey,
      deviceCatFallbackLabel,
    );
    const extracted: CatalogManual[] = [];

    const rootOverview = entries.find((e) => e.subDir === "" && e.isIndex);
    if (rootOverview) {
      const children = entries.filter((e) => e.url !== rootOverview.url);
      extracted.push(
        makeManual(
          `${sectionId}:${deviceCatKey}:${brandKey}:${folderScopeKey}:root`,
          rootOverview,
          children,
          brandMeta,
          catMeta,
          children.length > 0,
        ),
      );
    } else {
      const sorted = [...entries].sort((a, b) => {
        if (a.sidebarPosition !== b.sidebarPosition)
          return a.sidebarPosition - b.sidebarPosition;
        return a.title.localeCompare(b.title);
      });
      for (const entry of sorted) {
        extracted.push(
          makeManual(
            `${sectionId}:${deviceCatKey}:${brandKey}:${entry.url}`,
            entry,
            [],
            brandMeta,
            catMeta,
            false,
          ),
        );
      }
    }

    if (extracted.length === 0) continue;

    if (!deviceCategoriesMap.has(catMeta.id)) {
      deviceCategoriesMap.set(catMeta.id, {
        ...catMeta,
        manualCount: 0,
        docCount: 0,
        brandIds: new Set(),
      });
    }
    const catRec = deviceCategoriesMap.get(catMeta.id)!;
    catRec.manualCount += extracted.length;
    catRec.docCount += entries.length;
    catRec.brandIds.add(brandMeta.id);

    if (!brandsMap.has(brandMeta.id)) {
      brandsMap.set(brandMeta.id, {
        ...brandMeta,
        manualCount: 0,
        totalDocCount: 0,
        deviceCategoryIds: new Set(),
        manuals: [],
      });
    }
    const brandRec = brandsMap.get(brandMeta.id)!;
    brandRec.manualCount += extracted.length;
    brandRec.totalDocCount += entries.length;
    brandRec.deviceCategoryIds.add(catMeta.id);
    brandRec.manuals.push(...extracted);

    totalManualsCount += extracted.length;
    totalDocsCount += entries.length;
  }

  const deviceCategories: CatalogDeviceCategory[] = Array.from(
    deviceCategoriesMap.values(),
  )
    .map((c) => ({
      id: c.id,
      label: c.label,
      fullLabel: c.fullLabel,
      description: c.description,
      order: c.order,
      manualCount: c.manualCount,
      docCount: c.docCount,
      brandCount: c.brandIds.size,
    }))
    .sort((a, b) =>
      a.order !== b.order ? a.order - b.order : a.label.localeCompare(b.label),
    );

  const catOrder = new Map(deviceCategories.map((c, idx) => [c.id, idx]));

  const brands: CatalogBrand[] = Array.from(brandsMap.values())
    .map((b) => {
      const sortedManuals = [...b.manuals].sort((m1, m2) => {
        const c1 = catOrder.get(m1.deviceCategoryId) ?? 99;
        const c2 = catOrder.get(m2.deviceCategoryId) ?? 99;
        if (c1 !== c2) return c1 - c2;
        if (m1.isSeries !== m2.isSeries) return m1.isSeries ? -1 : 1;
        return m1.sidebarPosition - m2.sidebarPosition;
      });

      const orderedCats = Array.from(b.deviceCategoryIds)
        .sort((c1, c2) => (catOrder.get(c1) ?? 99) - (catOrder.get(c2) ?? 99))
        .map((cid) => {
          const found = deviceCategories.find((dc) => dc.id === cid);
          return {
            id: cid,
            label: found?.label || cid,
            fullLabel: found?.fullLabel || cid,
            count: sortedManuals.filter((m) => m.deviceCategoryId === cid)
              .length,
          };
        });

      const highlightTags: string[] = [];
      const seenTag = new Set<string>();
      for (const m of sortedManuals) {
        for (const t of m.tags) {
          const key = t.toLowerCase();
          if (!seenTag.has(key) && t.length <= 16) {
            seenTag.add(key);
            highlightTags.push(t);
          }
          if (highlightTags.length >= 5) break;
        }
        if (highlightTags.length >= 5) break;
      }

      return {
        id: b.id,
        name: b.name,
        shortName: b.shortName,
        country: b.country,
        tagline: b.tagline,
        logo: b.logo,
        logoDark: b.logoDark,
        logoFit: b.logoFit,
        accent: b.accent,
        order: b.order,
        manualCount: b.manualCount,
        totalDocCount: b.totalDocCount,
        deviceCategories: orderedCats,
        highlightTags,
        manuals: sortedManuals,
      };
    })
    .sort((a, b) => {
      if (a.order !== b.order) return a.order - b.order;
      if (b.manualCount !== a.manualCount) return b.manualCount - a.manualCount;
      return a.shortName.localeCompare(b.shortName);
    });

  cachedCatalog = {
    stats: {
      totalBrands: brands.length,
      totalManuals: totalManualsCount,
      totalDocs: totalDocsCount,
      totalCategories: deviceCategories.length,
    },
    deviceCategories,
    brands,
  };

  return cachedCatalog;
}
