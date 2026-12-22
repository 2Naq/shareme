"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  BookOpen,
  Cloud,
  ExternalLink,
  FolderKanban,
  Globe,
  HardDrive,
  NotebookPen,
  Pencil,
  Pin,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  Target,
  Trash2,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useNotes } from "@/lib/notes/notes-store";
import {
  NOTE_COLORS,
  type NoteColor,
  type NoteDraftInput,
  type SharemeNote,
} from "@/lib/notes/types";
import { getUserDisplayInfo } from "@/components/account/UserNavMenu";
import { NoteEditorForm } from "./NoteEditorForm";
import { NotesCloudSyncPanel } from "./NotesCloudSyncPanel";

type WorkspaceTab = "all" | "pinned" | "internal" | "external";

function getDomainFromUrl(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return "";
  }
}

export function NotesWorkspaceClient() {
  const {
    notes,
    saveNote,
    deleteNote,
    togglePinNote,
    jumpToNote,
    user,
    profile,
    syncState,
  } = useNotes();

  const [tab, setTab] = useState<WorkspaceTab>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<NoteColor | null>(null);
  const [showSyncBox, setShowSyncBox] = useState(false);
  const [editingDraft, setEditingDraft] = useState<NoteDraftInput | null>(null);

  const userInfo = getUserDisplayInfo(user, profile);
  const noteLimit = profile?.noteLimit ?? 300;
  const pinnedCount = useMemo(
    () => notes.filter((n) => n.isPinned).length,
    [notes],
  );
  const internalCount = useMemo(
    () => notes.filter((n) => n.sourceType === "internal").length,
    [notes],
  );
  const externalCount = useMemo(
    () => notes.filter((n) => n.sourceType === "external").length,
    [notes],
  );

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const n of notes) {
      for (const t of n.tags) {
        counts.set(t, (counts.get(t) || 0) + 1);
      }
    }
    return Array.from(counts.entries()).sort((a, b) => b[1] - a[1]);
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const base =
      tab === "pinned"
        ? notes.filter((n) => n.isPinned)
        : tab === "internal"
          ? notes.filter((n) => n.sourceType === "internal")
          : tab === "external"
            ? notes.filter((n) => n.sourceType === "external")
            : notes;

    const q = searchQuery.trim().toLowerCase();

    return base.filter((n) => {
      if (selectedTag && !n.tags.includes(selectedTag)) return false;
      if (selectedColor && n.color !== selectedColor) return false;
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
  }, [notes, tab, searchQuery, selectedTag, selectedColor]);

  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Workspace Header */}
      <div
        className="flex flex-col justify-between gap-4 rounded-2xl border
          border-border bg-card p-5 shadow-xs lg:flex-row lg:items-center"
      >
        <div className="flex items-start gap-3.5">
          {user ? (
            <Avatar className="size-11">
              {userInfo.avatarUrl && (
                <AvatarImage
                  src={userInfo.avatarUrl}
                  alt={userInfo.displayName}
                />
              )}
              <AvatarFallback
                className="bg-primary/15 text-sm font-bold text-primary"
              >
                {userInfo.initials}
              </AvatarFallback>
            </Avatar>
          ) : (
            <div
              className="flex size-11 shrink-0 items-center justify-center
                rounded-full bg-primary/10 text-primary"
            >
              <FolderKanban className="size-5" />
            </div>
          )}

          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1
                className="text-xl font-bold tracking-tight text-foreground
                  sm:text-2xl"
              >
                Quản Lý Sổ Tay Ghi Chú
              </h1>
              {user ? (
                <span
                  className="inline-flex items-center gap-1 rounded-full
                    bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold
                    text-emerald-600 dark:text-emerald-400"
                >
                  <Cloud className="size-3" />
                  {syncState === "syncing"
                    ? "Đang đồng bộ..."
                    : `${userInfo.displayName} (${notes.length}/${noteLimit})`}
                </span>
              ) : (
                <span
                  className="inline-flex items-center gap-1 rounded-full
                    bg-muted px-2.5 py-0.5 text-[11px] font-medium
                    text-muted-foreground"
                >
                  <HardDrive className="size-3" />
                  Đang lưu trên thiết bị này ({notes.length})
                </span>
              )}
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Quản lý tập trung toàn bộ đoạn trích tài liệu PLC / Servo / Biến
              tần trên ShareMe và các trang Wiki / Manual bên ngoài.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() =>
              setEditingDraft({
                sourceType: "external",
                url: "",
                color: "blue",
              })
            }
            className="h-8 gap-1.5 text-xs"
          >
            <Plus className="size-3.5" />
            <span>Lưu link / ghi chú mới</span>
          </Button>

          <Button
            type="button"
            variant={showSyncBox ? "default" : "outline"}
            size="sm"
            onClick={() => setShowSyncBox((v) => !v)}
            className="h-8 gap-1.5 text-xs"
          >
            <Settings2 className="size-3.5" />
            <span>{user ? "Tài khoản & Sao lưu" : "Đồng bộ & Sao lưu"}</span>
          </Button>

          {userInfo.isAdmin && (
            <Button
              variant="outline"
              size="sm"
              nativeButton={false}
              className="h-8 gap-1.5 border-primary/30 text-xs text-primary"
              render={<Link href="/admin" className="no-underline" />}
            >
              <ShieldCheck className="size-3.5" />
              <span>Trang Admin</span>
            </Button>
          )}
        </div>
      </div>

      {/* Collapsible Sync & Backup Panel */}
      {showSyncBox && (
        <div className="mx-auto max-w-2xl">
          <NotesCloudSyncPanel />
        </div>
      )}

      {/* Editor Modal / Inline Card */}
      {editingDraft && (
        <div className="mx-auto max-w-2xl">
          <NoteEditorForm
            key={editingDraft.id || "workspace-new"}
            initialDraft={editingDraft}
            defaultInternalUrl="/docs"
            defaultPageTitle="Ghi chú chung"
            onSave={(draft) => {
              const saved = saveNote(draft);
              if (saved) setEditingDraft(null);
            }}
            onCancel={() => setEditingDraft(null)}
          />
        </div>
      )}

      {/* Filter & Search Bar */}
      <div
        className="space-y-3 rounded-2xl border border-border bg-card p-4
          shadow-xs"
      >
        <div
          className="flex flex-col justify-between gap-3 md:flex-row
            md:items-center"
        >
          {/* Category Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { id: "all", label: `Tất cả (${notes.length})` },
                { id: "pinned", label: `Đã ghim (${pinnedCount})` },
                {
                  id: "internal",
                  label: `Bài trên ShareMe (${internalCount})`,
                },
                {
                  id: "external",
                  label: `Web ngoài / Wiki (${externalCount})`,
                },
              ] as { id: WorkspaceTab; label: string }[]
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`cursor-pointer rounded-full border px-3 py-1 text-xs
                font-medium transition-colors ${
                  tab === item.id
                    ? "border-primary bg-primary text-primary-foreground"
                    : `border-border bg-muted/50 text-muted-foreground
                      hover:text-foreground`
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Search + Color Filter */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              {NOTE_COLORS.map((c) => {
                const active = selectedColor === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedColor(active ? null : c.id)}
                    title={`Lọc màu: ${c.label}`}
                    className={`size-4 cursor-pointer rounded-full
                    transition-transform ${c.dotClass} ${
                      active
                        ? `scale-125 ring-2 ring-foreground ring-offset-2
                          ring-offset-background`
                        : "opacity-60 hover:opacity-100"
                    }`}
                  />
                );
              })}
            </div>

            <div className="relative min-w-60 flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-3.5
                  -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="text"
                placeholder="Tìm tiêu đề, đoạn trích, nội dung, #thẻ..."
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
          </div>
        </div>

        {/* Tag Filter Chips */}
        {allTags.length > 0 && (
          <div
            className="flex flex-wrap items-center gap-1.5 border-t
              border-border/60 pt-2.5"
          >
            <span className="text-[11px] font-medium text-muted-foreground">
              Thẻ phân loại:
            </span>
            {allTags.map(([tag, count]) => {
              const active = selectedTag === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  onClick={() => setSelectedTag(active ? null : tag)}
                  className={`cursor-pointer rounded-full px-2.5 py-0.5
                  text-[11px] font-medium transition-colors ${
                    active
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:text-foreground"
                  }`}
                >
                  #{tag} ({count})
                </button>
              );
            })}
            {(selectedTag || selectedColor || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedTag(null);
                  setSelectedColor(null);
                  setSearchQuery("");
                }}
                className="ml-auto cursor-pointer text-[11px] font-medium
                  text-primary hover:underline"
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        )}
      </div>

      {/* Notes Grid */}
      {filteredNotes.length === 0 ? (
        <div
          className="rounded-2xl border border-dashed border-border bg-card/50
            px-6 py-16 text-center"
        >
          <NotebookPen className="mx-auto mb-3 size-9 text-muted-foreground/50" />
          <h2 className="text-sm font-bold text-foreground">
            {notes.length === 0
              ? "Chưa có ghi chú nào trong Sổ tay của bạn"
              : "Không tìm thấy ghi chú khớp bộ lọc"}
          </h2>
          <p
            className="mx-auto mt-1.5 max-w-md text-xs leading-relaxed
              text-muted-foreground"
          >
            {notes.length === 0
              ? "Khi đọc bất kỳ tài liệu PLC, Servo, Biến tần hay bài Blog nào trên ShareMe, hãy bôi đen đoạn văn quan trọng để lưu lại và nhảy thẳng tới đúng vị trí đó bất cứ lúc nào."
              : "Hãy thử đổi nhóm lọc hoặc xóa từ khóa tìm kiếm."}
          </p>
          {notes.length === 0 && (
            <div
              className="mt-4 flex flex-wrap items-center justify-center gap-2"
            >
              <Button
                size="sm"
                nativeButton={false}
                className="h-8 text-xs"
                render={<Link href="/docs" className="no-underline" />}
              >
                Khám phá Tài liệu Kỹ thuật
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowSyncBox(true)}
                className="h-8 text-xs"
              >
                Đăng nhập đồng bộ hoặc Khôi phục file
              </Button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredNotes.map((note: SharemeNote) => {
            const colorCfg =
              NOTE_COLORS.find((c) => c.id === note.color) || NOTE_COLORS[0];
            const extDomain =
              note.sourceType === "external" ? getDomainFromUrl(note.url) : "";

            return (
              <div
                key={note.id}
                className={`flex flex-col justify-between rounded-2xl border
                  border-l-4 border-border/80 bg-card p-4 shadow-xs
                  transition-all hover:border-border hover:shadow-md
                  ${colorCfg.borderClass}`}
              >
                <div>
                  {/* Source + Actions */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div
                        className="flex items-center gap-1.5 text-[11px]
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
                              <Globe className="size-3.5 shrink-0 text-blue-500" />
                            )}
                            <span className="truncate font-medium">
                              {extDomain || "Web ngoài"}
                            </span>
                          </>
                        ) : (
                          <>
                            <BookOpen className="size-3.5 shrink-0 text-primary" />
                            <span className="truncate">
                              {note.pageTitle || note.url}
                            </span>
                          </>
                        )}
                      </div>

                      <h3
                        className="mt-1 line-clamp-2 text-sm leading-snug
                          font-bold text-foreground"
                      >
                        {note.noteTitle || note.pageTitle || note.url}
                      </h3>
                    </div>

                    <div className="flex shrink-0 items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => togglePinNote(note.id)}
                        className={`cursor-pointer rounded-md p-1.5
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
                        onClick={() =>
                          setEditingDraft({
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
                          })
                        }
                        className="cursor-pointer rounded-md p-1.5
                          text-muted-foreground/60 transition-colors
                          hover:bg-muted hover:text-foreground"
                        title="Chỉnh sửa"
                      >
                        <Pencil className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteNote(note.id)}
                        className="cursor-pointer rounded-md p-1.5
                          text-muted-foreground/60 transition-colors
                          hover:bg-destructive/10 hover:text-destructive"
                        title="Xóa ghi chú"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Quote */}
                  {note.quote && (
                    <blockquote
                      onClick={() => jumpToNote(note)}
                      className={`mt-2.5 line-clamp-4 cursor-pointer rounded-xl
                        border px-3 py-2 text-xs leading-relaxed
                        text-foreground/85 italic transition-opacity
                        hover:opacity-85 ${colorCfg.quoteBgClass}`}
                      title="Nhấn để nhảy thẳng tới đoạn trích này"
                    >
                      “{note.quote}”
                    </blockquote>
                  )}

                  {/* Content */}
                  {note.content && (
                    <p
                      className="mt-2.5 line-clamp-5 text-xs leading-relaxed
                        whitespace-pre-line text-foreground/90"
                    >
                      {note.content}
                    </p>
                  )}
                </div>

                {/* Footer */}
                <div
                  className="mt-3.5 flex flex-wrap items-center justify-between
                    gap-2 border-t border-border/60 pt-2.5"
                >
                  <div className="flex flex-wrap items-center gap-1">
                    {note.tags.map((tag) => (
                      <Badge
                        key={tag}
                        variant="secondary"
                        onClick={() =>
                          setSelectedTag(selectedTag === tag ? null : tag)
                        }
                        className="cursor-pointer px-1.5 py-0 text-[10px]"
                      >
                        #{tag}
                      </Badge>
                    ))}
                    <span className="text-[11px] text-muted-foreground/75">
                      {new Date(note.updatedAt).toLocaleDateString("vi-VN")}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => jumpToNote(note)}
                    className="inline-flex cursor-pointer items-center gap-1
                      rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-semibold
                      text-primary transition-colors hover:bg-primary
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
    </main>
  );
}
