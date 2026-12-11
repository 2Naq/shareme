import React, { useEffect, useState } from "react";

let katexPromise = null;
function loadKatex() {
  if (!katexPromise) {
    katexPromise = Promise.all([
      import("katex"),
      import("katex/dist/katex.min.css"),
    ]).then(([mod]) => mod.default || mod);
  }
  return katexPromise;
}

/**
 * Component hiển thị công thức toán học sử dụng KaTeX (lazy-loaded, React-safe).
 * Dùng `renderToString` + `key` tách biệt thay vì mutate ref DOM trực tiếp,
 * tránh lỗi `removeChild` của React 19 StrictMode khi thư viện bên ngoài ghi đè DOM.
 *
 * @param {Object} props
 * @param {string} props.formula - Chuỗi công thức LaTeX/KaTeX. Khuyên dùng `String.raw`.
 * @param {boolean} [props.displayMode=true]
 * @param {string} [props.className=""]
 */
export default function MathRendererBlock({
  formula,
  displayMode = true,
  className = "",
}) {
  const [html, setHtml] = useState(null);

  useEffect(() => {
    let active = true;
    if (!formula) {
      setHtml(null);
      return undefined;
    }

    loadKatex().then((katex) => {
      if (!active) return;
      const rendered = katex.renderToString(formula, {
        displayMode,
        throwOnError: false,
      });
      setHtml(rendered);
    });

    return () => {
      active = false;
    };
  }, [formula, displayMode]);

  if (!formula) {
    return <div className={className} />;
  }

  if (html === null) {
    return (
      <div key="math-fallback" className={className}>
        <span className="text-muted-foreground font-mono text-xs">{formula}</span>
      </div>
    );
  }

  return (
    <div
      key="math-rendered"
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

/**
 * Sử dụng `$...$` để render công thức toán trong chuỗi text (lazy-loaded KaTeX).
 */
export function MathRenderInline(propsOrText) {
  let content = "";
  let className = "";
  if (typeof propsOrText === "string") {
    content = propsOrText;
  } else if (propsOrText && typeof propsOrText === "object") {
    content =
      propsOrText.formula || propsOrText.text || propsOrText.children || "";
    className = propsOrText.className || "";
  }

  const [html, setHtml] = useState(null);

  useEffect(() => {
    let active = true;
    if (typeof content !== "string" || !content.includes("$")) {
      setHtml(null);
      return undefined;
    }

    loadKatex().then((katex) => {
      if (!active) return;
      const rendered = content.replace(/\$([^$]+)\$/g, (_, formula) =>
        katex.renderToString(formula, {
          throwOnError: false,
          displayMode: false,
        }),
      );
      setHtml(rendered);
    });

    return () => {
      active = false;
    };
  }, [content]);

  if (typeof content !== "string") {
    return <span className={className}>{content}</span>;
  }

  if (html === null) {
    return (
      <span key="inline-fallback" className={className}>
        {content}
      </span>
    );
  }

  return (
    <span
      key="inline-rendered"
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
