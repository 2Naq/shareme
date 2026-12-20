import React from "react";
import { SharedSectionDocsLayout } from "@/components/docs/SharedSectionDocsLayout";

export default function OtherDocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SharedSectionDocsLayout section="other">
      {children}
    </SharedSectionDocsLayout>
  );
}
