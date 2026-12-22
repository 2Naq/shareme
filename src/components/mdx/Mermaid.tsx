"use client";

import React, { useEffect, useId, useState } from "react";
import { useTheme } from "next-themes";

export function Mermaid({ chart }: { chart: string }) {
  const id = useId().replace(/:/g, "");
  const { resolvedTheme } = useTheme();
  const [svg, setSvg] = useState<string>("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function renderDiagram() {
      if (!chart?.trim()) return;
      try {
        const mermaidMod = await import("mermaid");
        const mermaid = mermaidMod.default;
        const isDark = resolvedTheme === "dark";

        mermaid.initialize({
          startOnLoad: false,
          securityLevel: "loose",
          theme: isDark ? "dark" : "default",
          fontFamily: "var(--font-sans), ui-sans-serif, system-ui, sans-serif",
        });

        const uniqueId = `mermaid-${id}-${Math.random().toString(36).slice(2, 8)}`;
        const { svg: renderedSvg } = await mermaid.render(
          uniqueId,
          chart.trim(),
        );
        if (!cancelled) {
          setSvg(renderedSvg);
          setError(null);
        }
      } catch (err: any) {
        if (!cancelled) {
          setError(err?.message || "Lỗi hiển thị biểu đồ Mermaid");
        }
      }
    }

    renderDiagram();
    return () => {
      cancelled = true;
    };
  }, [chart, id, resolvedTheme]);

  if (error) {
    return (
      <pre
        className="my-4 overflow-x-auto rounded-xl border border-destructive/40
          bg-destructive/5 p-4 font-mono text-xs text-destructive"
      >
        {chart}
      </pre>
    );
  }

  if (!svg) {
    return (
      <div
        className="my-6 flex min-h-32 items-center justify-center rounded-xl
          border bg-muted/30 p-6 text-xs text-muted-foreground"
      >
        Đang dựng sơ đồ kỹ thuật...
      </div>
    );
  }

  return (
    <div
      className="not-prose my-6 flex justify-center overflow-x-auto rounded-xl
        border bg-card p-4 shadow-xs [&_svg]:max-w-full"
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  );
}
