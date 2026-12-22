"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Play,
  RotateCcw,
  Square,
  Terminal,
} from "lucide-react";
import clsx from "clsx";

type SpeedKey = "slow" | "medium" | "fast";

const SPEED_CONFIGS: Record<
  SpeedKey,
  { interval: number; step: number; label: string }
> = {
  slow: { interval: 100, step: 10, label: "Thấp (100 Hz)" },
  medium: { interval: 40, step: 15, label: "Trung bình (500 Hz)" },
  fast: { interval: 15, step: 20, label: "Cao (1000 Hz)" },
};

export function PulseSimulation() {
  const [mode, setMode] = useState<"DRVI" | "DRVA">("DRVI");
  const [currentPos, setCurrentPos] = useState(0);
  const [targetInput, setTargetInput] = useState<string | number>(200);
  const [speed, setSpeed] = useState<SpeedKey>("medium");
  const [isMoving, setIsMoving] = useState(false);
  const [pulseActive, setPulseActive] = useState(false);
  const [directionActive, setDirectionActive] = useState(true);
  const [logs, setLogs] = useState([
    {
      id: 1,
      text: "Hệ thống PLC đã sẵn sàng. Trạng thái: READY.",
      type: "info",
    },
  ]);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const pulseToggleRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const logIdRef = useRef(2);

  const addLog = (text: string, type = "info") => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [
      { id: logIdRef.current++, text: `[${time}] ${text}`, type },
      ...prev.slice(0, 19),
    ]);
  };

  const stopMovement = (isEmergency = false) => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (pulseToggleRef.current) {
      clearInterval(pulseToggleRef.current);
      pulseToggleRef.current = null;
    }
    setIsMoving(false);
    setPulseActive(false);
    if (isEmergency) {
      addLog(
        "LỆNH DỪNG KHẨN CẤP! Ngắt phát xung ngay lập tức. Cờ bận M8147 tắt.",
        "error",
      );
    }
  };

  const handleReset = () => {
    stopMovement();
    setCurrentPos(0);
    setTargetInput(mode === "DRVI" ? 200 : 0);
    setLogs([
      {
        id: logIdRef.current++,
        text: `[${new Date().toLocaleTimeString()}]: Đã về gốc (Origin) thành công (X = 0).`,
        type: "info",
      },
    ]);
  };

  const handleStart = () => {
    if (isMoving) return;
    const targetVal = Number(targetInput);
    if (Number.isNaN(targetVal)) {
      addLog("Lỗi: Giá trị nhập S1 không hợp lệ.", "error");
      return;
    }

    const startPos = currentPos;
    let destPos = mode === "DRVI" ? startPos + targetVal : targetVal;
    const clampedDest = Math.max(-500, Math.min(500, destPos));

    if (destPos !== clampedDest) {
      addLog(
        `Cảnh báo: Vị trí ${destPos} vượt giới hạn hành trình. Tự động giới hạn về ${clampedDest}.`,
        "warning",
      );
      destPos = clampedDest;
    }

    if (startPos === destPos) {
      addLog(
        `Vị trí đích trùng với vị trí hiện tại (${startPos}). Không cần di chuyển.`,
        "warning",
      );
      return;
    }

    setIsMoving(true);
    const movingForward = destPos > startPos;
    setDirectionActive(movingForward);

    addLog(
      `Kích hoạt ${mode === "DRVI" ? "DDRVI" : "DDRVA"}: S1 = ${targetVal}, S2 = ${SPEED_CONFIGS[speed].label}.`,
      "success",
    );
    addLog(
      `Đang phát xung ở Y0. Chiều quay Y4: ${movingForward ? "ON (Quay thuận)" : "OFF (Quay nghịch)"}. Cờ Busy M8147 ON.`,
    );

    const config = SPEED_CONFIGS[speed];
    let tempPos = startPos;

    pulseToggleRef.current = setInterval(() => {
      setPulseActive((prev) => !prev);
    }, 80);

    intervalRef.current = setInterval(() => {
      if (movingForward) {
        tempPos += config.step;
        if (tempPos >= destPos) {
          tempPos = destPos;
          setCurrentPos(tempPos);
          stopMovement();
          addLog(
            `Đã đến vị trí đích: X = ${tempPos}. Hoàn thành phát xung. Cờ Busy M8147 tắt.`,
            "success",
          );
        } else {
          setCurrentPos(tempPos);
        }
      } else {
        tempPos -= config.step;
        if (tempPos <= destPos) {
          tempPos = destPos;
          setCurrentPos(tempPos);
          stopMovement();
          addLog(
            `Đã đến vị trí đích: X = ${tempPos}. Hoàn thành phát xung. Cờ Busy M8147 tắt.`,
            "success",
          );
        } else {
          setCurrentPos(tempPos);
        }
      }
    }, config.interval);
  };

  useEffect(() => {
    return () => stopMovement();
  }, []);

  const getPercentage = (pos: number) => ((pos + 500) / 1000) * 100;

  return (
    <div
      className="not-prose my-8 overflow-hidden rounded-2xl border border-border
        bg-card font-sans shadow-xs"
    >
      <div
        className="flex items-center justify-between bg-linear-to-r
          from-emerald-600 to-teal-700 px-6 py-4 text-white"
      >
        <div>
          <h4 className="m-0 text-lg font-bold text-white">
            Mô phỏng Lệnh Phát Xung: DRVI vs DRVA
          </h4>
          <p className="m-0 text-xs text-emerald-100">
            Trực quan hóa sự khác biệt giữa vị trí Tương đối & Tuyệt đối
          </p>
        </div>
        <span
          className="rounded-md bg-white/20 px-2.5 py-1 font-mono text-xs
            font-medium text-white"
        >
          Mitsubishi FX
        </span>
      </div>

      <div className="space-y-6 p-6">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          <div
            className="flex items-center justify-between rounded-xl border
              border-border bg-muted/40 p-3"
          >
            <span className="text-xs font-semibold text-muted-foreground">
              Vị trí thực tế (X)
            </span>
            <span className="font-mono text-lg font-bold text-foreground">
              {currentPos} xung
            </span>
          </div>

          <div
            className="flex items-center gap-3 rounded-xl border border-border
              bg-muted/40 p-3"
          >
            <div
              className={clsx(
                "size-4 rounded-full shadow-md transition-all duration-75",
                pulseActive
                  ? "scale-110 bg-amber-400 shadow-amber-400/50"
                  : "bg-zinc-300 dark:bg-zinc-700",
              )}
            />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-foreground">
                Y0 (Phát xung)
              </span>
              <span className="text-[10px] text-muted-foreground">
                {pulseActive ? "Phát xung..." : "OFF"}
              </span>
            </div>
          </div>

          <div
            className="flex items-center gap-3 rounded-xl border border-border
              bg-muted/40 p-3"
          >
            <div
              className={clsx(
                `flex size-4 items-center justify-center rounded-full
                transition-all duration-300`,
                isMoving
                  ? directionActive
                    ? "bg-emerald-500 shadow-emerald-500/50"
                    : "bg-indigo-500 shadow-indigo-500/50"
                  : "bg-zinc-300 dark:bg-zinc-700",
              )}
            >
              {isMoving &&
                (directionActive ? (
                  <ArrowRight className="size-2.5 text-white" />
                ) : (
                  <ArrowLeft className="size-2.5 text-white" />
                ))}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold text-foreground">
                Y4 (Chiều quay)
              </span>
              <span className="text-[10px] text-muted-foreground">
                {isMoving
                  ? directionActive
                    ? "ON (Thuận +)"
                    : "OFF (Nghịch -)"
                  : "OFF"}
              </span>
            </div>
          </div>

          <div
            className="flex items-center gap-3 rounded-xl border border-border
              bg-muted/40 p-3"
          >
            <div
              className={clsx(
                "size-4 rounded-full transition-all duration-300",
                isMoving
                  ? "animate-pulse bg-rose-500 shadow-rose-500/50"
                  : "bg-emerald-500 shadow-emerald-500/50",
              )}
            />
            <div className="flex flex-col">
              <span className="text-xs font-bold text-foreground">
                M8147 (Cờ bận Busy)
              </span>
              <span className="text-[10px] text-muted-foreground">
                {isMoving ? "BUSY (ON)" : "READY (OFF)"}
              </span>
            </div>
          </div>
        </div>

        <div
          className="relative rounded-xl border border-border bg-muted/30 p-8"
        >
          <div
            className="mb-3 text-xs font-semibold tracking-wide
              text-muted-foreground uppercase"
          >
            Mô hình băng tải tịnh tiến
          </div>
          <div
            className="relative flex h-12 w-full items-center overflow-visible
              rounded-lg border border-border bg-muted"
          >
            <div
              className="absolute top-1 right-0 left-0 flex justify-between px-2
                font-mono text-[9px] text-muted-foreground"
            >
              <span>-500</span>
              <span>-250</span>
              <span className="font-bold text-foreground">0 (Origin)</span>
              <span>250</span>
              <span>500</span>
            </div>

            <div
              className="absolute -top-4.5 left-1/2 flex -translate-x-1/2
                flex-col items-center"
            >
              <div className="size-1.5 rounded-full bg-emerald-500" />
              <div className="h-3 w-px bg-emerald-500" />
            </div>

            <div
              className="absolute flex h-6 w-12 flex-col items-center
                justify-center rounded-sm border border-zinc-700 bg-zinc-800
                shadow-lg transition-all duration-300 ease-out
                dark:border-zinc-400 dark:bg-zinc-200"
              style={{
                left: `calc(${getPercentage(currentPos)}% - 24px)`,
                top: "18px",
              }}
            >
              <div
                className="font-mono text-[10px] font-bold text-white
                  dark:text-zinc-900"
              >
                {currentPos}
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <h5
              className="border-b border-border pb-2 text-sm font-bold
                tracking-wide text-foreground uppercase"
            >
              Cấu hình lệnh
            </h5>

            <div className="grid grid-cols-2 gap-2 rounded-lg bg-muted p-1">
              {(["DRVI", "DRVA"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  disabled={isMoving}
                  onClick={() => {
                    setMode(m);
                    setTargetInput(m === "DRVI" ? 200 : 0);
                  }}
                  className={clsx(
                    `cursor-pointer rounded-md px-3 py-1.5 text-xs font-semibold
                    transition-colors`,
                    mode === m
                      ? "bg-background text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {m === "DRVI" ? "DDRVI (Tương đối)" : "DDRVA (Tuyệt đối)"}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-semibold text-muted-foreground">
                  {mode === "DRVI"
                    ? "Quãng đường di chuyển (S1): Xung"
                    : "Tọa độ vị trí đích (S1): Xung"}
                </label>
                <span className="text-[10px] text-muted-foreground">
                  Giới hạn [-500, 500]
                </span>
              </div>
              <input
                type="number"
                disabled={isMoving}
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                className="w-full rounded-lg border border-border bg-background
                  px-3 py-2 font-mono text-sm text-foreground"
              />
              <div className="flex flex-wrap gap-1.5 pt-1">
                {(mode === "DRVI"
                  ? [
                      { label: "+100 xung", val: 100 },
                      { label: "+300 xung", val: 300 },
                      { label: "-150 xung", val: -150 },
                      { label: "-300 xung", val: -300 },
                    ]
                  : [
                      { label: "Về 0 (Home)", val: 0 },
                      { label: "Đến +250", val: 250 },
                      { label: "Đến -250", val: -250 },
                      { label: "Đến +500", val: 500 },
                    ]
                ).map((item) => (
                  <button
                    key={item.label}
                    type="button"
                    disabled={isMoving}
                    onClick={() => !isMoving && setTargetInput(item.val)}
                    className="cursor-pointer rounded-md border border-border
                      bg-muted/60 px-2.5 py-1 text-[11px] font-medium
                      text-foreground hover:bg-muted"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-muted-foreground">
                Tốc độ phát xung (S2)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["slow", "medium", "fast"] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    disabled={isMoving}
                    onClick={() => setSpeed(s)}
                    className={clsx(
                      `cursor-pointer rounded-lg border px-3 py-1.5 text-xs
                      font-semibold transition-colors`,
                      speed === s
                        ? "border-primary bg-primary text-primary-foreground"
                        : `border-border bg-background text-foreground
                          hover:bg-muted`,
                    )}
                  >
                    {s === "slow"
                      ? "Chậm"
                      : s === "medium"
                        ? "Thường"
                        : "Nhanh"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex h-full flex-col space-y-4">
            <h5
              className="border-b border-border pb-2 text-sm font-bold
                tracking-wide text-foreground uppercase"
            >
              Điều khiển & Trạng thái
            </h5>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={handleStart}
                disabled={isMoving}
                className="inline-flex cursor-pointer items-center
                  justify-center rounded-lg bg-emerald-600 px-3 py-2 text-xs
                  font-bold text-white hover:bg-emerald-500 disabled:opacity-50"
              >
                <Play className="mr-1 size-3.5 fill-current" />
                Chạy Lệnh
              </button>
              <button
                type="button"
                onClick={() => stopMovement(true)}
                disabled={!isMoving}
                className="inline-flex cursor-pointer items-center
                  justify-center rounded-lg bg-red-600 px-3 py-2 text-xs
                  font-bold text-white hover:bg-red-500 disabled:opacity-50"
              >
                <Square className="mr-1 size-3.5 fill-current" />
                Dừng Khẩn
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex cursor-pointer items-center
                  justify-center rounded-lg border border-border bg-background
                  px-3 py-2 text-xs font-semibold text-foreground
                  hover:bg-muted"
              >
                <RotateCcw className="mr-1 size-3.5" />
                Về Origin
              </button>
            </div>

            <div
              className="flex min-h-40 flex-1 flex-col overflow-hidden
                rounded-xl border border-zinc-800 bg-zinc-900"
            >
              <div
                className="flex items-center gap-1.5 border-b border-zinc-800
                  bg-zinc-950 px-3 py-1.5"
              >
                <Terminal className="size-3 text-zinc-500" />
                <span
                  className="font-mono text-[10px] font-bold tracking-wider
                    text-zinc-400 uppercase"
                >
                  Console Log
                </span>
              </div>
              <div
                className="max-h-45 flex-1 space-y-1.5 overflow-y-auto p-3
                  font-mono text-[11px]"
              >
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className={clsx(
                      log.type === "error" && "font-semibold text-rose-400",
                      log.type === "warning" && "font-semibold text-amber-400",
                      log.type === "success" &&
                        "font-semibold text-emerald-400",
                      log.type === "info" && "text-zinc-300",
                    )}
                  >
                    {log.text}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div
          className="flex items-start gap-3 rounded-xl border
            border-emerald-500/20 bg-emerald-500/5 p-4 text-xs text-foreground"
        >
          <AlertCircle
            className="mt-0.5 size-5 shrink-0 text-emerald-600
              dark:text-emerald-400"
          />
          <div className="space-y-1">
            <div className="font-bold text-emerald-700 dark:text-emerald-400">
              Cách so sánh đơn giản:
            </div>
            <p className="m-0 text-muted-foreground">
              <strong>DDRVI (Tương đối):</strong> Vị trí tiếp theo cộng dồn từ
              vị trí hiện tại. <strong>DDRVA (Tuyệt đối):</strong> Luôn đi tới
              đúng tọa độ cố định so với gốc Origin (0).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PulseSimulation;
