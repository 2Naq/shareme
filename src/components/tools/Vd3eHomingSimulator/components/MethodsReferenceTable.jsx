"use client";

import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Play } from "lucide-react";
import { HOMING_METHODS } from "../utils/homingMethods";

export default function MethodsReferenceTable({
  selectedMethodId,
  onSelectAndRun,
}) {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-border bg-card
        shadow-sm"
    >
      <div className="border-b border-border/70 bg-muted/30 px-4 py-3.5">
        <h3 className="text-base font-semibold text-foreground">
          Bảng Tra Cứu Nhanh 30 Phương Pháp Homing Chuẩn CiA 402 — WECON VD3E
          (6098h)
        </h3>
        <p className="mt-0.5 text-sm text-muted-foreground">
          Nhấn &quot;Mô phỏng&quot; ở bất kỳ dòng nào để nạp ngay phương pháp đó
          vào trình diễn trực quan.
        </p>
      </div>

      <div className="max-h-145 overflow-auto">
        <Table>
          <TableHeader>
            <TableRow className="text-sm">
              <TableHead className="w-20 font-mono">6098h</TableHead>
              <TableHead>Tín hiệu</TableHead>
              <TableHead>Hướng đầu</TableHead>
              <TableHead>Sườn / Điều kiện dừng</TableHead>
              <TableHead>Xung Z</TableHead>
              <TableHead>Đảo giới hạn</TableHead>
              <TableHead className="text-right">Thao tác</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {HOMING_METHODS.map((m) => {
              const isSelected = m.id === selectedMethodId;
              return (
                <TableRow
                  key={m.id}
                  className={isSelected ? "bg-primary/10" : undefined}
                >
                  <TableCell className="font-mono text-sm font-bold">
                    {m.id}
                  </TableCell>
                  <TableCell className="text-sm font-medium">
                    {m.decelSignal}
                  </TableCell>
                  <TableCell className="text-sm">
                    {m.initialDir === 1
                      ? "Thuận (+)"
                      : m.initialDir === -1
                        ? "Nghịch (-)"
                        : "Đứng yên"}
                  </TableCell>
                  <TableCell className="text-sm">
                    <div className="font-medium">{m.targetEdge}</div>
                    <div className="text-xs text-muted-foreground">
                      {m.homeLocation}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge
                      variant={m.usesZ ? "default" : "secondary"}
                      className={`text-xs ${
                        m.usesZ
                          ? `bg-emerald-500/15 text-emerald-600
                            dark:text-emerald-400`
                          : "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                      }`}
                    >
                      {m.usesZ ? "Có Z" : "Không Z"}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-mono text-sm">
                    {m.safetyReversal || "—"}
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      size="sm"
                      variant={isSelected ? "default" : "outline"}
                      onClick={() => onSelectAndRun(m.id)}
                      className="gap-1.5"
                    >
                      <Play className="h-3.5 w-3.5" /> Mô phỏng
                    </Button>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
