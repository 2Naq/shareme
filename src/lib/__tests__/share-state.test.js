import { describe, expect, it } from "vitest";
import {
  decodeShareState,
  diffFromDefaults,
  encodeShareState,
} from "../share-state";

const DEFAULTS = {
  mechanism: "ball_screw",
  moveDistance: 100,
  useGearbox: false,
  note: "Mặc định",
};

describe("share-state URL encoding helpers", () => {
  it("returns empty string when state equals defaults", () => {
    expect(diffFromDefaults({ ...DEFAULTS }, DEFAULTS)).toEqual({});
    expect(encodeShareState({ ...DEFAULTS }, DEFAULTS)).toBe("");
  });

  it("round-trips Vietnamese UTF-8 strings and modified fields", () => {
    const custom = {
      ...DEFAULTS,
      mechanism: "timing_belt",
      moveDistance: 350.5,
      useGearbox: true,
      note: "Vít me trục X — Đã hiệu chỉnh",
    };

    const encoded = encodeShareState(custom, DEFAULTS);
    expect(encoded.length).toBeGreaterThan(0);
    expect(encoded).toMatch(/^[A-Za-z0-9_-]+$/);

    const decoded = decodeShareState(encoded, DEFAULTS);
    expect(decoded).toEqual(custom);
  });

  it("ignores unknown keys, type mismatches, NaN, and malformed base64", () => {
    expect(decodeShareState("!!!not-base64!!!", DEFAULTS)).toEqual(DEFAULTS);

    const badPayload = btoa(
      JSON.stringify({
        mechanism: 999, // wrong type (should be string)
        moveDistance: "hack", // wrong type (should be number)
        unknownKey: "inject",
        useGearbox: true, // valid
      }),
    )
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

    const decoded = decodeShareState(badPayload, DEFAULTS);
    expect(decoded).toEqual({
      ...DEFAULTS,
      useGearbox: true,
    });
    expect("unknownKey" in decoded).toBe(false);
  });
});
