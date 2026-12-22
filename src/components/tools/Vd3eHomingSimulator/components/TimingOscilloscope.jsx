"use client";

import React, { useMemo, useRef, useState } from "react";

const PLOT_LEFT = 104;
const PLOT_RIGHT = 900;
const PLOT_WIDTH = PLOT_RIGHT - PLOT_LEFT;

export default function TimingOscilloscope({
  simulation,
  currentFrameIdx,
  onSeekFrame,
}) {
  const svgRef = useRef(null);
  const [dragging, setDragging] = useState(false);

  const frames = useMemo(() => simulation.frames || [], [simulation.frames]);
  const duration = Math.max(0.5, simulation.duration || 1);
  const currentFrame = frames[currentFrameIdx] || frames[0];

  // Tìm max vận tốc để chuẩn hóa trục V(t)
  const maxAbsV = useMemo(() => {
    let m = 10;
    for (const f of frames) {
      if (Math.abs(f.v) > m) m = Math.abs(f.v);
    }
    return m;
  }, [frames]);

  // Precompute toàn bộ đường nền (chỉ tính lại khi simulation đổi)
  const fullPaths = useMemo(() => {
    if (frames.length === 0) return {};
    const toX = (t) => PLOT_LEFT + (t / duration) * PLOT_WIDTH;

    const buildChannelPath = (valFn, yBase, yHeight) =>
      frames
        .map((f, i) => {
          const px = toX(f.t).toFixed(1);
          const py = (yBase - valFn(f) * yHeight).toFixed(1);
          return `${i === 0 ? "M" : "L"} ${px} ${py}`;
        })
        .join(" ");

    const zIndices = [];
    for (let i = 0; i < frames.length; i++) {
      if (frames[i].zPulse) zIndices.push(i);
    }

    return {
      vFull: buildChannelPath((f) => f.v / maxAbsV, 44, 28),
      notFull: buildChannelPath((f) => f.not, 102, 16),
      hwFull: buildChannelPath((f) => f.hw, 134, 16),
      potFull: buildChannelPath((f) => f.pot, 166, 16),
      zIndices,
    };
  }, [frames, maxAbsV, duration]);

  // Xây dựng các đường active đến frame hiện tại
  const activePaths = useMemo(() => {
    if (frames.length === 0) return {};
    const toX = (t) => PLOT_LEFT + (t / duration) * PLOT_WIDTH;
    const end = Math.min(currentFrameIdx, frames.length - 1);

    const buildSlicePath = (valFn, yBase, yHeight) => {
      let d = "";
      for (let i = 0; i <= end; i++) {
        const f = frames[i];
        const px = toX(f.t).toFixed(1);
        const py = (yBase - valFn(f) * yHeight).toFixed(1);
        d += `${i === 0 ? "M" : "L"} ${px} ${py} `;
      }
      return d;
    };

    return {
      vActive: buildSlicePath((f) => f.v / maxAbsV, 44, 28),
      notActive: buildSlicePath((f) => f.not, 102, 16),
      hwActive: buildSlicePath((f) => f.hw, 134, 16),
      potActive: buildSlicePath((f) => f.pot, 166, 16),
    };
  }, [frames, currentFrameIdx, maxAbsV, duration]);

  const paths = { ...fullPaths, ...activePaths };
  const tToX = (t) => PLOT_LEFT + (t / duration) * PLOT_WIDTH;

  const scrubFromEvent = (e) => {
    if (!svgRef.current || !onSeekFrame || frames.length === 0) return;
    const rect = svgRef.current.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * 920;
    const ratio = Math.max(0, Math.min(1, (svgX - PLOT_LEFT) / PLOT_WIDTH));
    const idx = Math.round(ratio * (frames.length - 1));
    onSeekFrame(idx);
  };

  const handlePointerDown = (e) => {
    setDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    scrubFromEvent(e);
  };

  const handlePointerMove = (e) => {
    if (!dragging) return;
    scrubFromEvent(e);
  };

  const handlePointerUp = () => {
    setDragging(false);
  };

  const playheadX = currentFrame ? tToX(currentFrame.t) : PLOT_LEFT;
  const latchedX =
    simulation.latchedTime !== null && !simulation.hasError
      ? tToX(simulation.latchedTime)
      : null;

  return (
    <div
      className="overflow-hidden rounded-2xl border border-border bg-card
        shadow-sm"
    >
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b
          border-border/70 bg-muted/40 px-4 py-2.5 text-sm"
      >
        <div className="flex items-center gap-2">
          <span className="font-semibold text-foreground">
            Giản Đồ Xung & Vận Tốc Thời Gian Thực (Logic Oscilloscope)
          </span>
          <span
            className="rounded bg-muted px-2 py-0.5 font-mono text-xs
              text-muted-foreground"
          >
            t = {currentFrame ? currentFrame.t.toFixed(2) : "0.00"}s /{" "}
            {duration.toFixed(2)}s
          </span>
        </div>
        <span className="text-xs text-muted-foreground sm:text-sm">
          Click hoặc kéo trên biểu đồ để tua đến từng khoảnh khắc chuyển cạnh
        </span>
      </div>

      <div
        className="w-full overflow-x-auto bg-slate-950/2 dark:bg-slate-950/70"
      >
        <svg
          ref={svgRef}
          viewBox="0 0 920 232"
          className="h-auto w-full min-w-170 cursor-crosshair select-none"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          {/* Lưới thời gian dọc */}
          <g
            className="stroke-slate-400/15 dark:stroke-slate-600/20"
            strokeWidth="1"
          >
            {[0, 0.25, 0.5, 0.75, 1].map((r) => {
              const x = PLOT_LEFT + r * PLOT_WIDTH;
              return (
                <g key={r}>
                  <line x1={x} y1="10" x2={x} y2="202" strokeDasharray="2 3" />
                  <text
                    x={x}
                    y="222"
                    textAnchor="middle"
                    className="fill-muted-foreground font-mono text-[12px]"
                  >
                    {(r * duration).toFixed(2)}s
                  </text>
                </g>
              );
            })}
          </g>

          {/* Kênh 1: Vận tốc V(t) */}
          <text
            x="12"
            y="24"
            className="fill-foreground font-mono text-[13.5px] font-bold"
          >
            V(t)
          </text>
          <text
            x="12"
            y="40"
            className="fill-emerald-500 font-mono text-[11.5px] font-medium"
          >
            +Thuận
          </text>
          <text
            x="12"
            y="61"
            className="fill-amber-500 font-mono text-[11.5px] font-medium"
          >
            -Nghịch
          </text>
          <line
            x1={PLOT_LEFT}
            y1="44"
            x2={PLOT_RIGHT}
            y2="44"
            className="stroke-slate-400/35"
            strokeWidth="1"
            strokeDasharray="3 3"
          />
          {paths.vFull && (
            <path
              d={paths.vFull}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="1.5"
              opacity="0.22"
            />
          )}
          {paths.vActive && (
            <path
              d={paths.vActive}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2.3"
              strokeLinejoin="round"
            />
          )}

          {/* Kênh 2: NOT */}
          <text
            x="12"
            y="100"
            className="fill-red-500 font-mono text-[13.5px] font-bold"
          >
            NOT
          </text>
          <line
            x1={PLOT_LEFT}
            y1="102"
            x2={PLOT_RIGHT}
            y2="102"
            className="stroke-slate-400/20"
          />
          {paths.notFull && (
            <path
              d={paths.notFull}
              fill="none"
              stroke="#ef4444"
              strokeWidth="1.2"
              opacity="0.22"
            />
          )}
          {paths.notActive && (
            <path
              d={paths.notActive}
              fill="none"
              stroke="#ef4444"
              strokeWidth="2"
            />
          )}

          {/* Kênh 3: HW */}
          <text
            x="12"
            y="132"
            className="fill-blue-500 font-mono text-[13.5px] font-bold"
          >
            HW
          </text>
          <line
            x1={PLOT_LEFT}
            y1="134"
            x2={PLOT_RIGHT}
            y2="134"
            className="stroke-slate-400/20"
          />
          {paths.hwFull && (
            <path
              d={paths.hwFull}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="1.2"
              opacity="0.22"
            />
          )}
          {paths.hwActive && (
            <path
              d={paths.hwActive}
              fill="none"
              stroke="#3b82f6"
              strokeWidth="2"
            />
          )}

          {/* Kênh 4: POT */}
          <text
            x="12"
            y="164"
            className="fill-orange-500 font-mono text-[13.5px] font-bold"
          >
            POT
          </text>
          <line
            x1={PLOT_LEFT}
            y1="166"
            x2={PLOT_RIGHT}
            y2="166"
            className="stroke-slate-400/20"
          />
          {paths.potFull && (
            <path
              d={paths.potFull}
              fill="none"
              stroke="#f97316"
              strokeWidth="1.2"
              opacity="0.22"
            />
          )}
          {paths.potActive && (
            <path
              d={paths.potActive}
              fill="none"
              stroke="#f97316"
              strokeWidth="2"
            />
          )}

          {/* Kênh 5: Xung Z Encoder */}
          <text
            x="12"
            y="196"
            className="fill-emerald-500 font-mono text-[13.5px] font-bold"
          >
            Z-Pulse
          </text>
          <line
            x1={PLOT_LEFT}
            y1="198"
            x2={PLOT_RIGHT}
            y2="198"
            className="stroke-slate-400/25"
          />
          {(paths.zIndices || []).map((idx) => {
            const f = frames[idx];
            const zx = tToX(f.t);
            const active = idx <= currentFrameIdx;
            return (
              <line
                key={`zp-${idx}`}
                x1={zx}
                y1="198"
                x2={zx}
                y2="181"
                stroke="#22c55e"
                strokeWidth={active ? "2.2" : "1.2"}
                opacity={active ? 1 : 0.25}
              />
            );
          })}

          {/* Đánh dấu điểm chốt gốc trên Oscilloscope */}
          {latchedX !== null &&
            currentFrame &&
            currentFrame.t >= simulation.latchedTime && (
              <g>
                <line
                  x1={latchedX}
                  y1="10"
                  x2={latchedX}
                  y2="202"
                  stroke="#22c55e"
                  strokeWidth="1.5"
                  strokeDasharray="3 2"
                />
                <circle cx={latchedX} cy="190" r="4" fill="#22c55e" />
                <rect
                  x={latchedX - 28}
                  y="4"
                  width="56"
                  height="18"
                  rx="3"
                  fill="#16a34a"
                />
                <text
                  x={latchedX}
                  y="17"
                  textAnchor="middle"
                  fill="#fff"
                  className="font-mono text-[11px] font-bold"
                >
                  LATCH
                </text>
              </g>
            )}

          {/* Playhead hiện tại */}
          <line
            x1={playheadX}
            y1="8"
            x2={playheadX}
            y2="202"
            stroke="#06b6d4"
            strokeWidth="2"
          />
          <polygon
            points={`${playheadX - 5},6 ${playheadX + 5},6 ${playheadX},13`}
            fill="#06b6d4"
          />
        </svg>
      </div>
    </div>
  );
}
