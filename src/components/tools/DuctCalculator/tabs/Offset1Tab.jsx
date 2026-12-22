"use client";

import React, { useState, useMemo, useCallback } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import Svg2DView from "../Svg2DView";
import ThreeView from "../ThreeView";
import FlatPatternView from "../FlatPatternView";
import ReadoutPanel from "../ReadoutPanel";
import FormulaBar from "../FormulaBar";
import { calcOffset1, fmt, deg2rad } from "../utils/calculations";
import {
  defsBlock,
  gridRect,
  trayPath,
  angleArc,
  dimAlong,
  dimVertical,
  dimHorizontal,
  AMBER,
  STEEL,
  STEEL_L,
  CYAN,
} from "../utils/svgHelpers";
import { flatPattern_offset1 } from "../utils/flatPatterns";
import { build3D_offset1 } from "../threeBuilders";
import MathRendererBlock from "@/components/MathRenderer";

export default function Offset1Tab() {
  const [A, setA] = useState(300);
  const [beta, setBeta] = useState(45);
  const [view, setView] = useState("2d");

  const result = useMemo(() => calcOffset1(A, beta), [A, beta]);

  const svgContent = useMemo(() => {
    const { L, run } = result;
    const b = deg2rad(beta);
    const unitA = 90;
    const runPx = unitA / Math.tan(b);
    const legLen = 105;
    const baseX = 60,
      baseY = 290;
    // points of the tray path
    const p0 = [baseX, baseY];
    const p1 = [baseX + legLen, baseY];
    const p2 = [p1[0] + runPx, baseY - unitA];
    const p3 = [p2[0] + legLen, p2[1]];

    let svg = defsBlock() + gridRect(640, 360);
    svg += trayPath([p0, p1], STEEL, 18);
    svg += trayPath([p1, p2], AMBER, 18);
    svg += trayPath([p2, p3], STEEL, 18);
    svg += angleArc(
      p1[0],
      p1[1] + 10,
      30,
      0,
      Math.atan2(p2[1] - p1[1], p2[0] - p1[0]),
      CYAN,
      beta + "°",
    );
    // svg += angleArc(p1[0], p1[1], 38, Math.PI, Math.atan2(p2[1] - p1[1], p2[0] - p1[0]), CYAN, beta + '°');

    svg += dimAlong(
      p1[0] + (p2[0] - p1[0]) * 0.18,
      p1[1] - 20 + (p2[1] - p1[1]) * 0.18 - 14,
      p2[0] - (p2[0] - p1[0]) * 0.18,
      p2[1] - 20 - (p2[1] - p1[1]) * 0.18 - 14,
      "L = " + fmt(L) + " mm",
      AMBER,
    );
    svg += dimVertical(p3[0] + 34, p1[1], p2[1], "A = " + fmt(A) + " mm");
    svg += dimHorizontal(
      p1[0],
      p2[0],
      baseY - 125,
      "chạy ngang = " + fmt(run) + " mm",
      STEEL_L,
    );
    return svg;
  }, [A, beta, result]);

  const flatData = useMemo(() => flatPattern_offset1(A, beta), [A, beta]);

  const buildScene = useCallback(
    (THREE, objGroup, setTarget) => {
      build3D_offset1(THREE, objGroup, setTarget, A, beta);
    },
    [A, beta],
  );

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-[280px_1fr]">
      {/* Panel bên trái */}
      <div className="space-y-5 rounded-lg border border-border bg-card p-4">
        <h3
          className="flex items-center gap-2 text-sm font-semibold
            tracking-wider text-card-foreground uppercase"
        >
          <span className="inline-block h-1.5 w-1.5 rotate-45 bg-red-400" />
          Thông số
        </h3>
        <div className="space-y-2">
          <Label className="flex justify-between text-xs text-muted-foreground">
            Chiều cao lệch tầng — A
            <span className="font-mono text-red-400">{fmt(A)} mm</span>
          </Label>
          <Input
            type="number"
            value={A}
            min={10}
            max={2000}
            step={5}
            onChange={(e) => setA(Math.max(10, Number(e.target.value) || 10))}
            className="font-mono"
          />
        </div>
        <div className="space-y-2">
          <Label className="flex justify-between text-xs text-muted-foreground">
            Góc nghiêng đường chéo — β
            <span className="font-mono text-red-400">{fmt(beta)}°</span>
          </Label>
          <Slider
            value={[beta]}
            min={10}
            max={80}
            step={0.5}
            onValueChange={(v) => setBeta(Array.isArray(v) ? v[0] : v)}
          />
        </div>
        <p
          className="border-t border-dashed border-border pt-3 text-xs
            text-muted-foreground"
        >
          Dùng khi cần nâng/hạ cao độ máng bằng một đoạn chéo duy nhất (1 khúc
          gấp). Góc càng nhỏ, đường chéo càng dài nhưng độ dốc càng thấp.
        </p>
      </div>

      {/* Stage bên phải */}
      <div className="space-y-3">
        <div className="flex gap-1.5">
          <button
            onClick={() => setView("2d")}
            className={`rounded border px-3 py-1.5 font-mono text-xs
              transition-colors ${
                view === "2d"
                  ? "border-red-400 bg-red-400/10 text-red-400"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
          >
            2D mặt cắt
          </button>
          <button
            onClick={() => setView("flat")}
            className={`rounded border px-3 py-1.5 font-mono text-xs
              transition-colors ${
                view === "flat"
                  ? "border-red-400 bg-red-400/10 text-red-400"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
          >
            ✂ Trải tấm
          </button>
          <button
            onClick={() => setView("3d")}
            className={`rounded border px-3 py-1.5 font-mono text-xs
              transition-colors ${
                view === "3d"
                  ? "border-red-400 bg-red-400/10 text-red-400"
                  : "border-border text-muted-foreground hover:text-foreground"
              }`}
          >
            3D mô phỏng
          </button>
        </div>

        {view === "3d" ? (
          <ThreeView buildScene={buildScene} deps={[A, beta]} />
        ) : view === "2d" ? (
          <Svg2DView svgContent={svgContent} viewBox="0 0 640 360" />
        ) : (
          <FlatPatternView
            svgContent={flatData.svg}
            viewBox={flatData.viewBox}
          />
        )}

        <div
          className="flex flex-wrap gap-4 px-0.5 text-[11px]
            text-muted-foreground"
        >
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block h-0.5 w-4 bg-gray-400" />
            Đoạn máng giữ nguyên
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block h-0.5 w-4"
              style={{
                background:
                  "repeating-linear-gradient(90deg,#ff7a6b 0 5px,transparent 5px 9px)",
              }}
            />
            Đường cắt
          </span>
        </div>

        <FormulaBar>
          <b>L</b> =
          <MathRendererBlock
            formula={String.raw`\frac{A}{\sin(\beta)} = \frac{${fmt(A)}}{\sin(${fmt(beta)}°)}`}
          />
          = <b>{fmt(result.L)} mm</b>
        </FormulaBar>
        <ReadoutPanel
          items={[
            {
              label: "Chiều dài đoạn chéo (L)",
              value: fmt(result.L),
              unit: "mm",
            },
            {
              label: "Chạy ngang (hình chiếu)",
              value: fmt(result.run),
              unit: "mm",
            },
            { label: "Góc cắt 2 đầu đoạn chéo", value: fmt(beta), unit: "°" },
          ]}
        />
      </div>
    </div>
  );
}
