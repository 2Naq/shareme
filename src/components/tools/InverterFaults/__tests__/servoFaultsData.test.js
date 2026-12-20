import { describe, expect, it } from "vitest";
import {
  ALL_SERVO_FAULTS,
  SERVO_BRANDS,
  SERVO_FAULT_CATEGORIES,
  SERVO_RESET_TYPES,
} from "../servo-data";

describe("AC Servo Faults Database Integrity & Source Verification", () => {
  const validBrands = new Set(
    SERVO_BRANDS.filter((b) => b.id !== "all").map((b) => b.id),
  );
  const validCategories = new Set(
    SERVO_FAULT_CATEGORIES.filter((c) => c.id !== "all").map((c) => c.id),
  );
  const validResetTypes = new Set(
    SERVO_RESET_TYPES.filter((r) => r.id !== "all").map((r) => r.id),
  );

  it("contains verified fault records for all 6 supported Servo manufacturers", () => {
    expect(ALL_SERVO_FAULTS.length).toBeGreaterThanOrEqual(80);
    const coveredBrands = new Set(ALL_SERVO_FAULTS.map((f) => f.brand));
    for (const brandId of validBrands) {
      expect(coveredBrands.has(brandId)).toBe(true);
    }
  });

  it("enforces unique IDs and valid brand/category/reset classifications", () => {
    const seenIds = new Set();
    for (const item of ALL_SERVO_FAULTS) {
      expect(seenIds.has(item.id)).toBe(false);
      seenIds.add(item.id);

      expect(validBrands.has(item.brand)).toBe(true);
      expect(validCategories.has(item.category)).toBe(true);
      expect(validResetTypes.has(item.resetType)).toBe(true);
      expect(["critical", "error", "warning"]).toContain(item.severity);
    }
  });

  it("requires non-empty causes, step-by-step solutions, resetMethod, and official sourceDoc on every entry", () => {
    for (const item of ALL_SERVO_FAULTS) {
      expect(item.code.trim().length).toBeGreaterThan(0);
      expect(item.name.trim().length).toBeGreaterThan(5);
      expect(Array.isArray(item.models) && item.models.length > 0).toBe(true);
      expect(Array.isArray(item.causes) && item.causes.length > 0).toBe(true);
      expect(Array.isArray(item.solutions) && item.solutions.length > 0).toBe(
        true,
      );
      expect(item.resetMethod && item.resetMethod.trim().length > 5).toBe(true);
      expect(item.sourceDoc && item.sourceDoc.trim().length > 10).toBe(true);
    }
  });
});
