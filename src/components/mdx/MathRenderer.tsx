import React from "react";
import katex from "katex";

/**
 * Safe KaTeX renderer using `katex.renderToString` + `dangerouslySetInnerHTML`
 * (Prevents React DOM `NotFoundError: removeChild` per AGENTS.md Rule 2.B.7).
 */
export function MathRendererBlock({
  formula,
  displayMode = true,
  className = "",
}: {
  formula?: string;
  displayMode?: boolean;
  className?: string;
}) {
  const html = formula
    ? katex.renderToString(String(formula), {
        displayMode,
        throwOnError: false,
      })
    : "";

  return (
    <span
      key={`${displayMode ? "block" : "inline"}:${formula || ""}`}
      className={className}
      style={{
        display: displayMode ? "block" : "inline-block",
        overflowX: displayMode ? "auto" : "visible",
        overflowY: "hidden",
        maxWidth: "100%",
        verticalAlign: displayMode ? "middle" : "baseline",
      }}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export function MathRenderInline(
  propsOrText:
    | string
    | {
        text?: string;
        formula?: string;
        children?: React.ReactNode;
        className?: string;
      },
) {
  let content = "";
  let className = "";
  if (typeof propsOrText === "string") {
    content = propsOrText;
  } else if (propsOrText && typeof propsOrText === "object") {
    if (propsOrText.formula) {
      return (
        <MathRendererBlock
          formula={propsOrText.formula}
          displayMode={false}
          className={propsOrText.className}
        />
      );
    }
    content =
      typeof propsOrText.text === "string"
        ? propsOrText.text
        : typeof propsOrText.children === "string"
          ? propsOrText.children
          : "";
    className = propsOrText.className || "";
  }

  if (!content) {
    return (
      <span className={className}>
        {typeof propsOrText === "object" ? propsOrText?.children : null}
      </span>
    );
  }

  const html = content.replace(/\$([^$]+)\$/g, (_, formula) =>
    katex.renderToString(formula, { throwOnError: false, displayMode: false }),
  );
  return (
    <span
      key={`inline-tex:${content}`}
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export const MathRendererInline = MathRenderInline;
export default MathRendererBlock;
