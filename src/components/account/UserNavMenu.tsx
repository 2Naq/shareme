"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import {
  Loader2,
  LogOut,
  RefreshCw,
  ShieldCheck,
  UserCircle2,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useNotes } from "@/lib/notes/notes-store";
import { GitHubIcon, GoogleIcon } from "@/components/notes/NotesCloudSyncPanel";
import {
  USER_MENU_ITEMS,
  USER_MENU_SECTIONS,
  type UserMenuActionContext,
} from "./user-menu-registry";

export function getUserDisplayInfo(
  user: ReturnType<typeof useNotes>["user"],
  profile: ReturnType<typeof useNotes>["profile"],
) {
  if (!user) {
    return {
      displayName: "Khách",
      email: "Lưu cục bộ trên thiết bị",
      avatarUrl: "",
      initials: "KH",
      isAdmin: false,
    };
  }

  const displayName =
    profile?.displayName ||
    user.user_metadata?.full_name ||
    user.user_metadata?.name ||
    user.user_metadata?.user_name ||
    user.email?.split("@")[0] ||
    "Thành viên";
  const email = profile?.email || user.email || "";
  const avatarUrl = profile?.avatarUrl || user.user_metadata?.avatar_url || "";
  const initials =
    displayName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part: string) => part[0]?.toUpperCase() || "")
      .join("") || "U";

  return {
    displayName,
    email,
    avatarUrl,
    initials,
    isAdmin: profile?.role === "admin",
  };
}

export function UserNavMenu() {
  const {
    notes,
    isCloudConfigured,
    user,
    profile,
    syncState,
    setIsDrawerOpen,
    signInWithOAuth,
    signOut,
    syncNow,
  } = useNotes();

  const info = getUserDisplayInfo(user, profile);
  const noteLimit = profile?.noteLimit ?? 300;

  const actionCtx = useMemo<UserMenuActionContext>(
    () => ({
      isLoggedIn: Boolean(user),
      isAdmin: info.isAdmin,
      notesCount: notes.length,
      openNotesDrawer: () => setIsDrawerOpen(true),
    }),
    [user, info.isAdmin, notes.length, setIsDrawerOpen],
  );

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <button
            type="button"
            aria-label="Mở menu Tài khoản & Không gian cá nhân"
            className="relative inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-border/80 bg-muted/40 p-0.5 pr-2 text-xs font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent focus:outline-hidden"
          />
        }
      >
        {user ? (
          <>
            <Avatar size="sm" className="size-6">
              {info.avatarUrl && (
                <AvatarImage src={info.avatarUrl} alt={info.displayName} />
              )}
              <AvatarFallback className="bg-primary/15 text-[10px] font-bold text-primary">
                {info.initials}
              </AvatarFallback>
            </Avatar>
            <span className="max-w-24 truncate text-xs font-semibold">
              {info.displayName}
            </span>
            {info.isAdmin && (
              <ShieldCheck
                className="size-3.5 shrink-0 text-primary"
                aria-label="Admin"
              />
            )}
          </>
        ) : (
          <>
            <span className="flex size-6 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <UserCircle2 className="size-4" />
            </span>
            <span className="text-xs font-medium text-muted-foreground">
              Sổ tay
            </span>
            {notes.length > 0 && (
              <span className="rounded-full bg-amber-500/15 px-1.5 py-0 font-mono text-[10px] font-bold text-amber-600 dark:text-amber-400">
                {notes.length}
              </span>
            )}
          </>
        )}
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        side="bottom"
        sideOffset={8}
        className="w-72 rounded-2xl p-2 shadow-xl"
      >
        {/* Header: Thông tin User hoặc Đăng nhập nhanh */}
        <DropdownMenuGroup>
          <DropdownMenuLabel className="p-1.5 font-normal">
            {user ? (
              <div className="space-y-2">
                <div className="flex items-center gap-2.5">
                  <Avatar className="size-9">
                    {info.avatarUrl && (
                      <AvatarImage
                        src={info.avatarUrl}
                        alt={info.displayName}
                      />
                    )}
                    <AvatarFallback className="bg-primary/15 text-xs font-bold text-primary">
                      {info.initials}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-bold text-foreground">
                        {info.displayName}
                      </span>
                      {info.isAdmin && (
                        <Badge
                          variant="default"
                          className="bg-green-500/15 text-[11px] text-green-600 dark:text-green-400"
                        >
                          Admin
                        </Badge>
                      )}
                    </div>
                    <div className="truncate text-[11px] text-muted-foreground">
                      {info.email}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between rounded-lg bg-muted/60 px-2.5 py-1 text-[11px]">
                  <span className="text-muted-foreground">Ghi chú đồng bộ</span>
                  <span className="font-mono font-semibold text-foreground">
                    {notes.length} / {noteLimit}
                  </span>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-foreground">
                      Chưa đăng nhập
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      Đang lưu {notes.length} ghi chú trên thiết bị này
                    </div>
                  </div>
                </div>

                {isCloudConfigured && (
                  <div className="grid grid-cols-2 gap-1.5 pt-0.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => signInWithOAuth("github")}
                      className="h-7 gap-1.5 text-[11px] font-medium"
                    >
                      <GitHubIcon className="size-3.5 shrink-0" />
                      <span>GitHub</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => signInWithOAuth("google")}
                      className="h-7 gap-1.5 text-[11px] font-medium"
                    >
                      <GoogleIcon className="size-3.5 shrink-0" />
                      <span>Google</span>
                    </Button>
                  </div>
                )}
              </div>
            )}
          </DropdownMenuLabel>
        </DropdownMenuGroup>

        <DropdownMenuSeparator className="my-1" />

        {/* Dynamic Sections từ user-menu-registry.ts */}
        {USER_MENU_SECTIONS.map((sec) => {
          const items = USER_MENU_ITEMS.filter(
            (item) =>
              item.section === sec.id &&
              (item.isVisible ? item.isVisible(actionCtx) : true),
          );
          if (items.length === 0) return null;

          return (
            <React.Fragment key={sec.id}>
              <DropdownMenuGroup>
                <DropdownMenuLabel className="px-2 pt-1.5 pb-0.5 text-[10px] font-semibold tracking-wider text-muted-foreground/80 uppercase">
                  {sec.label}
                </DropdownMenuLabel>
                {items.map((item) => {
                  const Icon = item.icon;
                  const badge = item.getBadge ? item.getBadge(actionCtx) : null;

                  const content = (
                    <>
                      <Icon
                        className={`size-4 shrink-0 ${item.iconClassName || "text-muted-foreground"}`}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-xs font-medium text-foreground">
                            {item.label}
                          </span>
                          {badge && (
                            <span className="rounded-full bg-amber-500/15 px-1.5 py-0 font-mono text-[10px] font-semibold text-amber-600 dark:text-amber-400">
                              {badge}
                            </span>
                          )}
                        </div>
                        {item.description && (
                          <div className="truncate text-[11px] text-muted-foreground">
                            {item.description}
                          </div>
                        )}
                      </div>
                      {item.shortcut && (
                        <kbd className="ml-auto rounded border border-border bg-muted px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                          {item.shortcut}
                        </kbd>
                      )}
                    </>
                  );

                  if (item.href) {
                    return (
                      <DropdownMenuItem
                        key={item.id}
                        className="cursor-pointer rounded-xl px-2 py-1.5"
                        render={
                          <Link
                            href={item.href}
                            className="flex w-full items-center gap-2.5 no-underline"
                          />
                        }
                      >
                        {content}
                      </DropdownMenuItem>
                    );
                  }

                  return (
                    <DropdownMenuItem
                      key={item.id}
                      onClick={() => item.onSelect?.(actionCtx)}
                      className="flex cursor-pointer items-center gap-2.5 rounded-xl px-2 py-1.5"
                    >
                      {content}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuGroup>
              <DropdownMenuSeparator className="my-1" />
            </React.Fragment>
          );
        })}

        {/* Footer: Đồng bộ lại / Đăng xuất khi đã login */}
        {user ? (
          <DropdownMenuGroup>
            <DropdownMenuItem
              onClick={() => syncNow()}
              disabled={syncState === "syncing"}
              className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-xs"
            >
              {syncState === "syncing" ? (
                <Loader2 className="size-3.5 animate-spin text-primary" />
              ) : (
                <RefreshCw className="size-3.5 text-muted-foreground" />
              )}
              <span>Làm mới đồng bộ</span>
            </DropdownMenuItem>
            <DropdownMenuItem
              variant="destructive"
              onClick={() => signOut()}
              className="flex cursor-pointer items-center gap-2 rounded-xl px-2 py-1.5 text-xs"
            >
              <LogOut className="size-3.5" />
              <span>Đăng xuất tài khoản</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        ) : (
          <DropdownMenuGroup>
            <DropdownMenuItem
              onClick={() => setIsDrawerOpen(true)}
              className="flex cursor-pointer items-center justify-center rounded-xl px-2 py-1.5 text-xs font-medium text-primary"
            >
              <span>Đăng nhập bằng Email trong Sổ tay →</span>
            </DropdownMenuItem>
          </DropdownMenuGroup>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
