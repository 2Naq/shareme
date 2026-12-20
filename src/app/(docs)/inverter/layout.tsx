import React from "react";
import { SharedSectionDocsLayout } from "@/components/docs/SharedSectionDocsLayout";

export default function InverterDocsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SharedSectionDocsLayout section="inverter">
      {children}
    </SharedSectionDocsLayout>
  );
}
