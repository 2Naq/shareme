"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Moon, Search, Sun } from "lucide-react";
import { myData } from "@/constants/my-data";
import { withBasePath } from "@/lib/base-path";
import { UserNavMenu } from "@/components/account/UserNavMenu";

/**
 * Thanh điều hướng giữ nguyên bố cục Docusaurus cũ:
 * [logo favicon.svg + Automation Notes] PLC · Inverter · Other   ...   Search · Tool · Blog · About Me · 🌙
 */
const LEFT_ITEMS = [
  { label: "PLC", href: "/plc/intro" },
  { label: "Inverter", href: "/inverter/intro" },
  { label: "Other", href: "/other/intro" },
];

const RIGHT_ITEMS = [
  { label: "Tool", href: "/tools" },
  { label: "Blog", href: "/blog" },
  { label: "About Me", href: "/about" },
];

const linkClass =
  "rounded-md px-3 py-1.5 text-[15px] font-medium text-foreground/90 no-underline transition-colors hover:bg-muted hover:text-foreground";

export function ClassicNavbar() {
  const { resolvedTheme, setTheme } = useTheme();
  const { setOpenSearch } = useSearchContext();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <nav className="sticky top-0 z-40 flex h-15 items-center justify-between bg-background px-4 shadow-sm">
      <div className="flex min-w-0 items-center gap-1">
        <Link href="/" className="mr-3 flex items-center gap-2 no-underline">
          <img
            src={withBasePath("/favicon.svg")}
            alt={myData.brand_name}
            className="size-8 rounded-md"
          />
          <b className="text-base text-foreground">{myData.brand_name}</b>
        </Link>
        <div className="font-sem hidden items-center sm:flex">
          {LEFT_ITEMS.map((it) => (
            <Link key={it.href} href={it.href} className={linkClass}>
              {it.label}
            </Link>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-1">
        <div className="hidden items-center sm:flex">
          {RIGHT_ITEMS.map((it) => (
            <Link key={it.href} href={it.href} className={linkClass}>
              {it.label}
            </Link>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setOpenSearch(true)}
          className="ml-1 flex h-9 cursor-pointer items-center gap-2 rounded-lg px-3 text-sm text-muted-foreground hover:text-foreground md:border md:border-border md:bg-muted/50"
          aria-label="Search"
        >
          <Search className="size-4" />
          <span className="hidden md:inline">Search</span>
          <kbd className="mt-0.5 hidden rounded border bg-muted px-1.5 font-mono text-[10px] md:inline">
            Ctrl K
          </kbd>
        </button>
        <button
          type="button"
          onClick={() => setTheme(isDark ? "light" : "dark")}
          aria-label="Toggle theme"
          className="flex size-9 cursor-pointer items-center justify-center rounded-md bg-transparent text-foreground/80 hover:bg-muted hover:text-foreground"
        >
          {isDark ? <Sun className="size-5" /> : <Moon className="size-5" />}
        </button>
        <div className="ml-1">
          <UserNavMenu />
        </div>
      </div>
    </nav>
  );
}
