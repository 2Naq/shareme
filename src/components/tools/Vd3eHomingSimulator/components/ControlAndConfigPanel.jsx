"use client";

import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  Play,
  Pause,
  RotateCcw,
  StepForward,
  Sliders,
  MapPin,
} from "lucide-react";
import { START_POS_PRESETS } from "../utils/homingMethods";

export default function ControlAndConfigPanel({
  method,
  startPos,
  onStartPosChange,
  highSpeed,
  onHighSpeedChange,
  lowSpeed,
  onLowSpeedChange,
  accel,
  onAccelChange,
  homeOffset,
  onHomeOffsetChange,
  playbackSpeed,
  onPlaybackSpeedChange,
  isPlaying,
  isAtEnd,
  onTogglePlay,
  onStepPhase,
  onReset,
}) {
  const safeSlider = (setter) => (v) => {
    const val = Array.isArray(v) ? v[0] : v;
    if (typeof val === "number" && !Number.isNaN(val)) {
      setter(val);
    }
  };

  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
          <Sliders className="h-5 w-5 text-primary" />
          Điều Khiển & Tham Số CoE Homing
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-5">
        {/* Cụm nút Playback */}
        <div className="space-y-2.5">
          <div className="grid grid-cols-3 gap-2">
            <Button
              onClick={onTogglePlay}
              className="col-span-2 gap-1.5 text-sm font-semibold"
              size="default"
            >
              {isPlaying ? (
                <>
                  <Pause className="h-4 w-4" /> Tạm dừng
                </>
              ) : (
                <>
                  <Play className="h-4 w-4" />
                  {isAtEnd ? "Chạy lại" : "Bắt đầu Homing"}
                </>
              )}
            </Button>
            <Button
              variant="outline"
              size="default"
              onClick={onStepPhase}
              title="Nhảy sang pha chuyển động kế tiếp"
              className="gap-1 text-sm"
            >
              <StepForward className="h-4 w-4" />
              Bước
            </Button>
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <div className="flex items-center gap-1.5">
              <span className="mr-1 text-sm text-muted-foreground">
                Tốc độ tua:
              </span>
              {[0.5, 1, 2].map((spd) => (
                <Button
                  key={spd}
                  type="button"
                  size="sm"
                  variant={playbackSpeed === spd ? "default" : "outline"}
                  onClick={() => onPlaybackSpeedChange(spd)}
                  className="h-7 px-2.5 font-mono text-xs"
                >
                  {spd}x
                </Button>
              ))}
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="h-7 gap-1 px-2.5 text-sm text-muted-foreground"
            >
              <RotateCcw className="h-4 w-4" /> Reset
            </Button>
          </div>
        </div>

        {/* Vị trí xuất phát */}
        <div className="space-y-3 border-t border-border/70 pt-4">
          <div className="flex items-center justify-between">
            <Label className="flex items-center gap-1.5 text-sm font-semibold">
              <MapPin className="h-4 w-4 text-primary" />
              Vị trí xuất phát bàn trượt
            </Label>
            <span
              className="rounded bg-muted px-2.5 py-0.5 font-mono text-sm
                font-semibold"
            >
              {startPos} mm
            </span>
          </div>

          <Slider
            min={3}
            max={97}
            step={1}
            value={[startPos]}
            onValueChange={safeSlider(onStartPosChange)}
          />

          <div className="flex flex-wrap gap-1.5">
            {START_POS_PRESETS.map((preset) => {
              const isRec = method.recommendedPresets?.includes(preset.id);
              const isSelected = Math.abs(startPos - preset.pos) <= 2;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onStartPosChange(preset.pos)}
                  className={`rounded-lg border px-2.5 py-1 text-xs font-medium
                  transition-all ${
                    isSelected
                      ? "border-primary bg-primary text-primary-foreground"
                      : isRec
                        ? `border-border bg-muted/60 text-foreground
                          hover:bg-muted`
                        : `border-border/60 bg-background text-muted-foreground
                          hover:bg-muted/40`
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Tham số tốc độ 6099h, 609Ah, 607Ch */}
        <div className="space-y-3.5 border-t border-border/70 pt-4">
          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Tốc độ cao H (<code className="font-mono">6099h:01</code>)
              </span>
              <span className="font-mono font-semibold text-blue-500">
                {highSpeed} mm/s
              </span>
            </div>
            <Slider
              min={12}
              max={42}
              step={1}
              value={[highSpeed]}
              onValueChange={safeSlider(onHighSpeedChange)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Tốc độ bò L (<code className="font-mono">6099h:02</code>)
              </span>
              <span className="font-mono font-semibold text-amber-500">
                {lowSpeed} mm/s
              </span>
            </div>
            <Slider
              min={3}
              max={Math.max(4, highSpeed - 4)}
              step={1}
              value={[Math.min(lowSpeed, highSpeed - 4)]}
              onValueChange={safeSlider(onLowSpeedChange)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Gia tốc Homing (<code className="font-mono">609Ah</code>)
              </span>
              <span className="font-mono font-semibold">{accel} mm/s²</span>
            </div>
            <Slider
              min={40}
              max={200}
              step={5}
              value={[accel]}
              onValueChange={safeSlider(onAccelChange)}
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">
                Home Offset (<code className="font-mono">607Ch</code>)
              </span>
              <span className="font-mono font-semibold text-cyan-500">
                {homeOffset > 0 ? `+${homeOffset}` : homeOffset} mm
              </span>
            </div>
            <Slider
              min={-15}
              max={15}
              step={1}
              value={[homeOffset]}
              onValueChange={safeSlider(onHomeOffsetChange)}
            />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
