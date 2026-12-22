"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Ban,
  Check,
  Loader2,
  ShieldCheck,
  Trash2,
  UserCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getSupabaseBrowserClient } from "@/lib/notes/supabase-client";
import type { AdminAccountRow, UserRole } from "@/lib/notes/types";

const LIMIT_PRESETS = [
  { label: "0 (Chặn tạo mới)", value: 0 },
  { label: "100", value: 100 },
  { label: "300 (Mặc định)", value: 300 },
  { label: "1.000", value: 1000 },
  { label: "5.000", value: 5000 },
];

export function AdminAccountEditDialog({
  account,
  currentAdminUserId,
  callerIsOwner = false,
  onClose,
  onUpdated,
}: {
  account: AdminAccountRow | null;
  currentAdminUserId: string;
  callerIsOwner?: boolean;
  onClose: () => void;
  onUpdated: () => void;
}) {
  const [displayName, setDisplayName] = useState("");
  const [noteLimit, setNoteLimit] = useState(300);
  const [role, setRole] = useState<UserRole>("user");
  const [isSuspended, setIsSuspended] = useState(false);

  const [saving, setSaving] = useState(false);
  const [confirmPurge, setConfirmPurge] = useState(false);
  const [purging, setPurging] = useState(false);

  useEffect(() => {
    if (account) {
      setDisplayName(
        account.display_name || account.email.split("@")[0] || "Người dùng",
      );
      setNoteLimit(account.note_limit ?? 300);
      setRole(account.role);
      setIsSuspended(Boolean(account.is_suspended));
      setConfirmPurge(false);
    }
  }, [account]);

  if (!account) return null;

  const isSelf = account.user_id === currentAdminUserId;
  const targetIsOwner = Boolean(account.is_owner);
  const canChangeRoleOrSuspend = !isSelf && !targetIsOwner && callerIsOwner;
  const canSuspendTarget =
    !isSelf && !targetIsOwner && (callerIsOwner || account.role !== "admin");

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const client = getSupabaseBrowserClient();
    if (!client) return;

    const cleanName = displayName.trim();
    if (!cleanName || cleanName.length > 120) {
      toast.error("Tên hiển thị phải từ 1 đến 120 ký tự.");
      return;
    }

    const parsedLimit = Number(noteLimit);
    if (Number.isNaN(parsedLimit) || parsedLimit < 0 || parsedLimit > 50000) {
      toast.error("Giới hạn ghi chú phải từ 0 đến 50.000.");
      return;
    }

    setSaving(true);
    try {
      const { error } = await client.rpc("admin_update_account", {
        p_target_user_id: account.user_id,
        p_display_name: cleanName,
        p_note_limit: Math.round(parsedLimit),
        p_is_suspended: isSuspended,
        p_role: role,
      });

      if (error) throw error;
      toast.success(`Đã cập nhật tài khoản ${account.email}!`);
      onUpdated();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      toast.error(msg || "Không thể cập nhật tài khoản.");
    } finally {
      setSaving(false);
    }
  };

  const handlePurgeNotes = async () => {
    const client = getSupabaseBrowserClient();
    if (!client) return;

    setPurging(true);
    try {
      const { data, error } = await client.rpc("admin_purge_user_notes", {
        p_target_user_id: account.user_id,
      });
      if (error) throw error;
      const deletedCount =
        (data as { deleted_count?: number } | null)?.deleted_count ?? 0;
      toast.success(
        `Đã xóa sạch ${deletedCount} bản ghi chú của tài khoản ${account.email}.`,
      );
      setConfirmPurge(false);
      onUpdated();
      onClose();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "";
      toast.error(msg || "Không thể dọn ghi chú của tài khoản này.");
    } finally {
      setPurging(false);
    }
  };

  return (
    <Dialog
      open={Boolean(account)}
      onOpenChange={(o: boolean) => !o && onClose()}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base font-bold">
            <ShieldCheck className="size-4 text-primary" />
            <span>Quản lý Tài khoản Người dùng</span>
          </DialogTitle>
          <DialogDescription className="text-xs">
            Email: <strong className="text-foreground">{account.email}</strong>{" "}
            ({account.provider})
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSave} className="space-y-4">
          {/* Tên người dùng */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-foreground">
              Tên hiển thị (User Name)
            </label>
            <Input
              type="text"
              required
              maxLength={120}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              placeholder="Nhập tên hiển thị..."
              className="h-9 text-xs"
            />
          </div>

          {/* Giới hạn số lượng ghi chú */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-foreground">
                Giới hạn số lượng ghi chú (Note Limit)
              </label>
              <span className="font-mono text-[11px] text-muted-foreground">
                Đang dùng: {account.active_notes_count}
              </span>
            </div>
            <Input
              type="number"
              min={0}
              max={50000}
              required
              value={noteLimit}
              onChange={(e) => {
                const v = parseInt(e.target.value, 10);
                setNoteLimit(Number.isNaN(v) ? 0 : v);
              }}
              className="h-9 font-mono text-xs"
            />
            <div className="flex flex-wrap gap-1.5 pt-0.5">
              {LIMIT_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setNoteLimit(preset.value)}
                  className={`cursor-pointer rounded-full border px-2.5 py-0.5
                  text-[11px] font-medium transition-colors ${
                    noteLimit === preset.value
                      ? "border-primary bg-primary text-primary-foreground"
                      : `border-border bg-muted/60 text-muted-foreground
                        hover:text-foreground`
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Phân quyền & Trạng thái khóa */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Vai trò hệ thống
              </label>
              <div className="grid grid-cols-2 gap-1 rounded-lg bg-muted p-1">
                {(["user", "admin"] as UserRole[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    disabled={!canChangeRoleOrSuspend}
                    onClick={() => setRole(r)}
                    className={`cursor-pointer rounded-md py-1 text-xs
                    font-semibold transition-all disabled:cursor-not-allowed
                    disabled:opacity-60 ${
                      role === r
                        ? "bg-background text-foreground shadow-xs"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {r === "admin" ? "Admin" : "User"}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Trạng thái đồng bộ
              </label>
              <button
                type="button"
                disabled={!canSuspendTarget}
                onClick={() => setIsSuspended((v) => !v)}
                className={`flex h-8 w-full cursor-pointer items-center
                  justify-center gap-1.5 rounded-lg border text-xs font-semibold
                  transition-colors disabled:cursor-not-allowed
                  disabled:opacity-60 ${
                    isSuspended
                      ? `border-destructive/40 bg-destructive/10
                        text-destructive`
                      : `border-emerald-500/30 bg-emerald-500/10
                        text-emerald-600 dark:text-emerald-400`
                  }`}
              >
                {isSuspended ? (
                  <>
                    <Ban className="size-3.5" />
                    <span>Đang tạm khóa</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="size-3.5" />
                    <span>Đang hoạt động</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {(isSelf || targetIsOwner || !callerIsOwner) && (
            <p className="text-[11px] text-muted-foreground">
              {targetIsOwner
                ? "Tài khoản Chủ sở hữu được bảo vệ tuyệt đối, không ai có thể hạ quyền hắn."
                : !callerIsOwner
                  ? "Chỉ tài khoản Chủ sở hữu gốc mới có quyền cấp hoặc thu hồi quyền Admin."
                  : "Hệ thống tự bảo vệ: không cho phép tự khóa hoặc tự hạ quyền Admin của chính bạn."}
            </p>
          )}

          {/* Vùng khẩn cấp: Dọn sạch ghi chú spam */}
          {account.active_notes_count + account.deleted_notes_count > 0 && (
            <div
              className="space-y-2 rounded-xl border border-destructive/25
                bg-destructive/5 p-3"
            >
              <div className="flex items-center justify-between gap-2">
                <div
                  className="flex items-center gap-1.5 text-xs font-semibold
                    text-destructive"
                >
                  <AlertTriangle className="size-3.5 shrink-0" />
                  <span>Xử lý dữ liệu vi phạm / Spam</span>
                </div>
                {!confirmPurge ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmPurge(true)}
                    className="h-7 gap-1 border-destructive/30 text-[11px]
                      text-destructive hover:bg-destructive hover:text-white"
                  >
                    <Trash2 className="size-3" />
                    <span>Xóa toàn bộ ghi chú</span>
                  </Button>
                ) : (
                  <div className="flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setConfirmPurge(false)}
                      className="h-7 text-[11px]"
                    >
                      Hủy
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      disabled={purging}
                      onClick={handlePurgeNotes}
                      className="h-7 gap-1 text-[11px]"
                    >
                      {purging ? (
                        <Loader2 className="size-3 animate-spin" />
                      ) : (
                        <Trash2 className="size-3" />
                      )}
                      <span>Xác nhận xóa sạch</span>
                    </Button>
                  </div>
                )}
              </div>
              <p className="text-[11px] text-muted-foreground">
                Xóa vĩnh viễn toàn bộ {account.active_notes_count} ghi chú của
                tài khoản này trên máy chủ để thu hồi dung lượng ngay lập tức.
              </p>
            </div>
          )}

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={onClose}
              className="h-8 text-xs"
            >
              Đóng
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={saving}
              className="h-8 gap-1.5 text-xs"
            >
              {saving ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Check className="size-3.5" />
              )}
              <span>Lưu thay đổi</span>
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
