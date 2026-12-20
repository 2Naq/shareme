import React from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Markdown page example",
  description: "Simple standalone Markdown page on ShareMe Fumadocs.",
};

export default function MarkdownExamplePage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <article className="dark:prose-invert prose max-w-none">
        <h1>Markdown page example</h1>
        <p>You don&apos;t need React to write simple standalone pages.</p>
      </article>
    </div>
  );
}
