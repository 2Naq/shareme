"use client";

import React from "react";
import { Cpu, Binary, Radio, AlertTriangle } from "lucide-react";

export function DeviceStats({ devices }) {
  const total = devices.length;
  const bitCount = devices.filter((d) => d.type === "bit").length;
  const wordCount = devices.filter((d) => d.type === "word").length;
  const commCount = devices.filter((d) => d.category === "comm").length;
  const errorCount = devices.filter((d) => d.category === "error").length;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div
        className="flex items-center gap-3 rounded-2xl border border-border/60
          bg-card p-3.5"
      >
        <div className="rounded-xl bg-primary/10 p-2.5 text-primary">
          <Cpu className="h-5 w-5" />
        </div>
        <div>
          <div className="font-mono text-xl font-bold text-foreground">
            {total}
          </div>
          <div className="text-xs text-muted-foreground">Tổng Devices</div>
        </div>
      </div>

      <div
        className="flex items-center gap-3 rounded-2xl border border-border/60
          bg-card p-3.5"
      >
        <div className="rounded-xl bg-indigo-500/10 p-2.5 text-indigo-500">
          <Binary className="h-5 w-5" />
        </div>
        <div>
          <div className="font-mono text-xl font-bold text-foreground">
            {bitCount}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              / {wordCount}
            </span>
          </div>
          <div className="text-xs text-muted-foreground">
            Bit (M) / Word (D)
          </div>
        </div>
      </div>

      <div
        className="flex items-center gap-3 rounded-2xl border border-border/60
          bg-card p-3.5"
      >
        <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-500">
          <Radio className="h-5 w-5" />
        </div>
        <div>
          <div className="font-mono text-xl font-bold text-foreground">
            {commCount}
          </div>
          <div className="text-xs text-muted-foreground">
            Truyền Thông Serial
          </div>
        </div>
      </div>

      <div
        className="flex items-center gap-3 rounded-2xl border border-border/60
          bg-card p-3.5"
      >
        <div className="rounded-xl bg-amber-500/10 p-2.5 text-amber-500">
          <AlertTriangle className="h-5 w-5" />
        </div>
        <div>
          <div className="font-mono text-xl font-bold text-foreground">
            {errorCount}
          </div>
          <div className="text-xs text-muted-foreground">Cờ & Mã Lỗi</div>
        </div>
      </div>
    </div>
  );
}
