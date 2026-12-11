import React from "react";
import { SidebarProvider } from "../ui/sidebar";
import { AppSidebar } from "../layout/appSidebar";
import { AppHeader } from "../layout/appHeader";
import { FeedbackBubble } from "../FeedbackBubble";

import { cn } from "@/lib/utils";

export default function ToolLayout({ children, maxWidth = "max-w-5xl" }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <div className="flex h-screen w-full flex-col overflow-hidden">
        <AppHeader />
        <main className="bg-muted/20 flex-1 scrollbar-gutter-stable overflow-auto">
          <div className={cn("mx-auto h-full p-4 md:p-8", maxWidth)}>
            {children}
            <div className="h-10 bg-transparent" />
          </div>
        </main>
      </div>

      {/* Floating GitHub Feedback & Contribution Bubble */}
      <FeedbackBubble />
    </SidebarProvider>
  );
}
