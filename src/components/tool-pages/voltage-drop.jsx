"use client";

import React from "react";
import VoltageDropCalculator from "@/components/tools/VoltageDropCalculator";
import ToolLayout from "@/components/ToolLayout";

export default function VoltageDropPage() {
  return (
    <ToolLayout>
      <VoltageDropCalculator />
    </ToolLayout>
  );
}
