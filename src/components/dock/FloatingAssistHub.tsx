"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import {
  ChevronDown,
  ChevronRight,
  Cloud,
  ExternalLink,
  Layers,
  NotebookPen,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Badge } from "@/components/ui/badge";
import { useNotes } from "@/lib/notes/notes-store";
import {
  isDockBubbleHiddenRoute,
  isNoteFeatureIgnoredRoute,
} from "@/lib/notes/notes-route-config";
import {
  DOCK_APPLETS,
  DOCK_GROUPS,
  type DockActionContext,
  type DockAppletItem,
} from "./dock-registry";

export function FloatingAssistHub() {
  const {
    notes,
    currentPageNotes,
    currentInternalUrl,
    isDrawerOpen,
    setIsDrawerOpen,
    openDrawerWithDraft,
    user,
  } = useNotes();
  const { setOpenSearch } = useSearchContext();

  const [openHub, setOpenHub] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});
  const isBubbleHidden = isDockBubbleHiddenRoute(currentInternalUrl);
  const isPageNoteAllowed = !isNoteFeatureIgnoredRoute(currentInternalUrl);

  // Phím tắt toàn cục `Alt + N` để bật/tắt nhanh Sổ tay Ghi chú từ mọi trang
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key === "n" || e.key === "N")) {
        e.preventDefault();
        setOpenHub(false);
        setIsDrawerOpen(!isDrawerOpen);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isDrawerOpen, setIsDrawerOpen]);

  const actionCtx = useMemo<DockActionContext>(() => {
    const getCleanTitle = () =>
      typeof document !== "undefined"
        ? document.title.replace(/\s*\|\s*Automation Notes.*$/i, "").trim()
        : "";

    return {
      notesCount: notes.length,
      currentPageNotesCount: currentPageNotes.length,
      isPageNoteAllowed,
      isCloudSynced: Boolean(user),
      openNotesDrawer: () => {
        setOpenHub(false);
        setIsDrawerOpen(true);
      },
      openQuickPageNote: () => {
        setOpenHub(false);
        const title = getCleanTitle();
        openDrawerWithDraft({
          sourceType: "internal",
          url: currentInternalUrl,
          pageTitle: title,
          noteTitle: title,
          color: "amber",
        });
      },
      openExternalClipper: () => {
        setOpenHub(false);
        openDrawerWithDraft({
          sourceType: "external",
          url: "",
          color: "blue",
        });
      },
      openGlobalSearch: () => {
        setOpenHub(false);
        setOpenSearch(true);
      },
      triggerAppUpdateCheck: () => {
        setOpenHub(false);
        window.dispatchEvent(new CustomEvent("pwa-manual-update-check"));
      },
    };
  }, [
    notes.length,
    currentPageNotes.length,
    isPageNoteAllowed,
    user,
    currentInternalUrl,
    setIsDrawerOpen,
    openDrawerWithDraft,
    setOpenSearch,
  ]);

  if (isBubbleHidden) return null;

  const toggleExpand = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderItem = (
    item: DockAppletItem | Omit<DockAppletItem, "group" | "children">,
    isChild = false,
  ) => {
    const Icon = item.icon;
    const badgeText = item.getBadge ? item.getBadge(actionCtx) : null;
    const hasChildren =
      "children" in item &&
      Array.isArray(item.children) &&
      item.children.length > 0;
    const isExpanded = Boolean(expandedIds[item.id]);

    const inner = (
      <>
        <div
          className={`flex shrink-0 items-center justify-center rounded-lg ${
            isChild ? "size-6" : "size-8"
          } ${item.iconToneClass}`}
        >
          <Icon className={isChild ? "size-3.5" : "size-4"} />
        </div>
        <div className="min-w-0 flex-1 text-left">
          <div className="flex items-center gap-1.5">
            <span className="truncate text-xs font-semibold text-foreground">
              {item.label}
            </span>
            {badgeText && (
              <Badge
                variant="secondary"
                className="h-4 bg-amber-500/15 px-1.5 py-0 font-mono text-[10px]
                  text-amber-600 dark:text-amber-400"
              >
                {badgeText}
              </Badge>
            )}
          </div>
          <p className="truncate text-[11px] font-normal text-muted-foreground">
            {item.description}
          </p>
        </div>
        {item.shortcut && (
          <kbd
            className="hidden shrink-0 rounded border border-border bg-muted
              px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground
              sm:inline-block"
          >
            {item.shortcut}
          </kbd>
        )}
        {item.href && item.href.startsWith("http") && (
          <ExternalLink className="size-3.5 shrink-0 text-muted-foreground/50" />
        )}
        {hasChildren &&
          (isExpanded ? (
            <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" />
          ))}
      </>
    );

    if (item.href) {
      if (item.href.startsWith("/")) {
        return (
          <Link
            key={item.id}
            href={item.href}
            onClick={() => setOpenHub(false)}
            className="flex w-full cursor-pointer items-center gap-2.5
              rounded-xl px-2.5 py-2 no-underline transition-colors
              hover:bg-muted/80"
          >
            {inner}
          </Link>
        );
      }
      return (
        <a
          key={item.id}
          href={item.href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpenHub(false)}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl
            px-2.5 py-2 no-underline transition-colors hover:bg-muted/80"
        >
          {inner}
        </a>
      );
    }

    return (
      <div key={item.id} className="space-y-1">
        <button
          type="button"
          onClick={() => {
            if (hasChildren) {
              toggleExpand(item.id);
            } else {
              item.onSelect?.(actionCtx);
            }
          }}
          className="flex w-full cursor-pointer items-center gap-2.5 rounded-xl
            px-2.5 py-2 transition-colors hover:bg-muted/80"
        >
          {inner}
        </button>

        {hasChildren && isExpanded && (
          <div className="ml-3.5 space-y-0.5 border-l border-border/70 pl-2">
            {(item as DockAppletItem).children!.map((child) =>
              renderItem(child, true),
            )}
          </div>
        )}
      </div>
    );
  };

  const pageNotesCount = currentPageNotes.length;

  return (
    <div
      data-notes-ignore="true"
      className="fixed right-5 bottom-5 z-40 flex items-center gap-2"
    >
      {/* Nút phụ nổi nhanh khi trang đang đọc CÓ ghi chú đã lưu */}
      {pageNotesCount > 0 && !isDrawerOpen && (
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          className="hidden cursor-pointer items-center gap-1.5 rounded-full
            border border-amber-500/35 bg-card/95 px-3 py-1.5 text-xs
            font-semibold text-foreground shadow-md backdrop-blur-md
            transition-all hover:-translate-y-0.5 hover:border-amber-500/60
            hover:shadow-lg sm:inline-flex"
          title="Mở ngay các ghi chú bạn đã lưu ở trang này"
        >
          <NotebookPen className="size-3.5 text-amber-500" />
          <span>{pageNotesCount} ghi chú ở trang này</span>
        </button>
      )}

      {/* Bong bóng trung tâm trợ giúp nhanh (Extensible DockHub) */}
      <Popover open={openHub} onOpenChange={setOpenHub}>
        <Tooltip>
          <TooltipTrigger
            render={
              <PopoverTrigger
                render={
                  <button
                    type="button"
                    aria-label="Mở Trung tâm Tiện ích & Sổ tay Ghi chú (Alt+N)"
                    className="group relative flex size-11 cursor-pointer
                      items-center justify-center rounded-full border
                      border-border/70 bg-card/95 text-foreground shadow-lg
                      ring-1 ring-foreground/5 backdrop-blur-md transition-all
                      duration-200 hover:scale-105 hover:border-primary/40
                      hover:bg-accent hover:shadow-xl focus:outline-hidden
                      active:scale-95"
                  />
                }
              >
                <Layers
                  className="size-5 text-foreground transition-transform
                    duration-200 group-hover:rotate-6 group-hover:text-primary"
                />
                {pageNotesCount > 0 ? (
                  <span
                    className="absolute -top-1 -right-1 flex h-4.5 min-w-4.5
                      items-center justify-center rounded-full bg-amber-500 px-1
                      font-mono text-[10px] font-bold text-white shadow-xs"
                  >
                    {pageNotesCount}
                  </span>
                ) : user ? (
                  <span
                    className="absolute right-0 bottom-0 size-2.5 rounded-full
                      bg-emerald-500 ring-2 ring-background"
                    title="Đã kết nối đồng bộ Cloud"
                  />
                ) : null}
              </PopoverTrigger>
            }
          />
          <TooltipContent side="left" className="font-medium">
            Tiện ích nhanh &amp; Sổ tay (Alt+N)
          </TooltipContent>
        </Tooltip>

        <PopoverContent
          align="end"
          side="top"
          sideOffset={10}
          className="w-80 rounded-2xl border-border/70 bg-popover/95 p-2
            shadow-2xl backdrop-blur-md"
        >
          {/* Hub Header */}
          <div
            className="flex items-center justify-between border-b
              border-border/60 px-2.5 pt-1 pb-2"
          >
            <div>
              <div className="text-xs font-bold text-foreground">
                Trung tâm Trợ giúp Nhanh
              </div>
              <div className="text-[10px] text-muted-foreground">
                Bôi đen văn bản bất kỳ trên web để lưu Note nhanh
              </div>
            </div>
            {user && (
              <span
                className="inline-flex items-center gap-1 rounded-full
                  bg-emerald-500/10 px-2 py-0.5 text-[10px] font-medium
                  text-emerald-600 dark:text-emerald-400"
              >
                <Cloud className="size-3" />
                Cloud
              </span>
            )}
          </div>

          {/* Dynamic Grouped Applets from dock-registry.tsx */}
          <div className="max-h-105 space-y-2.5 overflow-y-auto py-1.5 pr-0.5">
            {DOCK_GROUPS.map((grp) => {
              const items = DOCK_APPLETS.filter(
                (a) => a.group === grp.id && !a.isHidden?.(actionCtx),
              );
              if (items.length === 0) return null;
              return (
                <div key={grp.id} className="space-y-0.5">
                  <div
                    className="px-2.5 py-0.5 text-[10px] font-semibold
                      tracking-wider text-muted-foreground/80 uppercase"
                  >
                    {grp.label}
                  </div>
                  {items.map((item) => renderItem(item))}
                </div>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
