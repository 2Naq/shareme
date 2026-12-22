"use client";

import React, { useMemo, useRef, useState } from "react";
import { STAGE_CONFIG } from "../utils/homingEngine";

const RAIL_LEFT = 155;
const RAIL_RIGHT = 945;
const RAIL_WIDTH = RAIL_RIGHT - RAIL_LEFT;

const mmToPx = (mm) =>
  RAIL_LEFT +
  ((mm - STAGE_CONFIG.min) / (STAGE_CONFIG.max - STAGE_CONFIG.min)) *
    RAIL_WIDTH;

const pxToMm = (px) =>
  Math.max(
    2,
    Math.min(
      98,
      STAGE_CONFIG.min +
        ((px - RAIL_LEFT) / RAIL_WIDTH) * (STAGE_CONFIG.max - STAGE_CONFIG.min),
    ),
  );

/**
 * Tính các đoạn quỹ đạo (segments) tách theo từng lần đổi chiều hoặc đổi tốc độ H/L
 * để vẽ nhiều tầng mũi tên y hệt sơ đồ hướng dẫn của WECON / CiA 402.
 */
function buildTrajectorySegments(frames, currentIndex) {
  if (!frames || frames.length === 0) return [];
  const limitIdx = Math.min(currentIndex, frames.length - 1);
  const segs = [];
  let current = null;
  let layer = 0;
  let lastSign = 0;

  for (let i = 0; i <= limitIdx; i++) {
    const f = frames[i];
    const sign = Math.abs(f.v) < 0.25 ? 0 : f.v > 0 ? 1 : -1;
    const mode = f.speedMode === "H" ? "H" : "L";

    if (sign === 0) continue;

    if (!current) {
      current = {
        dir: sign,
        mode,
        layer: 0,
        startX: f.x,
        endX: f.x,
        points: [f.x],
      };
      lastSign = sign;
    } else if (sign !== lastSign) {
      layer = Math.min(layer + 1, 5);
      segs.push(current);
      current = {
        dir: sign,
        mode,
        layer,
        startX: current.endX,
        endX: f.x,
        points: [current.endX, f.x],
      };
      lastSign = sign;
    } else if (mode !== current.mode && Math.abs(f.x - current.endX) > 0.05) {
      segs.push(current);
      current = {
        dir: sign,
        mode,
        layer,
        startX: current.endX,
        endX: f.x,
        points: [current.endX, f.x],
      };
    } else {
      current.endX = f.x;
      current.points.push(f.x);
    }
  }

  if (current) segs.push(current);
  return segs;
}

export default function MechanicalStageSvg({
  simulation,
  currentFrameIdx,
  startPos,
  onDragStartPos,
  isPlaying,
  homeOffset,
}) {
  const svgRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);

  const frame = simulation.frames[currentFrameIdx] || simulation.frames[0];
  const currentX = frame ? frame.x : startPos;
  const xPx = mmToPx(currentX);
  const startPx = mmToPx(startPos);

  // Góc quay trục động cơ (1 vòng = zPitch = 6mm)
  const angleDeg = ((currentX / STAGE_CONFIG.zPitch) * 360) % 360;
  // Độ lệch pha ren trục vít me khi quay
  const screwPhase =
    ((currentX % STAGE_CONFIG.zPitch) / STAGE_CONFIG.zPitch) * 14;

  // Quỹ đạo đã đi tới frame hiện tại
  const segments = useMemo(
    () => buildTrajectorySegments(simulation.frames, currentFrameIdx),
    [simulation.frames, currentFrameIdx],
  );

  const notEndPx = mmToPx(STAGE_CONFIG.notEnd);
  const hwStartPx = mmToPx(STAGE_CONFIG.hwStart);
  const hwEndPx = mmToPx(STAGE_CONFIG.hwEnd);
  const potStartPx = mmToPx(STAGE_CONFIG.potStart);

  const isDone = frame?.bit15 === 1;
  const hasError =
    simulation.hasError && currentFrameIdx >= simulation.frames.length - 2;
  const latchedPx =
    isDone && simulation.mechZeroPos !== null
      ? mmToPx(simulation.mechZeroPos)
      : null;
  const originPx =
    isDone &&
    simulation.originPos !== null &&
    simulation.originPos >= 0 &&
    simulation.originPos <= 100
      ? mmToPx(simulation.originPos)
      : null;

  const updatePosFromEvent = (e) => {
    if (!svgRef.current || !onDragStartPos) return;
    const rect = svgRef.current.getBoundingClientRect();
    const svgX = ((e.clientX - rect.left) / rect.width) * 1000;
    const mm = Math.round(pxToMm(svgX));
    onDragStartPos(mm);
  };

  const handlePointerDown = (e) => {
    if (isPlaying) return;
    setIsDragging(true);
    e.currentTarget.setPointerCapture(e.pointerId);
    updatePosFromEvent(e);
  };

  const handlePointerMove = (e) => {
    if (!isDragging || isPlaying) return;
    updatePosFromEvent(e);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  // Tạo dãy vạch ren vít me
  const screwThreads = [];
  for (let sx = RAIL_LEFT + 6; sx < RAIL_RIGHT - 6; sx += 14) {
    screwThreads.push(sx + (screwPhase % 14));
  }

  return (
    <div
      className="relative overflow-hidden rounded-2xl border border-border
        bg-card shadow-sm"
    >
      {/* Thanh trạng thái trên cùng của Stage */}
      <div
        className="flex flex-wrap items-center justify-between gap-2 border-b
          border-border/70 bg-muted/40 px-4 py-3 text-sm"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span className="font-semibold text-foreground">
            Mô hình Cơ khí Trục Vít Me Bi — WECON VD3E
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border
              border-border bg-background/80 px-3 py-0.5 font-mono text-xs"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-blue-500" />
            Tốc độ H (6099h:01)
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border
              border-border bg-background/80 px-3 py-0.5 font-mono text-xs"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
            Tốc độ bò L (6099h:02)
          </span>
          <span
            className="inline-flex items-center gap-1.5 rounded-full border
              border-border bg-background/80 px-3 py-0.5 font-mono text-xs"
          >
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
            Điểm gốc chốt
          </span>
        </div>
        <span className="text-xs text-muted-foreground sm:text-sm">
          {isPlaying
            ? "Đang mô phỏng quỹ đạo thời gian thực..."
            : "Mẹo: Kéo thả bàn trượt trên thanh ray để đổi vị trí xuất phát"}
        </span>
      </div>

      {/* Canvas SVG Kỹ thuật */}
      <div
        className="w-full overflow-x-auto bg-linear-to-b from-slate-950/2
          to-slate-950/6 dark:from-slate-950/60 dark:to-slate-900/80"
      >
        <svg
          ref={svgRef}
          viewBox="0 0 1000 375"
          className="h-auto w-full min-w-180 select-none"
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
        >
          <defs>
            {/* Gradient vỏ kim loại & trục vít me */}
            <linearGradient id="motorBodyGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="50%" stopColor="#1e293b" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="railGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="35%" stopColor="#f8fafc" />
              <stop offset="70%" stopColor="#94a3b8" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <linearGradient id="carriageGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="45%" stopColor="#2563eb" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
            <linearGradient id="carriageErrGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#f87171" />
              <stop offset="100%" stopColor="#b91c1c" />
            </linearGradient>
            <marker
              id="arrowBlue"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#3b82f6" />
            </marker>
            <marker
              id="arrowAmber"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="5"
              markerHeight="5"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 10 5 L 0 8.5 z" fill="#f59e0b" />
            </marker>
            <filter id="glowGreen" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="3" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <clipPath id="screwClip">
              <rect x={RAIL_LEFT} y="174" width={RAIL_WIDTH} height="16" />
            </clipPath>
          </defs>

          {/* Lưới nền kỹ thuật (Engineering Blueprint Grid) */}
          <g
            className="stroke-slate-400/15 dark:stroke-slate-500/15"
            strokeWidth="1"
          >
            {Array.from({ length: 11 }).map((_, idx) => {
              const gx = mmToPx(idx * 10);
              return (
                <line
                  key={`vg-${idx}`}
                  x1={gx}
                  y1="16"
                  x2={gx}
                  y2="335"
                  strokeDasharray="3 4"
                />
              );
            })}
            <line x1={RAIL_LEFT} y1="115" x2={RAIL_RIGHT} y2="115" />
          </g>

          {/* Vùng tô màu cảm biến (NOT, HW, POT) chạy dọc chiều cao */}
          {/* Vùng NOT */}
          <rect
            x={RAIL_LEFT}
            y="18"
            width={notEndPx - RAIL_LEFT}
            height="292"
            rx="4"
            fill={frame?.not ? "rgba(239,68,68,0.16)" : "rgba(239,68,68,0.06)"}
            stroke={
              frame?.not ? "rgba(239,68,68,0.55)" : "rgba(239,68,68,0.22)"
            }
            strokeDasharray="4 3"
          />
          {/* Vùng HW */}
          <rect
            x={hwStartPx}
            y="18"
            width={hwEndPx - hwStartPx}
            height="292"
            rx="4"
            fill={frame?.hw ? "rgba(59,130,246,0.18)" : "rgba(59,130,246,0.06)"}
            stroke={
              frame?.hw ? "rgba(59,130,246,0.65)" : "rgba(59,130,246,0.25)"
            }
            strokeDasharray="4 3"
          />
          {/* Vùng POT */}
          <rect
            x={potStartPx}
            y="18"
            width={RAIL_RIGHT - potStartPx}
            height="292"
            rx="4"
            fill={
              frame?.pot ? "rgba(249,115,22,0.18)" : "rgba(249,115,22,0.06)"
            }
            stroke={
              frame?.pot ? "rgba(249,115,22,0.6)" : "rgba(249,115,22,0.22)"
            }
            strokeDasharray="4 3"
          />

          {/* ==================== PHẦN 1: QUỸ ĐẠO CHUYỂN ĐỘNG LIVE ==================== */}
          <g>
            {/* Vạch xuất phát Start */}
            <line
              x1={startPx}
              y1="24"
              x2={startPx}
              y2="122"
              className="stroke-slate-400/70"
              strokeWidth="1.5"
              strokeDasharray="3 3"
            />
            <circle cx={startPx} cy="28" r="5" fill="#94a3b8" />
            <text
              x={startPx}
              y="20"
              textAnchor="middle"
              className="fill-slate-600 text-[13px] font-semibold
                dark:fill-slate-200"
            >
              Start ({startPos}mm)
            </text>

            {/* Các đường quỹ đạo theo tầng (multi-layer arrow path) */}
            {segments.map((seg, idx) => {
              const yPos = 40 + seg.layer * 14;
              const x1 = mmToPx(seg.startX);
              const x2 = mmToPx(seg.endX);
              const isHigh = seg.mode === "H";
              const strokeColor = isHigh ? "#3b82f6" : "#f59e0b";
              const marker = isHigh ? "url(#arrowBlue)" : "url(#arrowAmber)";

              // Nối dọc từ tầng trước xuống tầng hiện tại
              const prevSeg = idx > 0 ? segments[idx - 1] : null;
              const prevY = prevSeg ? 40 + prevSeg.layer * 14 : yPos;

              return (
                <g key={`seg-${idx}`}>
                  {prevSeg && prevSeg.layer !== seg.layer && (
                    <line
                      x1={x1}
                      y1={prevY}
                      x2={x1}
                      y2={yPos}
                      stroke="#94a3b8"
                      strokeWidth="1.2"
                      strokeDasharray="2 2"
                    />
                  )}
                  <line
                    x1={x1}
                    y1={yPos}
                    x2={x2}
                    y2={yPos}
                    stroke={strokeColor}
                    strokeWidth={isHigh ? "3" : "2.2"}
                    strokeDasharray={isHigh ? "none" : "5 3"}
                    markerEnd={Math.abs(x2 - x1) > 8 ? marker : undefined}
                    strokeLinecap="round"
                  />
                  {/* Nhãn tốc độ H / L ở giữa đoạn dài */}
                  {Math.abs(x2 - x1) > 36 && (
                    <text
                      x={(x1 + x2) / 2}
                      y={yPos - 5}
                      textAnchor="middle"
                      fill={strokeColor}
                      className="font-mono text-[13px] font-bold"
                    >
                      {isHigh ? "H" : "L"}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Đánh dấu điểm chốt gốc cơ khí & Home Offset */}
            {latchedPx !== null && (
              <g filter="url(#glowGreen)">
                <line
                  x1={latchedPx}
                  y1="26"
                  x2={latchedPx}
                  y2="292"
                  stroke="#22c55e"
                  strokeWidth="2"
                  strokeDasharray="4 2"
                />
                <circle cx={latchedPx} cy="122" r="6" fill="#22c55e" />
                <circle
                  cx={latchedPx}
                  cy="122"
                  r="11"
                  fill="none"
                  stroke="#22c55e"
                  strokeWidth="1.5"
                  opacity="0.65"
                >
                  <animate
                    attributeName="r"
                    values="6;14;6"
                    dur="1.4s"
                    repeatCount="indefinite"
                  />
                  <animate
                    attributeName="opacity"
                    values="0.9;0;0.9"
                    dur="1.4s"
                    repeatCount="indefinite"
                  />
                </circle>
                <rect
                  x={latchedPx - 46}
                  y="11"
                  width="92"
                  height="20"
                  rx="4"
                  fill="#16a34a"
                />
                <text
                  x={latchedPx}
                  y="25"
                  textAnchor="middle"
                  fill="#ffffff"
                  className="font-mono text-[12px] font-bold"
                >
                  MECH ZERO
                </text>
              </g>
            )}

            {/* Đường gốc tọa độ logic khi Home Offset 607Ch != 0 */}
            {originPx !== null && homeOffset !== 0 && (
              <g>
                <line
                  x1={originPx}
                  y1="32"
                  x2={originPx}
                  y2="288"
                  stroke="#06b6d4"
                  strokeWidth="1.5"
                  strokeDasharray="2 3"
                />
                <rect
                  x={originPx - 46}
                  y="33"
                  width="92"
                  height="18"
                  rx="4"
                  fill="#0891b2"
                />
                <text
                  x={originPx}
                  y="46"
                  textAnchor="middle"
                  fill="#ffffff"
                  className="font-mono text-[11.5px] font-bold"
                >
                  Origin 0 ({homeOffset > 0 ? `+${homeOffset}` : homeOffset})
                </text>
              </g>
            )}
          </g>

          {/* ==================== PHẦN 2: ĐỘNG CƠ SERVO WECON & ENCODER ==================== */}
          <g transform="translate(10, 145)">
            {/* Giắc cáp Encoder & Động lực phía trên */}
            <rect x="26" y="-13" width="16" height="13" rx="2" fill="#475569" />
            <rect x="64" y="-11" width="14" height="11" rx="2" fill="#64748b" />
            <path
              d="M 34 -13 Q 34 -24 50 -24"
              fill="none"
              stroke="#f97316"
              strokeWidth="2.5"
            />
            <path
              d="M 71 -11 Q 71 -22 86 -22"
              fill="none"
              stroke="#22c55e"
              strokeWidth="2"
            />

            {/* Thân động cơ Servo */}
            <rect
              x="4"
              y="0"
              width="98"
              height="74"
              rx="6"
              fill="url(#motorBodyGrad)"
              stroke="#475569"
              strokeWidth="1.5"
            />
            {/* Gân tản nhiệt */}
            {[10, 20, 54, 64].map((ry) => (
              <line
                key={ry}
                x1="8"
                y1={ry}
                x2="54"
                y2={ry}
                stroke="#475569"
                strokeWidth="1.5"
              />
            ))}
            <text
              x="12"
              y="36"
              fill="#e2e8f0"
              className="font-sans text-[13px] font-bold tracking-wider"
            >
              AN
            </text>
            <text
              x="12"
              y="50"
              fill="#94a3b8"
              className="font-mono text-[11px]"
            >
              Tools
            </text>

            {/* Cửa sổ Đĩa Encoder quay trực tiếp */}
            <g transform="translate(76, 37)">
              <circle
                r="22"
                fill="#090d16"
                stroke={frame?.zPulse ? "#22c55e" : "#64748b"}
                strokeWidth={frame?.zPulse ? "2.5" : "1.5"}
              />
              {/* Vạch tia quang cố định ở góc 12h */}
              <polygon
                points="-3,-21 3,-21 0,-15"
                fill={frame?.zPulse ? "#22c55e" : "#ef4444"}
              />
              {/* Đĩa quay theo angleDeg */}
              <g transform={`rotate(${angleDeg})`}>
                <circle
                  r="16"
                  fill="none"
                  stroke="#334155"
                  strokeWidth="1"
                  strokeDasharray="2 2"
                />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
                  <line
                    key={a}
                    x1="0"
                    y1="-10"
                    x2="0"
                    y2="-16"
                    stroke={a === 0 ? "#22c55e" : "#64748b"}
                    strokeWidth={a === 0 ? "2.5" : "1"}
                    transform={`rotate(${a})`}
                  />
                ))}
                {/* Vạch xung Z nổi bật */}
                <circle cx="0" cy="-13" r="2.2" fill="#22c55e" />
              </g>
              <circle r="4" fill="#cbd5e1" />
            </g>

            {/* Khớp nối mềm (Coupling) */}
            <rect
              x="102"
              y="25"
              width="24"
              height="24"
              rx="3"
              fill="#64748b"
              stroke="#334155"
            />
            <rect
              x="111"
              y="25"
              width="6"
              height="24"
              fill="#ef4444"
              opacity="0.85"
            />
          </g>

          {/* ==================== PHẦN 3: RAY TRƯỢT & TRỤC VÍT ME BI ==================== */}
          <g>
            {/* Gối đỡ ổ bi trái & phải */}
            <rect
              x={RAIL_LEFT - 19}
              y="156"
              width="19"
              height="68"
              rx="3"
              fill="#334155"
              stroke="#1e293b"
            />
            <rect
              x={RAIL_RIGHT}
              y="156"
              width="19"
              height="68"
              rx="3"
              fill="#334155"
              stroke="#1e293b"
            />

            {/* Thanh trượt dẫn hướng (Linear Guide) */}
            <rect
              x={RAIL_LEFT}
              y="204"
              width={RAIL_WIDTH}
              height="14"
              rx="2"
              fill="#475569"
              stroke="#334155"
            />

            {/* Trục vít me bi chính */}
            <rect
              x={RAIL_LEFT}
              y="175"
              width={RAIL_WIDTH}
              height="14"
              fill="url(#railGrad)"
              stroke="#64748b"
              strokeWidth="0.8"
            />
            {/* Đường ren xoắn chuyển động theo screwPhase */}
            <g clipPath="url(#screwClip)">
              {screwThreads.map((tx, idx) => (
                <line
                  key={`th-${idx}`}
                  x1={tx}
                  y1="175"
                  x2={tx + 6}
                  y2="189"
                  stroke="#475569"
                  strokeWidth="1.4"
                  opacity="0.65"
                />
              ))}
            </g>

            {/* Bàn trượt cơ khí (Carriage) — cho phép kéo trực tiếp */}
            <g
              transform={`translate(${xPx}, 148)`}
              onPointerDown={handlePointerDown}
              style={{
                cursor: isPlaying
                  ? "default"
                  : isDragging
                    ? "grabbing"
                    : "grab",
              }}
            >
              {/* Mũi tên chỉ hướng chuyển động tức thời */}
              {frame && Math.abs(frame.v) > 0.3 && (
                <g transform={`translate(${frame.v > 0 ? 44 : -44}, 18)`}>
                  <path
                    d={
                      frame.v > 0
                        ? "M 0 -6 L 14 0 L 0 6 Z"
                        : "M 0 -6 L -14 0 L 0 6 Z"
                    }
                    fill={frame.speedMode === "H" ? "#3b82f6" : "#f59e0b"}
                  />
                </g>
              )}

              {/* Thân bàn trượt trên + Đai ốc bi */}
              <rect
                x="-44"
                y="-2"
                width="88"
                height="26"
                rx="4"
                fill={hasError ? "url(#carriageErrGrad)" : "url(#carriageGrad)"}
                stroke="#1e3a8a"
                strokeWidth="1.2"
              />
              <rect
                x="-38"
                y="24"
                width="76"
                height="46"
                rx="3"
                fill="#1e293b"
                stroke="#475569"
                strokeWidth="1.2"
                opacity="0.92"
              />
              {/* Đọc tọa độ trên thân bàn trượt */}
              <text
                x="0"
                y="16"
                textAnchor="middle"
                fill="#ffffff"
                className="font-mono text-[13.5px] font-bold"
              >
                {currentX.toFixed(1)} mm
              </text>
              <text
                x="0"
                y="43"
                textAnchor="middle"
                fill="#e2e8f0"
                className="font-mono text-[12px]"
              >
                {frame
                  ? `${frame.v >= 0 ? "+" : ""}${frame.v.toFixed(1)} mm/s`
                  : "0.0"}
              </text>

              {/* Cờ kim loại kích hoạt cảm biến gắn dưới gầm bàn trượt */}
              <rect
                x="-5"
                y="70"
                width="10"
                height="22"
                rx="1.5"
                fill="#94a3b8"
                stroke="#475569"
              />
              <line
                x1="0"
                y1="70"
                x2="0"
                y2="92"
                stroke="#f8fafc"
                strokeWidth="1"
                strokeDasharray="2 2"
              />
            </g>
          </g>

          {/* ==================== PHẦN 4: 3 CẢM BIẾN CÔNG NGHIỆP (NOT / HW / POT) ==================== */}
          <g transform="translate(0, 245)">
            {/* Cảm biến NOT (Phía Âm) */}
            <g transform={`translate(${(RAIL_LEFT + notEndPx) / 2}, 0)`}>
              <rect
                x={-(notEndPx - RAIL_LEFT) / 2}
                y="0"
                width={notEndPx - RAIL_LEFT}
                height="22"
                rx="3"
                fill={frame?.not ? "#ef4444" : "#334155"}
                stroke={frame?.not ? "#fca5a5" : "#475569"}
                strokeWidth="1.5"
              />
              <circle
                cx="0"
                cy="11"
                r="4"
                fill={frame?.not ? "#fef08a" : "#64748b"}
              />
              <text
                x="0"
                y="39"
                textAnchor="middle"
                className={`font-mono text-[13.5px] font-bold ${
                  frame?.not
                    ? "fill-red-500"
                    : "fill-slate-600 dark:fill-slate-300"
                  }`}
              >
                NOT ({frame?.not ?? 0})
              </text>
              <text
                x="0"
                y="55"
                textAnchor="middle"
                className="fill-muted-foreground text-[12px]"
              >
                0–{STAGE_CONFIG.notEnd} mm
              </text>
            </g>

            {/* Cảm biến HW / HOMEORG (Giữa hành trình) */}
            <g transform={`translate(${(hwStartPx + hwEndPx) / 2}, 0)`}>
              <rect
                x={-(hwEndPx - hwStartPx) / 2}
                y="0"
                width={hwEndPx - hwStartPx}
                height="22"
                rx="3"
                fill={frame?.hw ? "#2563eb" : "#334155"}
                stroke={frame?.hw ? "#93c5fd" : "#475569"}
                strokeWidth="1.5"
              />
              {/* Đánh dấu cạnh trái và cạnh phải của cam HW */}
              <circle
                cx={-(hwEndPx - hwStartPx) / 2}
                cy="11"
                r="3"
                fill="#60a5fa"
              />
              <circle
                cx={(hwEndPx - hwStartPx) / 2}
                cy="11"
                r="3"
                fill="#60a5fa"
              />
              <circle
                cx="0"
                cy="11"
                r="4.5"
                fill={frame?.hw ? "#fde047" : "#64748b"}
              />
              <text
                x="0"
                y="39"
                textAnchor="middle"
                className={`font-mono text-[13.5px] font-bold ${
                  frame?.hw
                    ? "fill-blue-500"
                    : "fill-slate-600 dark:fill-slate-300"
                  }`}
              >
                HW / HOMEORG ({frame?.hw ?? 0})
              </text>
              <text
                x="0"
                y="55"
                textAnchor="middle"
                className="fill-muted-foreground text-[12px]"
              >
                Cạnh trái {STAGE_CONFIG.hwStart}mm — Cạnh phải{" "}
                {STAGE_CONFIG.hwEnd}mm
              </text>
            </g>

            {/* Cảm biến POT (Phía Dương) */}
            <g transform={`translate(${(potStartPx + RAIL_RIGHT) / 2}, 0)`}>
              <rect
                x={-(RAIL_RIGHT - potStartPx) / 2}
                y="0"
                width={RAIL_RIGHT - potStartPx}
                height="22"
                rx="3"
                fill={frame?.pot ? "#f97316" : "#334155"}
                stroke={frame?.pot ? "#fdba74" : "#475569"}
                strokeWidth="1.5"
              />
              <circle
                cx="0"
                cy="11"
                r="4"
                fill={frame?.pot ? "#fef08a" : "#64748b"}
              />
              <text
                x="0"
                y="39"
                textAnchor="middle"
                className={`font-mono text-[13.5px] font-bold ${
                  frame?.pot
                    ? "fill-orange-500"
                    : "fill-slate-600 dark:fill-slate-300"
                  }`}
              >
                POT ({frame?.pot ?? 0})
              </text>
              <text
                x="0"
                y="55"
                textAnchor="middle"
                className="fill-muted-foreground text-[12px]"
              >
                {STAGE_CONFIG.potStart}–100 mm
              </text>
            </g>
          </g>

          {/* ==================== PHẦN 5: VẠCH XUNG Z ENCODER & THƯỚC ĐO ==================== */}
          <g transform="translate(0, 320)">
            <text
              x={RAIL_LEFT - 10}
              y="14"
              textAnchor="end"
              className="fill-emerald-600 font-mono text-[12.5px] font-bold
                dark:fill-emerald-400"
            >
              Xung Z (6mm/v)
            </text>
            <line
              x1={RAIL_LEFT}
              y1="10"
              x2={RAIL_RIGHT}
              y2="10"
              className="stroke-slate-300 dark:stroke-slate-700"
              strokeWidth="1.5"
            />
            {simulation.zPositions.map((zMm) => {
              const zx = mmToPx(zMm);
              const isLatchedZ =
                isDone &&
                simulation.mechZeroPos !== null &&
                Math.abs(simulation.mechZeroPos - zMm) < 0.2;
              const isNearCar =
                Math.abs(currentX - zMm) < 0.6 && Math.abs(frame?.v || 0) > 0.2;

              return (
                <g key={`z-${zMm}`} transform={`translate(${zx}, 10)`}>
                  <line
                    x1="0"
                    y1={isLatchedZ ? "-12" : "-7"}
                    x2="0"
                    y2={isLatchedZ ? "10" : "7"}
                    stroke={
                      isLatchedZ ? "#22c55e" : isNearCar ? "#34d399" : "#10b981"
                    }
                    strokeWidth={isLatchedZ ? "3" : isNearCar ? "2.4" : "1.4"}
                    opacity={isLatchedZ || isNearCar ? 1 : 0.65}
                  />
                  <circle
                    cx="0"
                    cy="0"
                    r={isLatchedZ ? "4" : "2"}
                    fill={isLatchedZ ? "#22c55e" : "#10b981"}
                  />
                  <text
                    x="0"
                    y="26"
                    textAnchor="middle"
                    className={`font-mono text-[11.5px] ${
                      isLatchedZ
                        ? "fill-emerald-600 font-bold dark:fill-emerald-400"
                        : "fill-muted-foreground"
                    }`}
                  >
                    Z
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>
    </div>
  );
}
