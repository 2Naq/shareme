"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Ban,
  Database,
  FileStack,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Pencil,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useNotes } from "@/lib/notes/notes-store";
import { getSupabaseBrowserClient } from "@/lib/notes/supabase-client";
import { GitHubIcon, GoogleIcon } from "@/components/notes/NotesCloudSyncPanel";
import type { AdminAccountRow, AdminDashboardSummary } from "@/lib/notes/types";
import { AdminAccountEditDialog } from "./AdminAccountEditDialog";

type AccountFilter = "all" | "near-limit" | "suspended" | "admin";

function formatBytes(bytes: number): string {
  if (!bytes || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function AdminDashboardClient() {
  const {
    isCloudConfigured,
    isAuthReady,
    user,
    profile,
    refreshProfile,
    signInWithOAuth,
    signInWithMagicLink,
    signOut,
  } = useNotes();

  const [loginEmail, setLoginEmail] = useState("");
  const [sendingLink, setSendingLink] = useState(false);

  const [loadingData, setLoadingData] = useState(false);
  const [serverDeniedMsg, setServerDeniedMsg] = useState<string | null>(null);
  const [summary, setSummary] = useState<AdminDashboardSummary | null>(null);
  const [accounts, setAccounts] = useState<AdminAccountRow[]>([]);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterMode, setFilterMode] = useState<AccountFilter>("all");
  const [editingAccount, setEditingAccount] = useState<AdminAccountRow | null>(
    null,
  );

  const fetchAdminData = useCallback(async () => {
    const client = getSupabaseBrowserClient();
    if (!client || !user) return;

    setLoadingData(true);
    setServerDeniedMsg(null);
    try {
      const { data, error } = await client.rpc("admin_list_accounts", {
        p_search: "",
      });

      if (error) {
        setServerDeniedMsg(
          error.message || "Tài khoản không có quyền truy cập trang Quản trị.",
        );
        setAccounts([]);
        setSummary(null);
        return;
      }

      const payload = data as {
        summary: AdminDashboardSummary;
        accounts: AdminAccountRow[];
      };
      setSummary(payload.summary);
      setAccounts(Array.isArray(payload.accounts) ? payload.accounts : []);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      setServerDeniedMsg(msg || "Không thể tải dữ liệu quản trị.");
    } finally {
      setLoadingData(false);
    }
  }, [user]);

  useEffect(() => {
    if (isAuthReady && user) {
      fetchAdminData();
    }
  }, [isAuthReady, user, fetchAdminData]);

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginEmail.trim()) return;
    setSendingLink(true);
    try {
      await signInWithMagicLink(loginEmail);
      setLoginEmail("");
    } finally {
      setSendingLink(false);
    }
  };

  const filteredAccounts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (filterMode === "suspended" && !acc.is_suspended) return false;
      if (filterMode === "admin" && acc.role !== "admin") return false;
      if (filterMode === "near-limit") {
        const ratio =
          acc.note_limit > 0 ? acc.active_notes_count / acc.note_limit : 1;
        if (ratio < 0.75) return false;
      }

      if (!q) return true;
      return (
        acc.email.toLowerCase().includes(q) ||
        acc.display_name.toLowerCase().includes(q) ||
        acc.provider.toLowerCase().includes(q)
      );
    });
  }, [accounts, searchQuery, filterMode]);

  // 0. Môi trường chưa bật kết nối
  if (!isCloudConfigured) {
    return (
      <main className="mx-auto max-w-lg px-4 py-20 text-center">
        <div className="rounded-2xl border border-border bg-card p-8 shadow-xs">
          <Lock className="mx-auto mb-3 size-8 text-muted-foreground" />
          <h1 className="text-lg font-bold text-foreground">
            Chưa cấu hình kết nối máy chủ
          </h1>
          <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
            Trang quản trị chỉ hoạt động khi biến môi trường kết nối cơ sở dữ
            liệu đã được khai báo.
          </p>
        </div>
      </main>
    );
  }

  // 1. Đang kiểm tra phiên đăng nhập
  if (!isAuthReady) {
    return (
      <main
        className="mx-auto flex max-w-lg items-center justify-center px-4 py-24"
      >
        <div className="flex items-center gap-2.5 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin text-primary" />
          <span>Đang xác thực quyền Quản trị viên...</span>
        </div>
      </main>
    );
  }

  // 2. Chưa đăng nhập -> Cổng xác thực Admin
  if (!user) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <div
          className="space-y-5 rounded-2xl border border-border bg-card p-6
            shadow-sm sm:p-8"
        >
          <div className="space-y-1.5 text-center">
            <div
              className="_bg-green-600 mx-auto mb-2 flex size-11 items-center
                justify-center rounded-full border border-green-500 text-primary
                dark:bg-green-100"
            >
              <ShieldCheck className="size-5 text-green-500 dark:text-green-700" />
            </div>
            <h1 className="text-lg font-bold text-foreground">
              SysAdmin Portal
            </h1>
            <p className="text-xs leading-relaxed text-muted-foreground">
              welcome back!
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={() => signInWithOAuth("github")}
              className="h-9 gap-2 text-xs font-semibold"
            >
              <GitHubIcon className="size-4 shrink-0" />
              <span>GitHub</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => signInWithOAuth("google")}
              className="h-9 gap-2 text-xs font-semibold"
            >
              <GoogleIcon className="size-4 shrink-0" />
              <span>Google</span>
            </Button>
          </div>

          <form onSubmit={handleEmailLogin} className="flex gap-2">
            <Input
              type="email"
              required
              placeholder="Enter Admin Email..."
              value={loginEmail}
              onChange={(e) => setLoginEmail(e.target.value)}
              className="h-9 text-xs"
            />
            <Button
              type="submit"
              disabled={sendingLink}
              className="h-9 shrink-0 gap-1.5 px-3 text-xs"
            >
              {sendingLink ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Mail className="size-3.5" />
              )}
              <span>Submit</span>
            </Button>
          </form>
        </div>
      </main>
    );
  }

  // 3. Đã đăng nhập nhưng KHÔNG phải Admin (chặn cả ở UI lẫn Postgres RPC 42501)
  if ((profile && profile.role !== "admin") || serverDeniedMsg) {
    return (
      <main className="mx-auto max-w-md px-4 py-16">
        <div
          className="space-y-4 rounded-2xl border border-destructive/30 bg-card
            p-6 text-center shadow-sm sm:p-8"
        >
          <div
            className="mx-auto flex size-11 items-center justify-center
              rounded-full bg-destructive/10 text-destructive"
          >
            <ShieldAlert className="size-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-bold text-foreground">
              403 — Truy cập bị từ chối
            </h1>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Tài khoản đang đăng nhập{" "}
              <strong className="text-foreground">{user.email}</strong> không có
              quyền Quản trị viên. VUi lòng thử lại!
            </p>
          </div>

          <div className="flex items-center justify-center gap-2 pt-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => signOut()}
              className="h-8 gap-1.5 text-xs"
            >
              <LogOut className="size-3.5" />
              <span>Đăng xuất để đổi tài khoản Admin</span>
            </Button>
          </div>
        </div>
      </main>
    );
  }

  const dbQuotaBytes = 500 * 1024 * 1024; // 500 MB Free Tier
  const usedBytes = summary?.total_storage_bytes ?? 0;

  // 4. Giao diện Bảng điều khiển Quản trị viên (Verified Admin)
  return (
    <main className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div
        className="flex flex-col justify-between gap-4 rounded-2xl border
          border-border bg-card p-5 shadow-xs sm:flex-row sm:items-center"
      >
        <div className="space-y-1">
          <div
            className="inline-flex items-center gap-1.5 rounded-full
              bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-semibold
              text-emerald-600 dark:text-emerald-400"
          >
            <ShieldCheck className="size-3.5" />
            <span>Phiên Quản trị viên đã xác thực tầng Database</span>
          </div>
          <h1
            className="text-xl font-bold tracking-tight text-foreground
              sm:text-2xl"
          >
            Quản Trị Tài Khoản &amp; Hạn Mức Sổ Tay
          </h1>
          <p className="text-xs text-muted-foreground">
            Quản trị viên: <strong>{user.email}</strong> · Điều chỉnh giới hạn
            ghi chú (mặc định 300), đổi tên người dùng và khóa tài khoản vi
            phạm.
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={loadingData}
            onClick={() => {
              fetchAdminData();
              refreshProfile();
              toast.success("Đã làm mới dữ liệu hệ thống!");
            }}
            className="h-8 gap-1.5 text-xs"
          >
            {loadingData ? (
              <Loader2 className="size-3.5 animate-spin" />
            ) : (
              <RefreshCw className="size-3.5" />
            )}
            <span>Làm mới</span>
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => signOut()}
            className="h-8 gap-1.5 text-xs text-muted-foreground
              hover:text-destructive"
          >
            <LogOut className="size-3.5" />
            <span>Đăng xuất</span>
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div
            className="flex items-center justify-between text-xs
              text-muted-foreground"
          >
            <span>Tổng tài khoản</span>
            <Users className="size-4 text-primary" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-foreground">
            {summary?.total_users ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            {summary?.admin_users ?? 0} Quản trị viên
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div
            className="flex items-center justify-between text-xs
              text-muted-foreground"
          >
            <span>Tài khoản đang khóa</span>
            <Ban className="size-4 text-destructive" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-foreground">
            {summary?.suspended_users ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            Đã chặn quyền đồng bộ
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div
            className="flex items-center justify-between text-xs
              text-muted-foreground"
          >
            <span>Tổng ghi chú toàn hệ thống</span>
            <FileStack className="size-4 text-amber-500" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-foreground">
            {summary?.total_active_notes ?? 0}
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            Hạn mức mặc định: 300 / tài khoản
          </div>
        </div>

        <div className="rounded-2xl border border-border bg-card p-4 shadow-xs">
          <div
            className="flex items-center justify-between text-xs
              text-muted-foreground"
          >
            <span>Dung lượng ghi chú</span>
            <Database className="size-4 text-emerald-500" />
          </div>
          <div className="mt-2 font-mono text-2xl font-bold text-foreground">
            {formatBytes(usedBytes)}
          </div>
          <div className="mt-1 text-[11px] text-muted-foreground">
            Trên tổng 500 MB gói Free (
            {((usedBytes / dbQuotaBytes) * 100).toFixed(3)}%)
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div
        className="flex flex-col justify-between gap-3 rounded-2xl border
          border-border bg-card p-4 shadow-xs sm:flex-row sm:items-center"
      >
        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4
              -translate-y-1/2 text-muted-foreground"
          />
          <Input
            type="text"
            placeholder="Tìm kiếm theo email, tên người dùng hoặc phương thức đăng nhập..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-9 pl-9 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: `Tất cả (${accounts.length})` },
              { id: "near-limit", label: "Gần đầy hạn mức" },
              { id: "suspended", label: "Đang khóa" },
              { id: "admin", label: "Admin" },
            ] as { id: AccountFilter; label: string }[]
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterMode(f.id)}
              className={`cursor-pointer rounded-full border px-3 py-1 text-xs
              font-medium transition-colors ${
                filterMode === f.id
                  ? "border-primary bg-primary text-primary-foreground"
                  : `border-border bg-muted/50 text-muted-foreground
                    hover:text-foreground`
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Accounts Table */}
      <div
        className="overflow-hidden rounded-2xl border border-border bg-card
          shadow-xs"
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr
                className="border-b border-border bg-muted/40 text-[11px]
                  font-semibold tracking-wider text-muted-foreground uppercase"
              >
                <th className="px-4 py-3">Tài khoản</th>
                <th className="px-4 py-3">Vai trò</th>
                <th className="px-4 py-3">Sử dụng / Giới hạn Note</th>
                <th className="px-4 py-3">Dung lượng</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3 text-right">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {loadingData && accounts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-12 text-center text-muted-foreground"
                  >
                    <Loader2
                      className="mx-auto mb-2 size-5 animate-spin text-primary"
                    />
                    Đang tải danh sách tài khoản...
                  </td>
                </tr>
              ) : filteredAccounts.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-muted-foreground"
                  >
                    Không tìm thấy tài khoản nào khớp bộ lọc.
                  </td>
                </tr>
              ) : (
                filteredAccounts.map((acc) => {
                  const pct =
                    acc.note_limit > 0
                      ? Math.min(
                          100,
                          Math.round(
                            (acc.active_notes_count / acc.note_limit) * 100,
                          ),
                        )
                      : 100;

                  return (
                    <tr
                      key={acc.user_id}
                      className="transition-colors hover:bg-muted/25"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2.5">
                          {acc.avatar_url ? (
                            <img
                              src={acc.avatar_url}
                              alt=""
                              className="size-8 shrink-0 rounded-full border
                                border-border object-cover"
                            />
                          ) : (
                            <div
                              className="flex size-8 shrink-0 items-center
                                justify-center rounded-full bg-primary/10
                                font-bold text-primary uppercase"
                            >
                              {(acc.display_name || acc.email || "U").slice(
                                0,
                                1,
                              )}
                            </div>
                          )}
                          <div className="min-w-0">
                            <div
                              className="truncate font-semibold text-foreground"
                            >
                              {acc.display_name || "Chưa đặt tên"}
                            </div>
                            <div
                              className="truncate text-[11px]
                                text-muted-foreground"
                            >
                              {acc.email} ·{" "}
                              <span className="capitalize">{acc.provider}</span>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        {acc.is_owner ? (
                          <Badge
                            variant="default"
                            className="bg-amber-500/15 text-[11px]
                              text-amber-600 dark:text-amber-400"
                          >
                            SupperAdmin
                          </Badge>
                        ) : acc.role === "admin" ? (
                          <Badge
                            variant="default"
                            className="bg-green-500/15 text-[11px]
                              text-green-600 dark:text-green-400"
                          >
                            Admin
                          </Badge>
                        ) : (
                          <Badge variant="secondary" className="text-[11px]">
                            User
                          </Badge>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        <div className="w-40 space-y-1">
                          <div
                            className="flex items-center justify-between
                              font-mono text-[11px]"
                          >
                            <span className="font-semibold text-foreground">
                              {acc.active_notes_count}
                            </span>
                            <span className="text-muted-foreground">
                              / {acc.note_limit} note
                            </span>
                          </div>
                          <div
                            className="h-1.5 w-full overflow-hidden rounded-full
                              bg-muted"
                          >
                            <div
                              style={{ width: `${pct}%` }}
                              className={`h-full rounded-full ${
                                pct >= 90
                                  ? "bg-destructive"
                                  : pct >= 75
                                    ? "bg-amber-500"
                                    : "bg-emerald-500"
                                }`}
                            />
                          </div>
                        </div>
                      </td>

                      <td
                        className="px-4 py-3 font-mono text-[11px]
                          text-muted-foreground"
                      >
                        {formatBytes(acc.storage_bytes)}
                      </td>

                      <td className="px-4 py-3">
                        {acc.is_suspended ? (
                          <span
                            className="inline-flex items-center gap-1
                              rounded-full bg-destructive/10 px-2 py-0.5
                              text-[11px] font-medium text-destructive"
                          >
                            <Ban className="size-3" />
                            Đang khóa
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1
                              rounded-full bg-emerald-500/10 px-2 py-0.5
                              text-[11px] font-medium text-emerald-600
                              dark:text-emerald-400"
                          >
                            Hoạt động
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3 text-right">
                        {acc.is_owner && acc.user_id !== user.id ? (
                          <span className="text-[11px] text-muted-foreground">
                            Được bảo vệ
                          </span>
                        ) : (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => setEditingAccount(acc)}
                            className="h-7 gap-1 px-2.5 text-[11px]"
                          >
                            <Pencil className="size-3" />
                            <span>Chỉnh sửa</span>
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AdminAccountEditDialog
        account={editingAccount}
        currentAdminUserId={user.id}
        callerIsOwner={Boolean(summary?.caller_is_owner)}
        onClose={() => setEditingAccount(null)}
        onUpdated={() => {
          fetchAdminData();
          refreshProfile();
        }}
      />
    </main>
  );
}
