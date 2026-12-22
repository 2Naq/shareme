import { BASE_PATH } from "@/lib/base-path";
import { buildExternalJumpUrl } from "./anchor-locator";
import type { NoteColor, SharemeNote } from "./types";

export interface DbNoteRow {
  id: string;
  user_id: string;
  source_type: "internal" | "external";
  url: string;
  page_title: string;
  note_title: string;
  content: string;
  quote: string;
  anchor: Record<string, unknown>;
  tags: string[];
  color: string;
  is_pinned: boolean;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
}

export function rowToNote(row: DbNoteRow): SharemeNote {
  return {
    id: row.id,
    sourceType: row.source_type === "external" ? "external" : "internal",
    url: row.url,
    pageTitle: row.page_title || "",
    noteTitle: row.note_title || "",
    content: row.content || "",
    quote: row.quote || "",
    anchor: (row.anchor as SharemeNote["anchor"]) || {},
    tags: Array.isArray(row.tags) ? row.tags : [],
    color: (row.color as NoteColor) || "amber",
    isPinned: Boolean(row.is_pinned),
    deletedAt: row.deleted_at || null,
    createdAt: row.created_at || new Date().toISOString(),
    updatedAt: row.updated_at || new Date().toISOString(),
  };
}

export function noteToRow(note: SharemeNote, userId: string): DbNoteRow {
  return {
    id: note.id,
    user_id: userId,
    source_type: note.sourceType,
    url: note.url,
    page_title: note.pageTitle,
    note_title: note.noteTitle,
    content: note.content,
    quote: note.quote,
    anchor: (note.anchor || {}) as Record<string, unknown>,
    tags: note.tags || [],
    color: note.color || "amber",
    is_pinned: Boolean(note.isPinned),
    deleted_at: note.deletedAt,
    created_at: note.createdAt,
    updated_at: note.updatedAt,
  };
}

/**
 * Hợp nhất 2 chiều theo nguyên tắc Last-Write-Wins (`updatedAt`) có hỗ trợ tombstone `deletedAt`.
 */
export function mergeNotesLww(
  localAll: SharemeNote[],
  remoteAll: SharemeNote[],
): {
  merged: SharemeNote[];
  toPushRemote: SharemeNote[];
} {
  const byId = new Map<string, SharemeNote>();
  const remoteMap = new Map<string, SharemeNote>();

  for (const r of remoteAll) {
    remoteMap.set(r.id, r);
    byId.set(r.id, r);
  }

  const toPushRemote: SharemeNote[] = [];

  for (const loc of localAll) {
    const rem = remoteMap.get(loc.id);
    if (!rem) {
      byId.set(loc.id, loc);
      toPushRemote.push(loc);
      continue;
    }

    const locTime = Date.parse(loc.updatedAt) || 0;
    const remTime = Date.parse(rem.updatedAt) || 0;
    if (locTime > remTime) {
      byId.set(loc.id, loc);
      toPushRemote.push(loc);
    } else {
      byId.set(loc.id, rem);
    }
  }

  const merged = Array.from(byId.values()).sort(
    (a, b) => (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0),
  );

  return { merged, toPushRemote };
}

export function generateUuid(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export function formatNotesAsMarkdown(
  activeNotes: SharemeNote[],
  dateStr = new Date().toISOString().slice(0, 10),
): string {
  const lines: string[] = [`# Sổ tay Ghi chú ShareMe (${dateStr})`, ""];
  for (const n of activeNotes) {
    const title = n.noteTitle || n.pageTitle || n.url;
    const fullLink =
      n.sourceType === "external"
        ? buildExternalJumpUrl(n)
        : `https://2naq.github.io${BASE_PATH}${n.url}${n.anchor?.headingId ? `#${n.anchor.headingId}` : ""}`;
    lines.push(`## ${n.isPinned ? "[Đã ghim] " : ""}${title}`);
    lines.push(`- **Nguồn**: [${n.pageTitle || n.url}](${fullLink})`);
    if (n.tags.length > 0) {
      lines.push(`- **Thẻ**: ${n.tags.map((t) => `\`#${t}\``).join(" ")}`);
    }
    if (n.quote) {
      lines.push("", `> ${n.quote.replace(/\n/g, "\n> ")}`);
    }
    if (n.content) {
      lines.push("", n.content);
    }
    lines.push("", "---", "");
  }
  return lines.join("\n");
}

export function parseImportedNotesJson(rawJson: string): SharemeNote[] {
  const parsed = JSON.parse(rawJson);
  if (!Array.isArray(parsed)) {
    throw new Error("Định dạng file JSON không hợp lệ.");
  }
  return parsed
    .filter((item) => item && typeof item === "object" && item.url)
    .map((item) => ({
      id: item.id || generateUuid(),
      sourceType: item.sourceType === "external" ? "external" : "internal",
      url: String(item.url),
      pageTitle: String(item.pageTitle || ""),
      noteTitle: String(item.noteTitle || ""),
      content: String(item.content || ""),
      quote: String(item.quote || ""),
      anchor: item.anchor || {},
      tags: Array.isArray(item.tags) ? item.tags.map(String) : [],
      color: (item.color as NoteColor) || "amber",
      isPinned: Boolean(item.isPinned),
      deletedAt: item.deletedAt || null,
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: item.updatedAt || new Date().toISOString(),
    }));
}
