"use client";

import React, { Suspense } from "react";
import dynamic from "next/dynamic";
import ErrorBoundary from "@/components/ErrorBoundary";

function ToolLoadingSkeleton() {
  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-10">
      <div className="h-8 w-64 animate-pulse rounded-lg bg-muted" />
      <div
        className="mt-3 h-4 w-96 max-w-full animate-pulse rounded bg-muted/70"
      />
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div
          className="h-64 animate-pulse rounded-2xl border border-border
            bg-card"
        />
        <div
          className="h-64 animate-pulse rounded-2xl border border-border
            bg-card"
        />
      </div>
    </div>
  );
}

const TOOL_COMPONENTS: Record<string, React.ComponentType<any>> = {
  "servo-axis-calculator": dynamic(
    () => import("@/components/tool-pages/servo-axis-calculator"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "vd3e-homing-simulator": dynamic(
    () => import("@/components/tool-pages/vd3e-homing-simulator"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "pid-simulator": dynamic(
    () => import("@/components/tool-pages/pid-simulator"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "analog-scaling": dynamic(
    () => import("@/components/tool-pages/analog-scaling"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "electrical-calculator": dynamic(
    () => import("@/components/tool-pages/electrical-calculator"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "voltage-drop": dynamic(
    () => import("@/components/tool-pages/voltage-drop"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "resistor-calculator": dynamic(
    () => import("@/components/tool-pages/resistor-calculator"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "wecon-modbus-map": dynamic(
    () => import("@/components/tool-pages/wecon-modbus-map"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "bit-word-devices-fx": dynamic(
    () => import("@/components/tool-pages/bit-word-devices-fx"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "inverter-faults": dynamic(
    () => import("@/components/tool-pages/inverter-faults"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "rs485-hex": dynamic(() => import("@/components/tool-pages/rs485-hex"), {
    ssr: false,
    loading: ToolLoadingSkeleton,
  }),
  "data-conversion": dynamic(
    () => import("@/components/tool-pages/data-conversion"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "qr-generator": dynamic(() => import("@/components/tool-pages/qr-code"), {
    ssr: false,
    loading: ToolLoadingSkeleton,
  }),
  "qr-code": dynamic(() => import("@/components/tool-pages/qr-code"), {
    ssr: false,
    loading: ToolLoadingSkeleton,
  }),
  "qr-scanner": dynamic(
    () => import("@/components/tool-pages/qr-code-scanner"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "qr-code-scanner": dynamic(
    () => import("@/components/tool-pages/qr-code-scanner"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "cable-cutting": dynamic(
    () => import("@/components/tool-pages/cable-cutting"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
  "hmi-intro": dynamic(() => import("@/components/tool-pages/hmi-intro"), {
    ssr: false,
    loading: ToolLoadingSkeleton,
  }),
  "inverter-intro": dynamic(
    () => import("@/components/tool-pages/inverter-intro"),
    { ssr: false, loading: ToolLoadingSkeleton },
  ),
};

export function ToolClientRenderer({ slug }: { slug: string }) {
  const Component = TOOL_COMPONENTS[slug];
  if (!Component) return null;

  return (
    <ErrorBoundary>
      <Suspense fallback={<ToolLoadingSkeleton />}>
        <Component />
      </Suspense>
    </ErrorBoundary>
  );
}
