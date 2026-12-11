import React from "react";
import { Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";

/**
 * Nút "Chia sẻ" dùng chung cho mọi công cụ. Dùng cùng `useShareableState`:
 * <ShareLinkButton onShare={copyShareLink} />
 */
export default function ShareLinkButton({ onShare, className, label = "Chia sẻ link" }) {
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={onShare}
      className={className ?? "gap-1.5"}
      title="Sao chép link chứa toàn bộ thông số hiện tại"
    >
      <Share2 className="h-4 w-4" />
      {label}
    </Button>
  );
}
