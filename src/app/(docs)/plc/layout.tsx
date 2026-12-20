import React from "react";
import { SharedSectionDocsLayout } from "@/components/docs/SharedSectionDocsLayout";

export default function PlcDocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SharedSectionDocsLayout section="plc">{children}</SharedSectionDocsLayout>
  );
}
