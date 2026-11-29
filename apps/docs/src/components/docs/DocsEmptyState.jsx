import React from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NotFileIcon } from "@/components/icons";

export default function DocsEmptyState({ onReset, query }) {
  return (
    <div className="border-border bg-card/60 flex flex-col items-center justify-center rounded-2xl border border-dashed px-6 py-16 text-center">
      <div className="mb-3 opacity-80">
        <NotFileIcon />
      </div>
      <h3 className="text-foreground m-0 mb-1.5 text-lg font-bold">
        {query
          ? `Không tìm thấy tài liệu khớp với "${query}"`
          : "Không có tài liệu nào trong bộ lọc này"}
      </h3>
      <p className="text-muted-foreground m-0 mb-5 max-w-md text-sm">
        Thử tìm với mã thiết bị khác (ví dụ: FX3U, LX6V, VD3E, E720, 3G3MX2,
        E5CC, RD400) hoặc đặt lại bộ lọc danh mục.
      </p>
      <Button variant="outline" onClick={onReset} className="gap-1.5">
        <RotateCcw className="size-3.5" />
        <span>Đặt lại bộ lọc</span>
      </Button>
    </div>
  );
}
