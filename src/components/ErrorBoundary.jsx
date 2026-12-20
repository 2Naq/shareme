"use client";

import React from "react";
import { AlertTriangle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("[Tools ErrorBoundary]", error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-background p-6 text-foreground">
          <div className="max-w-lg space-y-4 rounded-2xl border border-border bg-card p-6 shadow-md">
            <div className="flex items-center gap-2.5 text-red-500">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h2 className="text-lg font-bold">
                Đã xảy ra lỗi hiển thị công cụ
              </h2>
            </div>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Trang gặp sự cố không mong muốn khi dựng giao diện. Nhấn tải lại
              để khôi phục ngay.
            </p>
            {this.state.error?.message && (
              <pre className="max-h-32 overflow-auto rounded-lg bg-muted p-3 font-mono text-xs text-muted-foreground">
                {this.state.error.message}
              </pre>
            )}
            <Button onClick={this.handleReset} className="gap-1.5">
              <RotateCcw className="h-4 w-4" /> Tải lại trang
            </Button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
