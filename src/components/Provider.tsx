"use client";

import React from "react";
import { RootProvider } from "fumadocs-ui/provider/next";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import CustomSearchDialog from "@/components/search/CustomSearchDialog";
import { FeedbackBubble } from "@/components/FeedbackBubble";
import { PwaRegistrar } from "@/components/PwaRegistrar";

export function Provider({ children }: { children: React.ReactNode }) {
  return (
    <RootProvider
      search={{
        SearchDialog: CustomSearchDialog,
      }}
      theme={{
        enabled: true,
        defaultTheme: "system",
      }}
    >
      <TooltipProvider>
        {children}
        <FeedbackBubble />
        <Toaster richColors position="bottom-right" />
        <PwaRegistrar />
      </TooltipProvider>
    </RootProvider>
  );
}
