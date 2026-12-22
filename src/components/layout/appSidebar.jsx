"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BASE_PATH } from "@/lib/base-path";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "../ui/sidebar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import { routeConfig, groups } from "@/routes/routesConfig";
import { ShareToolsLogo } from "../ShareToolsLogo";
import { ThemeToggle } from "../ThemeToggle";
import { useAppVersion } from "@/hooks/use-sw-update";
import { useNotes } from "@/lib/notes/notes-store";
import { getUserDisplayInfo } from "@/components/account/UserNavMenu";
import { GitHubIcon, GoogleIcon } from "@/components/notes/NotesCloudSyncPanel";
import {
  BookOpen,
  ChevronsUpDown,
  Download,
  FolderKanban,
  LogOut,
  NotebookPen,
  RotateCw,
  ShieldCheck,
} from "lucide-react";

const configData = {
  appName: "Automation Notes",
  appIcon: `${BASE_PATH}/web-app-manifest-192x192.png`,
  appDescription: "Luyện tập - Thử thách - không ngại khó",
};

export function AppSidebar() {
  const location = { pathname: usePathname() || "" };
  const { versionName } = useAppVersion();
  const {
    notes,
    isCloudConfigured,
    user,
    profile,
    setIsDrawerOpen,
    signInWithOAuth,
    signOut,
  } = useNotes();

  const userInfo = getUserDisplayInfo(user, profile);
  const noteLimit = profile?.noteLimit ?? 300;

  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const handlePrompt = () => {
      setDeferredPrompt(window.deferredPrompt);
    };

    window.addEventListener("pwa-install-prompt-ready", handlePrompt);
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      window.deferredPrompt = e;
      setDeferredPrompt(e);
    });

    if (window.deferredPrompt) {
      setDeferredPrompt(window.deferredPrompt);
    }

    const checkStandalone = () => {
      if (
        window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone
      ) {
        setIsInstalled(true);
      }
    };
    checkStandalone();
  }, []);

  const handleInstall = async () => {
    const promptEvent = deferredPrompt || window.deferredPrompt;
    if (!promptEvent) return;

    promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice;
    if (outcome === "accepted") {
      setIsInstalled(true);
      setDeferredPrompt(null);
      window.deferredPrompt = null;
    }
  };

  const handleCheckUpdate = () => {
    window.dispatchEvent(new CustomEvent("pwa-manual-update-check"));
  };

  return (
    <Sidebar>
      <SidebarHeader className="p-4">
        <ShareToolsLogo size="md" />
      </SidebarHeader>

      <SidebarContent>
        {groups.map((group) => {
          const groupRoutes = routeConfig.filter(
            (route) => route.group === group.id && route.showInSidebar,
          );

          if (groupRoutes.length === 0) return null;

          return (
            <SidebarGroup key={group.id} className="py-2">
              <SidebarGroupLabel
                className="px-3 text-xs font-semibold tracking-wider
                  text-muted-foreground/75"
              >
                {group.label}
              </SidebarGroupLabel>
              <SidebarGroupContent>
                <SidebarMenu>
                  {groupRoutes.map((item, index) => {
                    const isActive =
                      location.pathname === item.path ||
                      (item.path !== "/tool" &&
                        location.pathname.startsWith(item.path));

                    return (
                      <SidebarMenuItem key={index}>
                        <Link href={item.path}>
                          <SidebarMenuButton
                            className="flex items-center gap-2"
                            isActive={isActive}
                            tooltip={item.label}
                            title={item.label}
                          >
                            {item.icon && (
                              <item.icon className="h-4 w-4 shrink-0" />
                            )}
                            <span className="truncate font-medium">
                              {item.label}
                            </span>
                          </SidebarMenuButton>
                        </Link>
                      </SidebarMenuItem>
                    );
                  })}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          );
        })}
      </SidebarContent>

      <SidebarFooter className="border-t border-border/40 p-2">
        <SidebarMenu>
          <SidebarMenuItem>
            <DropdownMenu>
              <DropdownMenuTrigger
                nativeButton={false}
                render={
                  <SidebarMenuButton
                    render={<div />}
                    size="lg"
                    className="cursor-pointer
                      data-[state=open]:bg-sidebar-accent
                      data-[state=open]:text-sidebar-accent-foreground"
                  >
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage
                        src={
                          user && userInfo.avatarUrl
                            ? userInfo.avatarUrl
                            : configData.appIcon
                        }
                        alt={user ? userInfo.displayName : configData.appName}
                      />
                      <AvatarFallback
                        className="rounded-lg bg-primary text-xs font-bold
                          text-primary-foreground"
                      >
                        {user ? userInfo.initials : "AN"}
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <div className="flex items-center gap-1">
                        <span className="truncate font-semibold text-foreground">
                          {user ? userInfo.displayName : configData.appName}
                        </span>
                        {userInfo.isAdmin && (
                          <ShieldCheck
                            className="size-3.5 shrink-0 text-primary"
                          />
                        )}
                      </div>
                      <span
                        className="truncate text-[11px] text-muted-foreground"
                        title={user ? userInfo.email : `v${versionName}`}
                      >
                        {user ? userInfo.email : `Khách · v${versionName}`}
                      </span>
                    </div>
                    <ChevronsUpDown
                      className="ml-auto size-4 text-muted-foreground"
                    />
                  </SidebarMenuButton>
                }
              />

              <DropdownMenuContent
                className="w-68 rounded-2xl p-2 shadow-xl"
                side="top"
                align="end"
                sideOffset={8}
              >
                {/* 1. Thông tin Tài khoản User đang đăng nhập (hoặc Khách + Nút đăng nhập nhanh) */}
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="p-1.5 font-normal">
                    {user ? (
                      <div className="space-y-2">
                        <div
                          className="flex items-center gap-2.5 text-left
                            text-sm"
                        >
                          <Avatar className="h-9 w-9 rounded-lg">
                            {userInfo.avatarUrl && (
                              <AvatarImage
                                src={userInfo.avatarUrl}
                                alt={userInfo.displayName}
                              />
                            )}
                            <AvatarFallback
                              className="rounded-lg bg-primary text-xs font-bold
                                text-primary-foreground"
                            >
                              {userInfo.initials}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1 leading-tight">
                            <div className="flex items-center gap-1.5">
                              <span
                                className="truncate text-xs font-bold
                                  text-foreground"
                              >
                                {userInfo.displayName}
                              </span>
                              {userInfo.isAdmin && (
                                <Badge
                                  variant="default"
                                  className="h-4 bg-primary/15 px-1.5 py-0
                                    text-[10px] text-primary"
                                >
                                  Admin
                                </Badge>
                              )}
                            </div>
                            <div
                              className="truncate text-[11px]
                                text-muted-foreground"
                            >
                              {userInfo.email}
                            </div>
                          </div>
                        </div>

                        <div
                          className="flex items-center justify-between
                            rounded-lg bg-muted/60 px-2.5 py-1 text-[11px]"
                        >
                          <span className="text-muted-foreground">
                            Ghi chú: {notes.length}/{noteLimit}
                          </span>
                          <span
                            className="font-mono text-[10px]
                              text-muted-foreground"
                          >
                            v{versionName}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        <div
                          className="flex items-center gap-2.5 text-left
                            text-sm"
                        >
                          <Avatar className="h-9 w-9 rounded-lg">
                            <AvatarImage
                              src={configData.appIcon}
                              alt={configData.appName}
                            />
                            <AvatarFallback
                              className="rounded-lg bg-primary font-bold
                                text-primary-foreground"
                            >
                              AN
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1 leading-tight">
                            <div
                              className="truncate text-xs font-bold
                                text-foreground"
                            >
                              {configData.appName}
                            </div>
                            <div
                              className="truncate text-[11px]
                                text-muted-foreground"
                            >
                              Chưa đăng nhập · v{versionName}
                            </div>
                          </div>
                        </div>

                        {isCloudConfigured && (
                          <div className="grid grid-cols-2 gap-1.5">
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

                {/* 2. Không gian cá nhân & Quản trị */}
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    className="cursor-pointer rounded-lg py-1.5 text-xs
                      font-medium"
                    render={
                      <Link
                        href="/notes"
                        className="flex w-full items-center gap-2
                          text-foreground no-underline"
                      />
                    }
                  >
                    <FolderKanban className="h-4 w-4 text-amber-500" />
                    <span>Trang quản lý Ghi chú</span>
                    {notes.length > 0 && (
                      <span
                        className="ml-auto rounded-full bg-amber-500/15 px-1.5
                          py-0 font-mono text-[10px] font-semibold
                          text-amber-600 dark:text-amber-400"
                      >
                        {notes.length}
                      </span>
                    )}
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    onClick={() => setIsDrawerOpen(true)}
                    className="flex cursor-pointer items-center gap-2 rounded-lg
                      py-1.5 text-xs font-medium"
                  >
                    <NotebookPen className="h-4 w-4 text-primary" />
                    <span>Mở ngăn Sổ tay nhanh</span>
                  </DropdownMenuItem>

                  {userInfo.isAdmin && (
                    <DropdownMenuItem
                      className="cursor-pointer rounded-lg py-1.5 text-xs
                        font-semibold text-primary"
                      render={
                        <Link
                          href="/admin"
                          className="flex w-full items-center gap-2
                            no-underline"
                        />
                      }
                    >
                      <ShieldCheck className="h-4 w-4 text-primary" />
                      <span>Quản trị tài khoản &amp; Hạn mức</span>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="my-1" />

                {/* 3. PWA & Hệ thống */}
                {deferredPrompt && !isInstalled && (
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      onClick={handleInstall}
                      className="flex cursor-pointer items-center gap-2
                        rounded-lg py-1.5 text-xs font-medium text-emerald-500
                        focus:bg-emerald-500/10 focus:text-emerald-500"
                    >
                      <Download className="h-4 w-4" />
                      <span>Cài đặt PWA Tools</span>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                )}

                {isInstalled && (
                  <DropdownMenuGroup>
                    <DropdownMenuItem
                      disabled
                      className="flex items-center gap-2 py-1.5 text-xs
                        text-emerald-500/80"
                    >
                      <ShieldCheck className="h-4 w-4 text-emerald-500" />
                      <span>Đã cài đặt PWA Tools</span>
                    </DropdownMenuItem>
                  </DropdownMenuGroup>
                )}

                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={handleCheckUpdate}
                    className="flex cursor-pointer items-center gap-2 rounded-lg
                      py-1.5 text-xs font-medium text-blue-500
                      focus:bg-blue-500/10 focus:text-blue-500"
                  >
                    <RotateCw className="h-4 w-4" />
                    <span>Kiểm tra cập nhật</span>
                  </DropdownMenuItem>

                  <DropdownMenuItem
                    className="cursor-pointer rounded-lg py-1.5 text-xs"
                    render={
                      <Link
                        href="/docs"
                        className="flex w-full items-center gap-2
                          text-foreground no-underline"
                      />
                    }
                  >
                    <BookOpen className="h-4 w-4 text-muted-foreground" />
                    <span>Tài liệu Kỹ thuật &amp; Blog</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                {user && (
                  <>
                    <DropdownMenuSeparator className="my-1" />
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        variant="destructive"
                        onClick={() => signOut()}
                        className="flex cursor-pointer items-center gap-2
                          rounded-lg py-1.5 text-xs"
                      >
                        <LogOut className="h-4 w-4" />
                        <span>Đăng xuất tài khoản</span>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </>
                )}

                <DropdownMenuSeparator className="my-1 sm:hidden" />

                {/* Theme Toggle row on mobile */}
                <div
                  className="flex items-center justify-between px-2 py-1
                    sm:hidden"
                >
                  <span className="text-xs font-medium text-muted-foreground">
                    Chế độ (Dark/Light)
                  </span>
                  <ThemeToggle />
                </div>
              </DropdownMenuContent>
            </DropdownMenu>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
