"use client";

// oxlint-disable react-hooks/exhaustive-deps no-useless-escape
import React, { useMemo, useCallback } from "react";
import { Zap } from "lucide-react";
import { SYSTEM_OPTIONS, MATERIAL_OPTIONS } from "./utils/constants";
import { calculateVoltageDrop, evaluateStatus } from "./utils/calculations";
import ShareLinkButton from "@/components/ShareLinkButton";
import { useShareableState } from "@/hooks/use-shareable-state";

import ConfigForm from "./components/ConfigForm";
import ResultCard from "./components/ResultCard";
import RecommendationCard from "./components/RecommendationCard";
import FormulaCard from "./components/FormulaCard";
import WiringDiagram from "./components/WiringDiagram";

const DEFAULT_VDROP_STATE = {
  systemType: "1-phase",
  voltage: 220,
  inputMode: "I",
  current: 16,
  power: 3.5,
  powerFactor: 0.85,
  wireMaterial: "Cu",
  tempOption: "75",
  customRho: 0.0225,
  wireSizeMode: "select",
  selectedWireSize: 2.5,
  customWireSize: 2.5,
  length: 100,
  includeReactance: false,
  reactanceVal: 0.00008,
};

export default function VoltageDropCalculator() {
  const {
    state: vState,
    setState: setVState,
    copyShareLink,
  } = useShareableState(DEFAULT_VDROP_STATE);
  const {
    systemType,
    voltage,
    inputMode,
    current,
    power,
    powerFactor,
    wireMaterial,
    tempOption,
    customRho,
    wireSizeMode,
    selectedWireSize,
    customWireSize,
    length,
    includeReactance,
    reactanceVal,
  } = vState;

  const makeSetter = useCallback(
    (key) => (val) =>
      setVState((prev) => ({
        ...prev,
        [key]: typeof val === "function" ? val(prev[key]) : val,
      })),
    [setVState],
  );
  const setVoltage = useMemo(() => makeSetter("voltage"), [makeSetter]);
  const setInputMode = useMemo(() => makeSetter("inputMode"), [makeSetter]);
  const setCurrent = useMemo(() => makeSetter("current"), [makeSetter]);
  const setPower = useMemo(() => makeSetter("power"), [makeSetter]);
  const setPowerFactor = useMemo(() => makeSetter("powerFactor"), [makeSetter]);
  const setWireMaterial = useMemo(
    () => makeSetter("wireMaterial"),
    [makeSetter],
  );
  const setTempOption = useMemo(() => makeSetter("tempOption"), [makeSetter]);
  const setCustomRho = useMemo(() => makeSetter("customRho"), [makeSetter]);
  const setWireSizeMode = useMemo(
    () => makeSetter("wireSizeMode"),
    [makeSetter],
  );
  const setSelectedWireSize = useMemo(
    () => makeSetter("selectedWireSize"),
    [makeSetter],
  );
  const setCustomWireSize = useMemo(
    () => makeSetter("customWireSize"),
    [makeSetter],
  );
  const setLength = useMemo(() => makeSetter("length"), [makeSetter]);
  const setIncludeReactance = useMemo(
    () => makeSetter("includeReactance"),
    [makeSetter],
  );
  const setReactanceVal = useMemo(
    () => makeSetter("reactanceVal"),
    [makeSetter],
  );

  // Đồng bộ điện áp định mức khi thay đổi hệ thống điện
  const handleSystemTypeChange = (value) => {
    const selectedSystem = SYSTEM_OPTIONS.find((opt) => opt.value === value);
    setVState((prev) => ({
      ...prev,
      systemType: value,
      voltage: selectedSystem ? selectedSystem.defaultV : prev.voltage,
    }));
  };

  // Đồng bộ điện trở suất khi chọn vật liệu/nhiệt độ
  const activeRho = useMemo(() => {
    if (wireMaterial === "custom") {
      return Number(customRho) || 0;
    }
    const mat = MATERIAL_OPTIONS.find((opt) => opt.value === wireMaterial);
    if (mat) {
      return tempOption === "20" ? mat.rho20 : mat.rho75;
    }
    return 0.0178;
  }, [wireMaterial, tempOption, customRho]);

  // Tiết diện dây đang hoạt động
  const activeWireSize = useMemo(() => {
    if (wireSizeMode === "custom") {
      return Number(customWireSize) || 1.5;
    }
    return Number(selectedWireSize) || 2.5;
  }, [wireSizeMode, selectedWireSize, customWireSize]);

  // Thực hiện tính toán
  const calculations = useMemo(() => {
    return calculateVoltageDrop({
      systemType,
      voltage,
      inputMode,
      current,
      power,
      powerFactor,
      activeRho,
      activeWireSize,
      length,
      includeReactance,
      reactanceVal,
    });
  }, [
    systemType,
    voltage,
    inputMode,
    current,
    power,
    powerFactor,
    activeRho,
    activeWireSize,
    length,
    includeReactance,
    reactanceVal,
  ]);

  // Trạng thái đánh giá độ sụt áp
  const statusEvaluation = useMemo(() => {
    return evaluateStatus(calculations.deltaU_percent);
  }, [calculations.deltaU_percent]);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <div
        className="flex flex-col gap-3 sm:flex-row sm:items-center
          sm:justify-between"
      >
        <div>
          <h1
            className="mb-2 flex items-center gap-2 text-3xl font-bold
              text-foreground"
          >
            <Zap className="h-8 w-8 text-primary" />
            Tính Độ Sụt Áp & Hao Hụt Đường Dây
          </h1>
          <p className="text-muted-foreground">
            Công cụ tính toán sụt điện áp cuối đường dây, điện năng hao tổn và
            hiệu suất truyền tải nguồn điện.
          </p>
        </div>
        <ShareLinkButton onShare={copyShareLink} className="shrink-0 gap-1.5" />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <ConfigForm
          systemType={systemType}
          onSystemTypeChange={handleSystemTypeChange}
          voltage={voltage}
          setVoltage={setVoltage}
          inputMode={inputMode}
          setInputMode={setInputMode}
          current={current}
          setCurrent={setCurrent}
          power={power}
          setPower={setPower}
          powerFactor={powerFactor}
          setPowerFactor={setPowerFactor}
          wireMaterial={wireMaterial}
          setWireMaterial={setWireMaterial}
          tempOption={tempOption}
          setTempOption={setTempOption}
          customRho={customRho}
          setCustomRho={setCustomRho}
          activeRho={activeRho}
          wireSizeMode={wireSizeMode}
          setWireSizeMode={setWireSizeMode}
          selectedWireSize={selectedWireSize}
          setSelectedWireSize={setSelectedWireSize}
          customWireSize={customWireSize}
          setCustomWireSize={setCustomWireSize}
          length={length}
          setLength={setLength}
          includeReactance={includeReactance}
          setIncludeReactance={setIncludeReactance}
          reactanceVal={reactanceVal}
          setReactanceVal={setReactanceVal}
        />

        <div className="space-y-6 lg:col-span-5">
          <ResultCard
            calculations={calculations}
            statusEvaluation={statusEvaluation}
          />

          <RecommendationCard
            calculations={calculations}
            activeWireSize={activeWireSize}
          />

          <FormulaCard calculations={calculations} />
        </div>
      </div>

      <WiringDiagram
        voltage={voltage}
        systemType={systemType}
        wireMaterial={wireMaterial}
        activeWireSize={activeWireSize}
        length={length}
        activeRho={activeRho}
        calculations={calculations}
      />
    </div>
  );
}
