import React from "react";
import type { Metadata } from "next";
import { Provider } from "@/components/Provider";
import { BASE_PATH, FULL_SITE_URL, SITE_URL } from "@/lib/base-path";
import { myData } from "@/constants/my-data";
import "./global.css";

const GOOGLE_SITE_VERIFICATION = (
  process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || ""
).trim();

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${myData.brand_name} (ShareMe) — Tài Liệu PLC, Servo EtherCAT, Biến Tần & Công Cụ Tự Động Hóa`,
    template: `%s | ${myData.brand_name}`,
  },
  description:
    "Cổng tài liệu kỹ thuật tiếng Việt chuyên sâu về PLC WECON / Mitsubishi / OMRON, Servo mạng EtherCAT CiA 402, Biến tần, Blog thực chiến và Công cụ tính toán kỹ thuật.",
  ...(GOOGLE_SITE_VERIFICATION
    ? {
        verification: {
          google: GOOGLE_SITE_VERIFICATION,
        },
      }
    : {}),
  alternates: {
    types: {
      "application/rss+xml": `${FULL_SITE_URL}/blog/rss.xml`,
      "application/atom+xml": `${FULL_SITE_URL}/blog/atom.xml`,
    },
  },
  icons: {
    icon: [
      { url: `${BASE_PATH}/favicon.ico` },
      { url: `${BASE_PATH}/favicon.svg`, type: "image/svg+xml" },
      {
        url: `${BASE_PATH}/favicon-96x96.png`,
        sizes: "96x96",
        type: "image/png",
      },
    ],
    apple: [{ url: `${BASE_PATH}/apple-touch-icon.png`, sizes: "180x180" }],
  },
  manifest: `${BASE_PATH}/manifest-all.json`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <body className="flex min-h-screen flex-col font-sans">
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
