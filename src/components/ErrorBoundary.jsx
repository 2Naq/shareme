'use client';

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
        <div className="bg-background text-foreground flex min-h-screen items-center justify-center p-6">
          <div className="bg-card border-border max-w-lg space-y-4 rounded-2xl border p-6 shadow-md">
            <div className="flex items-center gap-2.5 text-red-500">
              <AlertTriangle className="h-6 w-6 shrink-0" />
              <h2 className="text-lg font-bold">Đã xảy ra lỗi hiển thị công cụ</h2>
            </div>
            <p className="text-muted-foreground text-sm leading-relaxed">
              Trang gặp sự cố không mong muốn khi dựng giao diện. Nhấn tải lại để khôi phục ngay.
            </p>
            {this.state.error?.message && (
              <pre className="bg-muted text-muted-foreground max-h-32 overflow-auto rounded-lg p-3 font-mono text-xs">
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
