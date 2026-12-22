import React from "react";

interface DownloadItem {
  title?: string;
  description?: string;
  url?: string;
  size?: string;
  badge?: string;
  type?:
    "pdf" | "code" | "archive" | "zip" | "rar" | "excel" | "sheet" | string;
  buttonText?: string;
  hideIcon?: boolean;
}

interface DownloadBoxProps {
  headerTitle?: string;
  headerDescription?: string;
  items?: DownloadItem[];
  title?: string;
  description?: string;
  url?: string;
  size?: string;
  badge?: string;
  type?: string;
  buttonText?: string;
  hideIcon?: boolean;
}

function FileTypeIcon({ type = "pdf" }: { type?: string }) {
  if (type === "code") {
    return (
      <svg
        className="size-6 shrink-0 text-blue-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="2"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    );
  }
  if (type === "archive" || type === "zip" || type === "rar") {
    return (
      <svg
        className="size-6 shrink-0 text-amber-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4"
        />
      </svg>
    );
  }
  if (type === "excel" || type === "sheet") {
    return (
      <svg
        className="size-6 shrink-0 text-emerald-500"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth="2"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
        />
      </svg>
    );
  }
  return (
    <svg
      className="size-6 shrink-0 text-red-500"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="2"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-6 4h4" />
    </svg>
  );
}

export function DownloadBox({
  headerTitle = "Tài Liệu & Tệp Tải Về",
  headerDescription,
  items = [],
  title,
  description,
  url,
  size,
  badge,
  type = "pdf",
  buttonText = "Tải về (Google Drive)",
  hideIcon = false,
}: DownloadBoxProps) {
  const downloadItems: DownloadItem[] =
    items.length > 0
      ? items
      : url
        ? [
            {
              title: title || "Tải tài liệu PDF",
              description,
              url,
              size,
              badge,
              type,
              buttonText,
              hideIcon,
            },
          ]
        : [];

  if (downloadItems.length === 0) return null;

  return (
    <div
      className="not-prose my-6 rounded-2xl border border-border/80
        bg-linear-to-br from-primary/5 via-background to-primary/10 p-4 sm:p-5"
    >
      {(headerTitle || headerDescription) && (
        <div className="mb-3.5 border-b border-border/60 pb-3">
          <div
            className="flex items-center gap-2 text-base font-bold
              text-foreground sm:text-lg"
          >
            <span className="text-xl">🗂️</span>
            <span>{headerTitle}</span>
          </div>
          {headerDescription && (
            <p className="mt-1 mb-0 text-xs text-muted-foreground sm:text-sm">
              {headerDescription}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-col gap-3">
        {downloadItems.map((item, index) => {
          const itemType = item.type || "pdf";
          const itemBtnText = item.buttonText || buttonText;
          return (
            <div
              key={index}
              className="group flex flex-col justify-between gap-3 rounded-xl
                border border-border/60 bg-card p-3.5 transition-all
                hover:border-primary/50 hover:shadow-md sm:flex-row
                sm:items-center sm:gap-4 sm:p-4"
            >
              <div className="flex min-w-0 items-start gap-3">
                <div
                  className="mt-0.5 rounded-lg bg-muted/70 p-2 ring-1
                    ring-border/50"
                >
                  <FileTypeIcon type={itemType} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className="text-sm font-semibold text-foreground
                        transition-colors group-hover:text-primary sm:text-base"
                    >
                      {item.title}
                    </span>
                    {(item.badge || item.size) && (
                      <span
                        className="hidden items-center rounded-md bg-primary/10
                          px-2 py-0.5 text-[11px] font-medium text-primary
                          ring-1 ring-primary/20 ring-inset sm:inline-flex"
                      >
                        {item.badge || item.size}
                      </span>
                    )}
                  </div>
                  <p
                    className="mt-1 mb-0 line-clamp-2 text-xs
                      text-muted-foreground"
                  >
                    {item.description || item.title}
                  </p>
                </div>
              </div>

              <div className="shrink-0 self-end sm:self-center">
                <a
                  href={item.url || "#"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group/btn inline-flex items-center gap-2 rounded-lg
                    bg-primary px-3.5 py-2 text-xs font-semibold
                    text-primary-foreground no-underline shadow-xs
                    transition-all hover:scale-102 hover:bg-primary/90
                    active:scale-98 sm:text-sm"
                >
                  {!item.hideIcon && (
                    <svg
                      className="size-4 shrink-0 transition-transform
                        group-hover/btn:translate-y-0.5"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M4 16v2a2 2 0 002 2h12a2 2 0 002-2v-2"
                      />
                      <polyline points="7 10 12 15 17 10" />
                      <line x1="12" y1="15" x2="12" y2="3" />
                    </svg>
                  )}
                  <span>{itemBtnText}</span>
                </a>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DownloadBox;
