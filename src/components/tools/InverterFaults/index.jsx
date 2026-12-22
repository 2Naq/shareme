"use client";

import React, { useState, useMemo, useEffect } from "react";
import { Gauge, Cog } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { ALL_FAULTS, ALL_REGISTERS } from "./data";
import { ALL_SERVO_FAULTS } from "./servo-data";
import { InverterStats } from "./components/InverterStats";
import { InverterSearchFilter } from "./components/InverterSearchFilter";
import { FaultTable } from "./components/FaultTable";
import { ModbusRegisterTable } from "./components/ModbusRegisterTable";
import { InverterGrid } from "./components/InverterGrid";
import { FaultDetailModal } from "./components/FaultDetailModal";
import { RegisterDetailModal } from "./components/RegisterDetailModal";
import { InverterPagination } from "./components/InverterPagination";
import { ServoFaultsPanel } from "./components/ServoFaultsPanel";

export default function InverterFaults() {
  // Top-level Domain Tab: "inverter" | "servo"
  const [deviceDomain, setDeviceDomain] = useState("inverter");

  // Inverter Navigation & View states
  const [activeTab, setActiveTab] = useState("faults"); // "faults" | "registers"
  const [viewMode, setViewMode] = useState("table"); // "table" | "grid"

  // Inverter Search & Filter states
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedRegisterType, setSelectedRegisterType] = useState("all");

  // Selection states for Inverter Modals
  const [selectedFault, setSelectedFault] = useState(null);
  const [selectedRegister, setSelectedRegister] = useState(null);

  // Pagination states for Inverter
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  // Filter Inverter Faults
  const filteredFaults = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return ALL_FAULTS.filter((fault) => {
      if (selectedBrand !== "all" && fault.brand !== selectedBrand) {
        return false;
      }
      if (selectedCategory !== "all" && fault.category !== selectedCategory) {
        return false;
      }
      if (query) {
        const matchesCode = fault.code.toLowerCase().includes(query);
        const matchesName = fault.name.toLowerCase().includes(query);
        const matchesHex = fault.hexCode.toLowerCase().includes(query);
        const matchesDec = String(fault.decCode).toLowerCase().includes(query);
        const matchesModels = fault.models.some((m) =>
          m.toLowerCase().includes(query),
        );
        const matchesCauses = fault.causes.some((c) =>
          c.toLowerCase().includes(query),
        );
        const matchesSolutions = fault.solutions.some((s) =>
          s.toLowerCase().includes(query),
        );
        const matchesTips = fault.expertTips?.toLowerCase().includes(query);

        return (
          matchesCode ||
          matchesName ||
          matchesHex ||
          matchesDec ||
          matchesModels ||
          matchesCauses ||
          matchesSolutions ||
          matchesTips
        );
      }

      return true;
    });
  }, [searchQuery, selectedBrand, selectedCategory]);

  // Filter Inverter Modbus Registers
  const filteredRegisters = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return ALL_REGISTERS.filter((reg) => {
      if (selectedBrand !== "all" && reg.brand !== selectedBrand) {
        return false;
      }
      if (selectedCategory !== "all" && reg.category !== selectedCategory) {
        return false;
      }
      if (selectedRegisterType !== "all" && reg.type !== selectedRegisterType) {
        return false;
      }
      if (query) {
        const matchesHex = reg.addressHex0Based.toLowerCase().includes(query);
        const matchesDec = String(reg.addressDec1Based)
          .toLowerCase()
          .includes(query);
        const matchesName = reg.name.toLowerCase().includes(query);
        const matchesDesc = reg.description.toLowerCase().includes(query);
        const matchesBits = reg.bitDetails?.some(
          (b) =>
            b.name.toLowerCase().includes(query) ||
            b.desc.toLowerCase().includes(query) ||
            b.bit.toLowerCase().includes(query),
        );

        return (
          matchesHex || matchesDec || matchesName || matchesDesc || matchesBits
        );
      }

      return true;
    });
  }, [searchQuery, selectedBrand, selectedCategory, selectedRegisterType]);

  useEffect(() => {
    setCurrentPage(1);
  }, [
    activeTab,
    searchQuery,
    selectedBrand,
    selectedCategory,
    selectedRegisterType,
  ]);

  const currentItems =
    activeTab === "faults" ? filteredFaults : filteredRegisters;

  const paginatedItems = useMemo(() => {
    if (pageSize === "all") return currentItems;
    const start = (currentPage - 1) * pageSize;
    return currentItems.slice(start, start + pageSize);
  }, [currentItems, currentPage, pageSize]);

  return (
    <div className="space-y-6">
      {/* Header & Top-level Domain Tabs (Biến tần vs AC Servo) */}
      <Tabs
        value={deviceDomain}
        onValueChange={setDeviceDomain}
        className="space-y-5"
      >
        <div
          className="flex flex-col gap-4 border-b border-border/60 pb-5
            lg:flex-row lg:items-end lg:justify-between"
        >
          <div className="space-y-1.5">
            <h2
              className="text-xl font-bold tracking-tight text-foreground
                sm:text-2xl"
            >
              Tra Cứu Mã Lỗi Biến Tần, AC Servo & Thanh Ghi Modbus
            </h2>
            <p
              className="max-w-3xl text-sm leading-relaxed
                text-muted-foreground"
            >
              Cơ sở dữ liệu chẩn đoán nguyên nhân, phương pháp xóa lỗi và quy
              trình khắc phục sự cố cho{" "}
              <strong className="text-foreground">13 hãng Biến tần</strong> (kèm
              bản đồ thanh ghi RS-485 Modbus RTU) và{" "}
              <strong className="text-foreground">6 hãng AC Servo Drive</strong>{" "}
              đối chiếu trực tiếp từ sổ tay kỹ thuật chính hãng.
            </p>
          </div>

          <TabsList
            className="inline-flex w-full shrink-0 items-center rounded-xl
              border border-border/60 bg-muted/60 p-1
              group-data-horizontal/tabs:h-auto sm:w-auto"
          >
            <TabsTrigger
              value="inverter"
              className="h-9 flex-1 cursor-pointer gap-2 rounded-lg px-3.5
                py-1.5 text-xs font-semibold sm:flex-initial sm:text-sm"
            >
              <Gauge className="h-4 w-4 shrink-0" />
              <span>Lỗi Biến Tần & Modbus</span>
              <Badge
                variant="secondary"
                className="ml-0.5 hidden px-1.5 py-0 font-mono text-[10px]
                  sm:inline-flex"
              >
                {ALL_FAULTS.length}
              </Badge>
            </TabsTrigger>
            <TabsTrigger
              value="servo"
              className="h-9 flex-1 cursor-pointer gap-2 rounded-lg px-3.5
                py-1.5 text-xs font-semibold sm:flex-initial sm:text-sm"
            >
              <Cog className="h-4 w-4 shrink-0" />
              <span>Lỗi AC Servo</span>
              <Badge
                variant="secondary"
                className="ml-0.5 bg-primary/15 px-1.5 py-0 font-mono
                  text-[10px] text-primary"
              >
                {ALL_SERVO_FAULTS.length}
              </Badge>
            </TabsTrigger>
          </TabsList>
        </div>

        {/* TAB 1: BIẾN TẦN (INVERTER / VFD) */}
        <TabsContent value="inverter" className="space-y-5">
          <InverterStats
            faults={filteredFaults}
            registers={filteredRegisters}
            selectedBrand={selectedBrand}
          />

          <InverterSearchFilter
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            selectedBrand={selectedBrand}
            setSelectedBrand={setSelectedBrand}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            selectedRegisterType={selectedRegisterType}
            setSelectedRegisterType={setSelectedRegisterType}
            viewMode={viewMode}
            setViewMode={setViewMode}
            totalResults={currentItems.length}
          />

          {activeTab === "faults" ? (
            viewMode === "table" ? (
              <FaultTable
                faults={paginatedItems}
                onSelectFault={setSelectedFault}
              />
            ) : (
              <InverterGrid
                items={paginatedItems}
                activeTab="faults"
                onSelectItem={setSelectedFault}
              />
            )
          ) : viewMode === "table" ? (
            <ModbusRegisterTable
              registers={paginatedItems}
              onSelectRegister={setSelectedRegister}
            />
          ) : (
            <InverterGrid
              items={paginatedItems}
              activeTab="registers"
              onSelectItem={setSelectedRegister}
            />
          )}

          <InverterPagination
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            pageSize={pageSize}
            setPageSize={setPageSize}
            totalItems={currentItems.length}
          />
        </TabsContent>

        {/* TAB 2: AC SERVO DRIVE */}
        <TabsContent value="servo">
          <ServoFaultsPanel />
        </TabsContent>
      </Tabs>

      {/* Inverter Fault Detail Modal */}
      <FaultDetailModal
        fault={selectedFault}
        isOpen={Boolean(selectedFault)}
        onClose={() => setSelectedFault(null)}
      />

      {/* Inverter Modbus Register Detail Modal */}
      <RegisterDetailModal
        register={selectedRegister}
        isOpen={Boolean(selectedRegister)}
        onClose={() => setSelectedRegister(null)}
      />
    </div>
  );
}
