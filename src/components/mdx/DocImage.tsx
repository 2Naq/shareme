import React from "react";
import { withBasePath } from "@/lib/base-path";

export interface DocImageProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  src?: any;
  alt?: string;
  width?: string | number;
  maxWidth?: string | number;
  height?: string | number;
  caption?: string;
  align?: "left" | "center" | "right";
}

export function DocImage({
  src,
  alt = "",
  width = "100%",
  maxWidth = "100%",
  height = "auto",
  caption,
  align = "center",
  className = "",
  style = {},
  ...props
}: DocImageProps) {
  const rawSrc =
    typeof src === "object" && src !== null
      ? src.default || src.src || ""
      : String(src || "");
  const resolvedSrc = withBasePath(rawSrc);

  const formattedWidth = typeof width === "number" ? `${width}px` : width;
  const formattedMaxWidth =
    typeof maxWidth === "number" ? `${maxWidth}px` : maxWidth;
  const formattedHeight = typeof height === "number" ? `${height}px` : height;

  const alignClass =
    align === "left"
      ? "items-start"
      : align === "right"
        ? "items-end"
        : "items-center";

  return (
    <figure
      className={`not-prose my-5 flex flex-col ${alignClass} ${className}`}
    >
      <img
        src={resolvedSrc}
        alt={alt || caption || "Hình ảnh tài liệu kỹ thuật"}
        style={{
          width: formattedWidth,
          maxWidth: formattedMaxWidth,
          height: formattedHeight,
          ...style,
        }}
        loading="lazy"
        className="rounded-lg border border-border/60 object-contain shadow-xs"
        {...props}
      />
      {caption && (
        <figcaption
          className="mt-2 text-center text-xs text-muted-foreground italic"
        >
          {caption}
        </figcaption>
      )}
    </figure>
  );
}

export default DocImage;
