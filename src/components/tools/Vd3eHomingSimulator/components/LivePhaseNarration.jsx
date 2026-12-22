"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  CheckCircle2,
  ListChecks,
  ArrowRight,
} from "lucide-react";

export default function LivePhaseNarration({
  simulation,
  currentFrameIdx,
  onSeekTime,
}) {
  const frame = simulation.frames[currentFrameIdx] || simulation.frames[0];
  const activePhaseIdx = frame?.phaseIndex ?? 0;
  const phases = simulation.phases || [];
  const { method, hasError, errorMessage } = simulation;

  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="pb-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <ListChecks className="h-5 w-5 text-primary" />
            Diễn Giải Quỹ Đạo Từng Pha — {method.title}
          </CardTitle>
          <div className="flex items-center gap-1.5">
            <Badge variant="outline" className="font-mono text-xs sm:text-sm">
              Điểm dừng: {method.homeLocation}
            </Badge>
          </div>
        </div>
        <p className="text-sm leading-relaxed text-muted-foreground">
          {method.summary}
        </p>
      </CardHeader>

      <CardContent className="space-y-3">
        {/* Cảnh báo Overtravel nếu có */}
        {hasError && (
          <div
            className="flex items-start gap-2.5 rounded-xl border
              border-red-500/40 bg-red-500/10 p-3.5 text-sm text-red-600
              dark:text-red-400"
          >
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <div className="font-semibold">
                Cảnh báo Overtravel (Chạm giới hạn hành trình)!
              </div>
              <div className="mt-0.5 leading-relaxed">{errorMessage}</div>
            </div>
          </div>
        )}

        {/* Danh sách các pha tuần tự — click vào từng pha để nhảy tới pha đó */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {phases.map((phase, idx) => {
            const isActive = idx === activePhaseIdx;
            const isPast =
              idx < activePhaseIdx || (frame?.bit15 === 1 && !hasError);
            const isDoneStep =
              phase.id === "homing_done" || phase.id === "latch";

            return (
              <button
                key={`${phase.id}-${idx}`}
                type="button"
                onClick={() => onSeekTime && onSeekTime(phase.startTime)}
                className={`flex flex-col justify-between rounded-xl border
                p-3.5 text-left transition-all ${
                  isActive
                    ? isDoneStep && !hasError
                      ? `border-emerald-500 bg-emerald-500/10 ring-1
                        ring-emerald-500/30`
                      : "border-primary bg-primary/10 ring-1 ring-primary/30"
                    : isPast
                      ? "border-emerald-500/30 bg-emerald-500/4"
                      : "border-border/70 bg-muted/20 hover:bg-muted/40"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded px-2
                    py-0.5 font-mono text-xs font-bold ${
                      isActive
                        ? "bg-primary text-primary-foreground"
                        : isPast
                          ? `bg-emerald-500/20 text-emerald-600
                            dark:text-emerald-400`
                          : "bg-muted text-muted-foreground"
                    }`}
                  >
                    {isPast && !isActive ? (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    ) : (
                      <ArrowRight className="h-3.5 w-3.5" />
                    )}
                    Pha {idx + 1}
                  </span>
                  <span className="font-mono text-xs text-muted-foreground">
                    {phase.startTime.toFixed(2)}s → {phase.endTime.toFixed(2)}s
                  </span>
                </div>

                <div
                  className="mt-2 text-sm leading-snug font-semibold
                    text-foreground"
                >
                  {phase.label}
                </div>
                <div
                  className="mt-1.5 text-xs leading-relaxed
                    text-muted-foreground sm:text-sm"
                >
                  {phase.detail}
                </div>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
