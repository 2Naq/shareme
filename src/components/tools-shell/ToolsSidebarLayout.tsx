"use client";

import React from "react";
import { SidebarProvider as SidebarProviderBase } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/appSidebar";
import { AppHeader } from "@/components/layout/appHeader";
import { HashRedirectShim } from "@/components/tools-shell/HashRedirectShim";

const SidebarProvider = SidebarProviderBase as React.ComponentType<any>;

/**
 * Khung giao diện Công cụ — giữ nguyên 100% bố cục gốc của `apps/tools`
 * (shadcn SidebarProvider + AppSidebar + AppHeader + main cuộn riêng).
 * Nút bong bóng FeedbackBubble (DockHub) đã được mount toàn cục trong `Provider.tsx`.
 */
export function ToolsSidebarLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <HashRedirectShim />
      <SidebarProvider>
        <AppSidebar />
        <div className="flex h-screen w-full min-w-0 flex-col overflow-hidden">
          <AppHeader />
          <main className="flex-1 overflow-auto bg-muted/20">{children}</main>
        </div>
      </SidebarProvider>
    </>
  );
}
