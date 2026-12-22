"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import MathRendererBlock, { MathRenderInline } from "@/components/MathRenderer";
import {
  BookOpenCheck,
  Calculator,
  CheckCircle2,
  Crosshair,
  Maximize2,
  ArrowRight,
  Layers,
  Activity,
} from "lucide-react";
import { CONFIG_STEPS_GUIDE } from "../utils/servoGlossaryData";

const MECHANISM_FORMULA_CHEATSHEET = [
  {
    name: "1. Vít me bi (Ball Screw)",
    mode: "Linear mode",
    latex: String.raw`L_{\text{rev}} = P_b \quad (\text{mm/rev})`,
    example: String.raw`Vít me bước $P_b = 10\text{ mm} \Rightarrow L_{\text{rev}} = 10.00\text{ mm/rev}$.`,
    note: String.raw`Chính xác cao, cứng vững lớn. Bước vít tiêu chuẩn: $P_b = 4, 5, 10, 16, 20\text{ mm}$.`,
  },
  {
    name: "2. Dây đai răng & Puly (Timing Belt)",
    mode: "Linear mode",
    latex: String.raw`L_{\text{rev}} = Z_{\text{pulley}} \times p = \pi \cdot D_{\text{pitch}}`,
    example: String.raw`Puly $Z = 24$ răng, đai HTD 5M ($p = 5\text{ mm}$) $\Rightarrow L_{\text{rev}} = 24 \times 5 = 120.00\text{ mm}$.`,
    note: "Luôn tính theo Số răng × Bước đai sẽ chính xác tuyệt đối hơn lấy thước kẹp đo đường kính ngoài!",
  },
  {
    name: "3. Thanh răng – Bánh răng (Rack & Pinion)",
    mode: "Linear mode",
    latex: String.raw`L_{\text{rev}} = \pi \times m \times Z_{\text{pinion}}`,
    example: String.raw`Mô-đun $m = 2$, Pinion $Z = 20$ răng $\Rightarrow L_{\text{rev}} = 40\pi \approx 125.6637\text{ mm}$.`,
    note: String.raw`Thường kết hợp hộp số hành tinh $i = 5:1$ hoặc $10:1$ để nhân mô-men và tăng độ phân giải.`,
  },
  {
    name: "4. Bàn xoay chia độ (Rotary Table)",
    mode: "Rotation mode",
    latex: String.raw`L_{\text{rev}} = 360.00^\circ \quad (\text{Cycle} = 360^\circ)`,
    example: String.raw`Bật Rotation mode, nhập Cycle of rotation $= 360.00 \Rightarrow$ tọa độ tự cuộn $360^\circ \to 0^\circ$.`,
    note: String.raw`Hộp giảm tốc bàn xoay rỗng (Hollow Rotary) thường có tỷ số truyền $10:1$, $18:1$ hoặc $30:1$.`,
  },
  {
    name: "5. Con lăn kéo màng (Feed Roller)",
    mode: "Linear mode",
    latex: String.raw`L_{\text{rev}} = \pi \times D_{\text{roller}}`,
    example: String.raw`Lô kéo đường kính $D = 60\text{ mm} \Rightarrow L_{\text{rev}} = 60\pi \approx 188.4956\text{ mm}$.`,
    note: String.raw`Nếu màng bao bì có độ trượt nhẹ, hiệu chỉnh lại đường kính hiệu dụng $D_{\text{eff}}$ theo chiều dài cắt thực tế.`,
  },
];

export default function ConfigurationGuidePanel() {
  const [previewImg, setPreviewImg] = useState(null);

  return (
    <div className="space-y-6">
      {/* Phần 1: Bản đồ Công thức Quy đổi Xung & Cơ khí Cốt lõi (KaTeX) */}
      <Card className="border-border shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
            <Calculator className="h-5 w-5 text-primary" />
            Nguyên Lý & Hệ Thống Công Thức Quy Đổi Cơ Khí → Xung Servo
          </CardTitle>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Dù điều khiển qua mạng <strong>EtherCAT</strong> hay phát xung{" "}
            <strong>PTO truyền thống</strong>, toàn bộ phép quy đổi vị trí, tần
            số và mô-men của hệ thống Servo đều tuân theo các phương trình chuẩn
            dưới đây:
          </p>
        </CardHeader>

        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            {/* Công thức A: PLC Editor 2 Unit Conversion */}
            <div
              className="flex flex-col justify-between space-y-3 rounded-2xl
                border border-border/80 bg-muted/35 p-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-sm font-bold text-foreground sm:text-base"
                  >
                    A. Công thức Trục Motion / EtherCAT (PLC Editor 2)
                  </span>
                  <Badge variant="secondary" className="font-mono text-xs">
                    LX6V / LX6A
                  </Badge>
                </div>

                <div
                  className="bg-grid flex min-h-22 items-center justify-center
                    overflow-x-auto rounded-xl border border-border
                    bg-background px-4 py-3"
                >
                  <MathRendererBlock
                    formula={String.raw`N_{\text{pulse}} = \frac{\text{PPR} \times G_{\text{num}}}{L_{\text{rev}} \times G_{\text{den}}} \times S`}
                  />
                </div>
              </div>

              <ul
                className="space-y-1.5 text-xs leading-relaxed
                  text-muted-foreground sm:text-sm"
              >
                <li>
                  •{" "}
                  <MathRenderInline
                    text={String.raw`$\text{PPR}$: Số xung Encoder trên 1 vòng quay Motor (VD: $2^{17} = 131{,}072\text{ pulse/rev}$).`}
                  />
                </li>
                <li>
                  •{" "}
                  <MathRenderInline
                    text={String.raw`$L_{\text{rev}}$: Quãng đường bàn máy dịch chuyển trên 1 vòng trục tải ($\text{mm}$ hoặc $^\circ$).`}
                  />
                </li>
                <li>
                  •{" "}
                  <MathRenderInline
                    text={String.raw`$G_{\text{num}} / G_{\text{den}}$: Tử số hộp số ($N_{\text{motor}}$ hoặc răng tải $Z_2$) / Mẫu số ($N_{\text{load}}$ hoặc răng motor $Z_1$).`}
                  />
                </li>
                <li>
                  •{" "}
                  <MathRenderInline
                    text={String.raw`$S$: Khoảng cách hành trình cần di chuyển (`}
                  />
                  <code className="font-mono">moving distance</code>).
                </li>
              </ul>
            </div>

            {/* Công thức B: PTO + Electronic Gear */}
            <div
              className="flex flex-col justify-between space-y-3 rounded-2xl
                border border-border/80 bg-muted/35 p-4"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-sm font-bold text-foreground sm:text-base"
                  >
                    B. Công thức Phát xung PTO & Bánh răng điện tử (6091h)
                  </span>
                  <Badge variant="secondary" className="font-mono text-xs">
                    LX5V / FX3U + VD2/VD3E
                  </Badge>
                </div>

                <div
                  className="bg-grid flex min-h-22 flex-col items-center
                    justify-center gap-1 overflow-x-auto rounded-xl border
                    border-border bg-background px-4 py-3"
                >
                  <MathRendererBlock
                    formula={String.raw`\frac{\text{CMX}}{\text{CDV}} = \frac{\text{PPR} \times G_{\text{num}} \times \Delta s}{L_{\text{rev}} \times G_{\text{den}}}, \qquad f_{\text{pulse}} = \frac{V}{\Delta s}`}
                  />
                </div>
              </div>

              <ul
                className="space-y-1.5 text-xs leading-relaxed
                  text-muted-foreground sm:text-sm"
              >
                <li>
                  •{" "}
                  <MathRenderInline
                    text={String.raw`$\Delta s$: Độ phân giải 1 xung lệnh PLC mong muốn (VD: $\Delta s = 0.01\text{ mm/pulse}$).`}
                  />
                </li>
                <li>
                  •{" "}
                  <MathRenderInline
                    text={String.raw`$N_{\text{cmd}} = \frac{S}{\Delta s}$: Tổng xung phát trong lệnh PLC (`}
                  />
                  <code className="font-mono">DRVI / DRVA</code>).
                </li>
                <li>
                  •{" "}
                  <MathRenderInline
                    text={String.raw`$f_{\text{pulse}}$: Tần số phát xung ($\text{Hz}$), phải thỏa $f_{\text{pulse}} \le f_{\text{PLC,max}}$ ($200\text{ kHz}$).`}
                  />
                </li>
                <li>
                  •{" "}
                  <MathRenderInline
                    text={String.raw`Giới hạn hợp lệ trên Drive WECON: $\frac{1}{1000} \le \frac{\text{CMX}}{\text{CDV}} \le 1000$ (ngoài dải báo lỗi `}
                  />
                  <strong className="text-red-500">Er.35</strong>).
                </li>
              </ul>
            </div>
          </div>

          {/* Công thức C: Động học Biên dạng Vận tốc & Mô-men Tải */}
          <div className="rounded-2xl border border-border/80 bg-muted/25 p-4">
            <div
              className="mb-3 flex items-center gap-2 text-sm font-bold
                text-foreground sm:text-base"
            >
              <Activity className="h-4 w-4 text-primary" />
              C. Công Thức Động Học Bước Chạy (T / S / Quintic) & Ước Tính
              Mô-men Tải
            </div>
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              <div
                className="bg-grid flex flex-col items-center justify-center
                  overflow-x-auto rounded-xl border border-border bg-background
                  px-3 py-2.5"
              >
                <MathRendererBlock
                  formula={String.raw`t_{\text{move}} = 2\,t_{\text{acc}} + \frac{S - V_{\max}\cdot t_{\text{acc}}}{V_{\max}}, \quad a_{\text{peak}} = k_c \cdot \frac{V_{\max}}{t_{\text{acc}}}`}
                />
                <div className="mt-1 text-center text-xs text-muted-foreground">
                  <MathRenderInline
                    text={String.raw`Hệ số đường cong: $k_c = 1.0$ (T-shaped), $k_c = 1.5$ (S-shaped), $k_c = 1.875$ (Quintic)`}
                  />
                </div>
              </div>

              <div
                className="bg-grid flex flex-col items-center justify-center
                  overflow-x-auto rounded-xl border border-border bg-background
                  px-3 py-2.5"
              >
                <MathRendererBlock
                  formula={String.raw`T_{\text{motor}} = \frac{(m\cdot g\cdot \mu + m\cdot a_{\text{peak}})\cdot L_{\text{rev}}}{2\pi \cdot \eta \cdot i_{\text{gear}}}, \quad P = \frac{T_{\text{motor}} \cdot 2\pi \cdot n}{60}`}
                />
                <div className="mt-1 text-center text-xs text-muted-foreground">
                  <MathRenderInline
                    text={String.raw`$i_{\text{gear}} = \frac{G_{\text{num}}}{G_{\text{den}}}$: Tỷ số giảm tốc; $\eta \approx 0.9$: Hiệu suất cơ khí; $n$: Tốc độ ($\text{RPM}$)`}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Bảng tra nhanh Bước tiến 1 vòng (Workbench movement per circle) cho 5 hệ cơ khí */}
          <div className="space-y-2.5">
            <div
              className="flex items-center gap-2 text-sm font-bold
                text-foreground sm:text-base"
            >
              <Layers className="h-4 w-4 text-primary" />
              Bảng Công Thức Tính &ldquo;Workbench movement per circle&rdquo; (
              <MathRenderInline text={String.raw`$L_{\text{rev}}$`} />) Cho 5 Cơ
              Cấu Cơ Khí
            </div>
            <div
              className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
            >
              {MECHANISM_FORMULA_CHEATSHEET.map((item) => (
                <div
                  key={item.name}
                  className="flex flex-col justify-between rounded-xl border
                    border-border bg-card p-3.5"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-foreground">
                        {item.name}
                      </span>
                      <span
                        className="shrink-0 rounded bg-muted px-2 py-0.5
                          font-mono text-[11px] text-muted-foreground"
                      >
                        {item.mode}
                      </span>
                    </div>

                    <div
                      className="bg-grid flex min-h-13 items-center
                        justify-center overflow-x-auto rounded-lg border
                        border-border bg-background px-2.5 py-1.5"
                    >
                      <MathRendererBlock formula={item.latex} />
                    </div>

                    <p className="text-xs leading-relaxed text-foreground/90">
                      <MathRenderInline text={item.example} />
                    </p>
                  </div>
                  <p
                    className="mt-2.5 border-t border-border/60 pt-2 text-xs
                      leading-relaxed text-muted-foreground"
                  >
                    <MathRenderInline text={item.note} />
                  </p>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Phần 2: Hướng dẫn 5 bước cấu hình thực tế kèm ảnh minh họa phần mềm */}
      <div className="space-y-4">
        <div
          className="flex flex-col gap-1 sm:flex-row sm:items-center
            sm:justify-between"
        >
          <div>
            <h2
              className="flex items-center gap-2 text-lg font-bold
                text-foreground sm:text-xl"
            >
              <BookOpenCheck className="h-5 w-5 text-primary" />
              Quy Trình 5 Bước Cấu Hình Trục Servo Thực Tế (Kèm Ảnh Giao Diện
              Minh Họa)
            </h2>
            <p className="text-sm text-muted-foreground">
              Nhấn vào bất kỳ hình ảnh giao diện nào để phóng to độ phân giải
              gốc (Full HD).
            </p>
          </div>
        </div>

        <div className="space-y-5">
          {CONFIG_STEPS_GUIDE.map((item) => (
            <Card
              key={item.step}
              className="overflow-hidden border-border shadow-sm"
            >
              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Cột trái: Ảnh chụp màn hình thực tế có nút Zoom */}
                <div
                  className="flex flex-col justify-center border-b
                    border-border/70 bg-muted/40 p-4 lg:col-span-5 lg:border-r
                    lg:border-b-0"
                >
                  <button
                    type="button"
                    onClick={() => setPreviewImg(item)}
                    className="group relative block overflow-hidden rounded-xl
                      border border-border bg-black/5 shadow-sm transition-all
                      hover:shadow-md"
                  >
                    <img
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      className="h-auto w-full object-contain
                        transition-transform duration-300 group-hover:scale-102"
                    />
                    <span
                      className="absolute right-2.5 bottom-2.5 flex items-center
                        gap-1.5 rounded-lg border border-border bg-background/90
                        px-2.5 py-1 text-xs font-medium text-foreground
                        shadow-sm"
                    >
                      <Maximize2 className="h-3.5 w-3.5" /> Phóng to ảnh
                    </span>
                  </button>
                </div>

                {/* Cột phải: Giải thích từng mục thông số */}
                <div className="flex flex-col justify-between p-5 lg:col-span-7">
                  <div className="space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="px-2.5 py-0.5 text-xs font-bold">
                        Bước {item.step} / 5
                      </Badge>
                      <Badge variant="outline" className="font-mono text-xs">
                        {item.tabName}
                      </Badge>
                    </div>

                    <h3
                      className="text-base font-bold text-foreground sm:text-lg"
                    >
                      {item.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {item.summary}
                    </p>

                    <div className="space-y-2.5 pt-1">
                      {item.checkpoints.map((cp) => (
                        <div
                          key={cp.param}
                          className="rounded-xl border border-border/70
                            bg-muted/30 p-3"
                        >
                          <div
                            className="flex items-center gap-1.5 font-mono
                              text-xs font-bold text-foreground sm:text-sm"
                          >
                            <CheckCircle2
                              className="h-4 w-4 shrink-0 text-emerald-500"
                            />
                            {cp.param}
                          </div>
                          <p
                            className="mt-1 pl-5.5 text-xs leading-relaxed
                              text-muted-foreground sm:text-sm"
                          >
                            <MathRenderInline text={cp.meaning} />
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {item.step === 5 && (
                    <div
                      className="mt-4 flex flex-wrap items-center
                        justify-between gap-3 border-t border-border/70 pt-3.5"
                    >
                      <span className="text-xs text-muted-foreground sm:text-sm">
                        Muốn xem hoạt ảnh đường đi trục vít me của từng Mode 1 ~
                        35?
                      </span>
                      <Link href="/tools/vd3e-homing-simulator">
                        <Button size="sm" variant="default" className="gap-1.5">
                          <Crosshair className="h-4 w-4" />
                          Mở Trình Mô Phỏng Homing VD3E
                          <ArrowRight className="h-4 w-4" />
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>

      {/* Dialog xem ảnh lớn (tự động khóa cuộn nền) */}
      <Dialog
        open={Boolean(previewImg)}
        onOpenChange={(open) => {
          if (!open) setPreviewImg(null);
        }}
      >
        <DialogContent
          className="max-h-[92vh] overflow-y-auto overscroll-contain p-4
            sm:max-w-5xl sm:p-6"
        >
          {previewImg && (
            <>
              <DialogHeader className="pr-8">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge>Bước {previewImg.step} / 5</Badge>
                  <Badge variant="outline" className="font-mono text-xs">
                    {previewImg.tabName}
                  </Badge>
                </div>
                <DialogTitle className="text-base font-bold sm:text-lg">
                  {previewImg.title}
                </DialogTitle>
                <DialogDescription className="text-xs sm:text-sm">
                  {previewImg.summary}
                </DialogDescription>
              </DialogHeader>
              <div
                className="flex items-center justify-center overflow-hidden
                  rounded-xl border border-border bg-muted/30 p-2"
              >
                <img
                  src={previewImg.image}
                  alt={previewImg.title}
                  className="mx-auto h-auto max-h-[74vh] w-auto rounded-lg
                    object-contain"
                />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
