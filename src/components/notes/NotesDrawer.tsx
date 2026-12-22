"use client";

import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Cloud,
  ExternalLink,
  Globe,
  NotebookPen,
  Pencil,
  Pin,
  Plus,
  Search,
  Settings2,
  Target,
  Trash2,
  X,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useNotes } from "@/lib/notes/notes-store";
import { isNoteFeatureIgnoredRoute } from "@/lib/notes/notes-route-config";
import { NOTE_COLORS, type SharemeNote } from "@/lib/notes/types";
import { NoteEditorForm } from "./NoteEditorForm";
import { NotesCloudSyncPanel } from "./NotesCloudSyncPanel";

type FilterTab = "page" | "all" | "internal" | "external";

function getDomainFromUrl(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

export function NotesDrawer() {
  const {
    notes,
    currentPageNotes,
    currentInternalUrl,
    isDrawerOpen,
    setIsDrawerOpen,
    activeDraft,
    openDrawerWithDraft,
    closeDraft,
    saveNote,
    deleteNote,
    togglePinNote,
    jumpToNote,
    user,
    syncState,
  } = useNotes();

  const [filterTab, setFilterTab] = useState<FilterTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [showSyncSettings, setShowSyncSettings] = useState(false);
  const isPageNoteIgnored = isNoteFeatureIgnoredRoute(currentInternalUrl);

  const defaultPageTitle =
    typeof document !== "undefined"
      ? document.title.replace(/\s*\|\s*Automation Notes.*$/i, "").trim()
      : "";

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of notes) {
      for (const t of n.tags) {
        counts.set(t, (counts.get(t) || 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 12);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const base =
      filterTab === "page"
        ? currentPageNotes
        : filterTab === "internal"
          ? notes.filter((n) => n.sourceType === "internal")
          : filterTab === "external"
            ? notes.filter((n) => n.sourceType === "external")
            : notes;

    const q = searchQuery.trim().toLowerCase();

    return base.filter((n) => {
      if (selectedTag && !n.tags.includes(selectedTag)) return false;
      if (!q) return true;
      return (
        n.noteTitle.toLowerCase().includes(q) ||
        n.pageTitle.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        n.quote.toLowerCase().includes(q) ||
        n.url.toLowerCase().includes(q) ||
        n.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [notes, currentPageNotes, filterTab, searchQuery, selectedTag]);

  const handleEditNote = (note: SharemeNote) => {
    openDrawerWithDraft({
      id: note.id,
      sourceType: note.sourceType,
      url: note.url,
      pageTitle: note.pageTitle,
      noteTitle: note.noteTitle,
      content: note.content,
      quote: note.quote,
      anchor: note.anchor,
      tags: note.tags,
      color: note.color,
      isPinned: note.isPinned,
    });
  };

  return (
    <Sheet open={isDrawerOpen} onOpenChange={setIsDrawerOpen}>
      <SheetContent
        side="right"
        className="flex h-full flex-col gap-0 p-0 data-[side=right]:w-full
          data-[side=right]:max-w-full data-[side=right]:sm:w-112
          data-[side=right]:sm:max-w-md"
      >
        {/* Header */}
        <SheetHeader className="border-b border-border/70 px-4 pt-4 pb-3">
          <div
            className="flex flex-wrap items-center justify-between gap-x-2
              gap-y-1.5 pr-9"
          >
            <SheetTitle
              className="flex items-center gap-2 text-sm font-bold
                whitespace-nowrap sm:text-base"
            >
              <NotebookPen className="size-4 shrink-0 text-primary" />
              <span>Sổ tay ghi chú</span>
              <Badge
                variant="secondary"
                className="shrink-0 font-mono text-[11px]"
              >
                {notes.length}
              </Badge>
            </SheetTitle>

            <button
              type="button"
              onClick={() => setShowSyncSettings((v) => !v)}
              className={`inline-flex shrink-0 cursor-pointer items-center
                gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium
                whitespace-nowrap transition-colors ${
                  user
                    ? `border-emerald-500/30 bg-emerald-500/10 text-emerald-600
                      dark:text-emerald-400`
                    : showSyncSettings
                      ? "border-primary/30 bg-primary/10 text-primary"
                      : `border-border bg-muted/60 text-muted-foreground
                        hover:text-foreground`
                }`}
              title={
                user
                  ? "Đã bật tự động đồng bộ giữa các thiết bị"
                  : "Đồng bộ đa thiết bị, lưu nhanh từ web khác & sao lưu"
              }
            >
              {user ? (
                <Cloud className="size-3 shrink-0" />
              ) : (
                <Settings2 className="size-3 shrink-0" />
              )}
              <span>
                {user
                  ? syncState === "syncing"
                    ? "Đang đồng bộ"
                    : "Đã đồng bộ"
                  : "Đồng bộ"}
              </span>
            </button>
          </div>
          <SheetDescription className="text-xs leading-relaxed">
            {user
              ? "Ghi chú đang được tự động đồng bộ giữa các thiết bị của bạn."
              : "Ghi chú được lưu tự động trên thiết bị này. Bật Đồng bộ khi muốn xem trên nhiều máy."}
          </SheetDescription>

          {/* Quick Create Action Row */}
          {!activeDraft && (
            <div
              className={`mt-2.5 grid grid-cols-1 gap-2 ${
                isPageNoteIgnored ? "" : "min-[340px]:grid-cols-2"
              }`}
            >
              {!isPageNoteIgnored && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    openDrawerWithDraft({
                      sourceType: "internal",
                      url: currentInternalUrl,
                      pageTitle: defaultPageTitle,
                      noteTitle: defaultPageTitle,
                      color: "amber",
                    })
                  }
                  className="h-8 min-w-0 gap-1.5 overflow-hidden px-2.5 text-xs"
                >
                  <Plus className="size-3.5 shrink-0" />
                  <span className="truncate">Ghi chú trang này</span>
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() =>
                  openDrawerWithDraft({
                    sourceType: "external",
                    url: "",
                    color: "blue",
                  })
                }
                className="h-8 min-w-0 gap-1.5 overflow-hidden px-2.5 text-xs"
              >
                <Globe className="size-3.5 shrink-0" />
                <span className="truncate">Lưu link web ngoài</span>
              </Button>
            </div>
          )}
        </SheetHeader>

        {/* Scrollable Body */}
        <ScrollArea className="flex-1 overflow-y-auto px-4 py-3">
          <div className="space-y-3.5">
            {/* Collapsible Cloud Sync + Bookmarklet + Backup */}
            {showSyncSettings && <NotesCloudSyncPanel />}

            {/* Editor Form (Create / Edit) */}
            {activeDraft && (
              <NoteEditorForm
                key={
                  activeDraft.id ||
                  `${activeDraft.sourceType}-${activeDraft.quote?.slice(0, 16) || "new"}`
                }
                initialDraft={activeDraft}
                defaultInternalUrl={currentInternalUrl}
                defaultPageTitle={defaultPageTitle}
                onSave={(draft) => {
                  const saved = saveNote(draft);
                  if (saved) closeDraft();
                }}
                onCancel={closeDraft}
              />
            )}

            {/* Filter Tabs + Search */}
            <div className="space-y-2">
              <div
                className="grid grid-cols-2 gap-1 rounded-xl bg-muted/70 p-1
                  text-[11px] font-medium min-[360px]:grid-cols-4"
              >
                {(
                  [
                    {
                      id: "all",
                      label: `Tất cả (${notes.length})`,
                    },
                    {
                      id: "page",
                      label: `Trang này (${currentPageNotes.length})`,
                    },
                    { id: "internal", label: "ShareMe" },
                    { id: "external", label: "Web ngoài" },
                  ] as { id: FilterTab; label: string }[]
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setFilterTab(t.id)}
                    className={`cursor-pointer truncate rounded-lg px-1.5 py-1.5
                    transition-all ${
                      filterTab === t.id
                        ? `bg-background font-semibold text-foreground
                          shadow-xs`
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-2.5
                    size-3.5 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  type="text"
                  placeholder="Tìm trong ghi chú, đoạn trích, #tag, tên trang..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-8 pr-7 pl-8 text-xs"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute top-1/2 right-2 -translate-y-1/2
                      text-muted-foreground hover:text-foreground"
                  >
                    <X className="size-3.5" />
                  </button>
                )}
              </div>

              {allTags.length > 0 && (
                <div className="flex flex-wrap gap-1">
                  {allTags.map(([tag, count]) => {
                    const active = selectedTag === tag;
                    return (
                      <button
                        key={tag}
                        type="button"
                        onClick={() => setSelectedTag(active ? null : tag)}
                        className={`cursor-pointer rounded-full px-2 py-0.5
                        text-[10px] font-medium transition-colors ${
                          active
                            ? "bg-primary text-primary-foreground"
                            : `bg-muted text-muted-foreground
                              hover:text-foreground`
                        }`}
                      >
                        #{tag} ({count})
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Notes List */}
            {filteredNotes.length === 0 ? (
              <div
                className="rounded-2xl border border-dashed border-border
                  bg-muted/20 px-4 py-10 text-center"
              >
                <NotebookPen
                  className="mx-auto mb-2 size-7 text-muted-foreground/50"
                />
                <p className="text-xs font-medium text-foreground">
                  {notes.length === 0
                    ? "Chưa có ghi chú nào trong Sổ tay"
                    : "Không có ghi chú khớp bộ lọc"}
                </p>
                <p
                  className="mt-1 text-[11px] leading-relaxed
                    text-muted-foreground"
                >
                  {notes.length === 0
                    ? "Hãy bôi đen bất kỳ đoạn văn bản nào khi đọc tài liệu trên ShareMe để hiện nút Ghi chú & nhảy thẳng lại sau này!"
                    : "Thử đổi tab lọc hoặc xóa từ khóa tìm kiếm."}
                </p>
              </div>
            ) : (
              <div className="space-y-2.5 pb-6">
                {filteredNotes.map((note) => {
                  const colorCfg =
                    NOTE_COLORS.find((c) => c.id === note.color) ||
                    NOTE_COLORS[0];
                  const extDomain =
                    note.sourceType === "external"
                      ? getDomainFromUrl(note.url)
                      : "";

                  return (
                    <div
                      key={note.id}
                      className={`group rounded-xl border border-l-4
                        border-border/70 bg-card p-3 shadow-xs transition-all
                        hover:border-border hover:shadow-sm
                        ${colorCfg.borderClass}`}
                    >
                      {/* Top row: Source badge + Pin/Edit/Delete */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div
                            className="flex items-center gap-1.5 text-[10px]
                              text-muted-foreground"
                          >
                            {note.sourceType === "external" ? (
                              <>
                                {extDomain ? (
                                  <img
                                    src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(extDomain)}&sz=32`}
                                    alt=""
                                    className="size-3.5 shrink-0 rounded-xs"
                                  />
                                ) : (
                                  <Globe
                                    className="size-3 shrink-0 text-blue-500"
                                  />
                                )}
                                <span className="truncate font-medium">
                                  {extDomain || "Web ngoài"}
                                </span>
                              </>
                            ) : (
                              <>
                                <BookOpen
                                  className="size-3 shrink-0 text-primary"
                                />
                                <span className="truncate">
                                  {note.pageTitle || note.url}
                                </span>
                              </>
                            )}
                          </div>

                          <h4
                            className="mt-0.5 line-clamp-2 text-xs leading-snug
                              font-semibold text-foreground"
                          >
                            {note.noteTitle || note.pageTitle || note.url}
                          </h4>
                        </div>

                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => togglePinNote(note.id)}
                            className={`cursor-pointer rounded-md p-1
                              transition-colors ${
                                note.isPinned
                                  ? "text-amber-500"
                                  : `text-muted-foreground/60 hover:bg-muted
                                    hover:text-foreground`
                              }`}
                            title={note.isPinned ? "Bỏ ghim" : "Ghim lên đầu"}
                          >
                            <Pin className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleEditNote(note)}
                            className="cursor-pointer rounded-md p-1
                              text-muted-foreground/60 transition-colors
                              hover:bg-muted hover:text-foreground"
                            title="Chỉnh sửa"
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteNote(note.id)}
                            className="cursor-pointer rounded-md p-1
                              text-muted-foreground/60 transition-colors
                              hover:bg-destructive/10 hover:text-destructive"
                            title="Xóa ghi chú"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Highlighted Quote */}
                      {note.quote && (
                        <blockquote
                          onClick={() => jumpToNote(note)}
                          className={`mt-2 line-clamp-3 cursor-pointer
                            rounded-lg border px-2.5 py-1.5 text-[11px]
                            leading-relaxed text-foreground/85 italic
                            transition-opacity hover:opacity-85
                            ${colorCfg.quoteBgClass}`}
                          title="Nhấn để nhảy thẳng tới đoạn trích này"
                        >
                          “{note.quote}”
                        </blockquote>
                      )}

                      {/* User's Note Content */}
                      {note.content && (
                        <p
                          className="mt-2 text-xs leading-relaxed
                            whitespace-pre-line text-foreground/90"
                        >
                          {note.content}
                        </p>
                      )}

                      {/* Footer: Tags + Jump Button */}
                      <div
                        className="mt-2.5 flex flex-wrap items-center
                          justify-between gap-2 border-t border-border/50 pt-2"
                      >
                        <div className="flex flex-wrap items-center gap-1">
                          {note.tags.map((tag) => (
                            <span
                              key={tag}
                              onClick={() =>
                                setSelectedTag(selectedTag === tag ? null : tag)
                              }
                              className="cursor-pointer rounded-md bg-muted
                                px-1.5 py-0.5 text-[10px] font-medium
                                text-muted-foreground hover:text-foreground"
                            >
                              #{tag}
                            </span>
                          ))}
                          <span className="text-[10px] text-muted-foreground/70">
                            {new Date(note.updatedAt).toLocaleDateString(
                              "vi-VN",
                            )}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => jumpToNote(note)}
                          className="inline-flex cursor-pointer items-center
                            gap-1 rounded-lg bg-primary/10 px-2.5 py-1
                            text-[11px] font-semibold text-primary
                            transition-colors hover:bg-primary
                            hover:text-primary-foreground"
                        >
                          {note.sourceType === "external" ? (
                            <>
                              <span>Mở trang ngoài</span>
                              <ExternalLink className="size-3" />
                            </>
                          ) : (
                            <>
                              <Target className="size-3" />
                              <span>
                                {note.quote || note.anchor?.headingId
                                  ? "Nhảy tới đoạn này"
                                  : "Mở trang"}
                              </span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
