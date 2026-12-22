"use client";

import React, { useMemo, useState } from "react";
import {
  Globe,
  BookOpen,
  Check,
  MapPin,
  X,
  Tag as TagIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  NOTE_COLORS,
  type NoteColor,
  type NoteDraftInput,
  type NoteSourceType,
} from "@/lib/notes/types";

function extractDomain(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    return u.hostname;
  } catch {
    return "";
  }
}

function suggestTitleFromUrl(rawUrl: string): string {
  try {
    const u = new URL(rawUrl);
    const segments = decodeURIComponent(u.pathname).split("/").filter(Boolean);
    const last = segments[segments.length - 1] || u.hostname;
    return last.replace(/[-_]+/g, " ").trim();
  } catch {
    return "";
  }
}

export function NoteEditorForm({
  initialDraft,
  defaultInternalUrl,
  defaultPageTitle,
  onSave,
  onCancel,
}: {
  initialDraft: NoteDraftInput;
  defaultInternalUrl: string;
  defaultPageTitle: string;
  onSave: (draft: NoteDraftInput) => void;
  onCancel: () => void;
}) {
  const [sourceType, setSourceType] = useState<NoteSourceType>(
    initialDraft.sourceType || "internal",
  );
  const [externalUrl, setExternalUrl] = useState<string>(
    initialDraft.sourceType === "external" ? initialDraft.url || "" : "",
  );
  const [noteTitle, setNoteTitle] = useState<string>(
    initialDraft.noteTitle ||
      (initialDraft.sourceType === "internal"
        ? initialDraft.anchor?.headingText ||
          initialDraft.pageTitle ||
          defaultPageTitle
        : initialDraft.pageTitle || ""),
  );
  const [quote, setQuote] = useState<string>(initialDraft.quote || "");
  const [content, setContent] = useState<string>(initialDraft.content || "");
  const [tagsInput, setTagsInput] = useState<string>(
    (initialDraft.tags || []).join(", "),
  );
  const [color, setColor] = useState<NoteColor>(
    initialDraft.color || (sourceType === "external" ? "blue" : "amber"),
  );

  const extDomain = useMemo(
    () => (sourceType === "external" ? extractDomain(externalUrl) : ""),
    [sourceType, externalUrl],
  );

  const handleExternalUrlBlur = () => {
    if (sourceType === "external" && externalUrl && !noteTitle.trim()) {
      const suggested = suggestTitleFromUrl(externalUrl);
      if (suggested) setNoteTitle(suggested);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetUrl =
      sourceType === "external"
        ? externalUrl.trim()
        : initialDraft.url || defaultInternalUrl;

    if (sourceType === "external" && !/^https?:\/\//i.test(targetUrl)) {
      return;
    }

    const parsedTags = tagsInput
      .split(/[,;]+/)
      .map((t) => t.trim().replace(/^#/, ""))
      .filter(Boolean);

    onSave({
      id: initialDraft.id,
      sourceType,
      url: targetUrl,
      pageTitle:
        sourceType === "external"
          ? initialDraft.pageTitle || extDomain || targetUrl
          : initialDraft.pageTitle || defaultPageTitle,
      noteTitle:
        noteTitle.trim() ||
        (sourceType === "external" ? extDomain : defaultPageTitle),
      quote: quote.trim(),
      content: content.trim(),
      anchor: sourceType === "internal" ? initialDraft.anchor : {},
      tags: parsedTags,
      color,
      isPinned: initialDraft.isPinned,
    });
  };

  const isEditing = Boolean(initialDraft.id);

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-3 rounded-2xl border border-primary/25 bg-card p-3.5
        shadow-sm"
    >
      {/* Switcher: Internal ShareMe vs External Web */}
      {!isEditing && (
        <div className="grid grid-cols-2 gap-1 rounded-xl bg-muted p-1">
          <button
            type="button"
            onClick={() => setSourceType("internal")}
            className={`inline-flex cursor-pointer items-center justify-center
            gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
              sourceType === "internal"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <BookOpen className="size-3.5" />
            <span>Trang ShareMe</span>
          </button>
          <button
            type="button"
            onClick={() => setSourceType("external")}
            className={`inline-flex cursor-pointer items-center justify-center
            gap-1.5 rounded-lg py-1.5 text-xs font-semibold transition-all ${
              sourceType === "external"
                ? "bg-background text-foreground shadow-xs"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Globe className="size-3.5" />
            <span>Web ngoài / Wiki</span>
          </button>
        </div>
      )}

      {/* External URL Input */}
      {sourceType === "external" ? (
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-muted-foreground">
            Đường dẫn trang web ngoài (WECON Wiki, Manual hãng, Bài viết...)
          </label>
          <div className="relative">
            <Input
              type="url"
              required
              maxLength={2048}
              placeholder="https://docs.we-con.com.cn/..."
              value={externalUrl}
              onChange={(e) => setExternalUrl(e.target.value)}
              onBlur={handleExternalUrlBlur}
              className="pr-8 text-xs"
            />
            {extDomain && (
              <img
                src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(extDomain)}&sz=32`}
                alt=""
                className="pointer-events-none absolute top-1/2 right-2.5 size-4
                  -translate-y-1/2 rounded-xs"
              />
            )}
          </div>
        </div>
      ) : (
        <div
          className="flex items-center gap-1.5 rounded-lg bg-muted/60 px-2.5
            py-1.5 font-mono text-[11px] text-muted-foreground"
        >
          <MapPin className="size-3.5 shrink-0 text-primary" />
          <span className="truncate">
            {initialDraft.url || defaultInternalUrl}
            {initialDraft.anchor?.headingText
              ? ` › ${initialDraft.anchor.headingText}`
              : ""}
          </span>
        </div>
      )}

      {/* Title */}
      <div className="space-y-1">
        <Input
          type="text"
          maxLength={300}
          placeholder="Tiêu đề gợi nhớ (ví dụ: Cấu hình Modbus VC FC.01=5)..."
          value={noteTitle}
          onChange={(e) => setNoteTitle(e.target.value)}
          className="text-xs font-medium"
        />
      </div>

      {/* Highlighted Quote / Excerpt */}
      <div className="space-y-1">
        <Textarea
          rows={2}
          maxLength={3000}
          placeholder={
            sourceType === "internal"
              ? "Đoạn trích trên trang (để nhảy thẳng & tô sáng đúng câu khi mở lại)..."
              : "Đoạn văn bản cần trích dẫn trên trang ngoài (tùy chọn — dùng để nhảy thẳng tới câu đó khi mở)..."
          }
          value={quote}
          onChange={(e) => setQuote(e.target.value)}
          className="min-h-14 resize-y border-dashed bg-muted/30 text-xs italic"
        />
      </div>

      {/* Personal Note Content */}
      <div className="space-y-1">
        <Textarea
          rows={3}
          autoFocus
          maxLength={8000}
          placeholder="Ghi chú cá nhân của bạn (lưu ý đấu dây, thông số thực tế, kinh nghiệm sửa lỗi...)"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="min-h-18 resize-y text-xs"
        />
        <div className="text-right text-[10px] text-muted-foreground/75">
          {content.length}/8000 ký tự
        </div>
      </div>

      {/* Tags & Color Picker */}
      <div
        className="flex flex-col gap-2.5 sm:flex-row sm:items-center
          sm:justify-between"
      >
        <div className="relative flex-1">
          <TagIcon
            className="pointer-events-none absolute top-1/2 left-2.5 size-3.5
              -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="text"
            placeholder="Thẻ: plc, wecon, servo..."
            value={tagsInput}
            onChange={(e) => setTagsInput(e.target.value)}
            className="h-8 pl-8 text-xs"
          />
        </div>

        <div className="flex items-center gap-1.5">
          {NOTE_COLORS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setColor(c.id)}
              title={c.label}
              className={`flex size-5 cursor-pointer items-center justify-center
              rounded-full transition-transform ${c.dotClass} ${
                color === c.id
                  ? `scale-110 ring-2 ring-foreground ring-offset-2
                    ring-offset-background`
                  : "opacity-65 hover:opacity-100"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center justify-end gap-2 pt-1">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onCancel}
          className="h-8 gap-1 text-xs"
        >
          <X className="size-3.5" />
          Hủy
        </Button>
        <Button type="submit" size="sm" className="h-8 gap-1.5 text-xs">
          <Check className="size-3.5" />
          {isEditing ? "Cập nhật ghi chú" : "Lưu vào Sổ tay"}
        </Button>
      </div>
    </form>
  );
}
