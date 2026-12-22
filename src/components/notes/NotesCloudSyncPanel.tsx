"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import {
  Bookmark,
  Check,
  CheckCircle2,
  Download,
  FileText,
  HardDrive,
  Loader2,
  LogOut,
  Mail,
  Pencil,
  RefreshCw,
  ShieldCheck,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNotes } from "@/lib/notes/notes-store";
import { buildSharemeBookmarkletHref } from "@/lib/notes/anchor-locator";

export function GitHubIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.91c.58.11.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.76 2.7 1.25 3.36.96.1-.75.4-1.25.73-1.54-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.18-3.09-.12-.29-.51-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.18 1.83 1.18 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.27-4.74 3.27-8.1Z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.1a6.6 6.6 0 0 1 0-4.2V7.06H2.18a11 11 0 0 0 0 9.88l3.66-2.84Z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1A11 11 0 0 0 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52Z"
      />
    </svg>
  );
}

export function NotesCloudSyncPanel() {
  const {
    notes,
    isCloudConfigured,
    setIsDrawerOpen,
    user,
    profile,
    syncState,
    lastSyncedAt,
    syncError,
    signInWithOAuth,
    signInWithMagicLink,
    signOut,
    syncNow,
    updateOwnDisplayName,
    exportJson,
    exportMarkdown,
    importJsonText,
  } = useNotes();

  const [email, setEmail] = useState("");
  const [sendingEmail, setSendingEmail] = useState(false);

  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState("");
  const [savingName, setSavingName] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const bookmarkletRef = useRef<HTMLAnchorElement | null>(null);

  React.useEffect(() => {
    if (bookmarkletRef.current) {
      bookmarkletRef.current.setAttribute(
        "href",
        buildSharemeBookmarkletHref(),
      );
    }
  }, []);

  const handleEmailSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSendingEmail(true);
    try {
      await signInWithMagicLink(email);
      setEmail("");
    } finally {
      setSendingEmail(false);
    }
  };

  const handleStartEditName = () => {
    setDraftName(
      profile?.displayName ||
        user?.user_metadata?.full_name ||
        user?.email?.split("@")[0] ||
        "",
    );
    setEditingName(true);
  };

  const handleSaveName = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingName(true);
    try {
      const ok = await updateOwnDisplayName(draftName);
      if (ok) setEditingName(false);
    } finally {
      setSavingName(false);
    }
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const count = importJsonText(text);
      toast.success(`Đã khôi phục thành công ${count} ghi chú!`);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      toast.error(msg || "Không thể đọc tệp sao lưu.");
    } finally {
      e.target.value = "";
    }
  };

  const noteLimit = profile?.noteLimit ?? 300;
  const usagePct =
    noteLimit > 0
      ? Math.min(100, Math.round((notes.length / noteLimit) * 100))
      : 100;

  return (
    <div
      className="space-y-3.5 rounded-2xl border border-border/80 bg-muted/25
        p-3.5 text-xs"
    >
      {/* 1. Đồng bộ tài khoản đa thiết bị */}
      {isCloudConfigured && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-foreground">
              Đồng bộ giữa các thiết bị
            </span>
            {profile?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setIsDrawerOpen(false)}
                className="inline-flex items-center gap-1 rounded-full border
                  border-primary/30 bg-primary/10 px-2.5 py-0.5 text-[11px]
                  font-semibold text-primary no-underline transition-colors
                  hover:bg-primary/20"
              >
                <ShieldCheck className="size-3 shrink-0" />
                <span>Quản trị hệ thống</span>
              </Link>
            )}
          </div>

          {user ? (
            <div
              className="space-y-2.5 rounded-xl border border-emerald-500/25
                bg-emerald-500/5 p-2.5"
            >
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex min-w-0 flex-1 items-start gap-2">
                  <CheckCircle2
                    className="mt-0.5 size-4 shrink-0 text-emerald-500"
                  />
                  <div className="min-w-0 flex-1">
                    {editingName ? (
                      <form
                        onSubmit={handleSaveName}
                        className="flex items-center gap-1"
                      >
                        <Input
                          type="text"
                          maxLength={120}
                          autoFocus
                          value={draftName}
                          onChange={(e) => setDraftName(e.target.value)}
                          className="h-7 text-xs"
                        />
                        <Button
                          type="submit"
                          size="sm"
                          disabled={savingName}
                          className="h-7 px-2"
                        >
                          <Check className="size-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingName(false)}
                          className="h-7 px-1.5"
                        >
                          <X className="size-3" />
                        </Button>
                      </form>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <span className="truncate font-semibold text-foreground">
                          {profile?.displayName ||
                            user.email ||
                            "Tài khoản đã kết nối"}
                        </span>
                        <button
                          type="button"
                          onClick={handleStartEditName}
                          className="cursor-pointer rounded p-0.5
                            text-muted-foreground hover:bg-muted
                            hover:text-foreground"
                          title="Đổi tên hiển thị"
                        >
                          <Pencil className="size-3" />
                        </button>
                      </div>
                    )}
                    {profile?.displayName && user.email && (
                      <div
                        className="truncate text-[11px] text-muted-foreground"
                      >
                        {user.email}
                      </div>
                    )}
                    <div className="mt-0.5 text-[11px] text-muted-foreground">
                      {syncState === "syncing"
                        ? "Đang đồng bộ ghi chú..."
                        : syncState === "error"
                          ? "Tạm thời chưa đồng bộ được"
                          : lastSyncedAt
                            ? `Cập nhật lúc ${new Date(lastSyncedAt).toLocaleTimeString("vi-VN")}`
                            : "Tự động đồng bộ khi có thay đổi"}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={syncState === "syncing"}
                    onClick={() => syncNow()}
                    className="h-7 gap-1 px-2 text-[11px]"
                    title="Làm mới đồng bộ ngay"
                  >
                    {syncState === "syncing" ? (
                      <Loader2 className="size-3 animate-spin" />
                    ) : (
                      <RefreshCw className="size-3" />
                    )}
                    <span>Làm mới</span>
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => signOut()}
                    className="h-7 px-2 text-[11px] text-muted-foreground
                      hover:text-destructive"
                    title="Đăng xuất tài khoản"
                  >
                    <LogOut className="size-3.5" />
                  </Button>
                </div>
              </div>

              {/* Thanh hạn mức ghi chú của tài khoản */}
              <div className="space-y-1 border-t border-border/50 pt-2">
                <div
                  className="flex items-center justify-between text-[11px]
                    text-muted-foreground"
                >
                  <span>Hạn mức ghi chú đồng bộ</span>
                  <span className="font-mono font-medium text-foreground">
                    {notes.length} / {noteLimit}
                  </span>
                </div>
                <div
                  className="h-1.5 w-full overflow-hidden rounded-full bg-muted"
                >
                  <div
                    style={{ width: `${usagePct}%` }}
                    className={`h-full rounded-full transition-all ${
                      usagePct >= 90
                        ? "bg-destructive"
                        : usagePct >= 75
                          ? "bg-amber-500"
                          : "bg-emerald-500"
                      }`}
                  />
                </div>
              </div>

              {syncError && (
                <p
                  className="rounded-lg bg-destructive/10 px-2 py-1 text-[11px]
                    text-destructive"
                >
                  {syncError}
                </p>
              )}
            </div>
          ) : (
            <div
              className="space-y-2.5 rounded-xl border border-border
                bg-background p-3"
            >
              <div
                className="flex items-start gap-2 rounded-lg bg-muted/60 px-2.5
                  py-2 text-[11px] leading-relaxed text-muted-foreground"
              >
                <HardDrive
                  className="mt-0.5 size-3.5 shrink-0 text-foreground/75"
                />
                <span>
                  <strong className="font-semibold text-foreground">
                    Ghi chú luôn được lưu sẵn trên thiết bị này.
                  </strong>{" "}
                  Đăng nhập khi bạn muốn xem lại trên điện thoại hoặc máy tính
                  khác.
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => signInWithOAuth("github")}
                  className="h-8 gap-1.5 text-xs font-medium"
                >
                  <GitHubIcon className="size-3.5 shrink-0" />
                  <span>GitHub</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => signInWithOAuth("google")}
                  className="h-8 gap-1.5 text-xs font-medium"
                >
                  <GoogleIcon className="size-3.5 shrink-0" />
                  <span>Google</span>
                </Button>
              </div>

              <form onSubmit={handleEmailSignIn} className="flex gap-1.5">
                <Input
                  type="email"
                  placeholder="Hoặc nhập email nhận link đăng nhập..."
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-8 text-xs"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={sendingEmail}
                  className="h-8 shrink-0 gap-1 px-2.5 text-xs"
                >
                  {sendingEmail ? (
                    <Loader2 className="size-3.5 animate-spin" />
                  ) : (
                    <Mail className="size-3.5" />
                  )}
                  <span>Gửi link</span>
                </Button>
              </form>

              <p
                className="text-[11px] leading-relaxed text-muted-foreground/85"
              >
                Khi đăng nhập đồng bộ (hạn mức mặc định 300 ghi chú/tài khoản),
                bạn cam kết tuân thủ{" "}
                <Link
                  href="/terms"
                  className="font-medium text-foreground underline
                    underline-offset-2 hover:text-primary"
                >
                  Điều khoản sử dụng &amp; Quy định nội dung
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      )}

      {/* 2. Lưu nhanh từ trang web bất kỳ */}
      <div
        className={`space-y-1.5
          ${isCloudConfigured ? "border-t border-border/60 pt-3" : ""}`}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-semibold text-foreground">
            Lưu nhanh từ trang web khác
          </span>
          <a
            ref={bookmarkletRef}
            href="#bookmarklet"
            onClick={(e) => {
              e.preventDefault();
              toast.info(
                "Hãy kéo và thả nút này lên thanh Dấu trang (Bookmarks Bar) của trình duyệt.",
              );
            }}
            className="inline-flex shrink-0 cursor-grab items-center gap-1.5
              rounded-full border border-primary/30 bg-primary/10 px-2.5 py-1
              text-[11px] font-semibold text-primary no-underline
              transition-colors hover:bg-primary/20"
            title="Kéo nút này thả lên thanh Dấu trang (Ctrl+Shift+B) của trình duyệt"
          >
            <Bookmark className="size-3 shrink-0" />
            <span>Lưu vào ShareMe</span>
          </a>
        </div>
        <p className="text-[11px] leading-relaxed text-muted-foreground">
          Kéo nút <strong>Lưu vào ShareMe</strong> thả lên thanh dấu trang trình
          duyệt. Khi đọc trang web bất kỳ, bôi đen đoạn cần nhớ rồi bấm nút này
          để lưu về Sổ tay.
        </p>
      </div>

      {/* 3. Sao lưu & Khôi phục tệp */}
      <div className="space-y-2 border-t border-border/60 pt-3">
        <div className="font-semibold text-foreground">
          Sao lưu &amp; khôi phục thủ công
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportJson}
            className="h-7 gap-1 px-2.5 text-[11px]"
          >
            <Download className="size-3" />
            <span>Tải bản sao lưu</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={exportMarkdown}
            className="h-7 gap-1 px-2.5 text-[11px]"
          >
            <FileText className="size-3" />
            <span>Xuất Markdown</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            className="h-7 gap-1 px-2.5 text-[11px]"
          >
            <Upload className="size-3" />
            <span>Khôi phục từ file</span>
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </div>
    </div>
  );
}
