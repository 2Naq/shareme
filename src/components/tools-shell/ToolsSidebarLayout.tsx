'use client';

import React from 'react';
import { TooltipProvider } from '@/components/ui/tooltip';
import { SidebarProvider as SidebarProviderBase } from '@/components/ui/sidebar';
import { AppSidebar } from '@/components/layout/appSidebar';
import { AppHeader } from '@/components/layout/appHeader';
import { FeedbackBubble } from '@/components/FeedbackBubble';
import { HashRedirectShim } from '@/components/tools-shell/HashRedirectShim';

const SidebarProvider = SidebarProviderBase as React.ComponentType<any>;

/**
 * Khung giao diện Công cụ — giữ nguyên 100% bố cục gốc của `apps/tools`
 * (shadcn SidebarProvider + AppSidebar + AppHeader + main cuộn riêng).
 */
export function ToolsSidebarLayout({ children }: { children: React.ReactNode }) {
  return (
    <TooltipProvider>
      <HashRedirectShim />
      <SidebarProvider>
        <AppSidebar />
        <div className="flex h-screen w-full min-w-0 flex-col overflow-hidden">
          <AppHeader />
          <main className="bg-muted/20 flex-1 overflow-auto">{children}</main>
        </div>
        <FeedbackBubble />
      </SidebarProvider>
    </TooltipProvider>
  );
}
