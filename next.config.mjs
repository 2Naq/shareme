import { createMDX } from "fumadocs-mdx/next";
import {
  readAppVersion,
  startDevVersionWatcher,
  updateAppVersion,
} from "./scripts/bump-version.mjs";

// In `next dev`, bump once on startup and watch `src/` + `content/` on save.
// In `next build`, `prebuild` bumps `public/version.json` once before workers spawn;
// `readAppVersion` ensures main process + all SSG workers + `out/version.json` match 1:1.
const versionInfo =
  process.env.NODE_ENV === "development"
    ? updateAppVersion(process.cwd())
    : readAppVersion(process.cwd());
if (process.env.NODE_ENV === "development") {
  startDevVersionWatcher(process.cwd());
}

const withMDX = createMDX();

/** @type {import('next').NextConfig} */
const config = {
  output: "export",
  basePath: "/shareme",
  trailingSlash: false,
  reactStrictMode: true,
  images: {
    unoptimized: true,
  },
  typescript: {
    ignoreBuildErrors: false,
  },
  env: {
    NEXT_PUBLIC_APP_VERSION: versionInfo?.version || "2.0.0",
    NEXT_PUBLIC_APP_VERSION_NAME: versionInfo?.version_name || "2.0.0",
  },
  // Giữ các trang đã compile lâu hơn trong RAM khi dev để chuyển qua lại không phải compile lại
  onDemandEntries: {
    maxInactiveAge: 10 * 60 * 1000, // 10 phút (mặc định: 25 giây)
    pagesBufferLength: 12, // số trang giữ đồng thời (mặc định: 2)
  },
  experimental: {
    // Next.js 16 tối ưu sẵn lucide-react, recharts, date-fns; thêm các gói UI/Fumadocs của dự án
    optimizePackageImports: [
      "fumadocs-ui",
      "fumadocs-core",
      "@base-ui/react",
      "lucide-react",
      "recharts",
      "date-fns",
    ],
    // CHỈ ảnh hưởng Turbopack khi `next dev` (không đổi production build):
    // Tránh compile trước toàn bộ 167 file MDX & 18 tools ngay khi mở 1 trang đầu tiên
    turbopackLazyDynamicImports: true,
    turbopackLazyDynamicImportsSSR: true,
    turbopackFileSystemCacheForDev: true,
  },
  webpack: (webpackConfig, { dev }) => {
    if (dev) {
      const prevIgnored = webpackConfig.watchOptions?.ignored;
      const extraIgnored = ["**/public/version.json"];
      webpackConfig.watchOptions = {
        ...webpackConfig.watchOptions,
        ignored: Array.isArray(prevIgnored)
          ? [...prevIgnored, ...extraIgnored]
          : extraIgnored,
      };
    }
    return webpackConfig;
  },
};

export default withMDX(config);
