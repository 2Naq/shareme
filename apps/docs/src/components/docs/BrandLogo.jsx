import React from "react";
import useBaseUrl from "@docusaurus/useBaseUrl";
import { cn } from "@/lib/utils";

/**
 * Hiển thị Logo thương hiệu sắc nét, tự động chuyển đổi bản sáng/tối (Light/Dark Mode)
 * và tự động sinh Monogram Emblem sang trọng cho các hãng mới chưa có file ảnh logo.
 */
export default function BrandLogo({ brand, className, imgClassName }) {
  const lightLogoUrl = useBaseUrl(brand.logo || "");
  const darkLogoUrl = useBaseUrl(brand.logoDark || brand.logo || "");

  if (!brand.logo) {
    const initials = String(brand.shortName || brand.name || "ID")
      .replace(/[^a-zA-Z0-9\s]/g, "")
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join("")
      .slice(0, 3)
      .toUpperCase();

    return (
      <div
        className={cn(
          "inline-flex items-center gap-2.5 select-none",
          className,
        )}
      >
        <span
          className="flex size-10 items-center justify-center rounded-xl border text-sm font-black tracking-wider shadow-xs"
          style={{
            borderColor: `color-mix(in oklab, ${brand.accent || "#2563eb"} 30%, transparent)`,
            backgroundColor: `color-mix(in oklab, ${brand.accent || "#2563eb"} 12%, transparent)`,
            color: brand.accent || "#2563eb",
          }}
        >
          {initials}
        </span>
        <span className="text-foreground text-xl font-extrabold tracking-tight">
          {brand.shortName}
        </span>
      </div>
    );
  }

  const hasDistinctDarkLogo =
    Boolean(brand.logoDark) && brand.logoDark !== brand.logo;

  return (
    <div
      className={cn(
        "inline-flex items-center justify-center select-none",
        className,
      )}
    >
      <img
        src={lightLogoUrl}
        alt={brand.name}
        loading="lazy"
        className={cn(
          "object-contain transition-transform duration-300",
          brand.logoFit || "h-10 w-auto max-w-[170px]",
          hasDistinctDarkLogo && "dark:hidden",
          imgClassName,
        )}
      />
      {hasDistinctDarkLogo && (
        <img
          src={darkLogoUrl}
          alt={brand.name}
          loading="lazy"
          className={cn(
            "hidden object-contain transition-transform duration-300 dark:block",
            brand.logoFit || "h-10 w-auto max-w-[170px]",
            imgClassName,
          )}
        />
      )}
    </div>
  );
}
