"use client";

import React, { useCallback, useEffect, useState } from "react";
import { BookmarkPlus, NotebookPen } from "lucide-react";
import { toast } from "sonner";
import { captureCurrentSelection } from "@/lib/notes/anchor-locator";
import { isNoteFeatureIgnoredRoute } from "@/lib/notes/notes-route-config";
import type { NoteAnchor } from "@/lib/notes/types";
import { useNotes } from "@/lib/notes/notes-store";

interface SelectionPopupState {
  quote: string;
  anchor: NoteAnchor;
  top: number;
  left: number;
}

export function TextSelectionToolbar() {
  const { currentInternalUrl, saveNote, openDrawerWithDraft, setIsDrawerOpen } =
    useNotes();
  const [popup, setPopup] = useState<SelectionPopupState | null>(null);
  const isIgnoredRoute = isNoteFeatureIgnoredRoute(currentInternalUrl);

  const updateSelectionPopup = useCallback(() => {
    if (isIgnoredRoute) {
      setPopup(null);
      return;
    }
    const captured = captureCurrentSelection();
    if (!captured) {
      setPopup(null);
      return;
    }

    const { quote, anchor, rect } = captured;
    const toolbarWidth = 236;
    const half = toolbarWidth / 2;
    const centerX = rect.left + rect.width / 2;
    const clampedLeft = Math.min(
      Math.max(half + 12, centerX),
      window.innerWidth - half - 12,
    );
    const preferTop = rect.top - 46;
    const finalTop = preferTop > 12 ? preferTop : rect.bottom + 10;

    setPopup({
      quote,
      anchor,
      top: finalTop,
      left: clampedLeft,
    });
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || isIgnoredRoute) {
      setPopup(null);
      return;
    }

    let rafId = 0;
    const scheduleCheck = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setTimeout(updateSelectionPopup, 15);
      });
    };

    const handleClearOnScroll = () => {
      setPopup((prev) => (prev ? null : prev));
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setPopup(null);
    };

    document.addEventListener("mouseup", scheduleCheck);
    document.addEventListener("keyup", scheduleCheck);
    window.addEventListener("scroll", handleClearOnScroll, true);
    window.addEventListener("resize", handleClearOnScroll);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      cancelAnimationFrame(rafId);
      document.removeEventListener("mouseup", scheduleCheck);
      document.removeEventListener("keyup", scheduleCheck);
      window.removeEventListener("scroll", handleClearOnScroll, true);
      window.removeEventListener("resize", handleClearOnScroll);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [updateSelectionPopup, isIgnoredRoute]);

  if (!popup || isIgnoredRoute) return null;

  const pageTitle =
    typeof document !== "undefined"
      ? document.title.replace(/\s*\|\s*Automation Notes.*$/i, "").trim()
      : "";

  const handleOpenNoteEditor = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const snap = popup;
    setPopup(null);
    window.getSelection()?.removeAllRanges();

    openDrawerWithDraft({
      sourceType: "internal",
      url: currentInternalUrl,
      pageTitle,
      noteTitle: snap.anchor.headingText || pageTitle,
      quote: snap.quote,
      anchor: snap.anchor,
      color: "amber",
    });
  };

  const handleQuickHighlightSave = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const snap = popup;
    setPopup(null);
    window.getSelection()?.removeAllRanges();

    const saved = saveNote({
      sourceType: "internal",
      url: currentInternalUrl,
      pageTitle,
      noteTitle: snap.anchor.headingText || pageTitle,
      quote: snap.quote,
      anchor: snap.anchor,
      color: "amber",
    });

    if (!saved) return;

    toast.success("Đã lưu đoạn trích vào Sổ tay!", {
      action: {
        label: "Mở sổ tay",
        onClick: () => setIsDrawerOpen(true),
      },
    });
  };

  return (
    <div
      data-notes-ignore="true"
      style={{
        top: `${popup.top}px`,
        left: `${popup.left}px`,
      }}
      onMouseDown={(e) => {
        // Giữ nguyên vùng bôi đen khi click vào nút trên thanh nổi
        e.preventDefault();
      }}
      className="fixed z-60 flex -translate-x-1/2 animate-in items-center gap-1
        rounded-full border border-border/80 bg-popover/95 p-1
        text-popover-foreground shadow-xl ring-1 ring-foreground/10
        backdrop-blur-md duration-150 fade-in-0 zoom-in-95"
    >
      <button
        type="button"
        onClick={handleOpenNoteEditor}
        className="inline-flex cursor-pointer items-center gap-1.5 rounded-full
          bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground
          transition-opacity hover:opacity-90"
      >
        <NotebookPen className="size-3.5" />
        <span>Ghi chú</span>
      </button>
      <button
        type="button"
        onClick={handleQuickHighlightSave}
        className="inline-flex cursor-pointer items-center gap-1 rounded-full
          px-2.5 py-1 text-xs font-medium text-foreground transition-colors
          hover:bg-muted"
        title="Lưu nhanh đoạn bôi đen này (1 chạm)"
      >
        <BookmarkPlus className="size-3.5 text-amber-500" />
        <span>Lưu nhanh</span>
      </button>
    </div>
  );
}
