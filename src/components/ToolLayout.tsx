'use client';

import React from 'react';
import { cn } from '@/lib/utils';

/**
 * Khung nội dung của từng công cụ (khớp `apps/tools/src/components/ToolLayout`).
 * Sidebar + Header nằm trong `src/app/tools/layout.tsx`.
 */
export default function ToolLayout({
  children,
  maxWidth = 'max-w-5xl',
}: {
  children: React.ReactNode;
  maxWidth?: string;
  title?: string;
  description?: string;
}) {
  return (
    <div className={cn('mx-auto h-full p-4 md:p-8', maxWidth)}>
      {children}
      <div className="h-10 bg-transparent" />
    </div>
  );
}
