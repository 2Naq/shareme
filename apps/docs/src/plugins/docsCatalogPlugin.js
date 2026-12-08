import { categorys } from "../constants/category.js";
import {
  BRAND_REGISTRY,
  resolveBrandMeta,
  resolveDeviceCategoryMeta,
} from "../constants/brands.js";

function normalizePosix(value) {
  return String(value || "")
    .replace(/\\/g, "/")
    .replace(/^\/+|\/+$/g, "");
}

function isOverviewIndexFile(doc) {
  if (doc.frontMatter?.manual_root === true) return true;
  const fileName = normalizePosix(doc.source).split("/").pop() || "";
  const baseName = fileName.replace(/\.(mdx?|markdown)$/i, "").toLowerCase();
  return baseName === "index" || baseName === "readme";
}

function normalizeFolderBrandKey(rawFolder) {
  const lower = String(rawFolder || "")
    .trim()
    .toLowerCase();
  if (!lower) return "general";
  if (BRAND_REGISTRY[lower]) return lower;
  const prefix = lower.split(/[-_\s]/)[0];
  if (prefix && BRAND_REGISTRY[prefix]) return prefix;
  return lower;
}

function inferBrandFromDoc(doc) {
  if (doc.frontMatter?.brand) {
    return String(doc.frontMatter.brand).trim().toLowerCase();
  }

  const fileName = normalizePosix(doc.source).split("/").pop() || "";
  const baseLower = fileName.toLowerCase();
  const tagLabels = (doc.tags || []).map((t) =>
    String(t.label || "").toLowerCase(),
  );
  const titleLower = String(doc.title || "").toLowerCase();

  for (const brandKey of Object.keys(BRAND_REGISTRY)) {
    if (
      tagLabels.includes(brandKey) ||
      baseLower.startsWith(`${brandKey}-`) ||
      baseLower.startsWith(`${brandKey}_`) ||
      titleLower.includes(brandKey)
    ) {
      return brandKey;
    }
  }

  return "general";
}

function collectSidebarLeafDocIds(item, acc = []) {
  if (!item) return acc;
  if (item.type === "doc" && item.id) {
    acc.push(item.id);
  } else if (item.type === "link" && item.docId) {
    acc.push(item.docId);
  } else if (item.type === "category" && Array.isArray(item.items)) {
    if (item.link?.type === "doc" && item.link.id) {
      acc.push(item.link.id);
    }
    item.items.forEach((child) => collectSidebarLeafDocIds(child, acc));
  }
  return acc;
}

function findCategoryContainingRootDoc(items, rootDocId) {
  if (!Array.isArray(items)) return null;

  for (const item of items) {
    if (item.type === "category") {
      const directMatch =
        (item.link?.type === "doc" && item.link.id === rootDocId) ||
        (item.items || []).some(
          (child) =>
            (child.type === "doc" && child.id === rootDocId) ||
            (child.type === "link" && child.docId === rootDocId),
        );

      if (directMatch) {
        return item;
      }

      const nested = findCategoryContainingRootDoc(item.items, rootDocId);
      if (nested) return nested;
    }
  }

  return null;
}

function extractOrderedChapters(sidebarItems, docsById, rootDoc, childDocs) {
  const categoryNode = findCategoryContainingRootDoc(sidebarItems, rootDoc.id);

  if (categoryNode && Array.isArray(categoryNode.items)) {
    const chapters = [];

    for (const item of categoryNode.items) {
      if (item.type === "doc" || (item.type === "link" && item.docId)) {
        const docId = item.id || item.docId;
        if (docId === rootDoc.id) continue;
        const d = docsById.get(docId);
        if (!d) continue;
        chapters.push({
          id: d.id,
          label: item.label || d.frontMatter?.sidebar_label || d.title,
          title: d.title,
          permalink: d.permalink,
          subCount: 0,
        });
      } else if (item.type === "category") {
        const leafIds = collectSidebarLeafDocIds(item, []);
        const validDocs = leafIds.map((id) => docsById.get(id)).filter(Boolean);
        if (validDocs.length === 0) continue;

        const entryDoc =
          validDocs.find((d) => isOverviewIndexFile(d)) || validDocs[0];

        chapters.push({
          id: `cat:${item.label}`,
          label: item.label,
          title: item.description || entryDoc.title || item.label,
          permalink: entryDoc.permalink,
          subCount: validDocs.length,
        });
      }
    }

    if (chapters.length > 0) {
      return chapters;
    }
  }

  // Fallback: sort child docs by sidebarPosition then source path
  return [...childDocs]
    .sort((a, b) => {
      const posA = a.sidebarPosition ?? 9999;
      const posB = b.sidebarPosition ?? 9999;
      if (posA !== posB) return posA - posB;
      return String(a.source).localeCompare(String(b.source));
    })
    .map((d) => ({
      id: d.id,
      label: d.frontMatter?.sidebar_label || d.title,
      title: d.title,
      permalink: d.permalink,
      subCount: 0,
    }));
}

function cleanDisplayTags(tags, brandKey, deviceCategoryKey) {
  const ignored = new Set([
    brandKey.toLowerCase(),
    deviceCategoryKey.toLowerCase(),
    "manual",
    "plc",
    "inverter",
    "servo",
    "temperature",
    "other",
    `${brandKey.toLowerCase()}-inverter`,
    `${brandKey.toLowerCase()}-manual`,
  ]);

  const seen = new Set();
  const result = [];

  for (const tagObj of tags || []) {
    const raw = String(tagObj.label || tagObj || "").trim();
    if (!raw) continue;
    const lower = raw.toLowerCase();
    if (ignored.has(lower) || seen.has(lower)) continue;
    seen.add(lower);
    result.push(raw);
  }

  return result.slice(0, 5);
}

function buildManualItem({
  id,
  rootDoc,
  childDocs,
  brandMeta,
  deviceCategoryMeta,
  sidebarItems,
  docsById,
  isSeries,
}) {
  const allManualDocs = [rootDoc, ...childDocs];
  const chapters = isSeries
    ? extractOrderedChapters(sidebarItems, docsById, rootDoc, childDocs)
    : [];

  const displayTags = cleanDisplayTags(
    rootDoc.tags,
    brandMeta.id,
    deviceCategoryMeta.id,
  );

  // Build deep search corpus from root doc + all child chapters/tags
  const searchTokens = new Set([
    brandMeta.id,
    brandMeta.name,
    brandMeta.shortName,
    deviceCategoryMeta.id,
    deviceCategoryMeta.label,
    deviceCategoryMeta.fullLabel,
  ]);

  allManualDocs.forEach((d) => {
    if (d.title) searchTokens.add(d.title);
    if (d.frontMatter?.sidebar_label)
      searchTokens.add(d.frontMatter.sidebar_label);
    if (d.description) searchTokens.add(d.description);
    (d.tags || []).forEach((t) => {
      if (t?.label) searchTokens.add(t.label);
    });
  });

  chapters.forEach((ch) => {
    if (ch.label) searchTokens.add(ch.label);
    if (ch.title) searchTokens.add(ch.title);
  });

  // Also keep lightweight chapter search index so UI can show which chapter matched!
  const searchableChapters = childDocs.map((d) => ({
    label: d.frontMatter?.sidebar_label || d.title,
    title: d.title,
    permalink: d.permalink,
  }));

  return {
    id,
    title: rootDoc.title,
    sidebarLabel: rootDoc.frontMatter?.sidebar_label || rootDoc.title,
    description:
      rootDoc.description ||
      `Tài liệu kỹ thuật ${deviceCategoryMeta.label} hãng ${brandMeta.shortName}.`,
    permalink: rootDoc.permalink,
    brandId: brandMeta.id,
    brandName: brandMeta.shortName,
    deviceCategoryId: deviceCategoryMeta.id,
    deviceCategoryLabel: deviceCategoryMeta.label,
    deviceCategoryFullLabel: deviceCategoryMeta.fullLabel,
    isSeries,
    chapterCount: isSeries ? chapters.length || childDocs.length : 1,
    totalPages: allManualDocs.length,
    sidebarPosition: rootDoc.sidebarPosition ?? 999,
    tags: displayTags,
    chapters,
    searchableChapters,
    searchText: Array.from(searchTokens).join(" ").toLowerCase(),
  };
}

/**
 * Plugin tự động phân tích toàn bộ tài liệu trong `apps/docs/docs/` tại thời điểm build & HMR
 * thông qua lifecycle `allContentLoaded`, sinh ra cấu trúc chuẩn:
 * Danh mục Hãng (Brands) -> Nhóm Thiết bị -> Danh sách Bộ Manual Mục Tổng.
 */
export default function docsCatalogPlugin() {
  return {
    name: "shareme-docs-catalog",

    async allContentLoaded({ allContent, actions }) {
      const docsPluginsContent =
        allContent?.["docusaurus-plugin-content-docs"] || {};

      /**
       * Bucket key: `${pluginId}::${deviceCatKey}::${brandKey}`
       */
      const buckets = new Map();

      for (const cat of categorys) {
        const pluginContent = docsPluginsContent[cat.id];
        const version = pluginContent?.loadedVersions?.[0];
        if (!version) continue;

        const validDocs = (version.docs || []).filter(
          (d) => !d.draft && !d.unlisted,
        );
        const docsById = new Map(validDocs.map((d) => [d.id, d]));
        const sidebarItems = Object.values(version.sidebars || {})[0] || [];

        for (const doc of validDocs) {
          const relDir =
            doc.sourceDirName === "." ? "" : normalizePosix(doc.sourceDirName);
          const fileName = normalizePosix(doc.source).split("/").pop() || "";
          const baseName = fileName.replace(/\.(mdx?|markdown)$/i, "");

          // Bỏ qua các file intro.md giữ chỗ ở thư mục gốc của từng plugin
          if (
            relDir === "" &&
            (baseName.toLowerCase() === "intro" || doc.id === "intro") &&
            doc.frontMatter?.manual_root !== true
          ) {
            continue;
          }

          let deviceCatKey = cat.id.toLowerCase();
          let deviceCatFallbackLabel = cat.label;
          let brandKey = "general";
          let folderScopeKey = "root";
          let subDir = "";

          if (cat.id !== "other") {
            if (relDir !== "") {
              const parts = relDir.split("/");
              folderScopeKey = parts[0].toLowerCase();
              brandKey = normalizeFolderBrandKey(parts[0]);
              subDir = parts.slice(1).join("/");
            } else {
              brandKey = inferBrandFromDoc(doc);
              folderScopeKey = "root";
              subDir = "";
            }
          } else {
            // Với plugin `other`: cấp 1 là nhóm thiết bị chuyên biệt (Servo, Temperature, HMI, Sensor...)
            if (relDir !== "") {
              const parts = relDir.split("/");
              deviceCatKey = parts[0].toLowerCase();
              deviceCatFallbackLabel = parts[0];

              if (parts.length >= 2) {
                folderScopeKey = `${parts[0].toLowerCase()}/${parts[1].toLowerCase()}`;
                brandKey = normalizeFolderBrandKey(parts[1]);
                subDir = parts.slice(2).join("/");
              } else {
                folderScopeKey = parts[0].toLowerCase();
                brandKey = inferBrandFromDoc(doc);
                subDir = "";
              }
            } else {
              deviceCatKey = "other";
              folderScopeKey = "root";
              brandKey = inferBrandFromDoc(doc);
              subDir = "";
            }
          }

          // Cho phép ghi đè hãng trực tiếp từ frontmatter nếu người viết muốn chỉ định rõ
          if (doc.frontMatter?.brand) {
            brandKey = String(doc.frontMatter.brand).trim().toLowerCase();
          }

          const bucketKey = `${cat.id}::${deviceCatKey}::${brandKey}::${folderScopeKey}`;
          if (!buckets.has(bucketKey)) {
            buckets.set(bucketKey, {
              pluginId: cat.id,
              deviceCatKey,
              deviceCatFallbackLabel,
              brandKey,
              folderScopeKey,
              docsById,
              sidebarItems,
              entries: [],
            });
          }

          buckets.get(bucketKey).entries.push({
            doc,
            subDir,
            baseName,
          });
        }
      }

      const brandsMap = new Map();
      const deviceCategoriesMap = new Map();
      let totalDocsCount = 0;
      let totalManualsCount = 0;

      // Xử lý từng nhóm (Hãng + Thiết bị) theo thuật toán Top-Down Manual Root
      for (const bucket of buckets.values()) {
        const {
          pluginId,
          deviceCatKey,
          deviceCatFallbackLabel,
          brandKey,
          folderScopeKey,
          docsById,
          sidebarItems,
          entries,
        } = bucket;

        if (entries.length === 0) continue;

        const brandMeta = resolveBrandMeta(brandKey);
        const deviceCatMeta = resolveDeviceCategoryMeta(
          deviceCatKey,
          deviceCatFallbackLabel,
        );

        const extractedManuals = [];
        let remaining = [...entries];

        // Bước 1: Tách riêng các thư mục con có đánh dấu tường minh `manual_root: true` ở index (nếu có nhiều bộ manual chung folder)
        const explicitNestedRoots = remaining.filter(
          (e) => e.subDir !== "" && e.doc.frontMatter?.manual_root === true,
        );

        for (const nestedRoot of explicitNestedRoots) {
          const prefix = nestedRoot.subDir;
          const subtree = remaining.filter(
            (e) => e.subDir === prefix || e.subDir.startsWith(`${prefix}/`),
          );
          remaining = remaining.filter(
            (e) => !(e.subDir === prefix || e.subDir.startsWith(`${prefix}/`)),
          );
          const children = subtree
            .filter((e) => e.doc.id !== nestedRoot.doc.id)
            .map((e) => e.doc);

          extractedManuals.push(
            buildManualItem({
              id: `${pluginId}:${deviceCatKey}:${brandKey}:${prefix}`,
              rootDoc: nestedRoot.doc,
              childDocs: children,
              brandMeta,
              deviceCategoryMeta: deviceCatMeta,
              sidebarItems,
              docsById,
              isSeries: children.length > 0,
            }),
          );
        }

        // Bước 2: Kiểm tra thư mục gốc của hãng có trang Mục Tổng (`index.mdx` / `readme.md` / `manual_root: true`) hay không
        const rootOverviewEntry = remaining.find(
          (e) => e.subDir === "" && isOverviewIndexFile(e.doc),
        );

        if (rootOverviewEntry) {
          // Toàn bộ các bài còn lại trong thư mục hãng này đều là chương con của bộ Manual Mục Tổng
          const childDocs = remaining
            .filter((e) => e.doc.id !== rootOverviewEntry.doc.id)
            .map((e) => e.doc);

          extractedManuals.push(
            buildManualItem({
              id: `${pluginId}:${deviceCatKey}:${brandKey}:${folderScopeKey}:root`,
              rootDoc: rootOverviewEntry.doc,
              childDocs,
              brandMeta,
              deviceCategoryMeta: deviceCatMeta,
              sidebarItems,
              docsById,
              isSeries: childDocs.length > 0,
            }),
          );
        } else {
          // Không có index tổng ở gốc:
          // 2a. Các file .mdx nằm trực tiếp ở cấp 1 là các tài liệu thiết bị/chuyên đề độc lập (VD: E720, 3G3JX, 3G3MX2, RD400, Omron-E5CC)
          const directEntries = remaining
            .filter((e) => e.subDir === "")
            .sort((a, b) => {
              const posA = a.doc.sidebarPosition ?? 9999;
              const posB = b.doc.sidebarPosition ?? 9999;
              if (posA !== posB) return posA - posB;
              return a.doc.title.localeCompare(b.doc.title);
            });

          for (const entry of directEntries) {
            extractedManuals.push(
              buildManualItem({
                id: `${pluginId}:${deviceCatKey}:${brandKey}:${entry.doc.id}`,
                rootDoc: entry.doc,
                childDocs: [],
                brandMeta,
                deviceCategoryMeta: deviceCatMeta,
                sidebarItems,
                docsById,
                isSeries: false,
              }),
            );
          }

          // 2b. Các thư mục con cấp 1 (VD tương lai: `siemens/s7-1200/index.mdx`, `siemens/s7-1500/index.mdx`) tự động gom thành từng bộ Manual riêng!
          const subFolderGroups = new Map();
          for (const entry of remaining.filter((e) => e.subDir !== "")) {
            const topSubFolder = entry.subDir.split("/")[0];
            if (!subFolderGroups.has(topSubFolder)) {
              subFolderGroups.set(topSubFolder, []);
            }
            subFolderGroups.get(topSubFolder).push(entry);
          }

          for (const [folderName, subEntries] of subFolderGroups.entries()) {
            const subIndex =
              subEntries.find(
                (e) => e.subDir === folderName && isOverviewIndexFile(e.doc),
              ) ||
              [...subEntries].sort(
                (a, b) =>
                  (a.doc.sidebarPosition ?? 9999) -
                  (b.doc.sidebarPosition ?? 9999),
              )[0];

            const childDocs = subEntries
              .filter((e) => e.doc.id !== subIndex.doc.id)
              .map((e) => e.doc);

            extractedManuals.push(
              buildManualItem({
                id: `${pluginId}:${deviceCatKey}:${brandKey}:${folderName}`,
                rootDoc: subIndex.doc,
                childDocs,
                brandMeta,
                deviceCategoryMeta: deviceCatMeta,
                sidebarItems,
                docsById,
                isSeries: childDocs.length > 0,
              }),
            );
          }
        }

        if (extractedManuals.length === 0) continue;

        // Cập nhật thống kê Nhóm thiết bị
        if (!deviceCategoriesMap.has(deviceCatMeta.id)) {
          deviceCategoriesMap.set(deviceCatMeta.id, {
            ...deviceCatMeta,
            manualCount: 0,
            docCount: 0,
            brandIds: new Set(),
          });
        }
        const catRecord = deviceCategoriesMap.get(deviceCatMeta.id);
        catRecord.manualCount += extractedManuals.length;
        catRecord.docCount += entries.length;
        catRecord.brandIds.add(brandMeta.id);

        // Cập nhật Hãng sản xuất
        if (!brandsMap.has(brandMeta.id)) {
          brandsMap.set(brandMeta.id, {
            ...brandMeta,
            manualCount: 0,
            totalDocCount: 0,
            deviceCategoryIds: new Set(),
            manuals: [],
          });
        }
        const brandRecord = brandsMap.get(brandMeta.id);
        brandRecord.manualCount += extractedManuals.length;
        brandRecord.totalDocCount += entries.length;
        brandRecord.deviceCategoryIds.add(deviceCatMeta.id);
        brandRecord.manuals.push(...extractedManuals);

        totalManualsCount += extractedManuals.length;
        totalDocsCount += entries.length;
      }

      // Chuẩn hóa & sắp xếp danh sách Nhóm thiết bị
      const deviceCategories = Array.from(deviceCategoriesMap.values())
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
        .sort((a, b) => {
          if (a.order !== b.order) return a.order - b.order;
          return a.label.localeCompare(b.label);
        });

      const catOrderLookup = new Map(
        deviceCategories.map((c, idx) => [c.id, idx]),
      );

      // Chuẩn hóa & sắp xếp danh sách Hãng
      const brands = Array.from(brandsMap.values())
        .map((b) => {
          const sortedManuals = [...b.manuals].sort((m1, m2) => {
            const c1 = catOrderLookup.get(m1.deviceCategoryId) ?? 99;
            const c2 = catOrderLookup.get(m2.deviceCategoryId) ?? 99;
            if (c1 !== c2) return c1 - c2;
            if (m1.isSeries !== m2.isSeries) return m1.isSeries ? -1 : 1;
            return (m1.sidebarPosition ?? 999) - (m2.sidebarPosition ?? 999);
          });

          const orderedDeviceCategories = Array.from(b.deviceCategoryIds)
            .sort(
              (c1, c2) =>
                (catOrderLookup.get(c1) ?? 99) - (catOrderLookup.get(c2) ?? 99),
            )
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

          // Trích xuất các tag dòng máy tiêu biểu cho thẻ Hãng
          const highlightTags = [];
          const seenTag = new Set();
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
            deviceCategories: orderedDeviceCategories,
            highlightTags,
            manuals: sortedManuals,
          };
        })
        .sort((a, b) => {
          if (a.order !== b.order) return a.order - b.order;
          if (b.manualCount !== a.manualCount)
            return b.manualCount - a.manualCount;
          return a.shortName.localeCompare(b.shortName);
        });

      actions.setGlobalData({
        stats: {
          totalBrands: brands.length,
          totalManuals: totalManualsCount,
          totalDocs: totalDocsCount,
          totalCategories: deviceCategories.length,
        },
        deviceCategories,
        brands,
      });
    },
  };
}
