/**
 * Mã hóa / giải mã trạng thái công cụ thành chuỗi ngắn gọn để chia sẻ qua URL.
 * - Chỉ lưu những khóa KHÁC giá trị mặc định → link ngắn.
 * - JSON → UTF-8 → base64url (an toàn cho query string, hỗ trợ tiếng Việt).
 * - Giải mã chỉ nhận các khóa có trong `defaults` và cùng kiểu dữ liệu (chống dữ liệu lạ).
 */

function toBase64Url(bytes) {
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str) {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function isSameValue(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/** Trả về object chứa các khóa khác mặc định. */
export function diffFromDefaults(state, defaults) {
  const diff = {};
  Object.keys(defaults).forEach((key) => {
    if (key in state && !isSameValue(state[key], defaults[key])) {
      diff[key] = state[key];
    }
  });
  return diff;
}

/** Mã hóa trạng thái → chuỗi (rỗng nếu không khác mặc định). */
export function encodeShareState(state, defaults) {
  const diff = diffFromDefaults(state, defaults);
  if (Object.keys(diff).length === 0) return "";
  const json = JSON.stringify(diff);
  return toBase64Url(new TextEncoder().encode(json));
}

/** Giải mã chuỗi → trạng thái đầy đủ (gộp với defaults). Lỗi → trả về defaults. */
export function decodeShareState(encoded, defaults) {
  if (!encoded) return { ...defaults };
  try {
    const json = new TextDecoder().decode(fromBase64Url(encoded));
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ...defaults };
    }
    const merged = { ...defaults };
    Object.keys(defaults).forEach((key) => {
      if (!(key in parsed)) return;
      const incoming = parsed[key];
      const base = defaults[key];
      const sameType =
        typeof incoming === typeof base &&
        Array.isArray(incoming) === Array.isArray(base) &&
        !(typeof incoming === "number" && !Number.isFinite(incoming));
      if (sameType) merged[key] = incoming;
    });
    return merged;
  } catch {
    return { ...defaults };
  }
}
