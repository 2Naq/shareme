"use client";

import React, {
  useState,
  useMemo,
  useEffect,
  useRef,
  useCallback,
} from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import {
  Crosshair,
  PlayCircle,
  Table as TableIcon,
  BookOpen,
  Info,
} from "lucide-react";

import { HOMING_METHOD_MAP } from "./utils/homingMethods";
import { simulateHoming } from "./utils/homingEngine";
import MechanicalStageSvg from "./components/MechanicalStageSvg";
import TimingOscilloscope from "./components/TimingOscilloscope";
import DriveTelemetryPanel from "./components/DriveTelemetryPanel";
import ControlAndConfigPanel from "./components/ControlAndConfigPanel";
import MethodSelectorPanel from "./components/MethodSelectorPanel";
import LivePhaseNarration from "./components/LivePhaseNarration";
import MethodsReferenceTable from "./components/MethodsReferenceTable";
import ShareLinkButton from "@/components/ShareLinkButton";
import { useShareableState } from "@/hooks/use-shareable-state";

const HOMING_DEFAULTS = {
  methodId: 7,
  startPos: 75,
  highSpeed: 24,
  lowSpeed: 7,
  accel: 95,
  homeOffset: 0,
};

export default function Vd3eHomingSimulator() {
  const [activeTab, setActiveTab] = useState("simulator");
  // Thông số được đồng bộ lên URL (?s=...) để chia sẻ link
  const {
    state: shared,
    setState: setShared,
    copyShareLink,
  } = useShareableState(HOMING_DEFAULTS);
  const { methodId, startPos, highSpeed, lowSpeed, accel, homeOffset } = shared;
  const setters = useMemo(() => {
    const make = (key) => (value) =>
      setShared((prev) => ({ ...prev, [key]: value }));
    return {
      setMethodId: make("methodId"),
      setStartPos: make("startPos"),
      setHighSpeed: make("highSpeed"),
      setLowSpeed: make("lowSpeed"),
      setAccel: make("accel"),
      setHomeOffset: make("homeOffset"),
    };
  }, [setShared]);
  const {
    setMethodId,
    setStartPos,
    setHighSpeed,
    setLowSpeed,
    setAccel,
    setHomeOffset,
  } = setters;

  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [currentFrameIdx, setCurrentFrameIdx] = useState(0);

  const rafRef = useRef(null);
  const lastTickRef = useRef(null);
  const simTimeRef = useRef(0);

  // Tính toán toàn bộ mô phỏng vật lý & chuỗi pha
  const simulation = useMemo(() => {
    return simulateHoming({
      methodId,
      startPos,
      highSpeed,
      lowSpeed,
      accel,
      homeOffset,
    });
  }, [methodId, startPos, highSpeed, lowSpeed, accel, homeOffset]);

  const totalFrames = simulation.frames.length;
  const isAtEnd = currentFrameIdx >= totalFrames - 1;

  // Dừng và đưa về đầu mỗi khi đổi thông số cấu hình
  const resetPlayback = useCallback(() => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    setIsPlaying(false);
    setHasStarted(false);
    setCurrentFrameIdx(0);
    simTimeRef.current = 0;
    lastTickRef.current = null;
  }, []);

  const handleSelectMethod = useCallback(
    (id, autoPlay = false) => {
      const m = HOMING_METHOD_MAP[id];
      setMethodId(id);
      if (m?.defaultStartPos !== undefined) {
        setStartPos(m.defaultStartPos);
      }
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      simTimeRef.current = 0;
      lastTickRef.current = null;
      setCurrentFrameIdx(0);
      setHasStarted(autoPlay);
      setIsPlaying(autoPlay);
    },
    [setMethodId, setStartPos],
  );

  const handleStartPosChange = useCallback(
    (newPos) => {
      setStartPos(newPos);
      resetPlayback();
    },
    [resetPlayback, setStartPos],
  );

  // Vòng lặp animation requestAnimationFrame đồng bộ thời gian thực
  useEffect(() => {
    if (!isPlaying || totalFrames === 0) {
      lastTickRef.current = null;
      return;
    }

    const step = (now) => {
      if (lastTickRef.current === null) {
        lastTickRef.current = now;
      }
      const deltaSec = ((now - lastTickRef.current) / 1000) * playbackSpeed;
      lastTickRef.current = now;
      simTimeRef.current = Math.min(
        simulation.duration,
        simTimeRef.current + deltaSec,
      );

      // Tìm frame tương ứng với simTimeRef.current
      const frames = simulation.frames;
      let idx = 0;
      // Binary search nhanh cho frame gần nhất
      let lo = 0;
      let hi = frames.length - 1;
      while (lo <= hi) {
        const mid = (lo + hi) >> 1;
        if (frames[mid].t <= simTimeRef.current) {
          idx = mid;
          lo = mid + 1;
        } else {
          hi = mid - 1;
        }
      }

      setCurrentFrameIdx(idx);

      if (
        simTimeRef.current >= simulation.duration ||
        idx >= frames.length - 1
      ) {
        setCurrentFrameIdx(frames.length - 1);
        setIsPlaying(false);
        return;
      }

      rafRef.current = requestAnimationFrame(step);
    };

    rafRef.current = requestAnimationFrame(step);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, playbackSpeed, simulation, totalFrames]);

  const handleTogglePlay = useCallback(() => {
    if (isPlaying) {
      setIsPlaying(false);
      return;
    }
    if (isAtEnd) {
      simTimeRef.current = 0;
      setCurrentFrameIdx(0);
    }
    setHasStarted(true);
    setIsPlaying(true);
  }, [isPlaying, isAtEnd]);

  const handleSeekFrame = useCallback(
    (idx) => {
      const clamped = Math.max(0, Math.min(totalFrames - 1, idx));
      setIsPlaying(false);
      setHasStarted(clamped > 0);
      setCurrentFrameIdx(clamped);
      simTimeRef.current = simulation.frames[clamped]?.t ?? 0;
    },
    [simulation.frames, totalFrames],
  );

  const handleSeekTime = useCallback(
    (targetTime) => {
      const frames = simulation.frames;
      let idx = 0;
      for (let i = 0; i < frames.length; i++) {
        if (frames[i].t >= targetTime) {
          idx = i;
          break;
        }
      }
      handleSeekFrame(idx);
    },
    [simulation.frames, handleSeekFrame],
  );

  const handleStepPhase = useCallback(() => {
    const currentT = simulation.frames[currentFrameIdx]?.t ?? 0;
    const phases = simulation.phases || [];
    const nextPhase = phases.find((p) => p.startTime > currentT + 0.02);
    if (nextPhase) {
      handleSeekTime(nextPhase.startTime + 0.01);
      setHasStarted(true);
    } else {
      handleSeekFrame(totalFrames - 1);
    }
  }, [
    simulation,
    currentFrameIdx,
    handleSeekTime,
    handleSeekFrame,
    totalFrames,
  ]);

  return (
    <div className="mx-auto space-y-5">
      {/* Header */}
      <div
        className="flex flex-col gap-3 sm:flex-row sm:items-center
          sm:justify-between"
      >
        <div className="space-y-1">
          <h1
            className="flex items-center gap-2.5 text-2xl font-bold
              tracking-tight text-foreground sm:text-3xl"
          >
            <Crosshair className="h-7 w-7 shrink-0 text-primary" />
            Mô Phỏng Về Gốc Servo WECON VD3E (CiA 402 Homing)
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Trực quan hóa toàn bộ 30 phương pháp Homing (
            <code className="font-mono">6098h = 1 ~ 35</code>) trên trục vít me
            bi, giản đồ sóng logic thời gian thực và thanh ghi EtherCAT.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <ShareLinkButton onShare={copyShareLink} />
          <a
            href="/shareme/other/servo/wecon/07-operation-running"
            target="_blank"
            rel="noreferrer"
          >
            <Button
              variant="outline"
              size="sm"
              className="flex shrink-0 gap-1.5"
            >
              <BookOpen className="h-4 w-4" />
              Tài liệu VD3E
            </Button>
          </a>
        </div>
      </div>

      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="h-auto gap-1 p-1">
          <TabsTrigger value="simulator" className="gap-1.5 text-xs sm:text-sm">
            <PlayCircle className="h-4 w-4" />
            Trình Mô Phỏng Trực Quan
          </TabsTrigger>
          <TabsTrigger value="reference" className="gap-1.5 text-xs sm:text-sm">
            <TableIcon className="h-4 w-4" />
            Bảng Tra Cứu 30+ Phương Pháp (6098h)
          </TabsTrigger>
        </TabsList>

        <TabsContent value="simulator" className="space-y-5">
          {/* Vùng mô phỏng chính: 8 cột hình ảnh & sóng + 4 cột Drive & Điều khiển */}
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="space-y-4 lg:col-span-8">
              <MechanicalStageSvg
                simulation={simulation}
                currentFrameIdx={currentFrameIdx}
                startPos={startPos}
                onDragStartPos={handleStartPosChange}
                isPlaying={isPlaying}
                homeOffset={homeOffset}
              />

              {/* Thanh tua Timeline nhanh */}
              <div
                className="flex items-center gap-3 rounded-xl border
                  border-border bg-card px-4 py-3"
              >
                <span
                  className="shrink-0 font-mono text-sm text-muted-foreground"
                >
                  Timeline
                </span>
                <Slider
                  min={0}
                  max={Math.max(1, totalFrames - 1)}
                  step={1}
                  value={[currentFrameIdx]}
                  onValueChange={(v) => {
                    const val = Array.isArray(v) ? v[0] : v;
                    if (typeof val === "number" && !Number.isNaN(val)) {
                      handleSeekFrame(val);
                    }
                  }}
                />
                <span
                  className="shrink-0 font-mono text-sm font-semibold
                    text-foreground"
                >
                  {(simulation.frames[currentFrameIdx]?.t ?? 0).toFixed(2)}s
                </span>
              </div>

              <TimingOscilloscope
                simulation={simulation}
                currentFrameIdx={currentFrameIdx}
                onSeekFrame={handleSeekFrame}
              />
            </div>

            <div className="space-y-4 lg:col-span-4">
              <DriveTelemetryPanel
                simulation={simulation}
                currentFrameIdx={currentFrameIdx}
                isPlaying={isPlaying}
                hasStarted={hasStarted}
              />
              <ControlAndConfigPanel
                method={simulation.method}
                startPos={startPos}
                onStartPosChange={handleStartPosChange}
                highSpeed={highSpeed}
                onHighSpeedChange={(val) => {
                  setHighSpeed(val);
                  if (lowSpeed > val - 4) setLowSpeed(Math.max(3, val - 4));
                  resetPlayback();
                }}
                lowSpeed={lowSpeed}
                onLowSpeedChange={(val) => {
                  setLowSpeed(val);
                  resetPlayback();
                }}
                accel={accel}
                onAccelChange={(val) => {
                  setAccel(val);
                  resetPlayback();
                }}
                homeOffset={homeOffset}
                onHomeOffsetChange={(val) => {
                  setHomeOffset(val);
                }}
                playbackSpeed={playbackSpeed}
                onPlaybackSpeedChange={setPlaybackSpeed}
                isPlaying={isPlaying}
                isAtEnd={isAtEnd}
                onTogglePlay={handleTogglePlay}
                onStepPhase={handleStepPhase}
                onReset={resetPlayback}
              />
            </div>
          </div>

          {/* Diễn giải từng pha chuyển động */}
          <LivePhaseNarration
            simulation={simulation}
            currentFrameIdx={currentFrameIdx}
            onSeekTime={handleSeekTime}
          />

          {/* Bộ chọn 30 phương pháp */}
          <MethodSelectorPanel
            selectedMethodId={methodId}
            onSelectMethod={(id) => handleSelectMethod(id, true)}
          />
        </TabsContent>

        <TabsContent value="reference" className="space-y-4">
          <MethodsReferenceTable
            selectedMethodId={methodId}
            onSelectAndRun={(id) => {
              handleSelectMethod(id, true);
              setActiveTab("simulator");
            }}
          />
        </TabsContent>
      </Tabs>

      {/* Ghi chú kỹ thuật chuẩn WECON VD3E */}
      <div
        className="space-y-2.5 rounded-2xl border border-border/60 bg-muted/30
          p-5 text-sm"
      >
        <div
          className="flex items-center gap-2 text-base font-semibold
            text-foreground"
        >
          <Info className="h-5 w-5 text-primary" />
          Lưu ý thực tế khi cấu hình Homing Mode (6060h = 6) trên Servo WECON
          VD3E:
        </div>
        <ul
          className="list-disc space-y-1 pl-5 leading-relaxed
            text-muted-foreground"
        >
          <li>
            <strong>Kích hoạt qua EtherCAT:</strong> Khi Servo đã bật nguồn (
            <code className="font-mono">6040h = 0x000F</code>), chuyển{" "}
            <strong>Bit 4 từ 0 → 1</strong> (
            <code className="font-mono">0x001F</code>) để khởi chạy chu trình
            Homing. Khi về gốc xong, <strong>Bit 10</strong> (Target reached),{" "}
            <strong>Bit 12</strong> (Homing attained) và <strong>Bit 15</strong>{" "}
            (Homing completed) của <code className="font-mono">6041h</code> sẽ
            lên <strong>1</strong>.
          </li>
          <li>
            <strong>Vai trò 2 tốc độ (6099h):</strong> Tốc độ cao{" "}
            <code className="font-mono">6099h:01 (H)</code> giúp di chuyển nhanh
            đến công tắc giảm tốc (tránh lỗi quá thời gian về gốc{" "}
            <code className="font-mono">Er.44</code>); tốc độ bò{" "}
            <code className="font-mono">6099h:02 (L)</code> quyết định độ lặp
            lại chính xác khi dò sườn cảm biến hoặc xung Z của Encoder.
          </li>
          <li>
            <strong>Cấu hình chân cảm biến giắc CN2 (Nhóm P06-xx):</strong> Mặc
            định xuất xưởng <code className="font-mono">DI3 (Pin 10)</code> là{" "}
            <code className="font-mono">P06-08 = 3 (POT)</code>,{" "}
            <code className="font-mono">DI4 (Pin 5)</code> là{" "}
            <code className="font-mono">P06-11 = 4 (NOT)</code>; cảm biến gốc{" "}
            <code className="font-mono">HOMEORG</code> gán mã{" "}
            <code className="font-mono">26</code> (ví dụ{" "}
            <code className="font-mono">P06-02 = 26</code> cho{" "}
            <code className="font-mono">DI1 Pin 9</code> rồi cấp nguồn lại).
          </li>
          <li>
            <strong>Độ lệch điểm gốc (Home Offset — 607Ch):</strong> Sau khi
            chốt điểm chuẩn cơ khí{" "}
            <code className="font-mono">X_mech_zero</code>, gốc tọa độ logic{" "}
            <code className="font-mono">0</code> được dịch đi một đoạn{" "}
            <code className="font-mono">607Ch</code> (
            <code className="font-mono">X_origin = X_mech_zero + 607Ch</code>).
          </li>
        </ul>
      </div>
    </div>
  );
}
