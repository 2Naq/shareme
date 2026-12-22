export type NoteSourceType = "internal" | "external";

export type NoteColor = "amber" | "emerald" | "blue" | "rose" | "violet";

export interface NoteAnchor {
  /** ID của thẻ tiêu đề (h1~h4) gần nhất phía trên đoạn văn bản */
  headingId?: string;
  /** Nội dung tiêu đề gần nhất để hiển thị ngữ cảnh */
  headingText?: string;
  /** ~32 ký tự phía trước đoạn bôi đen để phân biệt trùng lặp */
  prefix?: string;
  /** ~32 ký tự phía sau đoạn bôi đen để phân biệt trùng lặp */
  suffix?: string;
  /** Chuỗi W3C Text Fragment (ví dụ `text=prefix-,exactQuote,-suffix`) */
  textFragment?: string;
}

export interface SharemeNote {
  id: string;
  sourceType: NoteSourceType;
  /**
   * - Với `internal`: đường dẫn chuẩn hóa không kèm `/shareme` (ví dụ `/inverter/wecon/wecon-manual` hoặc `/tools/servo-axis-calculator?s=...`)
   * - Với `external`: URL đầy đủ `https://...`
   */
  url: string;
  pageTitle: string;
  noteTitle: string;
  content: string;
  quote: string;
  anchor: NoteAnchor;
  tags: string[];
  color: NoteColor;
  isPinned: boolean;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface NoteDraftInput {
  id?: string;
  sourceType: NoteSourceType;
  url: string;
  pageTitle?: string;
  noteTitle?: string;
  content?: string;
  quote?: string;
  anchor?: NoteAnchor;
  tags?: string[];
  color?: NoteColor;
  isPinned?: boolean;
}

export type SyncState = "idle" | "syncing" | "synced" | "error" | "offline";

export type UserRole = "user" | "admin";

export interface SharemeUserProfile {
  userId: string;
  email: string;
  displayName: string;
  avatarUrl: string;
  provider: string;
  role: UserRole;
  noteLimit: number;
  isSuspended: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AdminDashboardSummary {
  total_users: number;
  suspended_users: number;
  admin_users: number;
  total_active_notes: number;
  total_storage_bytes: number;
  caller_is_owner?: boolean;
}

export interface AdminAccountRow {
  user_id: string;
  email: string;
  display_name: string;
  avatar_url: string;
  provider: string;
  role: UserRole;
  is_owner?: boolean;
  note_limit: number;
  is_suspended: boolean;
  created_at: string;
  updated_at: string;
  active_notes_count: number;
  deleted_notes_count: number;
  storage_bytes: number;
  last_synced_at: string | null;
}

export const NOTE_COLORS: {
  id: NoteColor;
  label: string;
  dotClass: string;
  borderClass: string;
  quoteBgClass: string;
}[] = [
  {
    id: "amber",
    label: "Vàng hổ phách",
    dotClass: "bg-amber-500",
    borderClass: "border-l-amber-500",
    quoteBgClass: "bg-amber-500/10 border-amber-500/30",
  },
  {
    id: "emerald",
    label: "Xanh ngọc",
    dotClass: "bg-emerald-500",
    borderClass: "border-l-emerald-500",
    quoteBgClass: "bg-emerald-500/10 border-emerald-500/30",
  },
  {
    id: "blue",
    label: "Xanh dương",
    dotClass: "bg-blue-500",
    borderClass: "border-l-blue-500",
    quoteBgClass: "bg-blue-500/10 border-blue-500/30",
  },
  {
    id: "rose",
    label: "Đỏ hồng",
    dotClass: "bg-rose-500",
    borderClass: "border-l-rose-500",
    quoteBgClass: "bg-rose-500/10 border-rose-500/30",
  },
  {
    id: "violet",
    label: "Tím",
    dotClass: "bg-violet-500",
    borderClass: "border-l-violet-500",
    quoteBgClass: "bg-violet-500/10 border-violet-500/30",
  },
];
