"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Gauge } from "lucide-react";
import { MathRenderInline } from "@/components/MathRenderer";

export default function ResultCard({ calculations, statusEvaluation }) {
  const {
    deltaU,
    deltaU_percent,
    uEnd,
    loadCurrent,
    deltaP,
    deltaP_percent,
    efficiency,
  } = calculations;

  const StatusIcon = statusEvaluation.icon;

  return (
    <Card className="relative overflow-hidden border-primary/20 bg-primary/5">
      <div className="absolute top-0 right-0 p-4 opacity-10">
        <Gauge className="h-24 w-24 text-primary" />
      </div>

      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-xl text-primary">
          <Gauge className="h-5 w-5" />
          Kết quả đo sụt áp
        </CardTitle>
      </CardHeader>

      <CardContent className="relative z-10 space-y-6">
        {/* Tỉ lệ sụt áp chính */}
        <div className="flex items-baseline justify-between">
          <div>
            <span
              className="block text-xs font-semibold tracking-wider
                text-muted-foreground uppercase"
            >
              Độ sụt áp sấp xỉ
            </span>
            <div className="mt-1 font-mono text-4xl font-black text-primary">
              {deltaU.toFixed(2)} <span className="text-xl">V</span>
            </div>
          </div>
          <div className="text-right">
            <span
              className="block text-xs font-semibold tracking-wider
                text-muted-foreground uppercase"
            >
              Tỷ lệ sụt áp %
            </span>
            <div
              className={`mt-1 font-mono text-3xl font-black ${
                deltaU_percent > 5
                  ? "text-red-500"
                  : deltaU_percent > 3
                    ? "text-amber-500"
                    : "text-green-600 dark:text-green-400"
                }`}
            >
              {deltaU_percent.toFixed(2)}%
            </div>
          </div>
        </div>

        {/* Tiến trình trực quan của phần trạng thái sụt áp */}
        <div className="space-y-1">
          <div className="flex h-3 w-full overflow-hidden rounded-full bg-muted">
            <div
              className="h-full bg-green-500 transition-all duration-300"
              style={{
                width: `${Math.min(deltaU_percent, 3) * (100 / 5)}%`,
              }}
            />
            {deltaU_percent > 3 && (
              <div
                className="h-full bg-amber-500 transition-all duration-300"
                style={{
                  width: `${Math.min(deltaU_percent - 3, 2) * (100 / 5)}%`,
                }}
              />
            )}
            {deltaU_percent > 5 && (
              <div
                className="h-full flex-1 bg-red-500 transition-all duration-300"
              />
            )}
          </div>
          <div
            className="flex justify-between px-0.5 font-mono text-[10px]
              font-semibold text-muted-foreground"
          >
            <span>0%</span>
            <span>Tối ưu (3%)</span>
            <span>Tối đa (5%)</span>
          </div>
        </div>

        {/* Trạng thái đánh giá */}
        <div
          className={`flex items-start gap-3 rounded-lg border p-3
            ${statusEvaluation.color}`}
        >
          {StatusIcon && <StatusIcon className="mt-0.5 size-5 shrink-0" />}
          <div>
            <div className="mb-1 text-sm leading-none font-bold">
              {statusEvaluation.label}
            </div>
            <div className="text-xs leading-relaxed opacity-90">
              {statusEvaluation.desc}
            </div>
          </div>
        </div>

        {/* Chi tiết phụ tải nhận được */}
        <div className="grid grid-cols-2 gap-4 border-t pt-2 text-sm">
          <div>
            <span
              className="flex items-center gap-1 text-xs text-muted-foreground"
            >
              Điện áp tại phụ tải {MathRenderInline("$U_{tải}$")}
            </span>
            <span className="font-mono text-base font-bold text-foreground">
              {uEnd.toFixed(1)} V
            </span>
          </div>
          <div>
            <span
              className="flex items-center gap-1 text-xs text-muted-foreground"
            >
              Dòng điện tải {MathRenderInline("$I_{tải}$")}
            </span>
            <span className="font-mono text-base font-bold text-foreground">
              {loadCurrent.toFixed(2)} A
            </span>
          </div>
          <div>
            <span className="block text-xs text-muted-foreground">
              Hao tổn công suất (ΔP)
            </span>
            <span className="font-mono text-base font-bold text-rose-500">
              {deltaP > 1000
                ? `${(deltaP / 1000).toFixed(3)} kW`
                : `${deltaP.toFixed(1)} W`}
            </span>
          </div>
          <div>
            <span className="block text-xs text-muted-foreground">
              Hao tổn công suất (%)
            </span>
            <span className="font-mono text-base font-bold text-rose-500">
              {deltaP_percent.toFixed(2)}%
            </span>
          </div>
        </div>

        {/* Hiệu suất truyền tải */}
        <div
          className="flex items-center justify-between rounded-xl border
            bg-background p-3"
        >
          <div>
            <span className="block text-xs font-medium text-muted-foreground">
              Hiệu suất truyền tải đường dây
            </span>
            <span className="text-sm font-bold text-foreground">
              Tỷ lệ công suất hữu ích
            </span>
          </div>
          <Badge
            variant="outline"
            className="border-primary/20 bg-primary/5 px-3 py-1 font-mono
              text-lg text-primary"
          >
            {efficiency.toFixed(2)}%
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}
