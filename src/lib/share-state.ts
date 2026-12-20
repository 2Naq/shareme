function toBase64Url(bytes: Uint8Array): string {
  let bin = "";
  bytes.forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): Uint8Array {
  const padded = str.replace(/-/g, "+").replace(/_/g, "/");
  const bin = atob(padded + "=".repeat((4 - (padded.length % 4)) % 4));
  return Uint8Array.from(bin, (c) => c.charCodeAt(0));
}

function isSameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

export function diffFromDefaults<T extends Record<string, any>>(
  state: T,
  defaults: T,
): Partial<T> {
  const diff: Partial<T> = {};
  Object.keys(defaults).forEach((key) => {
    if (key in state && !isSameValue(state[key], defaults[key])) {
      (diff as any)[key] = state[key];
    }
  });
  return diff;
}

export function encodeShareState<T extends Record<string, any>>(
  state: T,
  defaults: T,
): string {
  const diff = diffFromDefaults(state, defaults);
  if (Object.keys(diff).length === 0) return "";
  const json = JSON.stringify(diff);
  return toBase64Url(new TextEncoder().encode(json));
}

export function decodeShareState<T extends Record<string, any>>(
  encoded: string | null | undefined,
  defaults: T,
): T {
  if (!encoded) return { ...defaults };
  try {
    const json = new TextDecoder().decode(fromBase64Url(encoded));
    const parsed = JSON.parse(json);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ...defaults };
    }
    const merged: Record<string, any> = { ...defaults };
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
    return merged as T;
  } catch {
    return { ...defaults };
  }
}
