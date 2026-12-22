"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  Copy,
  Check,
  AlertCircle,
  Wrench,
  Lightbulb,
  SlidersHorizontal,
  RotateCcw,
  ShieldCheck,
  ExternalLink,
} from "lucide-react";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";
import { SERVO_BRANDS } from "../servo-data/servo-types";

function getSeverityBadge(severity) {
  if (severity === "critical") {
    return {
      label: "Lỗi chốt cứng / Nghiêm trọng",
      className:
        "bg-red-500/15 text-red-600 dark:text-red-400 border-red-500/30",
    };
  }
  if (severity === "warning") {
    return {
      label: "Cảnh báo (Warning)",
      className:
        "bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/30",
    };
  }
  return {
    label: "Lỗi dừng trục (Alarm)",
    className:
      "bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30",
  };
}

export function ServoFaultDetailModal({ fault, isOpen, onClose }) {
  const { copyToClipboard } = useCopyToClipboard();
  const [copiedCode, setCopiedCode] = useState(false);

  if (!fault) return null;

  const brandConfig = SERVO_BRANDS.find((b) => b.id === fault.brand);
  const severityInfo = getSeverityBadge(fault.severity);

  const handleCopy = (text) => {
    setCopiedCode(true);
    copyToClipboard(text, `Đã sao chép mã lỗi Servo ${text}!`);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        className="flex max-h-[85vh] w-[calc(100%-1.5rem)] min-w-0 flex-col
          rounded-2xl p-4 sm:max-h-[90vh] sm:max-w-2xl sm:p-6"
      >
        {/* Modal Header */}
        <DialogHeader className="border-b border-border/50 pb-4">
          <div
            className="flex flex-wrap items-center justify-between gap-2 pr-6"
          >
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-2xl font-black text-primary">
                {fault.code}
              </span>
              <Button
                variant="outline"
                size="icon"
                className="h-7 w-7 rounded-lg"
                onClick={() => handleCopy(fault.code)}
                title="Sao chép mã lỗi"
              >
                {copiedCode ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
              </Button>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge
                variant="outline"
                className={`font-semibold ${brandConfig?.color || ""}`}
              >
                {brandConfig?.badge || fault.brandLabel}
              </Badge>
              <Badge variant="outline" className={severityInfo.className}>
                {severityInfo.label}
              </Badge>
              <Badge variant="secondary">{fault.categoryLabel}</Badge>
            </div>
          </div>
          <DialogTitle
            className="mt-2 text-base leading-snug font-semibold
              text-foreground"
          >
            {fault.name}
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Dòng AC Servo áp dụng: {fault.models.join(", ")}
          </DialogDescription>
        </DialogHeader>

        {/* Modal Content Body */}
        <ScrollArea className="flex-1 overflow-y-auto pr-2">
          <div className="space-y-4 py-2">
            {/* Reset Condition Box */}
            <div
              className="flex items-start gap-2.5 rounded-xl border
                border-primary/20 bg-primary/5 p-3"
            >
              <RotateCcw className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
              <div className="text-xs leading-relaxed">
                <span className="font-semibold text-foreground">
                  Phương thức xóa lỗi (Reset):{" "}
                </span>
                <span className="text-muted-foreground">
                  {fault.resetMethod}
                </span>
              </div>
            </div>

            {/* Root Causes Analysis */}
            <div className="space-y-2">
              <div
                className="flex items-center gap-2 text-xs font-bold
                  tracking-wider text-foreground uppercase"
              >
                <AlertCircle className="h-4 w-4 text-amber-500" />
                Phân tích nguyên nhân gây lỗi:
              </div>
              <ul
                className="space-y-1.5 rounded-xl border border-border/60
                  bg-muted/20 p-3 text-xs leading-relaxed"
              >
                {fault.causes.map((cause, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-muted-foreground"
                  >
                    <span className="font-bold text-amber-500">•</span>
                    <span>{cause}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Step-by-step Solutions */}
            <div className="space-y-2">
              <div
                className="flex items-center gap-2 text-xs font-bold
                  tracking-wider text-foreground uppercase"
              >
                <Wrench className="h-4 w-4 text-emerald-500" />
                Quy trình kiểm tra & Giải pháp khắc phục:
              </div>
              <ol
                className="space-y-2 rounded-xl border border-border/60
                  bg-muted/20 p-3 text-xs leading-relaxed"
              >
                {fault.solutions.map((sol, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-muted-foreground"
                  >
                    <span className="font-mono font-bold text-emerald-500">
                      {idx + 1}.
                    </span>
                    <span>{sol}</span>
                  </li>
                ))}
              </ol>
            </div>

            {/* Expert Field Tips */}
            {fault.expertTips && (
              <div
                className="space-y-1.5 rounded-xl border border-amber-500/30
                  bg-amber-500/10 p-3.5"
              >
                <div
                  className="flex items-center gap-2 text-xs font-bold
                    text-amber-700 dark:text-amber-400"
                >
                  <Lightbulb className="h-4 w-4" />
                  Kinh nghiệm thực chiến tại tủ điện:
                </div>
                <p
                  className="text-xs leading-relaxed text-amber-900/90
                    dark:text-amber-200/90"
                >
                  {fault.expertTips}
                </p>
              </div>
            )}

            {/* Related Verified Parameters */}
            {fault.relatedParams && fault.relatedParams.length > 0 && (
              <div className="space-y-1.5">
                <div
                  className="flex items-center gap-1.5 text-xs font-semibold
                    text-muted-foreground"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Tham số / Thanh ghi giám sát liên quan:
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {fault.relatedParams.map((param) => (
                    <Badge
                      key={param}
                      variant="secondary"
                      className="font-mono text-xs"
                    >
                      {param}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Verified Manual Source Footer */}
            <div
              className="flex flex-col gap-2 rounded-xl border
                border-emerald-500/25 bg-emerald-500/5 p-3 sm:flex-row
                sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-2 text-xs">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600
                    dark:text-emerald-400"
                />
                <div>
                  <div className="font-semibold text-foreground">
                    Nguồn tài liệu hãng đã đối chiếu:
                  </div>
                  <div className="text-muted-foreground">{fault.sourceDoc}</div>
                </div>
              </div>
              {fault.docLink && (
                <Link
                  href={fault.docLink}
                  onClick={onClose}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg
                    border border-emerald-500/30 bg-background px-2.5 py-1.5
                    text-xs font-medium text-emerald-600 no-underline
                    transition-colors hover:bg-emerald-500/10
                    dark:text-emerald-400"
                >
                  <span>Sổ tay chi tiết</span>
                  <ExternalLink className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
