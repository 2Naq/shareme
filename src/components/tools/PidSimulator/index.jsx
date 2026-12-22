"use client";

import React, { useState, useMemo, useCallback, Suspense } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { RotateCcw, SlidersHorizontal, Settings } from "lucide-react";

import PidParamsPanel from "./components/PidParamsPanel";
import ProcessConfigPanel from "./components/ProcessConfigPanel";
import MetricsPanel from "./components/MetricsPanel";
import AutoTunePanel from "./components/AutoTunePanel";
import ShareLinkButton from "@/components/ShareLinkButton";
import { useShareableState } from "@/hooks/use-shareable-state";

const ResponseChart = React.lazy(() => import("./components/ResponseChart"));

import { simulatePID, calculatePerformanceMetrics } from "./utils/pidEngine";

const DEFAULT_PID_SHARE = {
  kp: 2.0,
  ki: 0.1,
  kd: 1.0,
  sp: 100,
  kProcess: 1.0,
  tauProcess: 10.0,
  deadTime: 2.0,
  simTime: 60,
  noiseAmplitude: 0,
  showMV: true,
};

export default function PidSimulator() {
  const {
    state: simState,
    setState: setSimState,
    copyShareLink,
    resetState,
  } = useShareableState(DEFAULT_PID_SHARE);
  const [activeTab, setActiveTab] = useState("pid");

  const pid = useMemo(
    () => ({ kp: simState.kp, ki: simState.ki, kd: simState.kd }),
    [simState.kp, simState.ki, simState.kd],
  );
  const config = useMemo(
    () => ({
      sp: simState.sp,
      kProcess: simState.kProcess,
      tauProcess: simState.tauProcess,
      deadTime: simState.deadTime,
      simTime: simState.simTime,
      noiseAmplitude: simState.noiseAmplitude,
    }),
    [
      simState.sp,
      simState.kProcess,
      simState.tauProcess,
      simState.deadTime,
      simState.simTime,
      simState.noiseAmplitude,
    ],
  );
  const showMV = simState.showMV;
  const setShowMV = useCallback(
    (checked) => setSimState((prev) => ({ ...prev, showMV: Boolean(checked) })),
    [setSimState],
  );

  // Memoize simulation data
  const simData = useMemo(() => {
    return simulatePID({
      kp: pid.kp,
      ki: pid.ki,
      kd: pid.kd,
      sp: config.sp,
      kProcess: config.kProcess,
      tauProcess: config.tauProcess,
      deadTime: config.deadTime,
      simTime: config.simTime,
      dt: 0.1,
      mvMin: 0,
      mvMax: 100,
      noiseAmplitude: config.noiseAmplitude,
    });
  }, [pid, config]);

  // Memoize metrics
  const metrics = useMemo(() => {
    return calculatePerformanceMetrics(simData);
  }, [simData]);

  const handlePidChange = useCallback(
    (key, value) => {
      setSimState((prev) => ({ ...prev, [key]: value }));
    },
    [setSimState],
  );

  const handleConfigChange = useCallback(
    (key, value) => {
      setSimState((prev) => ({ ...prev, [key]: value }));
    },
    [setSimState],
  );

  const handleApplyPreset = useCallback(
    (preset) => {
      setSimState((prev) => ({
        ...prev,
        kp: preset.kp,
        ki: preset.ki,
        kd: preset.kd,
      }));
    },
    [setSimState],
  );

  const handleReset = useCallback(() => {
    resetState();
  }, [resetState]);

  return (
    <div className="mx-auto space-y-5">
      {/* Header */}
      <div
        className="flex flex-col gap-3 sm:flex-row sm:items-center
          sm:justify-between"
      >
        <div>
          <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
            Mô phỏng Bộ điều khiển PID
          </h1>
          <p className="text-sm text-muted-foreground">
            Mô phỏng đáp ứng PID cho đối tượng bậc 1 có trễ (FOPDT) — Chỉnh tham
            số và quan sát biểu đồ thời gian thực
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2">
            <Switch id="show-mv" checked={showMV} onCheckedChange={setShowMV} />
            <Label htmlFor="show-mv" className="text-sm">
              Hiển thị MV
            </Label>
          </div>
          <ShareLinkButton onShare={copyShareLink} />
          <Button variant="outline" size="sm" onClick={handleReset}>
            <RotateCcw className="mr-1.5 h-4 w-4" />
            Reset
          </Button>
        </div>
      </div>

      {/* Metrics */}
      <MetricsPanel metrics={metrics} />

      {/* Main content: Chart + Sidebar */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Chart area */}
        <div className="space-y-5 lg:col-span-8">
          <Suspense
            fallback={
              <div
                className="flex h-80 items-center justify-center rounded-xl
                  border border-border bg-card text-sm text-muted-foreground"
              >
                Đang tải biểu đồ...
              </div>
            }
          >
            <ResponseChart data={simData} showMV={showMV} />
          </Suspense>
          <AutoTunePanel
            kProcess={config.kProcess}
            tauProcess={config.tauProcess}
            deadTime={config.deadTime}
            onApply={handleApplyPreset}
          />
        </div>

        {/* Sidebar: PID params + Process config */}
        <div className="lg:col-span-4">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <ScrollArea>
              <TabsList className="flex h-10! gap-1 bg-muted/50 p-1">
                <TabsTrigger value="pid" className="h-full gap-1 p-1.5">
                  <SlidersHorizontal className="h-4 w-4 shrink-0" />
                  <span>Tham số PID</span>
                </TabsTrigger>
                <TabsTrigger value="process" className="h-full gap-1 p-1.5">
                  <Settings className="h-4 w-4 shrink-0" />
                  <span>Đối tượng</span>
                </TabsTrigger>
              </TabsList>
            </ScrollArea>
            <TabsContent value="pid" className="mt-4">
              <PidParamsPanel
                kp={pid.kp}
                ki={pid.ki}
                kd={pid.kd}
                onChange={handlePidChange}
              />
            </TabsContent>
            <TabsContent value="process" className="mt-4">
              <ProcessConfigPanel
                config={config}
                onChange={handleConfigChange}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
