import React from "react";
import type { Metadata } from "next";
import { NotesWorkspaceClient } from "@/components/notes/NotesWorkspaceClient";

export const metadata: Metadata = {
  title: "Quản Lý Sổ Tay Ghi Chú — ShareMe",
  description:
    "Không gian quản lý ghi chú học tập, đoạn trích tài liệu kỹ thuật PLC / Servo / Biến tần và bookmark cá nhân trên ShareMe.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function NotesWorkspacePage() {
  return <NotesWorkspaceClient />;
}
