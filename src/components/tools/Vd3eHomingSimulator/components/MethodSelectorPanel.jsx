"use client";

import React, { useMemo, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, Compass, CheckCircle2 } from "lucide-react";
import { HOMING_CATEGORIES, HOMING_METHODS } from "../utils/homingMethods";

export default function MethodSelectorPanel({
  selectedMethodId,
  onSelectMethod,
}) {
  const [activeCat, setActiveCat] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMethods = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return HOMING_METHODS.filter((m) => {
      if (activeCat !== "all" && m.category !== activeCat) return false;
      if (!q) return true;
      return (
        String(m.id).includes(q) ||
        m.title.toLowerCase().includes(q) ||
        m.shortName.toLowerCase().includes(q) ||
        m.decelSignal.toLowerCase().includes(q)
      );
    });
  }, [activeCat, searchTerm]);

  return (
    <Card className="border-border shadow-sm">
      <CardHeader className="pb-3">
        <div
          className="flex flex-col gap-2.5 sm:flex-row sm:items-center
            sm:justify-between"
        >
          <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
            <Compass className="h-5 w-5 text-primary" />
            Chọn Phương Pháp Về Gốc (
            <code className="font-mono text-base">6098h</code>) — 30 Chuẩn CiA
            402
          </CardTitle>
          <div className="relative w-full sm:w-72">
            <Search
              className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground"
            />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Tìm số (1..35), NOT, POT, HW..."
              className="h-9 pl-9 text-sm"
            />
          </div>
        </div>

        {/* Bộ lọc theo nhóm */}
        <div className="flex flex-wrap gap-2 pt-2">
          <button
            type="button"
            onClick={() => setActiveCat("all")}
            className={`rounded-full border px-3 py-1.5 text-xs font-medium
              transition-colors sm:text-sm ${
                activeCat === "all"
                  ? "border-primary bg-primary text-primary-foreground"
                  : `border-border bg-muted/40 text-muted-foreground
                    hover:bg-muted`
              }`}
          >
            Tất cả (30)
          </button>
          {HOMING_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCat(cat.id)}
              className={`rounded-full border px-3 py-1.5 text-xs font-medium
              transition-colors sm:text-sm ${
                activeCat === cat.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : `border-border bg-muted/40 text-muted-foreground
                    hover:bg-muted`
              }`}
            >
              {cat.shortLabel} ({cat.methods.length})
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent>
        <div
          className="grid max-h-85 grid-cols-1 gap-2.5 overflow-y-auto pr-1
            sm:grid-cols-2 lg:grid-cols-3"
        >
          {filteredMethods.map((m) => {
            const isSelected = m.id === selectedMethodId;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onSelectMethod(m.id)}
                className={`group flex flex-col justify-between rounded-xl
                border p-3.5 text-left transition-all ${
                  isSelected
                    ? "border-primary bg-primary/10 ring-1 ring-primary/30"
                    : "border-border/80 bg-card hover:bg-muted/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span
                    className={`rounded-md px-2.5 py-0.5 font-mono text-xs
                    font-bold sm:text-sm ${
                      isSelected
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-foreground"
                    }`}
                  >
                    6098h = {m.id}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <Badge
                      variant={m.usesZ ? "default" : "secondary"}
                      className={`px-2 py-0.5 text-xs ${
                        m.usesZ
                          ? `bg-emerald-500/15 text-emerald-600
                            hover:bg-emerald-500/20 dark:text-emerald-400`
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {m.usesZ ? "Có Z" : "Không Z"}
                    </Badge>
                    {isSelected && (
                      <CheckCircle2 className="h-4 w-4 text-primary" />
                    )}
                  </div>
                </div>

                <div
                  className="mt-2 text-sm leading-snug font-semibold
                    text-foreground"
                >
                  {m.shortName}
                </div>

                <div
                  className="mt-2 flex items-center justify-between text-xs
                    text-muted-foreground"
                >
                  <span>{m.decelSignal}</span>
                  {m.safetyReversal && (
                    <span
                      className="font-mono text-xs font-medium text-blue-500"
                    >
                      Đảo {m.safetyReversal}
                    </span>
                  )}
                </div>
              </button>
            );
          })}

          {filteredMethods.length === 0 && (
            <div
              className="col-span-full py-8 text-center text-sm
                text-muted-foreground"
            >
              Không tìm thấy phương pháp Homing nào khớp với "{searchTerm}".
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
