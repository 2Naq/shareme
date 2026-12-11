import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": "/src",
    },
  },
  build: {
    chunkSizeWarningLimit: 750,
    rolldownOptions: {
      output: {
        // Tách thư viện nặng ra các chunk riêng để trang chủ nhẹ & tận dụng cache trình duyệt
        codeSplitting: {
          groups: [
            { name: "vendor-three", test: /node_modules[\\/]three[\\/]/ },
            {
              name: "vendor-recharts",
              test: /node_modules[\\/](recharts|d3-[^\\/]+|victory-vendor|react-smooth)[\\/]/,
            },
            { name: "vendor-katex", test: /node_modules[\\/]katex[\\/]/ },
            {
              name: "vendor-qr",
              test: /node_modules[\\/](html5-qrcode|qr-code-styling)[\\/]/,
            },
            {
              name: "vendor-react",
              test: /node_modules[\\/](react|react-dom|react-router-dom|react-router|@remix-run)[\\/]/,
            },
            {
              name: "vendor-ui",
              test: /node_modules[\\/](lucide-react|@base-ui|cmdk)[\\/]/,
            },
          ],
        },
      },
    },
  },
});
