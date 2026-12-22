"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Check,
  Cpu,
  Download,
  Info,
  Monitor,
  Package,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { BASE_PATH } from "@/lib/base-path";
import { TOOLS_REGISTRY } from "@/lib/tools-registry";

type PwaMode = "all" | "docs" | "tools";

export default function PwaInstallHubPage() {
  const [currentMode, setCurrentMode] = useState<PwaMode>("all");
  const [canInstall, setCanInstall] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const params = new URLSearchParams(window.location.search);
    const rawMode =
      params.get("pwa") || localStorage.getItem("pwa-preference") || "all";
    if (rawMode === "all" || rawMode === "docs" || rawMode === "tools") {
      setCurrentMode(rawMode);
    }

    const checkPrompt = () => {
      setCanInstall(Boolean(window.deferredPrompt));
    };

    window.addEventListener("pwa-install-prompt-ready", checkPrompt);
    window.addEventListener("beforeinstallprompt", checkPrompt);
    checkPrompt();

    return () => {
      window.removeEventListener("pwa-install-prompt-ready", checkPrompt);
      window.removeEventListener("beforeinstallprompt", checkPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (typeof window === "undefined") return;
    const promptEvent = window.deferredPrompt;
    if (!promptEvent) {
      alert(
        "Trình duyệt chưa sẵn sàng cài đặt tự động hoặc ứng dụng đã được cài đặt. Bạn có thể nhấn biểu tượng Cài đặt (⊕) ngay trên thanh địa chỉ trình duyệt.",
      );
      return;
    }

    promptEvent.prompt();
    await promptEvent.userChoice;
    window.deferredPrompt = null;
    setCanInstall(false);
  };

  const handleSwitchMode = (mode: PwaMode) => {
    if (typeof window === "undefined") return;
    localStorage.setItem("pwa-preference", mode);
    window.location.href = `${BASE_PATH}/pwa?pwa=${mode}`;
  };

  const profiles: {
    id: PwaMode;
    title: string;
    subtitle: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    features: string[];
    previewHref: string;
    previewLabel: string;
  }[] = [
    {
      id: "all",
      title: "ShareMe (Hợp Nhất)",
      subtitle: "manifest-all.json",
      description:
        "Bản đầy đủ nhất: tích hợp toàn bộ Sổ tay kỹ thuật PLC/Servo/Biến tần, Blog thực chiến, Tìm kiếm Offline Orama và tất cả Công cụ tính toán trong 1 ứng dụng duy nhất.",
      icon: Package,
      features: [
        "Đầy đủ tài liệu PLC, Servo EtherCAT, Biến tần",
        `Tích hợp trọn bộ ${TOOLS_REGISTRY.length} công cụ tính toán & mô phỏng`,
        "Tìm kiếm tức thì Offline không cần Internet",
      ],
      previewHref: "/",
      previewLabel: "Mở Trang chủ",
    },
    {
      id: "docs",
      title: "ShareMe Docs",
      subtitle: "manifest-docs.json",
      description:
        "Khởi động thẳng vào giao diện đọc tài liệu kỹ thuật & bảng tra mã lỗi. Tối ưu cho kỹ sư muốn tra cứu nhanh tập lệnh và sơ đồ chân tại hiện trường.",
      icon: BookOpen,
      features: [
        "Mở trực tiếp Trung tâm Sổ tay theo Hãng",
        "Tra cứu mã lỗi biến tần & thanh ghi CoE 0x6000",
        "Đọc bài viết Blog kỹ thuật ngoại tuyến",
      ],
      previewHref: "/docs",
      previewLabel: "Mở Tài liệu",
    },
    {
      id: "tools",
      title: "ShareMe Tools",
      subtitle: "manifest-tools.json",
      description:
        "Khởi động trực tiếp vào bảng điều khiển Công cụ Kỹ thuật (/tools) như một phần mềm máy tính chuyên dụng trên điện thoại hoặc laptop đi công trình.",
      icon: Cpu,
      features: [
        "Tính tỷ số truyền trục Servo & mô phỏng Homing VD3E",
        "Quy đổi Analog 4–20mA, Modbus HEX/CRC16, Sụt áp",
        "Tạo & quét mã QR tem nhãn tủ điện bằng Camera",
      ],
      previewHref: "/tools",
      previewLabel: "Mở Công cụ",
    },
  ];

  const modeNames: Record<PwaMode, string> = {
    all: "Bản Hợp Nhất (Docs + Tools)",
    docs: "Bản Chuyên Tài Liệu (Docs)",
    tools: "Bản Chuyên Công Cụ (Tools)",
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="text-center">
        <div
          className="inline-flex items-center gap-2 rounded-full border
            border-primary/25 bg-primary/10 px-3.5 py-1 text-xs font-semibold
            tracking-wider text-primary uppercase"
        >
          <Sparkles className="size-3.5" />
          Progressive Web App · Offline Ready
        </div>
        <h1
          className="mt-4 text-3xl font-extrabold tracking-tight text-foreground
            sm:text-5xl"
        >
          Cài Đặt Ứng Dụng ShareMe PWA
        </h1>
        <p
          className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed
            text-muted-foreground sm:text-base"
        >
          Cài đặt trực tiếp lên màn hình điện thoại hoặc máy tính của bạn. Tra
          cứu sổ tay PLC/Servo và chạy công cụ tính toán ngay tại tủ điện nhà
          máy ngay cả khi mất sóng mạng.
        </p>
      </div>

      {/* Active Manifest Banner */}
      <div
        className="mx-auto mt-8 flex max-w-3xl items-center gap-3.5 rounded-2xl
          border border-primary/25 bg-primary/5 p-4"
      >
        <div
          className="flex size-10 shrink-0 items-center justify-center
            rounded-xl bg-primary/15 text-primary"
        >
          <Info className="size-5" />
        </div>
        <div className="text-xs sm:text-sm">
          <div className="font-medium text-foreground">
            Cấu hình Manifest đang kích hoạt:{" "}
            <span className="font-bold text-primary">
              {modeNames[currentMode]}
            </span>
          </div>
          <div className="mt-0.5 text-xs text-muted-foreground">
            Muốn cài đặt chế độ khởi động khác? Nhấn{" "}
            <strong>&ldquo;Chuyển sang cấu hình này&rdquo;</strong> ở thẻ bên
            dưới.
          </div>
        </div>
      </div>

      {/* 3 Profiles Grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {profiles.map((profile) => {
          const Icon = profile.icon;
          const isSelected = currentMode === profile.id;

          return (
            <div
              key={profile.id}
              className={`relative flex flex-col justify-between rounded-2xl
              border bg-card p-6 transition-all ${
                isSelected
                  ? "scale-102 border-primary shadow-md ring-2 ring-primary/20"
                  : "border-border hover:border-primary/40"
              }`}
            >
              {isSelected && (
                <span
                  className="absolute top-0 right-5 -translate-y-1/2
                    rounded-full bg-primary px-3 py-0.5 font-mono text-[10px]
                    font-bold tracking-wider text-primary-foreground uppercase"
                >
                  Đang Kích Hoạt
                </span>
              )}

              <div>
                <div className="flex items-center justify-between">
                  <div
                    className="flex size-12 items-center justify-center
                      rounded-xl border border-primary/20 bg-primary/10
                      text-primary"
                  >
                    <Icon className="size-6" />
                  </div>
                  <span className="font-mono text-[11px] text-muted-foreground">
                    {profile.subtitle}
                  </span>
                </div>

                <h2 className="mt-4 text-xl font-bold text-foreground">
                  {profile.title}
                </h2>
                <p
                  className="mt-2 text-xs leading-relaxed text-muted-foreground
                    sm:text-sm"
                >
                  {profile.description}
                </p>

                <ul className="mt-5 space-y-2.5 border-t border-border/70 pt-4">
                  {profile.features.map((feat) => (
                    <li
                      key={feat}
                      className="flex items-start gap-2 text-xs
                        text-foreground/90"
                    >
                      <Check className="mt-0.5 size-4 shrink-0 text-emerald-500" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 space-y-2">
                {isSelected ? (
                  <button
                    type="button"
                    onClick={handleInstallClick}
                    className={`flex w-full cursor-pointer items-center
                      justify-center gap-2 rounded-xl px-4 py-3 text-xs
                      font-bold transition-all sm:text-sm ${
                        canInstall
                          ? `bg-primary text-primary-foreground shadow-sm
                            hover:opacity-92`
                          : `border border-border bg-muted
                            text-muted-foreground`
                      }`}
                  >
                    <Download className="size-4" />
                    {canInstall
                      ? `Cài đặt ${profile.title}`
                      : "Dùng nút (⊕) trên thanh địa chỉ để cài"}
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSwitchMode(profile.id)}
                    className="flex w-full cursor-pointer items-center
                      justify-center gap-2 rounded-xl border border-primary/35
                      bg-primary/5 px-4 py-3 text-xs font-semibold text-primary
                      transition-colors hover:bg-primary/12 sm:text-sm"
                  >
                    Chuyển sang cấu hình này
                    <ArrowRight className="size-4" />
                  </button>
                )}

                <Link
                  href={profile.previewHref}
                  className="block text-center text-xs font-medium
                    text-muted-foreground hover:text-primary"
                >
                  {profile.previewLabel} →
                </Link>
              </div>
            </div>
          );
        })}
      </div>

      {/* Device Instructions */}
      <div className="mt-12 rounded-2xl border border-border bg-card p-6 sm:p-8">
        <h2
          className="flex items-center gap-2.5 text-xl font-bold
            text-foreground"
        >
          <Smartphone className="size-5 text-primary" />
          Hướng Dẫn Cài Đặt Theo Thiết Bị
        </h2>

        <div className="mt-6 grid grid-cols-1 gap-8 md:grid-cols-2">
          <div>
            <h3
              className="flex items-center gap-2 text-sm font-bold
                text-foreground"
            >
              <Monitor className="size-4 text-primary" />
              Máy tính (Chrome, Edge, Brave)
            </h3>
            <ol
              className="mt-3 list-inside list-decimal space-y-2 text-xs
                leading-relaxed text-muted-foreground sm:text-sm"
            >
              <li>Chọn cấu hình PWA mong muốn ở 1 trong 3 thẻ phía trên.</li>
              <li>
                Nhấn trực tiếp nút{" "}
                <strong className="text-foreground">Cài đặt...</strong> khi
                trình duyệt bật sẵn lời mời.
              </li>
              <li>
                Hoặc nhấp biểu tượng cài đặt{" "}
                <span
                  className="rounded border border-border bg-muted px-1.5 py-0.5
                    font-mono text-xs font-bold text-foreground"
                >
                  ⊕
                </span>{" "}
                ở góc phải thanh địa chỉ URL và chọn{" "}
                <strong className="text-foreground">Install</strong>.
              </li>
            </ol>
          </div>

          <div>
            <h3
              className="flex items-center gap-2 text-sm font-bold
                text-foreground"
            >
              <Smartphone className="size-4 text-primary" />
              Điện thoại (Android Chrome & iOS Safari)
            </h3>
            <ul
              className="mt-3 space-y-2 text-xs leading-relaxed
                text-muted-foreground sm:text-sm"
            >
              <li>
                <strong className="text-foreground">Android (Chrome):</strong>{" "}
                Nhấn nút <strong className="text-foreground">Cài đặt</strong>{" "}
                hoặc mở menu dấu 3 chấm góc phải → chọn{" "}
                <strong className="text-foreground">
                  Thêm vào Màn hình chính
                </strong>
                .
              </li>
              <li>
                <strong className="text-foreground">
                  iPhone / iPad (Safari):
                </strong>{" "}
                Nhấn nút{" "}
                <strong className="text-foreground">Chia sẻ (Share)</strong> ở
                thanh dưới cùng → cuộn xuống chọn{" "}
                <strong className="text-foreground">
                  Thêm vào MH chính (Add to Home Screen)
                </strong>
                .
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
