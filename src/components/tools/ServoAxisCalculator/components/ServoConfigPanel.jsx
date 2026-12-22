"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Settings2, Cog, Gauge, Weight } from "lucide-react";
import {
  BELT_PITCH_PRESETS,
  ENCODER_PRESETS,
  MECHANISM_TYPES,
  PLC_PORT_LIMITS,
} from "../utils/servoCalculations";

export default function ServoConfigPanel({ config, onChange }) {
  const update = (key, val) => onChange((prev) => ({ ...prev, [key]: val }));

  const safeNum =
    (key, fallback = 0) =>
    (e) => {
      const raw = e.target.value;
      if (raw === "") {
        update(key, "");
        return;
      }
      const parsed = Number(raw);
      if (!Number.isNaN(parsed)) {
        update(key, parsed);
      } else {
        update(key, fallback);
      }
    };

  const safeSlider = (key) => (v) => {
    const val = Array.isArray(v) ? v[0] : v;
    if (typeof val === "number" && !Number.isNaN(val)) {
      update(key, val);
    }
  };

  const unitLabel = config.mechanism === "rotary_table" ? "°" : "mm";

  return (
    <div className="space-y-4">
      {/* 1. Chọn Cơ cấu truyền động & Phương thức điều khiển */}
      <Card className="border-border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Cog className="h-5 w-5 text-primary" />
            1. Chọn Cơ Cấu Cơ Khí & Chế Độ Điều Khiển
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* 5 Cơ cấu truyền động */}
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
            {MECHANISM_TYPES.map((m) => {
              const active = config.mechanism === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => update("mechanism", m.id)}
                  className={`flex flex-col rounded-xl border p-3 text-left
                  transition-all ${
                    active
                      ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                      : "border-border/80 bg-card hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {m.name}
                    </span>
                    <span
                      className="rounded bg-muted px-2 py-0.5 font-mono text-xs
                        text-muted-foreground"
                    >
                      {m.axisMode}
                    </span>
                  </div>
                  <span
                    className="mt-1 text-xs leading-relaxed
                      text-muted-foreground"
                  >
                    {m.shortDesc}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Chọn EtherCAT Bus vs Phát xung PTO */}
          <div className="space-y-2 border-t border-border/70 pt-3.5">
            <Label className="text-sm font-semibold">
              Kiểu kết nối PLC ↔ Servo Drive
            </Label>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => update("controlMode", "ethercat")}
                className={`rounded-xl border p-2.5 text-left text-xs
                  font-medium transition-all sm:text-sm ${
                    config.controlMode === "ethercat"
                      ? "border-primary bg-primary text-primary-foreground"
                      : `border-border bg-muted/40 text-foreground
                        hover:bg-muted`
                  }`}
              >
                <div className="font-semibold">Bus EtherCAT / Motion</div>
                <div className="mt-0.5 text-xs opacity-85">
                  LX6V + VD3E (Axis Config)
                </div>
              </button>
              <button
                type="button"
                onClick={() => update("controlMode", "pto")}
                className={`rounded-xl border p-2.5 text-left text-xs
                  font-medium transition-all sm:text-sm ${
                    config.controlMode === "pto"
                      ? "border-primary bg-primary text-primary-foreground"
                      : `border-border bg-muted/40 text-foreground
                        hover:bg-muted`
                  }`}
              >
                <div className="font-semibold">Phát Xung PTO + EGR</div>
                <div className="mt-0.5 text-xs opacity-85">
                  LX5V / FX3U + Bánh răng ĐT
                </div>
              </button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* 2. Thông số Encoder, Hộp số & Kích thước Cơ khí */}
      <Card className="border-border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Settings2 className="h-5 w-5 text-primary" />
            2. Thông Số Encoder, Tỷ Số Truyền & Cơ Khí
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Độ phân giải Encoder */}
          <div className="space-y-2">
            <Label className="text-sm font-semibold">
              Độ phân giải Encoder động cơ (PPR / Counts per Rev)
            </Label>
            <select
              value={config.encoderPreset}
              onChange={(e) => {
                const presetId = e.target.value;
                const found = ENCODER_PRESETS.find((p) => p.id === presetId);
                onChange((prev) => ({
                  ...prev,
                  encoderPreset: presetId,
                  encoderPpr: found?.ppr ?? prev.encoderPpr,
                }));
              }}
              className="h-10 w-full rounded-lg border border-input
                bg-background px-3 text-sm text-foreground"
            >
              {ENCODER_PRESETS.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.label}
                </option>
              ))}
            </select>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                min={100}
                value={config.encoderPpr}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  onChange((prev) => ({
                    ...prev,
                    encoderPreset: "custom",
                    encoderPpr: Number.isNaN(val) ? "" : val,
                  }));
                }}
                className="font-mono text-sm"
              />
              <span
                className="shrink-0 font-mono text-xs text-muted-foreground
                  sm:text-sm"
              >
                pulse/rev
              </span>
            </div>
          </div>

          {/* Tùy chọn thông số riêng của từng cơ cấu */}
          {config.mechanism === "ball_screw" && (
            <div
              className="space-y-2 rounded-xl border border-border/70
                bg-muted/30 p-3.5"
            >
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">
                  Bước vít me bi (<code className="font-mono">Pb</code>)
                </Label>
                <span className="font-mono text-sm font-bold text-blue-500">
                  {config.screwLeadMm} mm/vòng
                </span>
              </div>
              <Input
                type="number"
                step="0.5"
                min="0.5"
                value={config.screwLeadMm}
                onChange={safeNum("screwLeadMm", 10)}
                className="font-mono text-sm"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {[4, 5, 10, 16, 20, 25].map((pb) => (
                  <button
                    key={pb}
                    type="button"
                    onClick={() => update("screwLeadMm", pb)}
                    className={`rounded-md border px-2.5 py-1 font-mono text-xs
                    transition-colors ${
                      Number(config.screwLeadMm) === pb
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background hover:bg-muted"
                    }`}
                  >
                    Pb={pb}mm
                  </button>
                ))}
              </div>
            </div>
          )}

          {config.mechanism === "timing_belt" && (
            <div
              className="space-y-3 rounded-xl border border-border/70
                bg-muted/30 p-3.5"
            >
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => update("beltInputMode", "teeth")}
                  className={`flex-1 rounded-lg border py-1.5 text-xs
                  font-medium sm:text-sm ${
                    config.beltInputMode === "teeth"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background"
                  }`}
                >
                  Theo Bước răng × Số răng
                </button>
                <button
                  type="button"
                  onClick={() => update("beltInputMode", "diameter")}
                  className={`flex-1 rounded-lg border py-1.5 text-xs
                  font-medium sm:text-sm ${
                    config.beltInputMode === "diameter"
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-background"
                  }`}
                >
                  Theo Đường kính Puly ØD
                </button>
              </div>

              {config.beltInputMode === "teeth" ? (
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs sm:text-sm">
                      Bước răng dây đai (
                      <code className="font-mono">Pitch</code> — mm)
                    </Label>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {BELT_PITCH_PRESETS.map((bp) => (
                        <button
                          key={bp.label}
                          type="button"
                          onClick={() => update("beltPitchMm", bp.pitch)}
                          className={`rounded-md border px-2 py-1 text-xs
                            font-medium ${
                              Number(config.beltPitchMm) === bp.pitch
                                ? `border-primary bg-primary
                                  text-primary-foreground`
                                : "border-border bg-background"
                            }`}
                        >
                          {bp.label}
                        </button>
                      ))}
                    </div>
                    <Input
                      type="number"
                      step="0.5"
                      min="1"
                      value={config.beltPitchMm}
                      onChange={safeNum("beltPitchMm", 5)}
                      className="mt-2 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">
                      Số răng Puly kéo đai (
                      <code className="font-mono">Z_pulley</code>)
                    </Label>
                    <Input
                      type="number"
                      min="8"
                      value={config.beltPulleyTeeth}
                      onChange={safeNum("beltPulleyTeeth", 24)}
                      className="mt-1 font-mono text-sm"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <Label className="text-xs sm:text-sm">
                    Đường kính vòng chia Puly kéo đai (Ø mm)
                  </Label>
                  <Input
                    type="number"
                    step="0.1"
                    min="5"
                    value={config.pulleyDiameterMm}
                    onChange={safeNum("pulleyDiameterMm", 38.2)}
                    className="mt-1 font-mono text-sm"
                  />
                </div>
              )}
            </div>
          )}

          {config.mechanism === "rack_pinion" && (
            <div
              className="grid grid-cols-2 gap-3 rounded-xl border
                border-border/70 bg-muted/30 p-3.5"
            >
              <div>
                <Label className="text-xs sm:text-sm">Mô-đun răng (m)</Label>
                <Input
                  type="number"
                  step="0.25"
                  min="0.5"
                  value={config.gearModule}
                  onChange={safeNum("gearModule", 2)}
                  className="mt-1 font-mono text-sm"
                />
              </div>
              <div>
                <Label className="text-xs sm:text-sm">Số răng Pinion (Z)</Label>
                <Input
                  type="number"
                  min="8"
                  value={config.pinionTeeth}
                  onChange={safeNum("pinionTeeth", 20)}
                  className="mt-1 font-mono text-sm"
                />
              </div>
            </div>
          )}

          {config.mechanism === "rotary_table" && (
            <div
              className="space-y-2 rounded-xl border border-border/70
                bg-muted/30 p-3.5"
            >
              <Label className="text-sm font-semibold">
                Đơn vị hiển thị 1 vòng bàn xoay (Cycle of rotation)
              </Label>
              <div className="flex gap-2">
                {[
                  { label: "360.00° (Theo Độ)", val: 360 },
                  { label: "1.00 (Theo Vòng)", val: 1 },
                ].map((opt) => (
                  <button
                    key={opt.val}
                    type="button"
                    onClick={() => update("rotaryUnitPerRev", opt.val)}
                    className={`flex-1 rounded-lg border py-1.5 text-xs
                    font-medium sm:text-sm ${
                      Number(config.rotaryUnitPerRev) === opt.val
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-border bg-background"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {config.mechanism === "feed_roller" && (
            <div
              className="space-y-1.5 rounded-xl border border-border/70
                bg-muted/30 p-3.5"
            >
              <Label className="text-sm font-semibold">
                Đường kính con lăn kéo màng ØD (mm)
              </Label>
              <Input
                type="number"
                step="0.5"
                min="5"
                value={config.rollerDiameterMm}
                onChange={safeNum("rollerDiameterMm", 60)}
                className="font-mono text-sm"
              />
            </div>
          )}

          {/* Hộp số giảm tốc / Puly trung gian (Use a gearbox) */}
          <div className="space-y-3 border-t border-border/70 pt-3.5">
            <div className="flex items-center justify-between">
              <Label htmlFor="use-gearbox" className="text-sm font-semibold">
                Sử dụng Hộp số / Puly trung gian (Use a gearbox)
              </Label>
              <Switch
                id="use-gearbox"
                checked={config.useGearbox}
                onCheckedChange={(v) => update("useGearbox", v)}
              />
            </div>

            {config.useGearbox && (
              <div
                className="space-y-2.5 rounded-xl border border-border/70
                  bg-muted/30 p-3.5"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs sm:text-sm">
                      Tử số (Vòng Motor / Răng Tải Z2)
                    </Label>
                    <Input
                      type="number"
                      min="1"
                      value={config.gearNumerator}
                      onChange={safeNum("gearNumerator", 5)}
                      className="mt-1 font-mono text-sm"
                    />
                  </div>
                  <div>
                    <Label className="text-xs sm:text-sm">
                      Mẫu số (Vòng Tải / Răng Motor Z1)
                    </Label>
                    <Input
                      type="number"
                      min="1"
                      value={config.gearDenominator}
                      onChange={safeNum("gearDenominator", 1)}
                      className="mt-1 font-mono text-sm"
                    />
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Mẹo chống ngược: Hộp giảm tốc <strong>5:1</strong> hoặc Motor{" "}
                  <strong>20 răng</strong> kéo Vít me <strong>100 răng</strong>{" "}
                  → Tử số = <strong>5</strong> (hoặc 100), Mẫu số ={" "}
                  <strong>1</strong> (hoặc 20).
                </p>
              </div>
            )}
          </div>

          {/* Cài đặt riêng cho Chế độ Phát xung PTO */}
          {config.controlMode === "pto" && (
            <div className="space-y-3 border-t border-border/70 pt-3.5">
              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">
                  Độ phân giải bước chạy 1 xung PLC ({unitLabel}/xung)
                </Label>
                <div className="flex flex-wrap gap-1.5">
                  {[0.001, 0.005, 0.01, 0.05, 0.1].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => update("desiredStepSize", st)}
                      className={`rounded-md border px-2.5 py-1 font-mono
                      text-xs ${
                        Number(config.desiredStepSize) === st
                          ? "border-primary bg-primary text-primary-foreground"
                          : "border-border bg-background"
                      }`}
                    >
                      {st} {unitLabel}
                    </button>
                  ))}
                </div>
                <Input
                  type="number"
                  step="0.001"
                  min="0.0001"
                  value={config.desiredStepSize}
                  onChange={safeNum("desiredStepSize", 0.01)}
                  className="font-mono text-sm"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">
                  Giới hạn tần số cổng phát xung PLC
                </Label>
                <select
                  value={config.plcPortMaxHz}
                  onChange={(e) =>
                    update("plcPortMaxHz", Number(e.target.value))
                  }
                  className="h-10 w-full rounded-lg border border-input
                    bg-background px-3 text-sm text-foreground"
                >
                  {PLC_PORT_LIMITS.map((port) => (
                    <option key={port.id} value={port.maxHz}>
                      {port.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 3. Bài toán Bước chạy, Vận tốc, Đường cong & Tải trọng */}
      <Card className="border-border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Gauge className="h-5 w-5 text-primary" />
            3. Khoảng Cách Chạy, Vận Tốc & Đường Cong
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs sm:text-sm">
                Khoảng cách chạy ({unitLabel})
              </Label>
              <Input
                type="number"
                min="0.1"
                value={config.moveDistance}
                onChange={safeNum("moveDistance", 100)}
                className="mt-1 font-mono text-sm"
              />
            </div>
            <div>
              <Label className="text-xs sm:text-sm">
                Vận tốc chạy ({unitLabel}/s)
              </Label>
              <Input
                type="number"
                min="1"
                value={config.targetSpeed}
                onChange={safeNum("targetSpeed", 200)}
                className="mt-1 font-mono text-sm"
              />
            </div>
          </div>

          {/* Thời gian tăng/giảm tốc */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Thời gian Tăng / Giảm tốc (
                <code className="font-mono">t_acc</code>)
              </span>
              <span className="font-mono font-semibold">
                {config.accTimeMs} ms
              </span>
            </div>
            <Slider
              min={20}
              max={1000}
              step={10}
              value={[Number(config.accTimeMs) || 150]}
              onValueChange={safeSlider("accTimeMs")}
            />
          </div>

          {/* Chọn Velocity curve giống PLC Editor 2 */}
          <div className="space-y-1.5">
            <Label className="text-sm font-semibold">
              Kiểu đường cong gia tốc (Velocity curve)
            </Label>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { id: "T", label: "T-shaped", sub: "Hình thang" },
                { id: "S", label: "S-shaped", sub: "Chữ S êm" },
                { id: "Quintic", label: "Quintic", sub: "Đa thức bậc 5" },
              ].map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => update("velocityCurve", c.id)}
                  className={`rounded-lg border p-2 text-center transition-all
                  ${
                    config.velocityCurve === c.id
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-border bg-muted/30 hover:bg-muted"
                  }`}
                >
                  <div className="text-xs font-semibold sm:text-sm">
                    {c.label}
                  </div>
                  <div className="text-[11px] opacity-80">{c.sub}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Khối lượng tải để ước tính Mô-men & Công suất Servo */}
          <div className="space-y-2 border-t border-border/70 pt-3.5">
            <div className="flex items-center justify-between text-sm">
              <span className="flex items-center gap-1.5 text-muted-foreground">
                <Weight className="h-4 w-4" /> Khối lượng tải bàn máy (kg)
              </span>
              <span className="font-mono font-semibold">
                {config.loadMassKg} kg
              </span>
            </div>
            <Slider
              min={1}
              max={200}
              step={1}
              value={[Number(config.loadMassKg) || 15]}
              onValueChange={safeSlider("loadMassKg")}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
