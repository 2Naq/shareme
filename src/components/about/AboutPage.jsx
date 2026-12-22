"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useTheme } from "next-themes";
import {
  ArrowUpRight,
  Calendar,
  FolderKanban,
  Layers,
  Mail,
  MapPin,
  Moon,
  Pickaxe,
  Sun,
} from "lucide-react";
import { myData } from "@/constants/my-data";
import { withBasePath } from "@/lib/base-path";
import { cn } from "@/lib/utils";
import Separator from "@/components/about/Separator";

/* ------------------------------ Icons (gốc) ------------------------------ */
export function GithubIcon(props) {
  return (
    <svg fill="currentColor" viewBox="0 0 24 24" {...props}>
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844a9.59 9.59 0 012.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

function VerifiedIcon(props) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      {...props}
    >
      <path
        fill="currentColor"
        d="M24 12a4.454 4.454 0 0 0-2.564-3.91 4.437 4.437 0 0 0-.948-4.578 4.436 4.436 0 0 0-4.577-.948A4.44 4.44 0 0 0 12 0a4.423 4.423 0 0 0-3.9 2.564 4.434 4.434 0 0 0-2.43-.178 4.425 4.425 0 0 0-2.158 1.126 4.42 4.42 0 0 0-1.12 2.156 4.42 4.42 0 0 0 .183 2.421A4.456 4.456 0 0 0 0 12a4.465 4.465 0 0 0 2.576 3.91 4.433 4.433 0 0 0 .936 4.577 4.459 4.459 0 0 0 4.577.95A4.454 4.454 0 0 0 12 24a4.439 4.439 0 0 0 3.91-2.563 4.26 4.26 0 0 0 5.526-5.526A4.453 4.453 0 0 0 24 12Zm-13.709 4.917-4.38-4.378 1.652-1.663 2.646 2.646L15.83 7.4l1.72 1.591-7.258 7.926Z"
      />
    </svg>
  );
}

/* ------------------------------ Header (gốc) ------------------------------ */
const tw = {
  btn: "flex items-center gap-1.5 px-3 py-1.5 rounded-md text-sm text-foreground/80 hover:text-foreground hover:bg-muted transition-colors no-underline",
};

export function HeaderAbout() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";

  return (
    <header
      className="sticky top-0 z-50 w-full border-b border-edge bg-background/80
        backdrop-blur-md"
    >
      <div
        className="mx-auto flex items-center justify-between px-4 py-3 font-mono
          md:max-w-3xl"
      >
        <div className="flex-1"></div>
        <div className="flex items-center gap-1">
          <Link href="/blog" className={cn(tw.btn)}>
            <span>Blog</span>
          </Link>

          <a
            href={myData.link_github}
            className={cn(tw.btn)}
            target="_blank"
            rel="noopener noreferrer"
            title="GitHub Profile"
          >
            <GithubIcon className="size-4" />
          </a>

          <button
            onClick={() => setTheme(isDark ? "light" : "dark")}
            type="button"
            className="flex cursor-pointer items-center justify-center
              rounded-md border-none bg-transparent p-2 text-foreground/80
              transition-colors hover:bg-muted hover:text-foreground"
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            aria-label="Toggle Theme"
          >
            {isDark ? (
              <Sun className="size-4 text-yellow-400" />
            ) : (
              <Moon className="size-4 text-slate-700 dark:text-slate-200" />
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

/* --------------------------- Projects (gốc) --------------------------- */
const projects = [
  {
    title: "Share Me",
    description:
      "Tổng hợp tài liệu kỹ thuật PLC, Biến tần, HMI, Servo... từ kinh nghiệm làm việc, lập trình và vận hành thiết bị tự động hoá công nghiệp.",
    image: "/img/project-docs.svg",
    link: "/docs",
    date: "2025",
    tags: ["PLC", "Inverter", "HMI", "Servo"],
    status: "Active",
  },
  {
    title: "Share Tools",
    description:
      "Bộ công cụ tiện ích hỗ trợ tính toán tần số, tra cứu mã lỗi biến tần, chuyển đổi, sacle đơn vị...",
    image: "/img/project-tools.svg",
    link: "/tools",
    date: "2025",
    tags: ["Calculator", "Converter"],
    status: "WIP",
  },
];

const statusColors = {
  Active: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  WIP: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  Archived: "bg-zinc-500/15 text-zinc-400 border-zinc-500/30",
};

function ProjectCard({ project }) {
  return (
    <Link
      href={project.link}
      className={cn(
        "group flex flex-col gap-0 sm:flex-row sm:gap-5",
        "overflow-hidden rounded-xl border border-edge",
        "bg-card/30 transition-all duration-300 hover:bg-muted/40",
        "text-inherit no-underline",
        "hover:shadow-lg hover:shadow-primary/5",
        "hover:border-primary/30",
      )}
    >
      <div
        className="relative h-44 w-full shrink-0 overflow-hidden bg-muted/20
          sm:h-auto sm:w-52"
      >
        <img
          src={withBasePath(project.image)}
          alt={project.title}
          className="h-full w-full object-cover transition-transform
            duration-500 ease-out group-hover:scale-105"
        />
        <span
          className={cn(
            `absolute top-2.5 right-2.5 rounded-full border px-2 py-0.5
            text-[10px] font-bold tracking-wider uppercase`,
            statusColors[project.status] || statusColors.Active,
          )}
        >
          {project.status}
        </span>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-4 sm:py-4 sm:pr-4 sm:pl-0">
        <div className="flex items-start justify-between gap-2">
          <h3
            className="m-0 line-clamp-1 text-base font-bold text-foreground
              transition-colors group-hover:text-primary sm:text-lg"
          >
            {project.title}
          </h3>
          <ArrowUpRight
            className="size-4 shrink-0 text-muted-foreground opacity-0
              transition-all group-hover:translate-x-0.5
              group-hover:-translate-y-0.5 group-hover:opacity-100"
          />
        </div>

        <div
          className="mt-1.5 flex items-center gap-3 text-[11px]
            text-muted-foreground"
        >
          <span className="inline-flex items-center gap-1">
            <Calendar className="size-3" />
            {project.date}
          </span>
          <span className="inline-flex items-center gap-1">
            <Layers className="size-3" />
            {project.tags.length} stacks
          </span>
        </div>

        <p
          className="m-0 mt-2 line-clamp-2 text-xs leading-relaxed
            text-muted-foreground sm:line-clamp-3 sm:text-sm"
        >
          {project.description}
        </p>

        <div className="mt-auto flex flex-wrap gap-1.5 pt-3">
          {project.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-md border border-input/30 bg-muted/60 px-2
                py-0.5 text-[10px] font-medium text-muted-foreground"
            >
              {tag}
            </span>
          ))}
        </div>
      </div>
    </Link>
  );
}

function CardProjectAbout() {
  return (
    <div className="flex flex-col gap-4">
      {projects.map((project) => (
        <ProjectCard key={project.title} project={project} />
      ))}
    </div>
  );
}

/* ------------------------------ Main (gốc) ------------------------------ */
const infor = [
  { name: "Work", value: myData.work_at, icon: Pickaxe },
  { name: "Location", value: myData.address, icon: MapPin },
  {
    name: "Email",
    value: myData.email,
    icon: Mail,
    link: `mailto:${myData.email}`,
  },
  {
    name: "GitHub",
    value: "@2Naq",
    icon: GithubIcon,
    link: myData.link_github,
  },
];

export function MainAbout() {
  return (
    <main
      className="max-w-screen overflow-x-hidden bg-background px-2 font-mono
        text-foreground"
    >
      <div className="flex p-5">
        <div
          className={cn(
            "relative flex h-64 w-full flex-col items-center justify-center",
            "bg-size-[40px_40px] bg-center",
            "bg-[linear-gradient(to_right,#e4e4e7_1px,transparent_1px),linear-gradient(to_bottom,#e4e4e7_1px,transparent_1px)]",
            "dark:bg-[linear-gradient(to_right,#262626_1px,transparent_1px),linear-gradient(to_bottom,#262626_1px,transparent_1px)]",
            "mask-[radial-gradient(ellipse_at_center,black_95%,transparent_80%)]",
          )}
        >
          <div className="shimmer">
            <h1
              className="bg-linear-to-b from-zinc-950 via-slate-900 to-zinc-700
                bg-clip-text text-4xl font-black tracking-tight text-transparent
                drop-shadow-[0_4px_12px_rgba(0,0,0,0.25)] sm:text-6xl
                md:text-7xl dark:from-white dark:via-zinc-200 dark:to-zinc-500
                dark:drop-shadow-[0_0_20px_rgba(255,255,255,0.15)]"
            >
              {myData.brand_name}
            </h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {myData.sub_brand}
          </p>
        </div>
      </div>
      <div className="mx-auto min-h-screen border-x border-edge md:max-w-3xl">
        <Separator />
        <div className="flex flex-row border-edge sm:flex-row">
          <div className="shrink-0 border-r border-edge p-2">
            <div className="mx-0.5 my-0.75">
              <img
                src={myData.avt}
                alt="Avatar"
                className="size-32 rounded-full ring-1 ring-border ring-offset-2
                  ring-offset-background select-none sm:size-40"
              />
            </div>
          </div>

          <div className="flex w-full flex-1 flex-col sm:w-2/3">
            <Separator className="bg-separator grow border-none before:hidden" />
            <div className="border-t border-edge p-4">
              <h1
                className="mb-1 flex items-center gap-2 text-3xl font-semibold"
              >
                {`${myData.fullName || "anTng"} (${myData.user_name})`}
                <VerifiedIcon className="size-[0.6em] text-blue-500" />
              </h1>
              <p className="m-0 text-sm text-gray-500 dark:text-gray-400">
                {myData.title}
              </p>
            </div>
          </div>
        </div>
        <Separator />

        <div className="p-2 sm:p-4">
          <div
            className="overflow-hidden rounded-xl border border-edge bg-card/30"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2">
              {infor.map((item, index) => {
                const isEven = index % 2 === 0;
                const isLastRowOnDesktop =
                  index >= infor.length - (infor.length % 2 === 0 ? 2 : 1);
                const isLast = index === infor.length - 1;
                const Component = item.link ? "a" : "div";
                const Icon = item.icon;

                return (
                  <Component
                    key={index}
                    href={item?.link}
                    target={
                      item?.link?.startsWith("http") ? "_blank" : undefined
                    }
                    rel={
                      item?.link?.startsWith("http")
                        ? "noopener noreferrer"
                        : undefined
                    }
                    className={cn(
                      `flex items-start gap-3.5 border-edge p-4 text-inherit
                      no-underline`,
                      item.link &&
                        `group cursor-pointer transition-colors
                        hover:bg-muted/30`,
                      isEven && "sm:border-r",
                      !isLastRowOnDesktop && "border-b",
                      !isLast && "max-sm:border-b",
                    )}
                  >
                    <div
                      className="flex size-9 shrink-0 items-center
                        justify-center rounded-lg border border-input/30
                        bg-muted/40 text-foreground/80 transition-colors
                        group-hover:text-foreground"
                    >
                      <Icon className="size-4" />
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <span
                        className="text-[11px] font-semibold tracking-wider
                          text-muted-foreground uppercase"
                      >
                        {item.name}
                      </span>
                      <span
                        className="line-clamp-2 text-sm font-semibold
                          text-foreground"
                      >
                        {item.value}
                      </span>
                    </div>
                    {item.link && (
                      <ArrowUpRight
                        className="ml-auto hidden size-3 shrink-0
                          text-muted-foreground/60 transition-all
                          group-hover:flex group-hover:translate-x-1
                          group-hover:text-foreground/50"
                      />
                    )}
                  </Component>
                );
              })}
            </div>
          </div>
        </div>

        <Separator />

        <div className="p-2 sm:p-4">
          <div className="mb-4 flex items-center gap-2">
            <div
              className="flex size-7 shrink-0 items-center justify-center
                rounded-md border border-input/30 bg-muted/40
                text-foreground/80"
            >
              <FolderKanban className="size-3.5" />
            </div>
            <h2
              className="m-0 text-sm font-bold tracking-wide
                text-muted-foreground uppercase"
            >
              Projects
            </h2>
          </div>
          <CardProjectAbout />
        </div>

        <Separator />

        <div className="mx-auto max-w-3xl p-6">
          <Link
            className="inline-flex w-full items-center justify-center gap-2
              rounded-lg bg-gray-900 px-6 py-3 font-semibold text-white
              no-underline transition-opacity hover:opacity-90 sm:w-auto
              dark:bg-white dark:text-black"
            href="/docs"
          >
            Xem tài liệu
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M14 5l7 7m0 0l-7 7m7-7H3"
              ></path>
            </svg>
          </Link>
        </div>
      </div>
    </main>
  );
}
