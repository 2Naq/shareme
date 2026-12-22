"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress";
import { useServiceWorkerUpdate } from "@/hooks/use-sw-update";
import { ArrowRight, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import SvgLoading from "./loading";

export default function PwaUpdateNotification({
  forceShow = false,
}: {
  forceShow?: boolean;
}) {
  const {
    hasUpdate,
    updateType,
    isChecking,
    isUpdating,
    updateProgress,
    currentVersion,
    latestVersion,
    hasNewerVersion,
    applyUpdate,
    dismissUpdate,
  } = useServiceWorkerUpdate();

  const [testUpdating, setTestUpdating] = React.useState(false);
  const [testProgress, setTestProgress] = React.useState(0);
  const [testDismissed, setTestDismissed] = React.useState(false);

  const activeHasUpdate = forceShow ? !testDismissed : hasUpdate;
  const activeIsUpdating = forceShow ? testUpdating : isUpdating;
  const activeProgress = forceShow ? testProgress : updateProgress;

  const handleApplyUpdate = () => {
    if (forceShow) {
      setTestUpdating(true);
      let p = 0;
      const interval = setInterval(() => {
        p += 10;
        if (p >= 100) {
          p = 100;
          clearInterval(interval);
          setTimeout(() => {
            setTestUpdating(false);
            setTestProgress(0);
            setTestDismissed(true);
          }, 1000);
        }
        setTestProgress(p);
      }, 300);
    } else {
      applyUpdate();
    }
  };

  const handleDismiss = () => {
    if (forceShow) {
      setTestDismissed(true);
    } else {
      dismissUpdate();
    }
  };

  if (!activeHasUpdate) return null;

  const isMajor = updateType === "auto" || hasNewerVersion;

  return (
    <Dialog open={activeHasUpdate} modal disablePointerDismissal>
      <DialogContent
        showCloseButton={false}
        className="overflow-hidden sm:max-w-sm"
      >
        <DialogHeader className="items-center text-center">
          {/* Animated SVG illustration */}
          <div
            className="mx-auto flex min-h-50 w-full items-center justify-center
              overflow-hidden rounded-lg bg-muted/30 dark:bg-white"
          >
            <SvgLoading />
          </div>

          <DialogTitle className="text-lg font-semibold">
            {isMajor ? "Có bản cập nhật mới!" : "Làm mới & Cập nhật ứng dụng"}
          </DialogTitle>

          {/* Live version comparison badge */}
          <div
            className="mt-1 flex flex-wrap items-center justify-center gap-1.5"
          >
            {isChecking ? (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border
                  border-border/60 bg-muted/50 px-2.5 py-0.5 font-mono
                  text-[11px] text-muted-foreground"
              >
                <Loader2 className="size-3 animate-spin" />
                Đang kiểm tra phiên bản...
              </span>
            ) : hasNewerVersion ? (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border
                  border-blue-500/30 bg-blue-500/10 px-2.5 py-0.5 font-mono
                  text-[11px] font-medium text-blue-600 dark:text-blue-400"
              >
                <span>v{currentVersion}</span>
                <ArrowRight className="size-3" />
                <span className="font-semibold">v{latestVersion}</span>
              </span>
            ) : (
              <span
                className="inline-flex items-center gap-1.5 rounded-full border
                  border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5
                  font-mono text-[11px] font-medium text-emerald-600
                  dark:text-emerald-400"
              >
                <CheckCircle2 className="size-3" />
                <span>v{latestVersion || currentVersion} (Mới nhất)</span>
              </span>
            )}
          </div>

          <DialogDescription className="text-xs text-balance sm:text-sm">
            {isMajor
              ? "Phiên bản mới với các tính năng và sửa lỗi đã sẵn sàng. Cập nhật ngay để trải nghiệm tốt nhất."
              : "Hệ thống sẽ làm sạch bộ nhớ đệm và nạp lại toàn bộ tài nguyên mới nhất từ máy chủ."}
          </DialogDescription>
        </DialogHeader>

        {/* Progress bar — shown during update */}
        {activeIsUpdating && (
          <div className="mt-2 space-y-2 px-1">
            <Progress
              cnTrack="h-2"
              value={activeProgress}
              className="w-full max-w-sm"
            >
              <ProgressLabel
                className="animate-pulse text-xs text-muted-foreground"
              >
                Đang dọn dẹp và cập nhật tài nguyên mới...
              </ProgressLabel>
              <ProgressValue className="text-xs" />
            </Progress>
          </div>
        )}

        {/* Action buttons — hidden during update */}
        {!activeIsUpdating && (
          <DialogFooter
            className="mt-2 flex-row gap-2 border-t-0 bg-transparent
              sm:justify-center"
          >
            <Button
              variant="outline"
              onClick={handleDismiss}
              className="flex-1 border dark:border-input/30"
            >
              {isMajor ? "Để sau" : "Đóng"}
            </Button>
            <Button onClick={handleApplyUpdate} className="flex-1">
              <RefreshCw className="size-3.5" data-icon="inline-start" />
              {isMajor ? "Cập nhật ngay" : "Làm mới ngay"}
            </Button>
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
