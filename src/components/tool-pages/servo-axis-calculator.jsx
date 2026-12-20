'use client';

import React from "react";
import ServoAxisCalculator from "@/components/tools/ServoAxisCalculator";
import ToolLayout from "@/components/ToolLayout";

export default function ServoAxisCalculatorPage() {
  return (
    <ToolLayout maxWidth="max-w-7xl">
      <ServoAxisCalculator />
    </ToolLayout>
  );
}
