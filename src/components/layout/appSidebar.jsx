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
import { routeConfig, groups } from "@/routes/routesConfig";
import { ShareToolsLogo } from "../ShareToolsLogo";
import { ThemeToggle } from "../ThemeToggle";
import { useAppVersion } from "@/hooks/use-sw-update";
import {
  ChevronsUpDown,
  Download,
  ExternalLink,
  ShieldCheck,
  RotateCw,
  NotebookPen,
} from "lucide-react";

const configData = {
  appName: "Automation Notes",
  appIcon: `${BASE_PATH}/web-app-manifest-192x192.png`,
  appDescription: "Luyện tập - Thử thách - không ngại khó",
};
export function AppSidebar() {
  const location = { pathname: usePathname() || "" };
  const { versionName } = useAppVersion();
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
              <SidebarGroupLabel className="px-3 text-xs font-semibold tracking-wider text-muted-foreground/75">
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
                    className="cursor-pointer data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
                  >
                    <Avatar className="h-8 w-8 rounded-lg">
                      <AvatarImage
                        src={`${BASE_PATH}/web-app-manifest-192x192.png`}
                        alt="ShareMe"
                      />
                      <AvatarFallback className="rounded-lg bg-primary text-xs font-bold text-primary-foreground">
                        AN
                      </AvatarFallback>
                    </Avatar>
                    <div className="grid flex-1 text-left text-sm leading-tight">
                      <span className="truncate font-semibold text-foreground">
                        {configData.appName}
                      </span>
                      <span
                        className="truncate font-mono text-[11px] text-muted-foreground"
                        title={`v${versionName}`}
                      >
                        v{versionName}
                      </span>
                    </div>
                    <ChevronsUpDown className="ml-auto size-4 text-muted-foreground" />
                  </SidebarMenuButton>
                }
              />

              <DropdownMenuContent
                className="w-(--radix-dropdown-menu-trigger-width) min-w-60 rounded-xl p-2 shadow-lg"
                side="top"
                align="end"
                sideOffset={8}
              >
                <DropdownMenuGroup>
                  <DropdownMenuLabel className="p-1 font-normal">
                    <div className="flex items-center gap-2.5 px-1 py-1 text-left text-sm">
                      <Avatar className="h-9 w-9 rounded-lg">
                        <AvatarImage
                          src={configData.appIcon}
                          alt="Automation Notes"
                        />
                        <AvatarFallback className="rounded-lg bg-primary font-bold text-primary-foreground">
                          AN
                        </AvatarFallback>
                      </Avatar>
                      <div className="grid flex-1 text-left text-sm leading-tight">
                        <span className="truncate font-semibold text-foreground">
                          {configData.appName}
                        </span>
                        <span className="truncate text-xs text-muted-foreground">
                          {configData.appDescription}
                        </span>
                      </div>
                    </div>
                  </DropdownMenuLabel>
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="my-1.5" />
                {/* PWA Action */}
                {deferredPrompt && !isInstalled && (
                  <>
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        onClick={handleInstall}
                        className="cursor-pointer rounded-lg py-2 font-medium text-emerald-500 focus:bg-emerald-500/10 focus:text-emerald-500"
                      >
                        <Download className="mr-2 h-4 w-4" />
                        <span>Cài đặt PWA Tools</span>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </>
                )}

                {isInstalled && (
                  <>
                    <DropdownMenuGroup>
                      <DropdownMenuItem
                        disabled
                        className="py-1.5 text-xs text-emerald-500/80"
                      >
                        <ShieldCheck className="mr-2 h-4 w-4 text-emerald-500" />
                        <span>Đã cài đặt PWA Tools</span>
                      </DropdownMenuItem>
                    </DropdownMenuGroup>
                  </>
                )}
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={handleCheckUpdate}
                    className="cursor-pointer rounded-lg py-2 font-medium text-blue-500 focus:bg-blue-500/10 focus:text-blue-500"
                  >
                    <RotateCw className="mr-2 h-4 w-4" />
                    <span>Kiểm tra cập nhật</span>
                  </DropdownMenuItem>
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="my-1.5" />

                {/* External links */}
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    render={
                      <a
                        href="/shareme/"
                        className="flex w-full cursor-pointer items-center rounded-lg py-2 text-foreground no-underline"
                      >
                        <NotebookPen className="mr-2 h-4 w-4 text-muted-foreground" />
                        <span>Take note & Blog</span>
                        <ExternalLink className="ml-auto h-3.5 w-3.5 text-muted-foreground/60" />
                      </a>
                    }
                  ></DropdownMenuItem>
                  {/* <DropdownMenuItem
                    render={
                      <a
                        href="/shareme/pwa"
                        className="text-foreground flex w-full cursor-pointer items-center rounded-lg py-2 no-underline"
                      >
                        <Sparkles className="mr-2 h-4 w-4 text-indigo-400" />
                        <span>Ứng dụng PWA</span>
                        <Download className="text-muted-foreground/60 ml-auto h-3.5 w-3.5" />
                      </a>
                    }
                  ></DropdownMenuItem> */}
                </DropdownMenuGroup>

                <DropdownMenuSeparator className="my-1.5 sm:hidden" />

                {/* Theme Toggle row */}
                <div className="flex items-center justify-between px-2 py-1 sm:hidden">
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
