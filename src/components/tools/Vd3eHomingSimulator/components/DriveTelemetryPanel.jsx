"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Cpu } from "lucide-react";

function LedBit({ label, active, color = "emerald", sub }) {
  const activeMap = {
    emerald:
      "bg-emerald-500/15 border-emerald-500/60 text-emerald-600 dark:text-emerald-400",
    red: "bg-red-500/15 border-red-500/60 text-red-600 dark:text-red-400",
    blue: "bg-blue-500/15 border-blue-500/60 text-blue-600 dark:text-blue-400",
    amber:
      "bg-amber-500/15 border-amber-500/60 text-amber-600 dark:text-amber-400",
  };
  const dotMap = {
    emerald: "bg-emerald-500 shadow-[0_0_8px_#10b981]",
    red: "bg-red-500 shadow-[0_0_8px_#ef4444]",
    blue: "bg-blue-500 shadow-[0_0_8px_#3b82f6]",
    amber: "bg-amber-500 shadow-[0_0_8px_#f59e0b]",
  };

  return (
    <div
      className={`flex items-center justify-between rounded-lg border px-3 py-2
        text-xs transition-colors sm:text-sm ${
          active
            ? activeMap[color]
            : "border-border/70 bg-muted/30 text-muted-foreground"
        }`}
    >
      <div className="flex items-center gap-2">
        <span
          className={`h-2.5 w-2.5 shrink-0 rounded-full ${
            active ? dotMap[color] : "bg-muted-foreground/30"
          }`}
        />
        <span className="font-mono font-semibold">{label}</span>
      </div>
      <span className="font-mono text-xs font-medium">
        {sub ? `${sub} (${active ? 1 : 0})` : active ? "1" : "0"}
      </span>
    </div>
  );
}

export default function DriveTelemetryPanel({
  simulation,
  currentFrameIdx,
  isPlaying,
  hasStarted,
}) {
  const frame = simulation.frames[currentFrameIdx] || simulation.frames[0];
  const isDone = frame?.bit15 === 1;
  const isError = frame?.bit13 === 1;
  const isRunning = isPlaying && !isDone && !isError;

  // Màn hình LED 7 đoạn mô phỏng VD3E Panel (Chương 5 tài liệu VD3E)
  let ledDisplay = "ry";
  let ledLabel = "Servo Ready (6060h = 6 HM)";
  if (isError) {
    ledDisplay = "Er.OL";
    ledLabel = "Lỗi giới hạn hành trình (Overtravel)";
  } else if (isDone) {
    ledDisplay = "dOnE";
    ledLabel = "Về gốc hoàn tất (Bit 15 = 1)";
  } else if (hasStarted || currentFrameIdx > 0) {
    ledDisplay = `H.${String(simulation.method.id).padStart(2, "0")}`;
    ledLabel = isRunning ? "Đang chạy chu trình Homing..." : "Tạm dừng Homing";
  }

  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Cpu className="h-5 w-5 text-primary" />
            Servo Drive VD3E & EtherCAT
          </CardTitle>
          <Badge variant="outline" className="font-mono text-xs">
            6098h = {simulation.method.id}
          </Badge>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Mặt Panel LED 5 chữ số đặc trưng của VD3E */}
        <div
          className="flex items-center justify-between rounded-xl border
            border-slate-700 bg-slate-950 p-3.5 shadow-inner"
        >
          <div>
            <div
              className="text-xs font-semibold tracking-wider text-slate-400
                uppercase"
            >
              WECON VD3E Panel
            </div>
            <div className="mt-0.5 text-sm text-slate-200">{ledLabel}</div>
          </div>
          <div
            className="flex items-center gap-2 rounded-lg border
              border-slate-800 bg-black px-4 py-2"
          >
            <span
              className={`font-mono text-2xl font-bold tracking-widest ${
                isError
                  ? "text-red-500 drop-shadow-[0_0_6px_rgba(239,68,68,0.8)]"
                  : isDone
                    ? `text-emerald-400
                      drop-shadow-[0_0_6px_rgba(52,211,153,0.8)]`
                    : "text-rose-500 drop-shadow-[0_0_6px_rgba(244,63,94,0.8)]"
                }`}
            >
              {ledDisplay}
            </span>
          </div>
        </div>

        {/* Tọa độ & Vận tốc tức thời */}
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
            <div className="text-xs text-muted-foreground sm:text-sm">
              Vị trí thực (<code className="font-mono">6064h</code>)
            </div>
            <div
              className="mt-0.5 font-mono text-lg font-bold text-foreground
                sm:text-xl"
            >
              {frame ? frame.logicalPos.toFixed(2) : "0.00"}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                mm
              </span>
            </div>
          </div>
          <div className="rounded-xl border border-border/70 bg-muted/40 p-3">
            <div className="text-xs text-muted-foreground sm:text-sm">
              Vận tốc (<code className="font-mono">606Ch</code>)
            </div>
            <div
              className="mt-0.5 font-mono text-lg font-bold text-foreground
                sm:text-xl"
            >
              {frame
                ? `${frame.v >= 0 ? "+" : ""}${frame.v.toFixed(1)}`
                : "0.0"}{" "}
              <span className="text-sm font-normal text-muted-foreground">
                mm/s
              </span>
            </div>
          </div>
        </div>

        {/* Từ trạng thái 6041h & Từ điều khiển 6040h */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-muted-foreground">
              Statusword <code className="font-mono">6041h</code>
            </span>
            <code
              className="rounded bg-muted px-2 py-0.5 font-mono text-xs
                font-semibold"
            >
              0x
              {(frame?.statusword ?? 0x0437)
                .toString(16)
                .toUpperCase()
                .padStart(4, "0")}
            </code>
          </div>
          <div className="grid grid-cols-2 gap-1.5">
            <LedBit
              label="Bit 15 Done"
              active={Boolean(frame?.bit15)}
              color="emerald"
            />
            <LedBit
              label="Bit 12 Attained"
              active={Boolean(frame?.bit12)}
              color="emerald"
            />
            <LedBit
              label="Bit 10 Target"
              active={Boolean(frame?.bit10)}
              color="blue"
            />
            <LedBit
              label="Bit 13 Error"
              active={Boolean(frame?.bit13)}
              color="red"
            />
          </div>
        </div>

        {/* Thanh ghi Ngõ vào số 60FDh (Digital Inputs) */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-muted-foreground">
              Digital Inputs <code className="font-mono">60FDh</code>
            </span>
            <code className="rounded bg-muted px-2 py-0.5 font-mono text-xs">
              6040h: 0x
              {(frame?.controlword ?? 0x000f)
                .toString(16)
                .toUpperCase()
                .padStart(4, "0")}
            </code>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            <LedBit
              label="N-OT"
              active={Boolean(frame?.not)}
              color="red"
              sub="b0"
            />
            <LedBit
              label="P-OT"
              active={Boolean(frame?.pot)}
              color="amber"
              sub="b1"
            />
            <LedBit
              label="HOME"
              active={Boolean(frame?.hw)}
              color="blue"
              sub="b2"
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
