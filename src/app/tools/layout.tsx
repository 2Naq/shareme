import React from "react";
import type { Metadata } from "next";
import { ToolsSidebarLayout } from "@/components/tools-shell/ToolsSidebarLayout";

export const metadata: Metadata = {
  title: "Bộ Công Cụ Kỹ Thuật Điện & Tự Động Hóa",
  description:
    "Bộ 18 công cụ tính toán & mô phỏng trực quan cho kỹ sư PLC, Servo EtherCAT, Biến tần, PID, Modbus RS-485 và thiết kế tủ điện công nghiệp.",
};

export default function ToolsRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <ToolsSidebarLayout>{children}</ToolsSidebarLayout>;
}
