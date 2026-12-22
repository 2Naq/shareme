"use client";

import { Separator } from "../ui/separator";
import { SidebarTrigger } from "../ui/sidebar";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CommandMenu } from "./commandMenu";
import { ThemeToggle } from "../ThemeToggle";
import { UserNavMenu } from "@/components/account/UserNavMenu";
import { Home } from "lucide-react";

export function AppHeader() {
  const pathname = usePathname() || "";
  const isHome = pathname === "/tools";

  return (
    <header
      className="flex h-16 shrink-0 items-center justify-between gap-2 border-b
        bg-background px-4"
    >
      <div className="flex items-center gap-2">
        <SidebarTrigger className="-ml-1" />
        {!isHome && (
          <>
            <Separator
              orientation="vertical"
              className="mr-2 hidden h-6 sm:block"
            />
            <Link
              href="/tools"
              className="text-lg font-bold text-primary no-underline
                hover:text-primary/80"
            >
              <span className="hidden sm:flex">Về trang chủ</span>
              <Home className="block size-5 sm:hidden" />
            </Link>
          </>
        )}
      </div>
      <div className="flex flex-1 sm:justify-end">
        <CommandMenu />
      </div>
      <div className="flex items-center gap-2">
        <div className="hidden items-center sm:flex">
          <ThemeToggle />
        </div>
        <UserNavMenu />
      </div>
    </header>
  );
}
