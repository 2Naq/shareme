"use client";

import React from "react";
import { AlertCircle, Database, Layers, Radio } from "lucide-react";

export function InverterStats({ faults, registers, selectedBrand }) {
  const totalFaults = faults.length;
  const totalRegisters = registers.length;
  const coilCount = registers.filter((r) => r.type === "coil").length;
  const holdingCount = registers.filter((r) => r.type === "holding").length;

  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      <div
        className="flex items-center gap-3 rounded-2xl border border-border/60
          bg-card p-3.5 shadow-xs"
      >
        <div className="rounded-xl bg-red-500/10 p-2.5 text-red-500">
          <AlertCircle className="h-5 w-5" />
        </div>
        <div>
          <div className="font-mono text-xl font-bold text-foreground">
            {totalFaults}
          </div>
          <div className="text-xs text-muted-foreground">Mã lỗi & Cảnh báo</div>
        </div>
      </div>

      <div
        className="flex items-center gap-3 rounded-2xl border border-border/60
          bg-card p-3.5 shadow-xs"
      >
        <div className="rounded-xl bg-cyan-500/10 p-2.5 text-cyan-500">
          <Database className="h-5 w-5" />
        </div>
        <div>
          <div className="font-mono text-xl font-bold text-foreground">
            {totalRegisters}
          </div>
          <div className="text-xs text-muted-foreground">Thanh ghi Modbus</div>
        </div>
      </div>

      <div
        className="flex items-center gap-3 rounded-2xl border border-border/60
          bg-card p-3.5 shadow-xs"
      >
        <div className="rounded-xl bg-purple-500/10 p-2.5 text-purple-500">
          <Radio className="h-5 w-5" />
        </div>
        <div>
          <div className="font-mono text-xl font-bold text-foreground">
            {coilCount}{" "}
            <span className="text-xs font-normal text-muted-foreground">
              / {holdingCount}
            </span>
          </div>
          <div className="text-xs text-muted-foreground">
            Coil (0x) / Holding (4x)
          </div>
        </div>
      </div>

      <div
        className="flex items-center gap-3 rounded-2xl border border-border/60
          bg-card p-3.5 shadow-xs"
      >
        <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-500">
          <Layers className="h-5 w-5" />
        </div>
        <div>
          <div
            className="font-mono text-xl font-bold text-foreground capitalize"
          >
            {selectedBrand === "all" ? "10+ Hãng" : selectedBrand}
          </div>
          <div className="text-xs text-muted-foreground">Hãng biến tần</div>
        </div>
      </div>
    </div>
  );
}
