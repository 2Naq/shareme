"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import ToolLayout from "@/components/ToolLayout";
import { Card, CardDescription, CardTitle } from "@/components/ui/card";
import { routeConfig } from "@/routes/routesConfig";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";
import { cn } from "@/lib/utils";
import AboutHighlight from "@/components/AboutHighlight";

const REGISTRY_DESC_BY_PATH: Record<string, string> = Object.fromEntries(
  TOOLS_REGISTRY.map((item) => [item.path, item.shortDesc]),
);

const DESCRIPTIONS: Record<string, string> = {
  ...REGISTRY_DESC_BY_PATH,
  "/tools/analog-scaling":
    "Tính toán nhanh chóng và chính xác việc quy đổi tín hiệu Analog 4-20mA về dải giá trị thực tế (Engineering Value) cho PLC.",
  "/tools/rs485-hex":
    "Tiện ích tra cứu nhanh và phân tích mã HEX, cấu trúc bit mapping truyền thông chuẩn RS485.",
  "/tools/wecon-modbus-map":
    "Ánh xạ 2 chiều địa chỉ thiết bị PLC WECON (M, D, X, Y, S, SM, SD, R, T, C, LC, HSC) sang Modbus 0-Based & 1-Based (+1 HMI Weintek).",
  "/tools/servo-axis-calculator":
    "Tính toán xung, tần số phát, tỷ số truyền hộp số & bánh răng điện tử cho Vít me bi, Đai răng, Thanh răng, Bàn xoay kèm cẩm nang cấu hình Servo.",
  "/tools/vd3e-homing-simulator":
    "Mô phỏng hoạt ảnh 2D cơ khí trục vít me & giản đồ sóng cho 30 phương pháp về gốc Homing chuẩn CiA 402 của Servo WECON VD3E.",
};

export default function ToolsHomePage() {
  const tools = routeConfig.filter(
    (r) => r.path !== "/tools" && r.showInSidebar,
  );

  return (
    <ToolLayout maxWidth="max-w-5xl">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 py-6">
        <div className="mb-2 space-y-4 text-left">
          <h1
            className="text-4xl font-bold tracking-tight text-foreground
              lg:text-5xl"
          >
            Tổng hợp 1 số công cụ{" "}
            <AboutHighlight
              text="Tự động héo"
              className="font-semibold italic"
            />
          </h1>
          <p className="max-w-3xl text-xl leading-relaxed text-muted-foreground">
            Bộ công cụ, tiện ích. Được thiết kế tối giản, với giao diện trực
            quan giúp xử lý & tính toán nhanh 1 vài tác vụ.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {tools.map((tool, index) => {
            const Icon = tool.icon;
            const isFeatured = index === 0;
            const isWide = index === 1;

            return (
              <Link
                key={tool.path}
                href={tool.path}
                className={cn(
                  `group relative flex min-h-55 overflow-hidden rounded-3xl
                  border bg-card text-card-foreground no-underline
                  transition-all duration-300 hover:-translate-y-1
                  hover:shadow-xl`,
                  isFeatured
                    ? `border-primary/20 bg-primary/5 md:col-span-2
                      md:row-span-2 md:min-h-114`
                    : "",
                  isWide
                    ? "bg-secondary/30 md:col-span-2 lg:col-span-2"
                    : "lg:col-span-1",
                )}
              >
                <div
                  className="pointer-events-none absolute inset-0 bg-linear-to-t
                    from-foreground/5 to-transparent opacity-0
                    transition-opacity group-hover:opacity-100"
                />

                <Card
                  className={cn(
                    `flex h-full w-full flex-col gap-0 border-0 bg-transparent
                    p-6 shadow-none ring-0`,
                    (isFeatured || isWide) && "sm:p-8",
                    !isFeatured && "justify-between",
                  )}
                >
                  <div className="flex items-start justify-between">
                    <div
                      className={cn(
                        `flex shrink-0 items-center justify-center rounded-2xl
                        transition-transform duration-300 group-hover:scale-110
                        group-hover:rotate-3`,
                        isFeatured
                          ? `h-16 w-16 bg-primary text-primary-foreground
                            shadow-lg shadow-primary/20`
                          : "h-12 w-12 bg-muted text-muted-foreground",
                      )}
                    >
                      {Icon && (
                        <Icon className={isFeatured ? "h-8 w-8" : "h-6 w-6"} />
                      )}
                    </div>
                    <ArrowRight
                      className="h-5 w-5 shrink-0 -translate-x-4
                        text-muted-foreground opacity-0 transition-all
                        group-hover:translate-x-0 group-hover:text-primary
                        group-hover:opacity-100"
                    />
                  </div>

                  <div className="mt-4">
                    <CardTitle
                      className={cn(
                        "mb-1.5 leading-snug tracking-tight",
                        isFeatured
                          ? "text-xl sm:text-3xl sm:font-bold"
                          : "text-lg font-semibold",
                      )}
                    >
                      {tool.label}
                    </CardTitle>
                    <CardDescription
                      className={cn(
                        "line-clamp-2 leading-relaxed",
                        isFeatured
                          ? "mt-2 sm:line-clamp-6 sm:text-base"
                          : "text-sm",
                      )}
                    >
                      {DESCRIPTIONS[tool.path] ||
                        "Công cụ tiện ích hỗ trợ nhanh chóng cho các dự án tự động hóa."}
                    </CardDescription>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      </div>
    </ToolLayout>
  );
}
