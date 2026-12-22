"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play, Pause, RotateCcw } from "lucide-react";

/**
 * Khối Động cơ Servo chuẩn công nghiệp (tích hợp sẵn màn hình PPR & Đĩa kim góc quay bên trong thân motor
 * để không bao giờ đè lên trục ra, khớp nối hay hộp số).
 */
function ServoMotorBlock({ x, y, encoderPpr, motorAngle }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Nắp chụp Encoder phía đuôi motor */}
      <rect
        x="-10"
        y="6"
        width="10"
        height="52"
        rx="3"
        fill="#1e293b"
        stroke="#475569"
      />
      {/* Thân chính Động cơ Servo (166 x 64) */}
      <rect
        x="0"
        y="0"
        width="166"
        height="64"
        rx="7"
        fill="url(#srvBody)"
        stroke="#475569"
        strokeWidth="1.2"
      />
      {/* Thông tin Motor bên trái */}
      <text
        x="12"
        y="26"
        fill="#f8fafc"
        className="font-sans text-[13px] font-bold"
      >
        SERVO (M)
      </text>
      <text x="12" y="46" fill="#94a3b8" className="font-mono text-[11px]">
        {encoderPpr.toLocaleString("en-US")} PPR
      </text>

      {/* Đĩa hiển thị góc quay trục Motor nằm gọn bên phải thân Motor */}
      <g transform="translate(141, 32)">
        <circle r="16" fill="#020617" stroke="#3b82f6" strokeWidth="2" />
        <g transform={`rotate(${motorAngle})`}>
          <line
            x1="0"
            y1="0"
            x2="0"
            y2="-13"
            stroke="#60a5fa"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="0" cy="-10" r="2.4" fill="#fde047" />
        </g>
        <circle r="2.5" fill="#e2e8f0" />
      </g>

      {/* Mặt bích lắp gá (Mounting Flange) phía đầu trục */}
      <rect
        x="166"
        y="-4"
        width="7"
        height="72"
        rx="2"
        fill="#475569"
        stroke="#334155"
      />
    </g>
  );
}

/**
 * Mô hình SVG Hoạt ảnh Trực quan cho cả 5 Cơ cấu Truyền động Servo:
 * 1. Vít me bi (Ball Screw)
 * 2. Dây đai răng & Puly (Timing Belt & Pulley)
 * 3. Thanh răng – Bánh răng (Rack & Pinion)
 * 4. Bàn xoay chia độ (Rotary Indexing Table)
 * 5. Con lăn kéo màng (Feed Roller)
 */
export default function MechanismInteractiveSvg({ mechanism, calcResult }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(1); // 0..1 theo chuỗi thời gian profileData
  const rafRef = useRef(null);
  const lastTimeRef = useRef(null);
  const elapsedRef = useRef(0);

  const profileData = calcResult.profileData || [];
  const totalTime = Math.max(0.25, calcResult.totalMoveTimeSec || 1);

  // Khi đổi cơ cấu, đưa về vị trí cuối để thấy tổng quãng đường; nhấn Chạy thử sẽ chạy từ 0 -> 1
  useEffect(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIsPlaying(false);
    setProgress(1);
    elapsedRef.current = 0;
  }, [mechanism]);

  useEffect(() => {
    if (!isPlaying) {
      lastTimeRef.current = null;
      return;
    }

    // Chuẩn hóa thời gian phát hoạt ảnh trong khoảng 1.4s ~ 3.2s để mắt dễ quan sát
    const visualDuration = Math.min(3.4, Math.max(1.4, totalTime * 1.5));

    const tick = (now) => {
      if (lastTimeRef.current === null) lastTimeRef.current = now;
      const dt = (now - lastTimeRef.current) / 1000;
      lastTimeRef.current = now;
      elapsedRef.current += dt;

      const p = Math.min(1, elapsedRef.current / visualDuration);
      setProgress(p);

      if (p >= 1) {
        setIsPlaying(false);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, totalTime]);

  const handlePlayToggle = () => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (progress >= 0.99) {
      elapsedRef.current = 0;
      setProgress(0);
    }
    setIsPlaying(true);
  };

  const handleReset = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIsPlaying(false);
    elapsedRef.current = 0;
    setProgress(0);
  };

  // Lấy giá trị tức thời từ profileData theo progress
  const sampleIdx = Math.min(
    profileData.length - 1,
    Math.max(0, Math.round(progress * (profileData.length - 1))),
  );
  const currentSample = profileData[sampleIdx] || {
    position: calcResult.moveDistance,
    velocity: 0,
    freqKhz: 0,
  };

  const ratioPos =
    calcResult.moveDistance > 0
      ? Math.min(1, currentSample.position / calcResult.moveDistance)
      : 0;

  const curLoadRevs = ratioPos * calcResult.loadRevolutions;
  const curMotorRevs = ratioPos * calcResult.motorRevolutions;
  const motorAngle = (curMotorRevs * 360) % 360;
  const loadAngle = (curLoadRevs * 360) % 360;
  const curPulses = Math.round(ratioPos * calcResult.totalCommandPulses);

  return (
    <div
      className="overflow-hidden rounded-2xl border border-border bg-card
        shadow-sm"
    >
      {/* Header điều khiển hoạt ảnh */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b
          border-border/70 bg-muted/40 px-4 py-3"
      >
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="text-sm font-semibold text-foreground sm:text-base">
            Mô Hình Nguyên Lý Cơ Khí Trực Quan
          </span>
          <Badge variant="outline" className="font-mono text-xs">
            {calcResult.mechInfo.formulaLabel}
          </Badge>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            onClick={handlePlayToggle}
            className="gap-1.5 text-xs sm:text-sm"
          >
            {isPlaying ? (
              <>
                <Pause className="h-4 w-4" /> Tạm dừng
              </>
            ) : (
              <>
                <Play className="h-4 w-4" /> Mô phỏng Bước chạy
              </>
            )}
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={handleReset}
            title="Đưa về điểm 0"
            className="px-2.5"
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Canvas SVG Minh họa theo từng cơ cấu */}
      <div
        className="w-full overflow-x-auto bg-linear-to-b from-slate-950/2
          to-slate-950/6 dark:from-slate-950/60 dark:to-slate-900/80"
      >
        <svg
          viewBox="0 0 940 288"
          className="h-auto w-full min-w-170 select-none"
        >
          <defs>
            <linearGradient id="srvBody" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#334155" />
              <stop offset="100%" stopColor="#0f172a" />
            </linearGradient>
            <linearGradient id="metalShaft" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#cbd5e1" />
              <stop offset="45%" stopColor="#f8fafc" />
              <stop offset="100%" stopColor="#64748b" />
            </linearGradient>
            <linearGradient id="blueBlock" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
          </defs>

          {/* Thanh thông số thời gian thực nổi phía trên SVG */}
          <g transform="translate(20, 12)">
            <rect
              x="0"
              y="0"
              width="900"
              height="36"
              rx="8"
              className="fill-background/85 stroke-border"
              strokeWidth="1"
            />
            <text
              x="16"
              y="23"
              className="fill-foreground font-mono text-[13px] font-semibold"
            >
              Vị trí: {currentSample.position.toFixed(2)} /{" "}
              {calcResult.moveDistance} {calcResult.unit}
            </text>
            <text
              x="252"
              y="23"
              className="fill-blue-500 font-mono text-[13px] font-semibold"
            >
              Motor quay: {curMotorRevs.toFixed(2)} vòng
            </text>
            <text
              x="482"
              y="23"
              className="fill-amber-500 font-mono text-[13px] font-semibold"
            >
              Trục tải: {curLoadRevs.toFixed(2)} vòng
            </text>
            <text
              x="690"
              y="23"
              className="fill-emerald-500 font-mono text-[13px] font-semibold"
            >
              Xung: {curPulses.toLocaleString("en-US")}
            </text>
          </g>

          {/* 1. CƠ CẤU TRỤC VÍT ME BI (BALL SCREW) */}
          {mechanism === "ball_screw" && (
            <g transform="translate(0, 56)">
              {(() => {
                const screwY = calcResult.useGearbox ? 112 : 90;
                const motorTopY = calcResult.useGearbox ? 20 : screwY - 32; // Tâm motor = 52 (khi có hộp số) hoặc đồng trục = 90
                const railLeft = 298;
                const railRight = 892;
                const travelPx =
                  railLeft + 54 + ratioPos * (railRight - railLeft - 108);
                const threadOffset = ((loadAngle / 360) * 16) % 16;
                const couplingStripeY = (((motorAngle / 360) * 18) % 18) - 9;

                return (
                  <g>
                    {/* Động cơ Servo M (1) */}
                    <ServoMotorBlock
                      x={24}
                      y={motorTopY}
                      encoderPpr={calcResult.encoderPpr}
                      motorAngle={motorAngle}
                    />

                    {/* Truyền động Hộp số (5)->(4) hoặc Đồng trục Khớp nối mềm 1:1 */}
                    {calcResult.useGearbox ? (
                      <g>
                        {/* Trục ra Motor (tâm Y = 52) nối vào bánh răng chủ động (5) */}
                        <rect
                          x="197"
                          y="47"
                          width="27"
                          height="10"
                          fill="url(#metalShaft)"
                          stroke="#64748b"
                        />
                        {/* Bánh răng chủ động Motor (5) — Tâm Y = 52, đáy Y = 70 */}
                        <rect
                          x="224"
                          y="34"
                          width="26"
                          height="36"
                          rx="3"
                          fill="#3b82f6"
                          stroke="#1d4ed8"
                          strokeWidth="1.2"
                        />
                        <line
                          x1="227"
                          y1="43"
                          x2="247"
                          y2="43"
                          stroke="#93c5fd"
                          strokeWidth="1.5"
                        />
                        <line
                          x1="227"
                          y1="52"
                          x2="247"
                          y2="52"
                          stroke="#93c5fd"
                          strokeWidth="1.5"
                        />
                        <line
                          x1="227"
                          y1="61"
                          x2="247"
                          y2="61"
                          stroke="#93c5fd"
                          strokeWidth="1.5"
                        />
                        <text
                          x="237"
                          y="24"
                          textAnchor="middle"
                          className="fill-blue-500 font-mono text-[12px] font-bold"
                        >
                          (5) Z1={calcResult.simpGearDen}
                        </text>

                        {/* Bánh răng bị dẫn Trục vít me (4) — Ăn khớp tại Y = 71, tâm Y = 112 */}
                        <rect
                          x="224"
                          y="72"
                          width="26"
                          height="80"
                          rx="3"
                          fill="#f59e0b"
                          stroke="#b45309"
                          strokeWidth="1.2"
                        />
                        {[-24, -12, 0, 12, 24].map((dy) => (
                          <line
                            key={dy}
                            x1="227"
                            y1={112 + dy}
                            x2="247"
                            y2={112 + dy}
                            stroke="#fde68a"
                            strokeWidth="1.5"
                          />
                        ))}
                        <text
                          x="237"
                          y="170"
                          textAnchor="middle"
                          className="fill-amber-500 font-mono text-[12px] font-bold"
                        >
                          (4) Z2={calcResult.simpGearNum}
                        </text>

                        {/* Cổ trục nối từ Bánh răng (4) xuyên vào Gối đỡ BK */}
                        <rect
                          x="250"
                          y={screwY - 5}
                          width="28"
                          height="10"
                          fill="url(#metalShaft)"
                          stroke="#64748b"
                        />
                      </g>
                    ) : (
                      <g>
                        {/* Trục ra Motor đồng trục hoàn toàn với Vít me (tâm Y = 90) */}
                        <rect
                          x="197"
                          y={screwY - 5}
                          width="21"
                          height="10"
                          fill="url(#metalShaft)"
                          stroke="#64748b"
                        />
                        {/* Cổ trục vào Gối đỡ BK */}
                        <rect
                          x="254"
                          y={screwY - 5}
                          width="24"
                          height="10"
                          fill="url(#metalShaft)"
                          stroke="#64748b"
                        />
                        {/* Khớp nối mềm Jaw Coupling 1:1 (x = 218..254, tâm Y = 90) */}
                        <g transform={`translate(218, ${screwY})`}>
                          <rect
                            x="0"
                            y="-14"
                            width="13"
                            height="28"
                            rx="2"
                            fill="#94a3b8"
                            stroke="#475569"
                          />
                          <rect
                            x="13"
                            y="-14"
                            width="10"
                            height="28"
                            fill="#ef4444"
                            stroke="#b91c1c"
                          />
                          <rect
                            x="23"
                            y="-14"
                            width="13"
                            height="28"
                            rx="2"
                            fill="#94a3b8"
                            stroke="#475569"
                          />
                          {/* Vạch phản quang quay theo trục */}
                          <line
                            x1="3"
                            y1={couplingStripeY}
                            x2="10"
                            y2={couplingStripeY}
                            stroke="#f8fafc"
                            strokeWidth="2"
                          />
                          <line
                            x1="26"
                            y1={couplingStripeY}
                            x2="33"
                            y2={couplingStripeY}
                            stroke="#f8fafc"
                            strokeWidth="2"
                          />
                          <text
                            x="18"
                            y="34"
                            textAnchor="middle"
                            className="fill-muted-foreground font-mono text-[12px] font-medium"
                          >
                            Khớp nối 1:1
                          </text>
                        </g>
                      </g>
                    )}

                    {/* Gối đỡ BK (trái) & BF (phải) */}
                    <rect
                      x={railLeft - 20}
                      y={screwY - 24}
                      width="20"
                      height="48"
                      rx="3"
                      fill="#334155"
                      stroke="#475569"
                    />
                    <rect
                      x={railRight}
                      y={screwY - 24}
                      width="18"
                      height="48"
                      rx="3"
                      fill="#334155"
                      stroke="#475569"
                    />

                    {/* Trục Vít me bi có rãnh ren dịch chuyển */}
                    <rect
                      x={railLeft}
                      y={screwY - 8}
                      width={railRight - railLeft}
                      height="16"
                      fill="url(#metalShaft)"
                      stroke="#64748b"
                    />
                    {Array.from({ length: 37 }).map((_, idx) => {
                      const tx = railLeft + 4 + idx * 16 + threadOffset;
                      if (tx > railRight - 8) return null;
                      return (
                        <line
                          key={idx}
                          x1={tx}
                          y1={screwY - 8}
                          x2={tx + 6}
                          y2={screwY + 8}
                          stroke="#475569"
                          strokeWidth="1.6"
                        />
                      );
                    })}

                    {/* Đai ốc bi & Bàn máy (Workbench W) */}
                    <g transform={`translate(${travelPx}, ${screwY})`}>
                      {/* Cụm ổ bi đai ốc ôm quanh trục vít me */}
                      <rect
                        x="-24"
                        y="-14"
                        width="48"
                        height="28"
                        rx="3"
                        fill="#1e293b"
                        stroke="#64748b"
                      />
                      {/* Bàn trượt W đặt phía trên đai ốc */}
                      <rect
                        x="-46"
                        y="-50"
                        width="92"
                        height="36"
                        rx="5"
                        fill="url(#blueBlock)"
                        stroke="#1e3a8a"
                      />
                      <text
                        x="0"
                        y="-27"
                        textAnchor="middle"
                        fill="#fff"
                        className="font-sans text-[13px] font-bold"
                      >
                        Bàn máy W
                      </text>
                    </g>

                    {/* Thước đo hành trình phía dưới */}
                    <line
                      x1={railLeft + 54}
                      y1={screwY + 42}
                      x2={railRight - 54}
                      y2={screwY + 42}
                      stroke="#10b981"
                      strokeWidth="2"
                    />
                    <line
                      x1={railLeft + 54}
                      y1={screwY + 36}
                      x2={railLeft + 54}
                      y2={screwY + 48}
                      stroke="#10b981"
                      strokeWidth="2"
                    />
                    <line
                      x1={railRight - 54}
                      y1={screwY + 36}
                      x2={railRight - 54}
                      y2={screwY + 48}
                      stroke="#10b981"
                      strokeWidth="2"
                    />
                    <text
                      x={(railLeft + railRight) / 2}
                      y={screwY + 64}
                      textAnchor="middle"
                      className="fill-emerald-600 font-mono text-[13px] font-bold dark:fill-emerald-400"
                    >
                      Bước vít Pb = {calcResult.workbenchPerCircle} mm/vòng |
                      Hành trình S = {calcResult.moveDistance} mm
                    </text>
                  </g>
                );
              })()}
            </g>
          )}

          {/* 2. CƠ CẤU DÂY ĐAI RĂNG & PULY (TIMING BELT) */}
          {mechanism === "timing_belt" && (
            <g transform="translate(0, 56)">
              {(() => {
                const pLeft = 242;
                const pRight = 886;
                const beltOffset = (curLoadRevs * 48) % 16;
                const carX = pLeft + 65 + ratioPos * (pRight - pLeft - 130);

                return (
                  <g>
                    {/* Khối Servo Motor bên trái dẫn động vào tâm Puly chủ động (Y = 92) */}
                    <ServoMotorBlock
                      x={24}
                      y={60}
                      encoderPpr={calcResult.encoderPpr}
                      motorAngle={motorAngle}
                    />
                    {/* Trục truyền từ Motor/Hộp số sang tâm Puly chủ động */}
                    <line
                      x1="197"
                      y1="92"
                      x2={pLeft + 38}
                      y2="92"
                      stroke="#64748b"
                      strokeWidth="7"
                      strokeDasharray="6 4"
                    />

                    {/* Vòng dây đai răng khép kín */}
                    <rect
                      x={pLeft}
                      y="54"
                      width={pRight - pLeft}
                      height="76"
                      rx="38"
                      fill="none"
                      stroke="#334155"
                      strokeWidth="9"
                    />
                    <rect
                      x={pLeft}
                      y="54"
                      width={pRight - pLeft}
                      height="76"
                      rx="38"
                      fill="none"
                      stroke="#f59e0b"
                      strokeWidth="4"
                      strokeDasharray="6 10"
                      strokeDashoffset={-beltOffset}
                    />

                    {/* Puly chủ động bên trái (tâm X = pLeft + 38, Y = 92) */}
                    <g transform={`translate(${pLeft + 38}, 92)`}>
                      <circle
                        r="33"
                        fill="#1e293b"
                        stroke="#3b82f6"
                        strokeWidth="3"
                      />
                      <g transform={`rotate(${loadAngle})`}>
                        <line
                          x1="-27"
                          y1="0"
                          x2="27"
                          y2="0"
                          stroke="#60a5fa"
                          strokeWidth="3"
                        />
                        <line
                          x1="0"
                          y1="-27"
                          x2="0"
                          y2="27"
                          stroke="#60a5fa"
                          strokeWidth="3"
                        />
                      </g>
                      <circle r="8" fill="#cbd5e1" />
                    </g>
                    <text
                      x={pLeft + 38}
                      y="154"
                      textAnchor="middle"
                      className="fill-blue-500 font-mono text-[12px] font-bold"
                    >
                      Puly Chủ động (
                      {calcResult.useGearbox
                        ? `Hộp số ${calcResult.simpGearNum}:${calcResult.simpGearDen}`
                        : "1:1"}
                      )
                    </text>

                    {/* Puly bị động bên phải */}
                    <g transform={`translate(${pRight - 38}, 92)`}>
                      <circle
                        r="33"
                        fill="#1e293b"
                        stroke="#64748b"
                        strokeWidth="3"
                      />
                      <g transform={`rotate(${loadAngle})`}>
                        <line
                          x1="-25"
                          y1="0"
                          x2="25"
                          y2="0"
                          stroke="#94a3b8"
                          strokeWidth="2.5"
                        />
                        <line
                          x1="0"
                          y1="-25"
                          x2="0"
                          y2="25"
                          stroke="#94a3b8"
                          strokeWidth="2.5"
                        />
                      </g>
                      <circle r="8" fill="#cbd5e1" />
                    </g>
                    <text
                      x={pRight - 38}
                      y="154"
                      textAnchor="middle"
                      className="fill-muted-foreground font-mono text-[12px]"
                    >
                      Puly Bị động
                    </text>

                    {/* Cụm bàn trượt kẹp trên nhánh dây đai trên */}
                    <g transform={`translate(${carX}, 14)`}>
                      <rect
                        x="-48"
                        y="0"
                        width="96"
                        height="32"
                        rx="5"
                        fill="url(#blueBlock)"
                        stroke="#1e3a8a"
                      />
                      <text
                        x="0"
                        y="21"
                        textAnchor="middle"
                        fill="#fff"
                        className="font-sans text-[13px] font-bold"
                      >
                        Cụm Gá Belt
                      </text>
                      <rect
                        x="-12"
                        y="32"
                        width="24"
                        height="10"
                        rx="2"
                        fill="#f59e0b"
                      />
                    </g>

                    <text
                      x={(pLeft + pRight) / 2}
                      y="186"
                      textAnchor="middle"
                      className="fill-emerald-600 font-mono text-[13px] font-bold dark:fill-emerald-400"
                    >
                      Chu vi 1 vòng Puly ={" "}
                      {calcResult.workbenchPerCircle.toFixed(2)} mm | Hành trình
                      = {calcResult.moveDistance} mm
                    </text>
                  </g>
                );
              })()}
            </g>
          )}

          {/* 3. CƠ CẤU THANH RĂNG - BÁNH RĂNG (RACK & PINION) */}
          {mechanism === "rack_pinion" && (
            <g transform="translate(0, 56)">
              {(() => {
                const rackLeft = 100;
                const rackRight = 852;
                const pinionX =
                  rackLeft + 80 + ratioPos * (rackRight - rackLeft - 160);

                return (
                  <g>
                    {/* Thanh răng cố định bên dưới (y = 132..156, đỉnh răng y = 122) */}
                    <rect
                      x={rackLeft}
                      y="132"
                      width={rackRight - rackLeft}
                      height="24"
                      rx="3"
                      fill="#334155"
                    />
                    {Array.from({ length: 47 }).map((_, idx) => (
                      <polygon
                        key={idx}
                        points={`${rackLeft + 6 + idx * 16},132 ${rackLeft + 11 + idx * 16},122 ${rackLeft + 17 + idx * 16},132`}
                        fill="#94a3b8"
                      />
                    ))}

                    {/* Cụm xe trượt Gantry mang Servo + Giá đỡ trục + Bánh răng Pinion (tâm Y = 94, r = 28 -> ăn khớp đúng đỉnh răng Y = 122) */}
                    <g transform={`translate(${pinionX}, 94)`}>
                      {/* Giá đỡ đứng nối từ bàn trượt Gantry xuống ổ trục Pinion */}
                      <rect
                        x="-12"
                        y="-46"
                        width="24"
                        height="46"
                        fill="#475569"
                        stroke="#334155"
                      />
                      {/* Cụm Đầu Cắt CNC + Motor nằm tách biệt phía trên (y = -80..-46, cách đỉnh bánh răng 18px) */}
                      <rect
                        x="-66"
                        y="-80"
                        width="132"
                        height="34"
                        rx="5"
                        fill="url(#blueBlock)"
                        stroke="#1e3a8a"
                      />
                      <text
                        x="-10"
                        y="-58"
                        textAnchor="middle"
                        fill="#fff"
                        className="font-sans text-[12.5px] font-bold"
                      >
                        Đầu Cắt CNC
                      </text>
                      {/* Đĩa báo góc Motor thu nhỏ ngay trên cụm Gantry */}
                      <g transform="translate(46, -63)">
                        <circle
                          r="10"
                          fill="#020617"
                          stroke="#93c5fd"
                          strokeWidth="1.5"
                        />
                        <line
                          x1="0"
                          y1="0"
                          x2="0"
                          y2="-8"
                          stroke="#fde047"
                          strokeWidth="2"
                          transform={`rotate(${motorAngle})`}
                        />
                      </g>

                      {/* Bánh răng Pinion ăn khớp thanh răng */}
                      <circle
                        r="28"
                        fill="#1e293b"
                        stroke="#f59e0b"
                        strokeWidth="4"
                        strokeDasharray="7 5"
                        transform={`rotate(${loadAngle})`}
                      />
                      <g transform={`rotate(${loadAngle})`}>
                        <line
                          x1="-21"
                          y1="0"
                          x2="21"
                          y2="0"
                          stroke="#fbbf24"
                          strokeWidth="3"
                        />
                        <line
                          x1="0"
                          y1="-21"
                          x2="0"
                          y2="21"
                          stroke="#fbbf24"
                          strokeWidth="3"
                        />
                      </g>
                      <circle r="7" fill="#f8fafc" stroke="#334155" />
                    </g>

                    <text
                      x={(rackLeft + rackRight) / 2}
                      y="186"
                      textAnchor="middle"
                      className="fill-emerald-600 font-mono text-[13px] font-bold dark:fill-emerald-400"
                    >
                      1 vòng Pinion = π × m × Z ={" "}
                      {calcResult.workbenchPerCircle.toFixed(2)} mm | Tỷ số
                      truyền {calcResult.simpGearNum}:{calcResult.simpGearDen}
                    </text>
                  </g>
                );
              })()}
            </g>
          )}

          {/* 4. CƠ CẤU BÀN XOAY CHIA ĐỘ (ROTARY TABLE) */}
          {mechanism === "rotary_table" && (
            <g transform="translate(0, 54)">
              {/* Động cơ Servo M bên trái (tâm Y = 100) */}
              <ServoMotorBlock
                x={28}
                y={68}
                encoderPpr={calcResult.encoderPpr}
                motorAngle={motorAngle}
              />

              {/* Hộp giảm tốc bàn xoay & Trục truyền đồng tâm Y = 100 */}
              <rect
                x="201"
                y="78"
                width="86"
                height="44"
                rx="5"
                fill="#1e293b"
                stroke="#3b82f6"
                strokeWidth="1.5"
              />
              <text
                x="244"
                y="97"
                textAnchor="middle"
                fill="#93c5fd"
                className="font-sans text-[11px] font-semibold"
              >
                GEARBOX
              </text>
              <text
                x="244"
                y="113"
                textAnchor="middle"
                fill="#f8fafc"
                className="font-mono text-[12px] font-bold"
              >
                {calcResult.simpGearNum}:{calcResult.simpGearDen}
              </text>

              {/* Trục dẫn vào ổ mâm xoay (x = 287..387, tâm Y = 100) */}
              <rect
                x="287"
                y="95"
                width="100"
                height="10"
                fill="url(#metalShaft)"
                stroke="#64748b"
              />

              {/* Mâm xoay 360 độ (tâm X = 465, Y = 100, bán kính r = 78; các nhãn độ nằm gọn trong mặt mâm không chạm trục) */}
              <g transform="translate(465, 100)">
                <circle
                  r="78"
                  fill="#0f172a"
                  stroke="#3b82f6"
                  strokeWidth="3.5"
                />
                {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
                  <line
                    key={deg}
                    x1="0"
                    y1="-67"
                    x2="0"
                    y2="-77"
                    stroke="#94a3b8"
                    strokeWidth="2"
                    transform={`rotate(${deg})`}
                  />
                ))}
                {/* Nhãn góc đặt gọn bên trong mặt chia độ */}
                <text
                  x="0"
                  y="-51"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  className="font-mono text-[11.5px] font-semibold"
                >
                  0°
                </text>
                <text
                  x="53"
                  y="4"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  className="font-mono text-[11.5px] font-semibold"
                >
                  90°
                </text>
                <text
                  x="0"
                  y="60"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  className="font-mono text-[11.5px] font-semibold"
                >
                  180°
                </text>
                <text
                  x="-51"
                  y="4"
                  textAnchor="middle"
                  fill="#cbd5e1"
                  className="font-mono text-[11.5px] font-semibold"
                >
                  270°
                </text>

                {/* Kim chỉ góc quay thực tế của Bàn xoay */}
                <g transform={`rotate(${currentSample.position % 360})`}>
                  <line
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="-66"
                    stroke="#22c55e"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                  <circle cx="0" cy="-56" r="5.5" fill="#22c55e" />
                </g>
                <circle r="9" fill="#f8fafc" stroke="#334155" />
              </g>

              {/* Khung đọc góc lớn bên phải */}
              <g transform="translate(610, 56)">
                <rect
                  x="0"
                  y="0"
                  width="275"
                  height="88"
                  rx="10"
                  className="fill-muted/60 stroke-border"
                />
                <text
                  x="18"
                  y="28"
                  className="fill-muted-foreground text-[12.5px]"
                >
                  Góc quay bàn máy hiện tại:
                </text>
                <text
                  x="18"
                  y="62"
                  className="fill-emerald-500 font-mono text-[23px] font-bold"
                >
                  {currentSample.position.toFixed(2)}
                  {calcResult.unit}
                </text>
              </g>
            </g>
          )}

          {/* 5. CƠ CẤU CON LĂN KÉO MÀNG / BAO BÌ (FEED ROLLER) */}
          {mechanism === "feed_roller" && (
            <g transform="translate(0, 56)">
              {(() => {
                const sheetShift = (ratioPos * 240) % 60;
                return (
                  <g>
                    {/* Động cơ Servo bên trái kéo Lô chủ động dưới (tâm Y = 132) */}
                    <ServoMotorBlock
                      x={24}
                      y={100}
                      encoderPpr={calcResult.encoderPpr}
                      motorAngle={motorAngle}
                    />
                    <line
                      x1="197"
                      y1="132"
                      x2="380"
                      y2="132"
                      stroke="#64748b"
                      strokeWidth="7"
                      strokeDasharray="6 4"
                    />

                    {/* Dải màng bao bì chạy ngang giữa 2 lô ép (y = 86..98) */}
                    <rect
                      x="225"
                      y="86"
                      width="645"
                      height="12"
                      fill="#38bdf8"
                      opacity="0.35"
                    />
                    {Array.from({ length: 11 }).map((_, idx) => {
                      const mx = 235 + idx * 60 + sheetShift;
                      if (mx > 860) return null;
                      return (
                        <rect
                          key={idx}
                          x={mx}
                          y="84"
                          width="8"
                          height="16"
                          rx="2"
                          fill="#0284c7"
                        />
                      );
                    })}

                    {/* Lô tỳ trên (Idler Roller — tâm X = 380, Y = 52, r = 32) */}
                    <g transform="translate(380, 52)">
                      <circle
                        r="32"
                        fill="#334155"
                        stroke="#94a3b8"
                        strokeWidth="3"
                      />
                      <g transform={`rotate(${-loadAngle})`}>
                        <line
                          x1="-24"
                          y1="0"
                          x2="24"
                          y2="0"
                          stroke="#cbd5e1"
                          strokeWidth="2.5"
                        />
                      </g>
                      <circle r="7" fill="#e2e8f0" />
                    </g>

                    {/* Lô kéo chủ động dưới (Drive Roller gắn Servo — tâm X = 380, Y = 132, r = 34) */}
                    <g transform="translate(380, 132)">
                      <circle
                        r="34"
                        fill="#1e293b"
                        stroke="#3b82f6"
                        strokeWidth="3.5"
                      />
                      <g transform={`rotate(${loadAngle})`}>
                        <line
                          x1="-26"
                          y1="0"
                          x2="26"
                          y2="0"
                          stroke="#60a5fa"
                          strokeWidth="3"
                        />
                        <line
                          x1="0"
                          y1="-26"
                          x2="0"
                          y2="26"
                          stroke="#60a5fa"
                          strokeWidth="3"
                        />
                      </g>
                      <circle r="8" fill="#fde047" />
                    </g>

                    {/* Cụm dao cắt túi + Đe đỡ bên phải */}
                    <g transform="translate(705, 34)">
                      <rect
                        x="-20"
                        y="0"
                        width="40"
                        height="28"
                        rx="4"
                        fill="#ef4444"
                      />
                      <polygon points="-9,28 9,28 0,46" fill="#cbd5e1" />
                      <rect
                        x="-22"
                        y="68"
                        width="44"
                        height="12"
                        rx="2"
                        fill="#475569"
                      />
                      <text
                        x="0"
                        y="-8"
                        textAnchor="middle"
                        className="fill-red-500 font-mono text-[12px] font-bold"
                      >
                        Dao Cắt Định Cữ
                      </text>
                    </g>

                    <text
                      x="545"
                      y="194"
                      textAnchor="middle"
                      className="fill-emerald-600 font-mono text-[13px] font-bold dark:fill-emerald-400"
                    >
                      Chu vi Con lăn = π × D ={" "}
                      {calcResult.workbenchPerCircle.toFixed(2)} mm/vòng | Chiều
                      dài cấp = {calcResult.moveDistance} mm
                    </text>
                  </g>
                );
              })()}
            </g>
          )}
        </svg>
      </div>
    </div>
  );
}
