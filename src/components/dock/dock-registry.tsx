import type { LucideIcon } from "lucide-react";
import {
  Bug,
  FolderKanban,
  GitPullRequest,
  Globe,
  MessageSquare,
  NotebookPen,
  PlusCircle,
  RotateCw,
  Search,
  Sparkles,
} from "lucide-react";

const GITHUB_REPO = "https://github.com/2Naq/Shareme";

export type DockGroupId = "workspace" | "quick-tools" | "community";

export interface DockActionContext {
  notesCount: number;
  currentPageNotesCount: number;
  isPageNoteAllowed: boolean;
  isCloudSynced: boolean;
  openNotesDrawer: () => void;
  openQuickPageNote: () => void;
  openExternalClipper: () => void;
  openGlobalSearch: () => void;
  triggerAppUpdateCheck: () => void;
}

export interface DockAppletItem {
  id: string;
  group: DockGroupId;
  label: string;
  description: string;
  icon: LucideIcon;
  iconToneClass: string;
  shortcut?: string;
  href?: string;
  isHidden?: (ctx: DockActionContext) => boolean;
  getBadge?: (ctx: DockActionContext) => string | null;
  onSelect?: (ctx: DockActionContext) => void;
  children?: Omit<DockAppletItem, "group" | "children">[];
}

export const DOCK_GROUPS: { id: DockGroupId; label: string }[] = [
  { id: "workspace", label: "Sổ tay & Ghi chú nhanh" },
  { id: "quick-tools", label: "Tiện ích hỗ trợ nhanh" },
  { id: "community", label: "Cộng đồng & Đóng góp" },
];

/**
 * Danh sách Applet đăng ký vào Bong bóng Trợ giúp Nhanh (`FloatingAssistHub`).
 * -> Khi cần mở rộng thêm bất kỳ tính năng hỗ trợ nhanh nào trong tương lai
 *    (ví dụ: Máy tính đổi đơn vị, Bảng nháp HEX/CRC, Lịch sử đọc, AI hỏi đáp...),
 *    chỉ cần thêm 1 object vào mảng `DOCK_APPLETS` bên dưới mà KHÔNG phải sửa lại UI bong bóng!
 */
export const DOCK_APPLETS: DockAppletItem[] = [
  {
    id: "notes-drawer",
    group: "workspace",
    label: "Mở ngăn Sổ tay nhanh",
    description: "Xem ghi chú đã lưu, nhảy tới đoạn văn & đồng bộ",
    icon: NotebookPen,
    iconToneClass: "bg-amber-500/15 text-amber-600 dark:text-amber-400",
    shortcut: "Alt+N",
    getBadge: (ctx) =>
      ctx.currentPageNotesCount > 0
        ? `${ctx.currentPageNotesCount} ở trang này`
        : ctx.notesCount > 0
          ? String(ctx.notesCount)
          : null,
    onSelect: (ctx) => ctx.openNotesDrawer(),
  },
  {
    id: "notes-workspace-page",
    group: "workspace",
    label: "Trang quản lý Ghi chú",
    description: "Không gian toàn màn hình, lọc màu, thẻ & sao lưu",
    icon: FolderKanban,
    iconToneClass: "bg-indigo-500/15 text-indigo-600 dark:text-indigo-400",
    href: "/notes",
  },
  {
    id: "quick-note-page",
    group: "workspace",
    label: "Ghi chú nhanh trang này",
    description: "Tạo note mới gắn với bài đang đọc",
    icon: PlusCircle,
    iconToneClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400",
    isHidden: (ctx) => !ctx.isPageNoteAllowed,
    onSelect: (ctx) => ctx.openQuickPageNote(),
  },
  {
    id: "clip-external-url",
    group: "workspace",
    label: "Lưu trang Wiki / Web ngoài",
    description: "Lưu link tài liệu hãng, Wiki kèm đoạn trích",
    icon: Globe,
    iconToneClass: "bg-blue-500/15 text-blue-600 dark:text-blue-400",
    onSelect: (ctx) => ctx.openExternalClipper(),
  },
  {
    id: "quick-search",
    group: "quick-tools",
    label: "Tìm kiếm toàn hệ thống",
    description: "Tra nhanh PLC, Servo, Biến tần, Blog & Tools",
    icon: Search,
    iconToneClass: "bg-violet-500/15 text-violet-600 dark:text-violet-400",
    shortcut: "Ctrl+K",
    onSelect: (ctx) => ctx.openGlobalSearch(),
  },
  {
    id: "check-pwa-update",
    group: "quick-tools",
    label: "Kiểm tra cập nhật phiên bản",
    description: "Đối chiếu version mới nhất & làm mới bộ nhớ đệm",
    icon: RotateCw,
    iconToneClass: "bg-sky-500/15 text-sky-600 dark:text-sky-400",
    onSelect: (ctx) => ctx.triggerAppUpdateCheck(),
  },
  {
    id: "github-community",
    group: "community",
    label: "Đóng góp & Báo lỗi GitHub",
    description: "Báo lỗi, góp ý tính năng & thảo luận dự án",
    icon: GitPullRequest,
    iconToneClass: "bg-foreground/10 text-foreground",
    children: [
      {
        id: "report-bug",
        label: "Báo lỗi (Report Bug)",
        description: "Phát hiện lỗi tính toán, tài liệu hoặc UI",
        icon: Bug,
        iconToneClass: "bg-red-500/10 text-red-500",
        href: `${GITHUB_REPO}/issues/new?title=%5BBug%5D%3A+&labels=bug`,
      },
      {
        id: "feature-request",
        label: "Góp ý tính năng mới",
        description: "Đề xuất thêm công cụ hoặc tài liệu hãng",
        icon: Sparkles,
        iconToneClass: "bg-primary/10 text-primary",
        href: `${GITHUB_REPO}/issues/new?title=%5BFeature%5D%3A+&labels=enhancement`,
      },
      {
        id: "github-discussions",
        label: "Thảo luận & Hỏi đáp",
        description: "Trao đổi kỹ thuật cùng cộng đồng",
        icon: MessageSquare,
        iconToneClass: "bg-blue-500/10 text-blue-500",
        href: `${GITHUB_REPO}/discussions`,
      },
      {
        id: "github-repo",
        label: "Mã nguồn GitHub (2Naq/Shareme)",
        description: "Xem source code & đóng góp Pull Request",
        icon: GitPullRequest,
        iconToneClass: "bg-emerald-500/10 text-emerald-500",
        href: GITHUB_REPO,
      },
    ],
  },
];
