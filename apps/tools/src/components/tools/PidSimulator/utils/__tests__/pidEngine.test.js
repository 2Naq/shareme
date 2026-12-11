import { describe, expect, it } from "vitest";
import {
  calculatePerformanceMetrics,
  simulatePID,
  zieglerNicholsFOPDT,
} from "../pidEngine";

describe("pidEngine", () => {
  it("converges toward setpoint on an FOPDT plant without NaN values", () => {
    const data = simulatePID({
      kp: 2.0,
      ki: 0.4,
      kd: 0.5,
      sp: 100,
      kProcess: 1.0,
      tauProcess: 5.0,
      deadTime: 0.5,
      simTime: 40,
      dt: 0.1,
    });

    expect(data.length).toBe(401);
    for (const pt of data) {
      expect(Number.isFinite(pt.pv)).toBe(true);
      expect(Number.isFinite(pt.mv)).toBe(true);
      expect(pt.mv).toBeGreaterThanOrEqual(0);
      expect(pt.mv).toBeLessThanOrEqual(100);
    }

    const metrics = calculatePerformanceMetrics(data);
    expect(metrics.steadyStateError).toBeLessThan(15);
    expect(metrics.riseTime).toBeGreaterThan(0);
    expect(metrics.iae).toBeGreaterThan(0);
  });

  it("handles empty metrics input gracefully", () => {
    expect(calculatePerformanceMetrics([])).toEqual({
      riseTime: 0,
      settlingTime: 0,
      overshoot: 0,
      steadyStateError: 0,
      iae: 0,
    });
  });

  it("computes Ziegler-Nichols tuning constants and guards non-positive plant inputs", () => {
    expect(zieglerNicholsFOPDT(0, 10, 2)).toBeNull();
    expect(zieglerNicholsFOPDT(1, 0, 2)).toBeNull();
    expect(zieglerNicholsFOPDT(1, 10, 0)).toBeNull();

    const zn = zieglerNicholsFOPDT(1.0, 10.0, 2.0);
    expect(zn.pOnly.kp).toBeCloseTo(5.0, 3);
    expect(zn.pi.kp).toBeCloseTo(4.5, 3);
    expect(zn.pid.kp).toBeCloseTo(6.0, 3);
    expect(zn.pid.kd).toBeGreaterThan(0);
  });
});
