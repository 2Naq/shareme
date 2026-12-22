import type { LucideIcon } from "lucide-react";
import {
  Download,
  FolderKanban,
  NotebookPen,
  ShieldCheck,
  Wrench,
} from "lucide-react";

export type UserMenuSectionId = "personal" | "utilities" | "admin";

export interface UserMenuActionContext {
  isLoggedIn: boolean;
  isAdmin: boolean;
  notesCount: number;
  openNotesDrawer: () => void;
}

export interface UserMenuRegistryItem {
  id: string;
  section: UserMenuSectionId;
  label: string;
  description?: string;
  icon: LucideIcon;
  iconClassName?: string;
  href?: string;
  shortcut?: string;
  getBadge?: (ctx: UserMenuActionContext) => string | null;
  isVisible?: (ctx: UserMenuActionContext) => boolean;
  onSelect?: (ctx: UserMenuActionContext) => void;
}

export const USER_MENU_SECTIONS: { id: UserMenuSectionId; label: string }[] = [
  { id: "personal", label: "Không gian cá nhân" },
  { id: "utilities", label: "Công cụ & Ngoại tuyến" },
  { id: "admin", label: "Quản trị hệ thống" },
];

// Danh sách tính năng hiển thị trong Menu Tài khoản trên thanh Header Navbar.
// Khi phát triển thêm tính năng cá nhân mới sau này (ví dụ: Lịch sử công cụ đã tính,
// Dự án PLC đã lưu, Bộ tham số yêu thích...), chỉ cần khai báo thêm 1 mục tại đây.
export const USER_MENU_ITEMS: UserMenuRegistryItem[] = [
  {
    id: "notes-workspace",
    section: "personal",
    label: "Trang quản lý Ghi chú",
    description: "Quản lý toàn màn hình, lọc thẻ & sao lưu",
    icon: FolderKanban,
    iconClassName: "text-amber-500",
    href: "/notes",
    getBadge: (ctx) => (ctx.notesCount > 0 ? String(ctx.notesCount) : null),
  },
  {
    id: "quick-notes-drawer",
    section: "personal",
    label: "Mở ngăn Sổ tay nhanh",
    description: "Xem ghi chú ngay trên trang đang đọc",
    icon: NotebookPen,
    iconClassName: "text-primary",
    shortcut: "Alt+N",
    onSelect: (ctx) => ctx.openNotesDrawer(),
  },
  {
    id: "engineering-tools",
    section: "utilities",
    label: "Bảng điều khiển Công cụ",
    description: "18 công cụ tính toán & mô phỏng kỹ thuật",
    icon: Wrench,
    iconClassName: "text-blue-500",
    href: "/tools",
  },
  {
    id: "pwa-offline",
    section: "utilities",
    label: "Cài đặt dùng Offline (PWA)",
    description: "Tra cứu tài liệu không cần mạng",
    icon: Download,
    iconClassName: "text-emerald-500",
    href: "/pwa",
  },
  {
    id: "admin-console",
    section: "admin",
    label: "Quản trị tài khoản & Hạn mức",
    description: "Chỉnh giới hạn note, đổi tên & phân quyền",
    icon: ShieldCheck,
    iconClassName: "text-primary",
    href: "/admin",
    isVisible: (ctx) => ctx.isAdmin,
  },
];
