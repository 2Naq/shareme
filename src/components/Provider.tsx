"use client";

import React from "react";
import { RootProvider } from "fumadocs-ui/provider/next";
import { Toaster } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import CustomSearchDialog from "@/components/search/CustomSearchDialog";
import { FloatingAssistHub } from "@/components/dock/FloatingAssistHub";
import { PwaRegistrar } from "@/components/PwaRegistrar";
import PwaUpdateNotification from "@/components/PwaUpdateNotification";
import { NotesProvider } from "@/lib/notes/notes-store";
import { NotesDrawer } from "@/components/notes/NotesDrawer";
import { TextSelectionToolbar } from "@/components/notes/TextSelectionToolbar";
import { viTranslations } from "@/lib/i18n-vi";

export function Provider({ children }: { children: React.ReactNode }) {
  return (
    <RootProvider
      i18n={{
        locale: "vi",
        translations: viTranslations,
      }}
      search={{
        SearchDialog: CustomSearchDialog,
      }}
      theme={{
        enabled: true,
        defaultTheme: "system",
      }}
    >
      <TooltipProvider>
        <NotesProvider>
          {children}
          <TextSelectionToolbar />
          <NotesDrawer />
          <FloatingAssistHub />
          <PwaUpdateNotification />
          <Toaster richColors position="bottom-right" />
          <PwaRegistrar />
        </NotesProvider>
      </TooltipProvider>
    </RootProvider>
  );
}
