import { usePluginData } from "@docusaurus/useGlobalData";

const EMPTY_CATALOG = {
  stats: {
    totalBrands: 0,
    totalManuals: 0,
    totalDocs: 0,
    totalCategories: 0,
  },
  deviceCategories: [],
  brands: [],
};

/**
 * Hook truy xuất dữ liệu danh mục Hãng & Bộ tài liệu mục tổng
 * được biên dịch tự động bởi `shareme-docs-catalog` plugin.
 */
export function useDocsCatalog() {
  const data = usePluginData("shareme-docs-catalog");
  return data || EMPTY_CATALOG;
}

export function useDynamicDocsCategories() {
  return useDocsCatalog();
}
