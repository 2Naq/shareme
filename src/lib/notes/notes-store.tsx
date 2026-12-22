"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { toast } from "sonner";
import { BASE_PATH } from "@/lib/base-path";
import type { NoteDraftInput, SharemeNote, SyncState } from "./types";
import {
  buildExternalJumpUrl,
  normalizeInternalNoteUrl,
  scrollToAndHighlightNote,
} from "./anchor-locator";
import {
  type DbNoteRow,
  formatNotesAsMarkdown,
  generateUuid,
  mergeNotesLww,
  noteToRow,
  parseImportedNotesJson,
  rowToNote,
} from "./notes-sync-utils";
import {
  getSupabaseBrowserClient,
  hasEnvSupabaseConfig,
} from "./supabase-client";

export { mergeNotesLww } from "./notes-sync-utils";

const LOCAL_STORAGE_KEY = "shareme:notes:v1";

interface NotesContextValue {
  /** Danh sách ghi chú đang hoạt động (đã lọc bỏ `deletedAt !== null`) */
  notes: SharemeNote[];
  /** Ghi chú thuộc đúng trang hiện tại trên ShareMe */
  currentPageNotes: SharemeNote[];
  currentInternalUrl: string;
  /** Trạng thái mở ngăn Sổ tay Ghi chú */
  isDrawerOpen: boolean;
  setIsDrawerOpen: (open: boolean) => void;
  /** Bản nháp đang mở trong Form (khi bấm từ Selection Popover, Bookmarklet hoặc Sửa) */
  activeDraft: NoteDraftInput | null;
  openDrawerWithDraft: (draft?: NoteDraftInput | null) => void;
  closeDraft: () => void;
  /** CRUD Local-First + Tự động đẩy Cloud */
  saveNote: (draft: NoteDraftInput) => SharemeNote;
  deleteNote: (id: string) => void;
  togglePinNote: (id: string) => void;
  jumpToNote: (note: SharemeNote) => void;
  /** Xuất / Nhập dữ liệu */
  exportJson: () => void;
  exportMarkdown: () => void;
  importJsonText: (rawJson: string) => number;
  /** Auth & Cloud Sync */
  isCloudConfigured: boolean;
  user: User | null;
  syncState: SyncState;
  lastSyncedAt: string | null;
  syncError: string | null;
  signInWithOAuth: (provider: "github" | "google") => Promise<void>;
  signInWithMagicLink: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
}

const NotesContext = createContext<NotesContextValue | null>(null);

export function NotesProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname() || "/";
  const router = useRouter();

  const [allRecords, setAllRecords] = useState<SharemeNote[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [activeDraft, setActiveDraft] = useState<NoteDraftInput | null>(null);

  const isCloudConfigured = hasEnvSupabaseConfig();
  const [user, setUser] = useState<User | null>(null);
  const [syncState, setSyncState] = useState<SyncState>("idle");
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);

  const allRecordsRef = useRef<SharemeNote[]>([]);
  allRecordsRef.current = allRecords;

  const userRef = useRef<User | null>(null);
  userRef.current = user;

  const pendingJumpNoteRef = useRef<SharemeNote | null>(null);
  const syncTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentInternalUrl = useMemo(() => {
    if (typeof window === "undefined")
      return normalizeInternalNoteUrl(pathname);
    return normalizeInternalNoteUrl(
      `${pathname}${window.location.search || ""}`,
    );
  }, [pathname]);

  // 1. Khởi tạo từ localStorage + đồng bộ đa tab trình duyệt
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setAllRecords(parsed);
        }
      }
    } catch {
      // ignore corrupted storage
    }
    setHydrated(true);

    const onStorage = (e: StorageEvent) => {
      if (e.key === LOCAL_STORAGE_KEY && e.newValue) {
        try {
          const parsed = JSON.parse(e.newValue);
          if (Array.isArray(parsed)) setAllRecords(parsed);
        } catch {
          // ignore
        }
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persistRecords = useCallback((next: SharemeNote[]) => {
    setAllRecords(next);
    allRecordsRef.current = next;
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // storage quota full
      }
    }
  }, []);

  // 2. Đồng bộ 2 chiều với Cloud
  const syncNow = useCallback(async () => {
    const client = getSupabaseBrowserClient();
    if (!client) return;
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      setSyncState("offline");
      return;
    }

    const {
      data: { session },
    } = await client.auth.getSession();
    if (!session?.user) return;

    setSyncState("syncing");
    setSyncError(null);

    try {
      const { data: rows, error } = await client
        .from("shareme_notes")
        .select("*")
        .eq("user_id", session.user.id);

      if (error) throw error;

      const remoteNotes = ((rows || []) as DbNoteRow[]).map(rowToNote);
      const { merged, toPushRemote } = mergeNotesLww(
        allRecordsRef.current,
        remoteNotes,
      );

      if (toPushRemote.length > 0) {
        const payload = toPushRemote.map((n) => noteToRow(n, session.user.id));
        const { error: upsertErr } = await client
          .from("shareme_notes")
          .upsert(payload, { onConflict: "id" });
        if (upsertErr) throw upsertErr;
      }

      persistRecords(merged);
      setLastSyncedAt(new Date().toISOString());
      setSyncState("synced");
    } catch (err: unknown) {
      setSyncState("error");
      const msg = err instanceof Error ? err.message : "";
      setSyncError(
        msg ||
          "Chưa thể đồng bộ lúc này. Ghi chú vẫn được giữ an toàn trên máy.",
      );
    }
  }, [persistRecords]);

  const scheduleCloudSync = useCallback(() => {
    // Khi chưa đăng nhập, dữ liệu đã được lưu an toàn trong localStorage — không gọi mạng
    if (!userRef.current || !getSupabaseBrowserClient()) return;
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(() => {
      syncNow();
    }, 650);
  }, [syncNow]);

  // 3. Lắng nghe phiên đăng nhập & tự động đồng bộ
  useEffect(() => {
    if (!hydrated) return;
    const client = getSupabaseBrowserClient();
    if (!client) {
      setUser(null);
      return;
    }

    client.auth.getSession().then(({ data }) => {
      const currentUser = data.session?.user || null;
      setUser(currentUser);
      if (currentUser) {
        syncNow();
      }
    });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user || null;
      setUser(nextUser);
      if (nextUser) {
        syncNow();
      } else {
        setSyncState("idle");
      }
    });

    const onOnline = () => {
      syncNow();
    };
    window.addEventListener("online", onOnline);

    return () => {
      subscription.unsubscribe();
      window.removeEventListener("online", onOnline);
    };
  }, [hydrated, syncNow]);

  // 4. Bắt tham số `?quicknote=1` từ Bookmarklet trang ngoài & thực thi pending jump khi chuyển route
  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    if (params.get("quicknote") === "1") {
      const extUrl = params.get("url") || "";
      const extTitle = params.get("title") || "";
      const extQuote = params.get("quote") || "";

      const isSameSite =
        extUrl.startsWith(window.location.origin + BASE_PATH) ||
        extUrl.startsWith("/");

      setActiveDraft({
        sourceType: isSameSite ? "internal" : "external",
        url: isSameSite ? normalizeInternalNoteUrl(extUrl) : extUrl,
        pageTitle: extTitle,
        noteTitle: extTitle,
        quote: extQuote,
        tags: isSameSite ? [] : ["web-clip"],
        color: "blue",
      });
      setIsDrawerOpen(true);

      params.delete("quicknote");
      params.delete("url");
      params.delete("title");
      params.delete("quote");
      const cleanQs = params.toString();
      const nextHref = cleanQs
        ? `${window.location.pathname}?${cleanQs}`
        : window.location.pathname;
      window.history.replaceState(null, "", nextHref);
    }

    if (pendingJumpNoteRef.current) {
      const targetNote = pendingJumpNoteRef.current;
      const targetPathOnly = targetNote.url.split("?")[0];
      if (normalizeInternalNoteUrl(pathname) === targetPathOnly) {
        pendingJumpNoteRef.current = null;
        const timer = setTimeout(() => {
          scrollToAndHighlightNote(targetNote);
        }, 280);
        return () => clearTimeout(timer);
      }
    }
  }, [hydrated, pathname]);

  // 5. CRUD Operations
  const saveNote = useCallback(
    (draft: NoteDraftInput): SharemeNote => {
      const nowIso = new Date().toISOString();
      const cleanTags = Array.from(
        new Set(
          (draft.tags || [])
            .map((t) => t.trim().replace(/^#/, ""))
            .filter(Boolean),
        ),
      );

      const normalizedUrl =
        draft.sourceType === "internal"
          ? normalizeInternalNoteUrl(draft.url || currentInternalUrl)
          : (draft.url || "").trim();

      const existing = draft.id
        ? allRecordsRef.current.find((n) => n.id === draft.id)
        : undefined;

      const saved: SharemeNote = {
        id: existing?.id || draft.id || generateUuid(),
        sourceType: draft.sourceType,
        url: normalizedUrl,
        pageTitle:
          (draft.pageTitle ?? existing?.pageTitle ?? "").trim() ||
          (typeof document !== "undefined" ? document.title : ""),
        noteTitle: (draft.noteTitle ?? existing?.noteTitle ?? "").trim(),
        content: (draft.content ?? existing?.content ?? "").trim(),
        quote: (draft.quote ?? existing?.quote ?? "").trim(),
        anchor: draft.anchor ?? existing?.anchor ?? {},
        tags: cleanTags,
        color: draft.color || existing?.color || "amber",
        isPinned: draft.isPinned ?? existing?.isPinned ?? false,
        deletedAt: null,
        createdAt: existing?.createdAt || nowIso,
        updatedAt: nowIso,
      };

      const others = allRecordsRef.current.filter((n) => n.id !== saved.id);
      persistRecords([saved, ...others]);
      scheduleCloudSync();
      return saved;
    },
    [currentInternalUrl, persistRecords, scheduleCloudSync],
  );

  const deleteNote = useCallback(
    (id: string) => {
      const nowIso = new Date().toISOString();
      const next = allRecordsRef.current.map((n) =>
        n.id === id ? { ...n, deletedAt: nowIso, updatedAt: nowIso } : n,
      );
      persistRecords(next);
      scheduleCloudSync();
      toast.success("Đã xóa ghi chú");
    },
    [persistRecords, scheduleCloudSync],
  );

  const togglePinNote = useCallback(
    (id: string) => {
      const nowIso = new Date().toISOString();
      const next = allRecordsRef.current.map((n) =>
        n.id === id ? { ...n, isPinned: !n.isPinned, updatedAt: nowIso } : n,
      );
      persistRecords(next);
      scheduleCloudSync();
    },
    [persistRecords, scheduleCloudSync],
  );

  const jumpToNote = useCallback(
    (note: SharemeNote) => {
      if (note.sourceType === "external") {
        const extTarget = buildExternalJumpUrl(note);
        window.open(extTarget, "_blank", "noopener,noreferrer");
        return;
      }

      const targetUrl = normalizeInternalNoteUrl(note.url);
      const targetPathOnly = targetUrl.split("?")[0];
      const currentPathOnly = normalizeInternalNoteUrl(pathname).split("?")[0];

      setIsDrawerOpen(false);

      if (targetPathOnly === currentPathOnly) {
        setTimeout(() => {
          const ok = scrollToAndHighlightNote(note);
          if (!ok) {
            toast.info(
              "Đã mở trang của ghi chú (không tìm thấy đoạn trích khớp chính xác).",
            );
          }
        }, 120);
      } else {
        pendingJumpNoteRef.current = note;
        router.push(targetUrl);
      }
    },
    [pathname, router],
  );

  const openDrawerWithDraft = useCallback((draft?: NoteDraftInput | null) => {
    setActiveDraft(draft ?? null);
    setIsDrawerOpen(true);
  }, []);

  const closeDraft = useCallback(() => {
    setActiveDraft(null);
  }, []);

  // 6. Export / Import
  const activeNotes = useMemo(() => {
    return allRecords
      .filter((n) => !n.deletedAt)
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0);
      });
  }, [allRecords]);

  const currentPageNotes = useMemo(() => {
    const curPath = currentInternalUrl.split("?")[0];
    return activeNotes.filter(
      (n) => n.sourceType === "internal" && n.url.split("?")[0] === curPath,
    );
  }, [activeNotes, currentInternalUrl]);

  const exportJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(activeNotes, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `shareme-notes-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  }, [activeNotes]);

  const exportMarkdown = useCallback(() => {
    const md = formatNotesAsMarkdown(activeNotes);
    const blob = new Blob([md], {
      type: "text/markdown;charset=utf-8",
    });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `shareme-notes-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    URL.revokeObjectURL(a.href);
  }, [activeNotes]);

  const importJsonText = useCallback(
    (rawJson: string): number => {
      const validIncoming = parseImportedNotesJson(rawJson);
      const { merged } = mergeNotesLww(allRecordsRef.current, validIncoming);
      persistRecords(merged);
      scheduleCloudSync();
      return validIncoming.length;
    },
    [persistRecords, scheduleCloudSync],
  );

  // 7. Auth Actions
  const signInWithOAuth = useCallback(async (provider: "github" | "google") => {
    const client = getSupabaseBrowserClient();
    if (!client) {
      toast.error("Tính năng đồng bộ tài khoản chưa được kích hoạt.");
      return;
    }
    const label = provider === "github" ? "GitHub" : "Google";
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await client.auth.signInWithOAuth({
      provider,
      options: { redirectTo },
    });
    if (error) {
      if (/not enabled|unsupported provider/i.test(error.message)) {
        toast.error(
          `Đăng nhập qua ${label} đang chờ cấu hình OAuth App. Bạn có thể đăng nhập ngay bằng Email bên dưới.`,
        );
      } else {
        toast.error(`Không thể đăng nhập bằng ${label}: ${error.message}`);
      }
    }
  }, []);

  const signInWithMagicLink = useCallback(async (email: string) => {
    const client = getSupabaseBrowserClient();
    if (!client) {
      toast.error("Tính năng đồng bộ tài khoản chưa được kích hoạt.");
      return;
    }
    const redirectTo = `${window.location.origin}${window.location.pathname}`;
    const { error } = await client.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: redirectTo },
    });
    if (error) {
      toast.error(`Không gửi được liên kết đăng nhập: ${error.message}`);
      return;
    }
    toast.success(
      "Đã gửi liên kết đăng nhập! Hãy kiểm tra hộp thư email của bạn.",
    );
  }, []);

  const signOut = useCallback(async () => {
    const client = getSupabaseBrowserClient();
    if (client) {
      await client.auth.signOut();
    }
    setUser(null);
    setSyncState("idle");
    toast.success(
      "Đã đăng xuất tài khoản (ghi chú trên thiết bị này vẫn được giữ nguyên).",
    );
  }, []);

  const value = useMemo<NotesContextValue>(
    () => ({
      notes: activeNotes,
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
      exportJson,
      exportMarkdown,
      importJsonText,
      isCloudConfigured,
      user,
      syncState,
      lastSyncedAt,
      syncError,
      signInWithOAuth,
      signInWithMagicLink,
      signOut,
      syncNow,
    }),
    [
      activeNotes,
      currentPageNotes,
      currentInternalUrl,
      isDrawerOpen,
      activeDraft,
      openDrawerWithDraft,
      closeDraft,
      saveNote,
      deleteNote,
      togglePinNote,
      jumpToNote,
      exportJson,
      exportMarkdown,
      importJsonText,
      isCloudConfigured,
      user,
      syncState,
      lastSyncedAt,
      syncError,
      signInWithOAuth,
      signInWithMagicLink,
      signOut,
      syncNow,
    ],
  );

  return (
    <NotesContext.Provider value={value}>{children}</NotesContext.Provider>
  );
}

export function useNotes() {
  const ctx = useContext(NotesContext);
  if (!ctx) {
    throw new Error("useNotes must be used inside <NotesProvider>");
  }
  return ctx;
}
