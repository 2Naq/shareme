import React from "react";
import Link from "next/link";
import { HomeLayout } from "fumadocs-ui/layouts/home";
import { baseOptions, BrandLogo } from "@/lib/layout.shared";
import { myData } from "@/constants/my-data";

export default function MarketingHomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <HomeLayout {...baseOptions()}>
      <div className="flex min-h-[calc(100vh-4rem)] flex-col">
        <div className="flex-1">{children}</div>
        <footer className="border-t border-border bg-card/60">
          <div
            className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6
              lg:px-8"
          >
            <div
              className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4"
            >
              <div className="space-y-2.5">
                <div
                  className="inline-flex items-center gap-2 font-bold
                    text-foreground"
                >
                  <BrandLogo className="size-6" />
                  <span>{myData.brand_name}</span>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  {myData.sub_brand}.<br /> Thư viện tài liệu & Công cụ tự động
                  hóa PLC, Servo, Biến tần.
                </p>
              </div>

              <div className="space-y-2">
                <div
                  className="text-xs font-bold tracking-wider text-foreground
                    uppercase"
                >
                  Tài Liệu Kỹ Thuật
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li>
                    <Link href="/docs" className="hover:text-primary">
                      Trung tâm tài liệu
                    </Link>
                  </li>
                  <li>
                    <Link href="/plc/wecon" className="hover:text-primary">
                      PLC WECON LX6V / LX6A (PLCopen)
                    </Link>
                  </li>
                  <li>
                    <Link href="/plc/wecon-lx5" className="hover:text-primary">
                      PLC WECON LX5V / LX5S
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/other/servo/wecon"
                      className="hover:text-primary"
                    >
                      Servo EtherCAT WECON VD3E (CiA 402)
                    </Link>
                  </li>
                  <li>
                    <Link href="/inverter/wecon" className="hover:text-primary">
                      Biến tần WECON / Mitsubishi / OMRON
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <div
                  className="text-xs font-bold tracking-wider text-foreground
                    uppercase"
                >
                  Công Cụ Kỹ Thuật
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li>
                    <Link
                      href="/tools/servo-axis-calculator"
                      className="hover:text-primary"
                    >
                      Tính Toán & Cấu Hình Trục Servo
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tools/vd3e-homing-simulator"
                      className="hover:text-primary"
                    >
                      Mô Phỏng Homing Servo VD3E
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tools/pid-simulator"
                      className="hover:text-primary"
                    >
                      Mô Phỏng & Auto-Tune PID
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tools/inverter-faults"
                      className="hover:text-primary"
                    >
                      Tra Mã Lỗi Biến Tần
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/tools"
                      className="font-semibold text-primary hover:underline"
                    >
                      Xem tất cả công cụ →
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="space-y-2">
                <div
                  className="text-xs font-bold tracking-wider text-foreground
                    uppercase"
                >
                  Blog & Hệ Thống
                </div>
                <ul className="space-y-1.5 text-xs text-muted-foreground">
                  <li>
                    <Link href="/blog" className="hover:text-primary">
                      Bài viết Blog
                    </Link>
                  </li>
                  <li>
                    <Link href="/blog/authors" className="hover:text-primary">
                      Đội ngũ Tác giả
                    </Link>
                  </li>
                  <li>
                    <Link href="/about" className="hover:text-primary">
                      Giới thiệu & Liên hệ
                    </Link>
                  </li>
                  <li>
                    <Link href="/privacy" className="hover:text-primary">
                      Chính sách bảo mật (Privacy)
                    </Link>
                  </li>
                  <li>
                    <Link href="/terms" className="hover:text-primary">
                      Điều khoản sử dụng (Terms)
                    </Link>
                  </li>
                  <li>
                    <a
                      href="/shareme/blog/rss.xml"
                      className="hover:text-primary"
                    >
                      RSS Feed
                    </a>{" "}
                    ·{" "}
                    <a
                      href="/shareme/sitemap.xml"
                      className="hover:text-primary"
                    >
                      Sitemap
                    </a>
                  </li>
                </ul>
              </div>
            </div>

            <div
              className="flex flex-col items-center justify-between gap-2
                border-t border-border/70 pt-6 text-xs text-muted-foreground
                sm:flex-row"
            >
              <span>
                © {new Date().getFullYear()} {myData.fullName} (
                {myData.user_name}) — {myData.brand_name}.
              </span>
              <span>Built with Fumadocs · Next.js · Tailwind CSS v4</span>
            </div>
          </div>
        </footer>
      </div>
    </HomeLayout>
  );
}
