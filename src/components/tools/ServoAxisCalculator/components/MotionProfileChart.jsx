"use client";

import React, { useState } from "react";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import { LineChart, Line, XAxis, YAxis, CartesianGrid } from "recharts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { ZoomIn, ZoomOut, RotateCcw, TrendingUp } from "lucide-react";
import { useChartZoomPan } from "@/hooks/use-chart-zoom-pan";

const chartConfig = {
  velocity: { label: "Vận tốc (Unit/s)", color: "#3b82f6" },
  position: { label: "Quãng đường (Unit)", color: "#22c55e" },
  acceleration: { label: "Gia tốc (Unit/s²)", color: "#f97316" },
};

export default function MotionProfileChart({ result, curveType }) {
  const [showAccel, setShowAccel] = useState(true);
  const data = result.profileData || [];

  const minT = 0;
  const maxT = data.length > 0 ? data[data.length - 1].timeMs : 1000;

  const {
    left,
    right,
    isZoomed,
    isDragging,
    containerRef,
    zoomIn,
    zoomOut,
    resetZoom,
    handlers,
  } = useChartZoomPan({ minDomain: minT, maxDomain: maxT });

  const curveTitle =
    curveType === "Quintic"
      ? "Đa thức bậc 5 (Quintic Curve — Êm tuyệt đối)"
      : curveType === "S"
        ? "Đường cong chữ S (S-shaped Curve — Giảm rung chấn)"
        : "Đường cong hình thang (T-shaped Curve — Tăng tốc thẳng)";

  return (
    <Card className="border-border shadow-sm">
      <CardHeader
        className="flex flex-col gap-2 pb-2 sm:flex-row sm:items-center
          sm:justify-between"
      >
        <div>
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <TrendingUp className="h-5 w-5 text-primary" />
            Biểu Đồ Động Học Biên Dạng Bước Chạy — {curveTitle}
          </CardTitle>
          <p className="mt-0.5 text-xs text-muted-foreground sm:text-sm">
            {result.isTriangular
              ? "Lưu ý: Quãng đường ngắn nên trục tự động chuyển sang Biên dạng Tam giác (chưa kịp đạt vận tốc đỉnh đã phải giảm tốc)."
              : `Tăng tốc: ${(result.actualTAcc * 1000).toFixed(0)} ms → Chạy đều: ${(result.tConst * 1000).toFixed(0)} ms → Giảm tốc: ${(result.actualTAcc * 1000).toFixed(0)} ms.`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="mr-2 flex items-center gap-1.5">
            <Switch
              id="toggle-accel"
              checked={showAccel}
              onCheckedChange={setShowAccel}
            />
            <Label htmlFor="toggle-accel" className="text-xs sm:text-sm">
              Hiện Gia tốc
            </Label>
          </div>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={zoomIn}
            title="Phóng to"
          >
            <ZoomIn className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            size="icon"
            className="h-8 w-8"
            onClick={zoomOut}
            title="Thu nhỏ"
          >
            <ZoomOut className="h-4 w-4" />
          </Button>
          {isZoomed && (
            <Button
              variant="outline"
              size="sm"
              className="h-8 text-xs"
              onClick={resetZoom}
            >
              <RotateCcw className="mr-1 h-3.5 w-3.5" /> Reset
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent>
        <div
          ref={containerRef}
          className={`relative select-none ${
            isDragging ? "cursor-grabbing" : "cursor-grab"
          }`}
          {...handlers}
        >
          <ChartContainer config={chartConfig} className="h-75 w-full">
            <LineChart
              data={data}
              margin={{ top: 10, right: 20, left: 6, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" opacity={0.25} />
              <XAxis
                dataKey="timeMs"
                type="number"
                domain={[left, right]}
                allowDataOverflow
                tickFormatter={(v) => `${v}ms`}
                className="text-xs"
              />
              <YAxis yAxisId="left" className="text-xs" />
              <YAxis yAxisId="right" orientation="right" className="text-xs" />
              <ChartTooltip content={<ChartTooltipContent />} />
              <ChartLegend content={<ChartLegendContent />} />

              <Line
                yAxisId="left"
                type="monotone"
                dataKey="velocity"
                name={`Vận tốc (${result.unit}/s)`}
                stroke="#3b82f6"
                strokeWidth={2.5}
                dot={false}
                isAnimationActive={false}
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="position"
                name={`Vị trí (${result.unit})`}
                stroke="#22c55e"
                strokeWidth={2.2}
                dot={false}
                isAnimationActive={false}
              />
              {showAccel && (
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="acceleration"
                  name={`Gia tốc (${result.unit}/s²)`}
                  stroke="#f97316"
                  strokeWidth={1.8}
                  strokeDasharray="5 3"
                  dot={false}
                  isAnimationActive={false}
                />
              )}
            </LineChart>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
