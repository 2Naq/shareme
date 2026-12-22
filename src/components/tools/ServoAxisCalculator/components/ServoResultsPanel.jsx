"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertTriangle,
  Copy,
  Zap,
  Activity,
  RotateCw,
  Clock,
  Cpu,
  CheckCircle2,
} from "lucide-react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import MathRendererBlock from "@/components/MathRenderer";

function formatFreq(hz) {
  if (hz >= 1_000_000) return `${(hz / 1_000_000).toFixed(3)} MHz`;
  if (hz >= 1_000) return `${(hz / 1_000).toFixed(2)} kHz`;
  return `${hz.toFixed(1)} Hz`;
}

function CopyParamRow({ label, subLabel, value, onCopy }) {
  return (
    <div
      className="flex items-center justify-between gap-2 rounded-xl border
        border-border/70 bg-muted/30 px-3.5 py-2.5"
    >
      <div>
        <div className="text-sm font-semibold text-foreground">{label}</div>
        {subLabel && (
          <div className="text-xs text-muted-foreground">{subLabel}</div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <code
          className="rounded-md border border-border bg-background px-2.5 py-1
            font-mono text-sm font-bold"
        >
          {value}
        </code>
        <Button
          size="icon"
          variant="ghost"
          className="h-8 w-8 shrink-0"
          onClick={() =>
            onCopy(String(value), `Đã sao chép: ${label} = ${value}`)
          }
          title="Sao chép giá trị"
        >
          <Copy className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

function fmtTexInt(num) {
  return Math.round(num).toLocaleString("en-US").replace(/,/g, "{,}");
}

export default function ServoResultsPanel({ result }) {
  const { copyToClipboard } = useCopyToClipboard();
  const isRotation = result.unit === "°";
  const unitTex = isRotation ? String.raw`^\circ` : String.raw`\text{ mm}`;
  const speedUnitTex = isRotation
    ? String.raw`^\circ\text{/s}`
    : String.raw`\text{ mm/s}`;

  const liveLatexFormula =
    result.controlMode === "ethercat"
      ? String.raw`N_{\text{pulse}} = \frac{${fmtTexInt(result.encoderPpr)} \times ${result.simpGearNum}}{${Number(result.workbenchPerCircle.toFixed(3))} \times ${result.simpGearDen}} \times ${result.moveDistance} = ${fmtTexInt(result.totalCommandPulses)}\text{ pulse}, \qquad n_{\text{motor}} = \frac{${result.targetSpeed} \times 60}{${Number(result.workbenchPerCircle.toFixed(3))}} \times \frac{${result.simpGearNum}}{${result.simpGearDen}} = ${result.motorRpm.toFixed(1)}\text{ RPM}`
      : String.raw`\frac{\text{CMX}}{\text{CDV}} = \frac{${fmtTexInt(result.encoderPpr)} \times ${result.simpGearNum} \times ${Number(result.actualStepPerCommandPulse.toFixed(5))}}{${Number(result.workbenchPerCircle.toFixed(3))} \times ${result.simpGearDen}} = \frac{${result.egrNum}}{${result.egrDen}}, \qquad N_{\text{cmd}} = \frac{${result.moveDistance}${unitTex}}{${Number(result.actualStepPerCommandPulse.toFixed(5))}} = ${fmtTexInt(result.totalCommandPulses)}\text{ pulse}\;(@\;${result.targetSpeed}${speedUnitTex} \Rightarrow ${formatFreq(result.commandPulseFreqHz)})`;

  return (
    <div className="space-y-4">
      {/* Cảnh báo quá tốc / vượt tần số phát xung / lỗi Er.35 */}
      {result.warnings.length > 0 && (
        <div className="space-y-2">
          {result.warnings.map((w, idx) => (
            <div
              key={idx}
              className={`flex items-start gap-2.5 rounded-xl border p-3.5
              text-sm ${
                w.level === "error"
                  ? `border-red-500/45 bg-red-500/10 text-red-600
                    dark:text-red-400`
                  : `border-amber-500/45 bg-amber-500/10 text-amber-700
                    dark:text-amber-300`
              }`}
            >
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <span className="leading-relaxed">{w.text}</span>
            </div>
          ))}
        </div>
      )}

      {/* 4 Thẻ KPI chính: Số xung, Tần số phát, Tốc độ RPM & Thời gian bước chạy */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div
            className="flex items-center justify-between text-xs
              text-muted-foreground sm:text-sm"
          >
            <span>Tổng số xung cần phát</span>
            <Zap className="h-4 w-4 text-blue-500" />
          </div>
          <div
            className="mt-1.5 font-mono text-xl font-bold text-blue-600
              sm:text-2xl dark:text-blue-400"
          >
            {Math.round(result.totalCommandPulses).toLocaleString("en-US")}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            Cho quãng đường {result.moveDistance} {result.unit} (
            {result.commandPulsesPerUnit.toFixed(2)} xung/{result.unit})
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div
            className="flex items-center justify-between text-xs
              text-muted-foreground sm:text-sm"
          >
            <span>Tần số phát xung đỉnh</span>
            <Activity className="h-4 w-4 text-amber-500" />
          </div>
          <div
            className="mt-1.5 font-mono text-xl font-bold text-amber-600
              sm:text-2xl dark:text-amber-400"
          >
            {formatFreq(result.commandPulseFreqHz)}
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            {Math.round(result.commandPulseFreqHz).toLocaleString("en-US")}{" "}
            pulse/s @ {result.targetSpeed} {result.unit}/s
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div
            className="flex items-center justify-between text-xs
              text-muted-foreground sm:text-sm"
          >
            <span>Tốc độ Động cơ Servo</span>
            <RotateCw className="h-4 w-4 text-emerald-500" />
          </div>
          <div
            className="mt-1.5 font-mono text-xl font-bold text-emerald-600
              sm:text-2xl dark:text-emerald-400"
          >
            {result.motorRpm.toFixed(1)} <span className="text-sm">RPM</span>
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            Quay {result.motorRevolutions.toFixed(3)} vòng motor (Tải:{" "}
            {result.loadRevolutions.toFixed(3)} vòng)
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-sm">
          <div
            className="flex items-center justify-between text-xs
              text-muted-foreground sm:text-sm"
          >
            <span>Thời gian & Bước mịn</span>
            <Clock className="h-4 w-4 text-purple-500" />
          </div>
          <div
            className="mt-1.5 font-mono text-xl font-bold text-purple-600
              sm:text-2xl dark:text-purple-400"
          >
            {(result.totalMoveTimeSec * 1000).toFixed(0)}{" "}
            <span className="text-sm">ms</span>
          </div>
          <div className="mt-1 text-xs text-muted-foreground">
            1 xung ={" "}
            {isRotation
              ? `${result.actualStepPerCommandPulse.toFixed(5)}°`
              : `${(result.actualStepPerCommandPulse * 1000).toFixed(3)} µm`}
          </div>
        </div>
      </div>

      {/* Bảng thông số điền trực tiếp vào WECON PLC Editor 2 / Servo Drive */}
      <Card className="border-border shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Cpu className="h-5 w-5 text-primary" />
              {result.controlMode === "ethercat"
                ? "Thông Số Điền Vào WECON PLC Editor 2 (Axis Property Configuration)"
                : "Thông Số Bánh Răng Điện Tử (Servo Drive) & Lệnh Phát Xung PLC"}
            </CardTitle>
            <Badge variant="outline" className="gap-1 text-xs">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              Sẵn sàng nạp cấu hình
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Biểu thức Toán học KaTeX thay số trực tiếp theo cấu hình hiện tại */}
          <div
            className="bg-grid flex min-h-16 items-center justify-center
              overflow-x-auto rounded-xl border border-border bg-background px-4
              py-3"
          >
            <MathRendererBlock formula={liveLatexFormula} />
          </div>

          {result.controlMode === "ethercat" ? (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              <CopyParamRow
                label="PPR of motor/encoder [DINT]"
                subLabel="Tab Unit conversion — Độ phân giải Encoder 1 vòng"
                value={result.encoderPpr}
                onCopy={copyToClipboard}
              />
              <CopyParamRow
                label="Workbench movement per circle [REAL]"
                subLabel={`Tab Unit conversion — Bước tiến 1 vòng trục tải (${result.unit})`}
                value={Number(result.workbenchPerCircle.toFixed(4))}
                onCopy={copyToClipboard}
              />
              <CopyParamRow
                label="Gear ratio numerator [DINT]"
                subLabel={
                  result.useGearbox
                    ? "Tử số hộp số (Số vòng Motor / Răng bị dẫn Z2)"
                    : "Không bật hộp số (Mặc định 1)"
                }
                value={result.simpGearNum}
                onCopy={copyToClipboard}
              />
              <CopyParamRow
                label="Gear ratio denominator [DINT]"
                subLabel={
                  result.useGearbox
                    ? "Mẫu số hộp số (Số vòng Tải / Răng chủ động Z1)"
                    : "Không bật hộp số (Mặc định 1)"
                }
                value={result.simpGearDen}
                onCopy={copyToClipboard}
              />
              <CopyParamRow
                label="Max acceleration [Unit/s²]"
                subLabel="Gia tốc đỉnh tương ứng thời gian tăng tốc đã chọn"
                value={Number(result.peakLinearAccel.toFixed(2))}
                onCopy={copyToClipboard}
              />
              <CopyParamRow
                label="Ước tính Công suất & Mô-men Servo"
                subLabel={`Mô-men đỉnh: ${result.peakTorqueNm.toFixed(2)} N·m (Định mức: ${result.ratedTorqueNm.toFixed(2)} N·m)`}
                value={`>= ${result.recommendedWatt} W`}
                onCopy={copyToClipboard}
              />
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              <CopyParamRow
                label="Tử số Bánh răng ĐT (CMX: P0-12 VD2 / 6091h:01 VD3E)"
                subLabel="Cài trên Servo Drive (Electronic Gear Numerator)"
                value={result.egrNum}
                onCopy={copyToClipboard}
              />
              <CopyParamRow
                label="Mẫu số Bánh răng ĐT (CDV: P0-13 VD2 / 6091h:02 VD3E)"
                subLabel="Cài trên Servo Drive (Electronic Gear Denominator)"
                value={result.egrDen}
                onCopy={copyToClipboard}
              />
              <CopyParamRow
                label="Số xung lệnh PLC (DRVI / DRVA / PLSR)"
                subLabel={`Quãng đường ${result.moveDistance} ${result.unit}`}
                value={Math.round(result.totalCommandPulses)}
                onCopy={copyToClipboard}
              />
              <CopyParamRow
                label="Tần số phát xung PLC (Hz)"
                subLabel={`Tương ứng vận tốc ${result.targetSpeed} ${result.unit}/s`}
                value={Math.round(result.commandPulseFreqHz)}
                onCopy={copyToClipboard}
              />
              <CopyParamRow
                label="Bước dịch thực tế 1 xung lệnh"
                subLabel={`Tỷ số EGR = ${result.egrRatio.toFixed(4)}`}
                value={`${result.actualStepPerCommandPulse.toFixed(5)} ${result.unit}`}
                onCopy={copyToClipboard}
              />
              <CopyParamRow
                label="Ước tính Công suất & Mô-men Servo"
                subLabel={`Mô-men đỉnh: ${result.peakTorqueNm.toFixed(2)} N·m`}
                value={`>= ${result.recommendedWatt} W`}
                onCopy={copyToClipboard}
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
