'use client';

import React from 'react';
import { RootProvider } from 'fumadocs-ui/provider/next';
import { Toaster } from 'sonner';
import CustomSearchDialog from '@/components/search/CustomSearchDialog';
import { PwaRegistrar } from '@/components/PwaRegistrar';

export function Provider({ children }: { children: React.ReactNode }) {
  return (
    <RootProvider
      search={{
        SearchDialog: CustomSearchDialog,
      }}
      theme={{
        enabled: true,
        defaultTheme: 'system',
      }}
    >
      {children}
      <Toaster richColors position="bottom-right" />
      <PwaRegistrar />
    </RootProvider>
  );
}
