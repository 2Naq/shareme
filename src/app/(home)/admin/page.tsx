import React from "react";
import type { Metadata } from "next";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";

export const metadata: Metadata = {
  title: "Quản Trị Tài Khoản & Hạn Mức — ShareMe",
  description: "Bảng điều khiển quản trị tài khoản và hạn mức ghi chú.",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminPage() {
  return <AdminDashboardClient />;
}
