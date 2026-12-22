import { BASE_PATH, stripBasePath } from "@/lib/base-path";
import type { NoteAnchor, SharemeNote } from "./types";

/**
 * Mã hóa thành phần cho chuẩn W3C Text Fragment (`#:~:text=prefix-,start,end,-suffix`).
 * Theo đặc tả W3C, dấu `-`, `,`, `&` bắt buộc phải percent-encode thành `%2D`, `%2C`, `%26`.
 */
export function encodeFragmentPart(text: string): string {
  return encodeURIComponent(text.trim())
    .replace(/-/g, "%2D")
    .replace(/,/g, "%2C")
    .replace(/&/g, "%26");
}

/**
 * Sinh chuỗi W3C Text Fragment từ `quote` (hỗ trợ cả đoạn trích ngắn và đoạn trích dài nhiều câu).
 */
export function buildTextFragment(
  quote: string,
  prefix?: string,
  suffix?: string,
): string {
  const clean = quote.replace(/\s+/g, " ").trim();
  if (!clean) return "";

  const words = clean.split(" ");
  let core = "";
  if (clean.length <= 140 || words.length <= 14) {
    core = encodeFragmentPart(clean);
  } else {
    const startPart = words.slice(0, 6).join(" ");
    const endPart = words.slice(-6).join(" ");
    core = `${encodeFragmentPart(startPart)},${encodeFragmentPart(endPart)}`;
  }

  const pre = prefix?.replace(/\s+/g, " ").trim().slice(-24);
  const suf = suffix?.replace(/\s+/g, " ").trim().slice(0, 24);

  const parts: string[] = [];
  if (pre && pre.length >= 3 && !clean.includes(",")) {
    parts.push(`${encodeFragmentPart(pre)}-`);
  }
  parts.push(core);
  if (suf && suf.length >= 3 && !clean.includes(",")) {
    parts.push(`-${encodeFragmentPart(suf)}`);
  }

  return `text=${parts.join(",")}`;
}

/**
 * Chuẩn hóa đường dẫn nội bộ của ShareMe (bỏ `/shareme`, bỏ hash và bỏ `?quicknote` / `?noteJump` tạm thời).
 */
export function normalizeInternalNoteUrl(rawUrl: string): string {
  if (!rawUrl) return "/";
  try {
    const parsed = new URL(
      rawUrl,
      typeof window !== "undefined"
        ? window.location.origin
        : "https://2naq.github.io",
    );
    const cleanPath = stripBasePath(parsed.pathname) || "/";
    const params = new URLSearchParams(parsed.search);
    params.delete("quicknote");
    params.delete("noteJump");
    params.delete("url");
    params.delete("title");
    params.delete("quote");
    const qs = params.toString();
    return qs ? `${cleanPath}?${qs}` : cleanPath;
  } catch {
    return stripBasePath(rawUrl.split("#")[0]) || "/";
  }
}

/**
 * Sinh URL đầy đủ để mở lại một Note (cả trang ngoài có Text Fragment lẫn trang nội bộ).
 */
export function buildExternalJumpUrl(note: SharemeNote): string {
  const base = note.url.trim();
  if (!base) return "#";
  if (base.includes(":~:text=")) return base;

  const fragment =
    note.anchor?.textFragment ||
    (note.quote
      ? buildTextFragment(note.quote, note.anchor?.prefix, note.anchor?.suffix)
      : "");

  if (!fragment) return base;
  const [withoutHash, existingHash] = base.split("#");
  if (existingHash) {
    return `${withoutHash}#${existingHash}:~:${fragment}`;
  }
  return `${withoutHash}#:~:${fragment}`;
}

/**
 * Tìm thẻ Heading (`h1` ~ `h4` có `id`) gần nhất phía trên một Node trong DOM.
 */
export function findNearestHeading(startNode: Node | null): {
  headingId?: string;
  headingText?: string;
} {
  if (typeof document === "undefined" || !startNode) return {};
  const el =
    startNode.nodeType === Node.ELEMENT_NODE
      ? (startNode as HTMLElement)
      : startNode.parentElement;
  if (!el) return {};

  // 1. Nếu chính nó nằm trong một thẻ heading có id
  const directHeading = el.closest(
    "h1[id], h2[id], h3[id], h4[id]",
  ) as HTMLElement | null;
  if (directHeading?.id) {
    return {
      headingId: directHeading.id,
      headingText: (directHeading.textContent || "")
        .replace(/\s+/g, " ")
        .trim(),
    };
  }

  // 2. Quét danh sách tất cả heading trong trang theo thứ tự xuất hiện DOM
  const allHeadings = Array.from(
    document.querySelectorAll<HTMLElement>(
      "main h1[id], main h2[id], main h3[id], main h4[id], article h1[id], article h2[id], article h3[id], article h4[id], h1[id], h2[id], h3[id], h4[id]",
    ),
  );

  let best: HTMLElement | null = null;
  for (const h of allHeadings) {
    const pos = h.compareDocumentPosition(el);
    if (
      pos & Node.DOCUMENT_POSITION_FOLLOWING ||
      pos & Node.DOCUMENT_POSITION_CONTAINED_BY
    ) {
      best = h;
    }
  }

  if (best?.id) {
    return {
      headingId: best.id,
      headingText: (best.textContent || "").replace(/\s+/g, " ").trim(),
    };
  }
  return {};
}

/**
 * Trích xuất thông tin đoạn bôi đen hiện tại trên trang ShareMe (Quote + Anchor 3 tầng + tọa độ hiển thị Popover).
 */
export function captureCurrentSelection(): {
  quote: string;
  anchor: NoteAnchor;
  rect: DOMRect;
} | null {
  if (typeof window === "undefined") return null;
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed || sel.rangeCount === 0) return null;

  const rawText = sel.toString().replace(/\s+/g, " ").trim();
  if (rawText.length < 3 || rawText.length > 2400) return null;

  const range = sel.getRangeAt(0);
  const anchorEl =
    range.commonAncestorContainer.nodeType === Node.ELEMENT_NODE
      ? (range.commonAncestorContainer as HTMLElement)
      : range.commonAncestorContainer.parentElement;

  if (!anchorEl) return null;

  // Bỏ qua nếu đang bôi đen bên trong Input, Textarea, Dialog hoặc chính Ngăn Ghi Chú
  if (
    anchorEl.closest(
      "input, textarea, [contenteditable='true'], [data-notes-ignore='true'], [data-slot='sheet-content'], [data-slot='dialog-content']",
    )
  ) {
    return null;
  }

  const rect = range.getBoundingClientRect();
  if (rect.width === 0 && rect.height === 0) return null;

  // Lấy ngữ cảnh prefix / suffix từ khối văn bản bao quanh
  const blockEl =
    (anchorEl.closest(
      "p, li, td, th, blockquote, pre, dd, h1, h2, h3, h4",
    ) as HTMLElement | null) || anchorEl;
  const blockText = (blockEl.textContent || "").replace(/\s+/g, " ").trim();
  let prefix: string | undefined;
  let suffix: string | undefined;

  const idx = blockText.indexOf(rawText);
  if (idx !== -1) {
    prefix = blockText.slice(Math.max(0, idx - 32), idx).trim() || undefined;
    suffix =
      blockText.slice(idx + rawText.length, idx + rawText.length + 32).trim() ||
      undefined;
  }

  const { headingId, headingText } = findNearestHeading(range.startContainer);
  const textFragment = buildTextFragment(rawText, prefix, suffix);

  return {
    quote: rawText,
    anchor: {
      headingId,
      headingText,
      prefix,
      suffix,
      textFragment,
    },
    rect,
  };
}

let clearHighlightTimer: ReturnType<typeof setTimeout> | null = null;

/**
 * Cuộn mượt và tô sáng đúng đoạn văn bản của Note bằng W3C CSS Custom Highlight API
 * (KHÔNG chỉnh sửa cây DOM của React — an toàn tuyệt đối 100% với hydration & re-render!).
 */
export function scrollToAndHighlightNote(note: SharemeNote): boolean {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }

  if (clearHighlightTimer) {
    clearTimeout(clearHighlightTimer);
    clearHighlightTimer = null;
  }

  const cssHighlights = (globalThis as any).CSS?.highlights as
    Map<string, any> | undefined;
  const HighlightCtor = (globalThis as any).Highlight as
    (new (...ranges: Range[]) => any) | undefined;

  if (cssHighlights) {
    cssHighlights.delete("shareme-note-active");
  }
  document
    .querySelectorAll(".shareme-note-flash")
    .forEach((el) => el.classList.remove("shareme-note-flash"));

  const headingEl = note.anchor?.headingId
    ? document.getElementById(note.anchor.headingId)
    : null;

  const quoteNorm = (note.quote || "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  // Nếu note không có đoạn trích văn bản (chỉ note cả trang hoặc heading)
  if (!quoteNorm) {
    if (headingEl) {
      headingEl.scrollIntoView({ behavior: "smooth", block: "center" });
      headingEl.classList.add("shareme-note-flash");
      clearHighlightTimer = setTimeout(() => {
        headingEl.classList.remove("shareme-note-flash");
      }, 4200);
      return true;
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
    return true;
  }

  // Tìm trong vùng nội dung chính (article / main / body)
  const root =
    document.querySelector("article") ||
    document.querySelector("main") ||
    document.body;

  // Xây dựng bản đồ text liên tục (chuẩn hóa khoảng trắng) kèm ánh xạ ngược về Text Node + offset
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (
        parent.closest(
          "script, style, noscript, [data-notes-ignore='true'], [data-slot='sheet-content']",
        )
      ) {
        return NodeFilter.FILTER_REJECT;
      }
      return NodeFilter.FILTER_ACCEPT;
    },
  });

  interface CharMapItem {
    node: Text;
    offset: number;
    afterHeading: boolean;
  }

  let normalizedChars = "";
  const charMap: CharMapItem[] = [];
  let prevWasSpace = true;
  let seenHeading = !headingEl;

  let current: Node | null;
  while ((current = walker.nextNode())) {
    const textNode = current as Text;
    if (!seenHeading && headingEl) {
      const rel = headingEl.compareDocumentPosition(textNode);
      if (
        rel & Node.DOCUMENT_POSITION_FOLLOWING ||
        rel & Node.DOCUMENT_POSITION_CONTAINED_BY
      ) {
        seenHeading = true;
      }
    }

    const raw = textNode.data;
    for (let i = 0; i < raw.length; i++) {
      const ch = raw[i];
      const isSpace = /\s/.test(ch);
      if (isSpace) {
        if (!prevWasSpace) {
          normalizedChars += " ";
          charMap.push({
            node: textNode,
            offset: i,
            afterHeading: seenHeading,
          });
          prevWasSpace = true;
        }
      } else {
        normalizedChars += ch.toLowerCase();
        charMap.push({ node: textNode, offset: i, afterHeading: seenHeading });
        prevWasSpace = false;
      }
    }
  }

  // Tìm tất cả vị trí khớp (hoặc khớp 48 ký tự đầu nếu đoạn trích rất dài)
  const needle =
    quoteNorm.length > 160 ? quoteNorm.slice(0, 120).trim() : quoteNorm;
  const preNorm = (note.anchor?.prefix || "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
  const sufNorm = (note.anchor?.suffix || "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

  let bestIdx = -1;
  let bestScore = -1;
  let searchFrom = 0;

  while (searchFrom < normalizedChars.length) {
    const found = normalizedChars.indexOf(needle, searchFrom);
    if (found === -1) break;

    let score = 0;
    if (charMap[found]?.afterHeading) score += 10;
    if (preNorm) {
      const beforeSlice = normalizedChars.slice(
        Math.max(0, found - preNorm.length - 6),
        found,
      );
      if (beforeSlice.includes(preNorm)) score += 5;
    }
    if (sufNorm) {
      const afterPos = found + needle.length;
      const afterSlice = normalizedChars.slice(
        afterPos,
        afterPos + sufNorm.length + 6,
      );
      if (afterSlice.includes(sufNorm)) score += 5;
    }

    if (score > bestScore) {
      bestScore = score;
      bestIdx = found;
    }
    searchFrom = found + 1;
  }

  if (bestIdx !== -1) {
    const endIdx = Math.min(
      charMap.length - 1,
      bestIdx +
        Math.min(quoteNorm.length, normalizedChars.length - bestIdx) -
        1,
    );
    const startRef = charMap[bestIdx];
    const endRef = charMap[endIdx];

    if (startRef && endRef) {
      try {
        const range = document.createRange();
        range.setStart(startRef.node, startRef.offset);
        range.setEnd(
          endRef.node,
          Math.min(endRef.node.data.length, endRef.offset + 1),
        );

        const targetBlock =
          (startRef.node.parentElement?.closest(
            "p, li, tr, blockquote, pre, h1, h2, h3, h4, div",
          ) as HTMLElement | null) || startRef.node.parentElement;

        if (targetBlock) {
          targetBlock.scrollIntoView({ behavior: "smooth", block: "center" });
          targetBlock.classList.add("shareme-note-flash");
        }

        if (cssHighlights && HighlightCtor) {
          cssHighlights.set("shareme-note-active", new HighlightCtor(range));
        }

        clearHighlightTimer = setTimeout(() => {
          if (cssHighlights) {
            cssHighlights.delete("shareme-note-active");
          }
          targetBlock?.classList.remove("shareme-note-flash");
        }, 5500);

        return true;
      } catch {
        // Fallback xuống heading bên dưới
      }
    }
  }

  if (headingEl) {
    headingEl.scrollIntoView({ behavior: "smooth", block: "center" });
    headingEl.classList.add("shareme-note-flash");
    clearHighlightTimer = setTimeout(() => {
      headingEl.classList.remove("shareme-note-flash");
    }, 4200);
    return true;
  }

  return false;
}

/**
 * Sinh đoạn mã Bookmarklet 1-Click để người dùng kéo lên thanh dấu trang trình duyệt.
 * Khi bấm trên bất kỳ trang web ngoài nào (WECON Wiki, manual hãng...), nó lấy đoạn bôi đen,
 * tự tạo URL kèm Text Fragment và mở popup lưu nhanh vào ShareMe!
 */
export function buildSharemeBookmarkletHref(origin?: string): string {
  const baseOrigin =
    origin ||
    (typeof window !== "undefined"
      ? window.location.origin
      : "https://2naq.github.io");
  const targetEndpoint = `${baseOrigin}${BASE_PATH}/`;

  const script = `(function(){var s=(window.getSelection?window.getSelection().toString():"").replace(/\\s+/g," ").trim().slice(0,1200);var u=location.href.split("#:~:")[0];if(s){var e=encodeURIComponent(s).replace(/-/g,"%2D").replace(/,/g,"%2C").replace(/&/g,"%26");u=u+(u.indexOf("#")>-1?":~:":"#:~:")+"text="+e;}var t="${targetEndpoint}?quicknote=1&url="+encodeURIComponent(u)+"&title="+encodeURIComponent(document.title||location.hostname)+"&quote="+encodeURIComponent(s);window.open(t,"shareme_clipper","width=520,height=720,noopener");})();`;

  return `javascript:${script}`;
}
