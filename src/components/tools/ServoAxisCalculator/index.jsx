"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  BookOpen,
  BookOpenCheck,
  Calculator,
  Cog,
  Crosshair,
  GraduationCap,
  Sparkles,
} from "lucide-react";

import { calculateServoSystem } from "./utils/servoCalculations";
import ServoConfigPanel from "./components/ServoConfigPanel";
import MechanismInteractiveSvg from "./components/MechanismInteractiveSvg";
import ServoResultsPanel from "./components/ServoResultsPanel";
import ConfigurationGuidePanel from "./components/ConfigurationGuidePanel";
import ServoGlossaryPanel from "./components/ServoGlossaryPanel";
import ShareLinkButton from "@/components/ShareLinkButton";
import { useShareableState } from "@/hooks/use-shareable-state";

const MotionProfileChart = React.lazy(
  () => import("./components/MotionProfileChart"),
);

const DEFAULT_CONFIG = {
  mechanism: "ball_screw",
  controlMode: "ethercat",
  encoderPreset: "17bit",
  encoderPpr: 131072,
  screwLeadMm: 10,
  beltInputMode: "teeth",
  beltPitchMm: 5,
  beltPulleyTeeth: 24,
  pulleyDiameterMm: 38.2,
  gearModule: 2,
  pinionTeeth: 20,
  rotaryUnitPerRev: 360,
  rollerDiameterMm: 60,
  useGearbox: false,
  gearNumerator: 5,
  gearDenominator: 1,
  desiredStepSize: 0.01,
  plcPortMaxHz: 200000,
  moveDistance: 100,
  targetSpeed: 200,
  accTimeMs: 150,
  velocityCurve: "S",
  loadMassKg: 15,
  frictionCoeff: 0.05,
};

const QUICK_SCENARIOS = [
  {
    id: "screw_ethercat",
    label: "Vít me Pb=10mm (17-bit EtherCAT)",
    config: {
      ...DEFAULT_CONFIG,
      mechanism: "ball_screw",
      controlMode: "ethercat",
      encoderPreset: "17bit",
      encoderPpr: 131072,
      screwLeadMm: 10,
      useGearbox: false,
      moveDistance: 100,
      targetSpeed: 200,
      velocityCurve: "S",
    },
  },
  {
    id: "screw_pto",
    label: "Phát xung PTO 200kHz (1 xung = 0.01mm)",
    config: {
      ...DEFAULT_CONFIG,
      mechanism: "ball_screw",
      controlMode: "pto",
      encoderPreset: "17bit",
      encoderPpr: 131072,
      screwLeadMm: 10,
      useGearbox: false,
      desiredStepSize: 0.01,
      plcPortMaxHz: 200000,
      moveDistance: 150,
      targetSpeed: 300,
      velocityCurve: "S",
    },
  },
  {
    id: "belt_gearbox",
    label: "Đai răng HTD 5M Z=24 + Hộp số 5:1",
    config: {
      ...DEFAULT_CONFIG,
      mechanism: "timing_belt",
      controlMode: "ethercat",
      beltInputMode: "teeth",
      beltPitchMm: 5,
      beltPulleyTeeth: 24,
      useGearbox: true,
      gearNumerator: 5,
      gearDenominator: 1,
      moveDistance: 400,
      targetSpeed: 800,
      accTimeMs: 200,
      velocityCurve: "S",
    },
  },
  {
    id: "rack_cnc",
    label: "Thanh răng m=2 Z=20 + Hộp số 10:1",
    config: {
      ...DEFAULT_CONFIG,
      mechanism: "rack_pinion",
      controlMode: "ethercat",
      gearModule: 2,
      pinionTeeth: 20,
      useGearbox: true,
      gearNumerator: 10,
      gearDenominator: 1,
      moveDistance: 500,
      targetSpeed: 400,
      accTimeMs: 220,
      velocityCurve: "Quintic",
      loadMassKg: 65,
    },
  },
  {
    id: "rotary_index",
    label: "Bàn xoay chia độ 360° (Hộp số 10:1)",
    config: {
      ...DEFAULT_CONFIG,
      mechanism: "rotary_table",
      controlMode: "ethercat",
      rotaryUnitPerRev: 360,
      useGearbox: true,
      gearNumerator: 10,
      gearDenominator: 1,
      moveDistance: 90,
      targetSpeed: 180,
      accTimeMs: 140,
      velocityCurve: "Quintic",
    },
  },
  {
    id: "roller_bag",
    label: "Lô kéo màng bao bì Ø60mm (Tỷ số 3:1)",
    config: {
      ...DEFAULT_CONFIG,
      mechanism: "feed_roller",
      controlMode: "pto",
      rollerDiameterMm: 60,
      useGearbox: true,
      gearNumerator: 3,
      gearDenominator: 1,
      desiredStepSize: 0.02,
      moveDistance: 250,
      targetSpeed: 500,
      accTimeMs: 120,
      velocityCurve: "S",
    },
  },
];

export default function ServoAxisCalculator() {
  const [activeTab, setActiveTab] = useState("calculator");
  const [activeScenarioId, setActiveScenarioId] = useState("screw_ethercat");
  // Cấu hình được đồng bộ lên URL (?s=...) để chia sẻ link
  const {
    state: config,
    setState: setConfig,
    copyShareLink,
  } = useShareableState(DEFAULT_CONFIG);

  const calcResult = useMemo(() => calculateServoSystem(config), [config]);

  const handleApplyScenario = (scenario) => {
    setActiveScenarioId(scenario.id);
    setConfig(scenario.config);
    setActiveTab("calculator");
  };

  return (
    <div className="mx-auto space-y-5">
      {/* Header trang công cụ */}
      <div
        className="flex flex-col gap-3 lg:flex-row lg:items-center
          lg:justify-between"
      >
        <div className="space-y-1">
          <h1
            className="flex items-center gap-2.5 text-2xl font-bold
              tracking-tight text-foreground sm:text-3xl"
          >
            <Cog className="h-7 w-7 shrink-0 text-primary" />
            Tính Toán Xung, Tần Số, Tỷ Số Truyền & Cấu Hình Servo
          </h1>
          <p className="text-sm text-muted-foreground sm:text-base">
            Quy đổi khoảng cách, bước chạy, tần số phát xung, Bánh răng điện tử
            (<code className="font-mono">CMX/CDV</code>) & thông số trục Motion
            cho Vít me bi, Dây đai răng, Thanh răng, Bàn xoay và Lô kéo màng.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <ShareLinkButton onShare={copyShareLink} />
          <Link href="/tools/vd3e-homing-simulator">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Crosshair className="h-4 w-4" />
              Mô phỏng Homing VD3E
            </Button>
          </Link>
          <a
            href="/shareme/other/servo/wecon/07-operation-running"
            target="_blank"
            rel="noreferrer"
          >
            <Button variant="outline" size="sm" className="gap-1.5">
              <BookOpen className="h-4 w-4" />
              Tài liệu Servo
            </Button>
          </a>
        </div>
      </div>

      {/* Thanh chọn Kịch bản mẫu ngoài thực tế */}
      <div
        className="space-y-2 rounded-2xl border border-border bg-card p-3.5
          shadow-sm"
      >
        <div
          className="flex items-center gap-2 text-xs font-semibold sm:text-sm"
        >
          <Sparkles className="h-4 w-4 text-primary" />
          <span>Bài toán mẫu thực tế (Nhấn để nạp nhanh thông số):</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {QUICK_SCENARIOS.map((sc) => {
            const isSelected = activeScenarioId === sc.id;
            return (
              <button
                key={sc.id}
                type="button"
                onClick={() => handleApplyScenario(sc)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium
                transition-all sm:text-sm ${
                  isSelected
                    ? `border-primary bg-primary text-primary-foreground
                      shadow-xs`
                    : "border-border bg-muted/40 text-foreground hover:bg-muted"
                }`}
              >
                {sc.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 3 Tab chức năng chính */}
      <Tabs
        value={activeTab}
        onValueChange={setActiveTab}
        className="space-y-4"
      >
        <TabsList className="h-auto flex-wrap gap-1 p-1">
          <TabsTrigger
            value="calculator"
            className="gap-1.5 text-xs sm:text-sm"
          >
            <Calculator className="h-4 w-4" />
            Máy Tính & Mô Phỏng Cơ Khí
          </TabsTrigger>
          <TabsTrigger value="guide" className="gap-1.5 text-xs sm:text-sm">
            <BookOpenCheck className="h-4 w-4" />
            Các Bước Cấu Hình & Công Thức
            <Badge variant="secondary" className="ml-1 px-1.5 py-0 text-[10px]">
              5 Ảnh mẫu
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="glossary" className="gap-1.5 text-xs sm:text-sm">
            <GraduationCap className="h-4 w-4" />
            Từ Điển Thuật Ngữ Servo Dễ Hiểu
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: Bộ tính toán + Mô hình SVG động + Đồ thị T/S/Quintic */}
        <TabsContent value="calculator" className="space-y-5">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <ServoConfigPanel
                config={config}
                onChange={(updater) => {
                  setActiveScenarioId("custom");
                  setConfig(updater);
                }}
              />
            </div>

            <div className="space-y-5 lg:col-span-8">
              <MechanismInteractiveSvg
                mechanism={config.mechanism}
                calcResult={calcResult}
              />
              <ServoResultsPanel result={calcResult} />
              <Suspense
                fallback={
                  <div
                    className="flex h-80 items-center justify-center rounded-2xl
                      border border-border bg-card text-sm
                      text-muted-foreground"
                  >
                    Đang tải biểu đồ động học...
                  </div>
                }
              >
                <MotionProfileChart
                  result={calcResult}
                  curveType={config.velocityCurve}
                />
              </Suspense>
            </div>
          </div>
        </TabsContent>

        {/* TAB 2: Hướng dẫn 5 bước cấu hình kèm ảnh chụp PLC Editor 2 & Bảng công thức */}
        <TabsContent value="guide">
          <ConfigurationGuidePanel />
        </TabsContent>

        {/* TAB 3: Giải thích thuật ngữ chuyên ngành trực quan cho người mới & kỹ sư */}
        <TabsContent value="glossary">
          <ServoGlossaryPanel />
        </TabsContent>
      </Tabs>
    </div>
  );
}
