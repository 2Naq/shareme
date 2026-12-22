"use client";

import React from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCopyToClipboard } from "@/hooks/use-copy-to-clipboard";

export default function CopyBtn({
  value,
  className = "",
}: {
  value: string;
  className?: string;
}) {
  const { isCopied, copyToClipboard } = useCopyToClipboard();
  return (
    <Button
      variant="ghost"
      size="icon"
      className={`size-7 shrink-0 text-muted-foreground hover:text-foreground
        ${className}`}
      onClick={() => copyToClipboard(value)}
      title="Sao chép"
    >
      {isCopied ? (
        <Check className="size-3.5 text-green-500" />
      ) : (
        <Copy className="size-3.5" />
      )}
    </Button>
  );
}
