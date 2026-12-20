import { createMDX } from "fumadocs-mdx/next";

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
};

export default withMDX(config);
