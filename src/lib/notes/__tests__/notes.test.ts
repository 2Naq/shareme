import { describe, expect, it } from "vitest";
import {
  buildExternalJumpUrl,
  buildSharemeBookmarkletHref,
  buildTextFragment,
  encodeFragmentPart,
  normalizeInternalNoteUrl,
} from "../anchor-locator";
import {
  formatNotesAsMarkdown,
  mergeNotesLww,
  parseImportedNotesJson,
  rowToProfile,
} from "../notes-sync-utils";
import {
  isDockBubbleHiddenRoute,
  isNoteFeatureIgnoredRoute,
} from "../notes-route-config";
import type { SharemeNote } from "../types";

function makeNote(overrides: Partial<SharemeNote> = {}): SharemeNote {
  return {
    id: overrides.id || "note-1",
    sourceType: overrides.sourceType || "internal",
    url: overrides.url || "/inverter/wecon/wecon-manual",
    pageTitle: overrides.pageTitle || "Hướng dẫn Biến tần WECON",
    noteTitle: overrides.noteTitle || "Cài đặt truyền thông RS485",
    content: overrides.content || "Nhớ bật điện trở đầu cuối 120 Ohm",
    quote: overrides.quote || "Cài đặt FC.01 = 5 cho chuẩn 9600 bps",
    anchor: overrides.anchor || {},
    tags: overrides.tags || ["wecon", "rs485"],
    color: overrides.color || "amber",
    isPinned: overrides.isPinned ?? false,
    deletedAt: overrides.deletedAt ?? null,
    createdAt: overrides.createdAt || "2026-12-20T01:00:00.000Z",
    updatedAt: overrides.updatedAt || "2026-12-20T01:00:00.000Z",
  };
}

describe("Notes Anchor Locator & Text Fragment utilities", () => {
  it("encodes W3C Text Fragment reserved characters (-, , and &)", () => {
    const encoded = encodeFragmentPart("F0.01 = 2, RS-485 & Modbus");
    expect(encoded).toContain("%2C");
    expect(encoded).toContain("%2D");
    expect(encoded).toContain("%26");
    expect(encoded).not.toContain(",");
    expect(encoded).not.toContain("-");
  });

  it("builds exact W3C Text Fragment with prefix and suffix for short quotes", () => {
    const frag = buildTextFragment(
      "FC.01 = 5",
      "tốc độ baud mặc định",
      "tương ứng 9600 bps",
    );
    expect(frag.startsWith("text=")).toBe(true);
    expect(frag).toContain("-,");
    expect(frag).toContain(",-");
    expect(frag).toContain("FC.01%20%3D%205");
  });

  it("builds start,end range W3C Text Fragment for long multi-sentence quotes", () => {
    const longQuote =
      "Khi truyền thông RS485 đường dài trên 100 mét trong tủ điện có nhiều biến tần công suất lớn thì bắt buộc phải dùng cáp xoắn đôi có giáp chống nhiễu nối đất một đầu duy nhất";
    const frag = buildTextFragment(longQuote);
    expect(frag.startsWith("text=")).toBe(true);
    const body = frag.slice("text=".length);
    const rangeParts = body.split(",");
    expect(rangeParts.length).toBe(2);
    expect(decodeURIComponent(rangeParts[0])).toContain(
      "Khi truyền thông RS485",
    );
    expect(decodeURIComponent(rangeParts[1])).toContain("một đầu duy nhất");
  });

  it("normalizes internal ShareMe URLs by stripping /shareme and temporary clipper params while preserving tool state (?s=...)", () => {
    expect(
      normalizeInternalNoteUrl(
        "https://2naq.github.io/shareme/inverter/wecon/wecon-manual#cau-hinh",
      ),
    ).toBe("/inverter/wecon/wecon-manual");

    expect(
      normalizeInternalNoteUrl(
        "/shareme/tools/servo-axis-calculator?s=abc123&quicknote=1&quote=test",
      ),
    ).toBe("/tools/servo-axis-calculator?s=abc123");
  });

  it("builds external jump URLs with #:~:text= or appends :~:text= after an existing hash", () => {
    const extNoHash = makeNote({
      sourceType: "external",
      url: "https://docs.we-con.com.cn/bin/view/VFD/3%20VM%20AC%20Drive%20Manual%20V2.0/",
      quote: "150% rated current for 60s",
    });
    expect(buildExternalJumpUrl(extNoHash)).toBe(
      "https://docs.we-con.com.cn/bin/view/VFD/3%20VM%20AC%20Drive%20Manual%20V2.0/#:~:text=150%25%20rated%20current%20for%2060s",
    );

    const extWithHash = makeNote({
      sourceType: "external",
      url: "https://example.com/manual#section-4",
      quote: "Parameter F5.00 = 9",
    });
    expect(buildExternalJumpUrl(extWithHash)).toBe(
      "https://example.com/manual#section-4:~:text=Parameter%20F5.00%20%3D%209",
    );
  });

  it("generates a valid javascript: bookmarklet pointing to /shareme/?quicknote=1", () => {
    const href = buildSharemeBookmarkletHref("https://2naq.github.io");
    expect(href.startsWith("javascript:(function(){")).toBe(true);
    expect(href).toContain("https://2naq.github.io/shareme/?quicknote=1");
  });
});

describe("Notes Two-Way Cloud Sync (Last-Write-Wins + Tombstones) & Backup", () => {
  it("merges local-only and remote-only notes and flags local-only notes for remote push", () => {
    const localOnly = makeNote({
      id: "loc-1",
      updatedAt: "2026-12-20T05:00:00.000Z",
    });
    const remoteOnly = makeNote({
      id: "rem-1",
      updatedAt: "2026-12-20T06:00:00.000Z",
    });

    const { merged, toPushRemote } = mergeNotesLww([localOnly], [remoteOnly]);
    expect(merged.map((n) => n.id)).toEqual(["rem-1", "loc-1"]);
    expect(toPushRemote.map((n) => n.id)).toEqual(["loc-1"]);
  });

  it("resolves edit conflicts via Last-Write-Wins and propagates soft-delete tombstones (deletedAt)", () => {
    const localDeletedLater = makeNote({
      id: "shared-1",
      content: "Bản cũ",
      deletedAt: "2026-12-20T09:00:00.000Z",
      updatedAt: "2026-12-20T09:00:00.000Z",
    });
    const remoteOlderActive = makeNote({
      id: "shared-1",
      content: "Bản cũ",
      deletedAt: null,
      updatedAt: "2026-12-20T07:00:00.000Z",
    });

    const localOlderEdit = makeNote({
      id: "shared-2",
      content: "Sửa trên laptop lúc 7h",
      updatedAt: "2026-12-20T07:00:00.000Z",
    });
    const remoteNewerEdit = makeNote({
      id: "shared-2",
      content: "Sửa trên điện thoại lúc 10h",
      updatedAt: "2026-12-20T10:00:00.000Z",
    });

    const { merged, toPushRemote } = mergeNotesLww(
      [localDeletedLater, localOlderEdit],
      [remoteOlderActive, remoteNewerEdit],
    );

    const m1 = merged.find((n) => n.id === "shared-1");
    const m2 = merged.find((n) => n.id === "shared-2");

    expect(m1?.deletedAt).toBe("2026-12-20T09:00:00.000Z");
    expect(m2?.content).toBe("Sửa trên điện thoại lúc 10h");
    expect(toPushRemote.map((n) => n.id)).toEqual(["shared-1"]);
  });

  it("exports Markdown and parses imported JSON notes safely", () => {
    const sample = makeNote({ isPinned: true });
    const md = formatNotesAsMarkdown([sample], "2026-12-22");
    expect(md).toContain("# Sổ tay Ghi chú ShareMe (2026-12-22)");
    expect(md).toContain("## [Đã ghim] Cài đặt truyền thông RS485");
    expect(md).toContain("> Cài đặt FC.01 = 5 cho chuẩn 9600 bps");

    const reimported = parseImportedNotesJson(JSON.stringify([sample]));
    expect(reimported).toHaveLength(1);
    expect(reimported[0].id).toBe(sample.id);
    expect(reimported[0].tags).toEqual(["wecon", "rs485"]);
  });

  it("preserves all local notes created before login and queues them for cloud sync upon first sign-in", () => {
    const offlineLocalNotes = [
      makeNote({
        id: "offline-1",
        noteTitle: "Note lưu trên máy khi chưa login #1",
        updatedAt: "2026-12-22T01:00:00.000Z",
      }),
      makeNote({
        id: "offline-2",
        noteTitle: "Note lưu trên máy khi chưa login #2",
        updatedAt: "2026-12-22T02:00:00.000Z",
      }),
    ];
    const existingCloudNotes = [
      makeNote({
        id: "cloud-1",
        noteTitle: "Note cũ từ thiết bị khác",
        updatedAt: "2026-12-21T10:00:00.000Z",
      }),
    ];

    const { merged, toPushRemote } = mergeNotesLww(
      offlineLocalNotes,
      existingCloudNotes,
    );

    expect(merged).toHaveLength(3);
    expect(toPushRemote.map((n) => n.id)).toEqual(["offline-1", "offline-2"]);
  });

  it("maps user profile row with default note_limit = 300 and custom admin note_limit", () => {
    const defaultProfile = rowToProfile({
      user_id: "u-1",
      email: "user@example.com",
      display_name: "Kỹ sư A",
      avatar_url: "",
      provider: "google",
      role: "user",
      note_limit: Number.NaN,
      is_suspended: false,
      created_at: "2026-12-22T00:00:00.000Z",
      updated_at: "2026-12-22T00:00:00.000Z",
    });
    expect(defaultProfile.noteLimit).toBe(300);
    expect(defaultProfile.role).toBe("user");

    const adminProfile = rowToProfile({
      user_id: "u-admin",
      email: "annguyen.bluedot@gmail.com",
      display_name: "An Nguyễn",
      avatar_url: "",
      provider: "google",
      role: "admin",
      note_limit: 5000,
      is_suspended: false,
      created_at: "2026-12-22T00:00:00.000Z",
      updated_at: "2026-12-22T00:00:00.000Z",
    });
    expect(adminProfile.noteLimit).toBe(5000);
    expect(adminProfile.role).toBe("admin");
  });

  it("ignores note selection on system, index, and admin routes while allowing docs, blog articles, and tools", () => {
    // Ignored routes
    expect(isNoteFeatureIgnoredRoute("/")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/shareme/admin")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/admin/users")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/about")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/privacy")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/terms")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/docs")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/tools")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/blog")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/blog/page/2")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/blog/authors/an-nguyen")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/plc/tags/modbus")).toBe(true);
    expect(isNoteFeatureIgnoredRoute("/inverter/category/wecon")).toBe(true);

    // Allowed reading & engineering routes
    expect(isNoteFeatureIgnoredRoute("/plc/wecon/04-program-flow")).toBe(false);
    expect(isNoteFeatureIgnoredRoute("/inverter/wecon/wecon-manual")).toBe(
      false,
    );
    expect(
      isNoteFeatureIgnoredRoute(
        "/blog/dau-noi-limit-home-plc-lx6v-servo-vd3e-ethercat",
      ),
    ).toBe(false);
    expect(isNoteFeatureIgnoredRoute("/tools/inverter-faults")).toBe(false);

    // Dock bubble hidden on /admin
    expect(isDockBubbleHiddenRoute("/admin")).toBe(true);
    expect(isDockBubbleHiddenRoute("/plc/intro")).toBe(false);
  });
});
