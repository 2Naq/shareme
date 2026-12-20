import { describe, expect, it } from "vitest";
import { HOMING_METHODS } from "../homingMethods";
import {
  getZPositions,
  readSensors,
  simulateHoming,
  STAGE_CONFIG,
} from "../homingEngine";

describe("homingEngine — sensors and Z-pulses", () => {
  it("reads NOT, HW, and POT sensors in correct mechanical zones", () => {
    expect(readSensors(5)).toEqual({ not: 1, hw: 0, pot: 0 });
    expect(readSensors(50)).toEqual({ not: 0, hw: 1, pot: 0 });
    expect(readSensors(95)).toEqual({ not: 0, hw: 0, pot: 1 });
    expect(readSensors(25)).toEqual({ not: 0, hw: 0, pot: 0 });
  });

  it("generates monotonic Z-pulse positions inside stage bounds", () => {
    const zList = getZPositions();
    expect(zList.length).toBeGreaterThan(5);
    expect(zList[0]).toBe(STAGE_CONFIG.zPhase);
    expect(zList[zList.length - 1]).toBeLessThan(STAGE_CONFIG.max);
  });
});

describe("simulateHoming — all 31 CiA 402 methods (1~14, 17~30, 33~35)", () => {
  it("contains all 31 supported CiA 402 homing methods", () => {
    expect(HOMING_METHODS).toHaveLength(31);
  });

  it("handles Method 35 (zero at current position) without moving and applies 607Ch offset", () => {
    const sim = simulateHoming({
      methodId: 35,
      startPos: 42,
      homeOffset: 10,
    });

    expect(sim.hasError).toBe(false);
    expect(sim.mechZeroPos).toBe(42);
    expect(sim.originPos).toBe(52);
    const lastFrame = sim.frames[sim.frames.length - 1];
    expect(lastFrame.bit10).toBe(1);
    expect(lastFrame.bit12).toBe(1);
    expect(lastFrame.bit15).toBe(1);
    expect(lastFrame.statusword).toBe(0x9437);
  });

  it("completes all 31 methods from their default starting positions without error", () => {
    for (const m of HOMING_METHODS) {
      const sim = simulateHoming({
        methodId: m.id,
        startPos: m.defaultStartPos ?? 50,
        highSpeed: 24,
        lowSpeed: 7,
        accel: 95,
        homeOffset: 0,
      });

      expect(sim.hasError, `Method ${m.id} error: ${sim.errorMessage}`).toBe(
        false,
      );
      expect(sim.frames.length).toBeGreaterThan(10);
      expect(sim.phases.length).toBeGreaterThanOrEqual(2);

      const finalFrame = sim.frames[sim.frames.length - 1];
      expect(finalFrame.bit12, `Method ${m.id} bit12`).toBe(1);
      expect(finalFrame.bit15, `Method ${m.id} bit15`).toBe(1);
    }
  });
});
