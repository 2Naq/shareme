import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { myData } from "@/constants/my-data";
import { withBasePath } from "@/lib/base-path";
import { ClassicNavbar } from "@/components/classic/ClassicNavbar";

/** Trang chủ giữ nguyên giao diện cũ (Docusaurus): chào mừng + gif + nút "Get started", footer nhỏ luôn neo sát cuối trang. */
export default function HomePage() {
  return (
    <>
      <ClassicNavbar />
      <div
        className="custom-layout-wrapper flex min-h-[calc(100vh-60px)] flex-col
          bg-background"
      >
        <main
          className="container mx-auto flex flex-1 flex-col items-center
            justify-center px-4 py-6 text-center"
        >
          <h1 className="text-6xl font-bold text-primary">
            Welcom to {myData.brand_name}
          </h1>
          <p className="mt-2 text-xl text-muted-foreground">
            Practice - Challenge - Persevere
          </p>

          <div className="w-full sm:max-w-112.5">
            <img
              src={withBasePath("/img/dribbble_1.gif")}
              alt="hello"
              className="w-full rounded-2xl"
            />
          </div>
          <Link
            className="mt-4 inline-flex w-full items-center justify-center gap-2
              rounded-lg bg-black py-3 pr-4 pl-6 font-semibold text-white
              no-underline transition-opacity hover:opacity-90 sm:w-auto"
            href="/docs"
          >
            <span className="mb-0.5 leading-none">Get started</span>
            <ArrowRight className="size-5" />
          </Link>
        </main>

        <footer className="mt-auto py-4 text-center">
          <div
            className="container mx-auto flex flex-wrap items-center
              justify-center gap-x-2 gap-y-1 px-4 text-xs
              text-muted-foreground/80"
          >
            <span>ShareMe · {myData.brand_name}</span>
            <span>·</span>
            <Link
              href="/privacy"
              className="hover:text-primary hover:underline"
            >
              Privacy Policy
            </Link>
            <span>·</span>
            <Link href="/terms" className="hover:text-primary hover:underline">
              Terms of Service
            </Link>
          </div>
        </footer>
      </div>
    </>
  );
}
