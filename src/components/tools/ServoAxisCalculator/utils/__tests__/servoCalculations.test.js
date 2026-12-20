import { describe, expect, it } from "vitest";
import {
  approximateFraction,
  calculateServoSystem,
  calculateWorkbenchPerCircle,
  gcd,
} from "../servoCalculations";

describe("servoCalculations — math helpers", () => {
  it("computes GCD accurately including zero and negative values", () => {
    expect(gcd(131072, 10000)).toBe(16);
    expect(gcd(60, 20)).toBe(20);
    expect(gcd(-24, 36)).toBe(12);
    expect(gcd(0, 15)).toBe(15);
  });

  it("approximates irrational gear ratios via continued fractions", () => {
    const approx = approximateFraction(Math.PI, 10000);
    expect(approx.num / approx.den).toBeCloseTo(Math.PI, 5);
    expect(gcd(approx.num, approx.den)).toBe(1);
  });
});

describe("calculateWorkbenchPerCircle — 5 mechanisms", () => {
  it("calculates Ball Screw travel = Pb", () => {
    const res = calculateWorkbenchPerCircle({
      mechanism: "ball_screw",
      screwLeadMm: 10,
    });
    expect(res.workbenchPerCircle).toBe(10);
    expect(res.unit).toBe("mm");
  });

  it("calculates Timing Belt travel by teeth * pitch and by pi * D", () => {
    const byTeeth = calculateWorkbenchPerCircle({
      mechanism: "timing_belt",
      beltInputMode: "teeth",
      beltPitchMm: 5,
      beltPulleyTeeth: 24,
    });
    expect(byTeeth.workbenchPerCircle).toBe(120);

    const byDia = calculateWorkbenchPerCircle({
      mechanism: "timing_belt",
      beltInputMode: "diameter",
      pulleyDiameterMm: 40,
    });
    expect(byDia.workbenchPerCircle).toBeCloseTo(Math.PI * 40, 6);
  });

  it("calculates Rack & Pinion, Rotary Table, and Feed Roller", () => {
    const rack = calculateWorkbenchPerCircle({
      mechanism: "rack_pinion",
      gearModule: 2,
      pinionTeeth: 20,
    });
    expect(rack.workbenchPerCircle).toBeCloseTo(Math.PI * 40, 6);

    const rotary = calculateWorkbenchPerCircle({
      mechanism: "rotary_table",
      rotaryUnitPerRev: 360,
    });
    expect(rotary.workbenchPerCircle).toBe(360);
    expect(rotary.unit).toBe("°");

    const roller = calculateWorkbenchPerCircle({
      mechanism: "feed_roller",
      rollerDiameterMm: 60,
    });
    expect(roller.workbenchPerCircle).toBeCloseTo(Math.PI * 60, 6);
  });
});

describe("calculateServoSystem — EtherCAT & PTO Electronic Gear", () => {
  it("computes exact pulses and RPM for EtherCAT 17-bit ball screw without gearbox", () => {
    const res = calculateServoSystem({
      mechanism: "ball_screw",
      controlMode: "ethercat",
      encoderPpr: 131072,
      screwLeadMm: 10,
      useGearbox: false,
      moveDistance: 100,
      targetSpeed: 200,
      accTimeMs: 150,
      velocityCurve: "S",
      loadMassKg: 15,
    });

    // 100 mm / 10 mm/rev = 10 rev * 131072 = 1,310,720 pulses
    expect(res.totalCommandPulses).toBe(1310720);
    // 200 mm/s / 10 mm/rev * 60 = 1200 RPM
    expect(res.motorRpm).toBeCloseTo(1200, 6);
    expect(res.loadRevolutions).toBe(10);
    expect(res.motorRevolutions).toBe(10);
    expect(res.warnings).toHaveLength(0);
    expect(res.profileData.length).toBe(121);
    expect(res.profileData[res.profileData.length - 1].position).toBeCloseTo(
      100,
      1,
    );
  });

  it("computes simplified CMX/CDV and pulse frequency in PTO mode", () => {
    const res = calculateServoSystem({
      mechanism: "ball_screw",
      controlMode: "pto",
      encoderPpr: 131072,
      screwLeadMm: 10,
      useGearbox: false,
      desiredStepSize: 0.01, // 1000 pulses/rev
      plcPortMaxHz: 200000,
      moveDistance: 150,
      targetSpeed: 300,
      accTimeMs: 100,
      velocityCurve: "T",
    });

    // CMX/CDV = 131072 / 1000 = 16384 / 125
    expect(res.egrNum).toBe(16384);
    expect(res.egrDen).toBe(125);
    expect(res.totalCommandPulses).toBeCloseTo(15000, 3);
    expect(res.commandPulseFreqHz).toBeCloseTo(30000, 3); // 30 kHz < 200 kHz
    expect(res.warnings).toHaveLength(0);
  });

  it("flags warnings when motor overspeeds, PTO exceeds port frequency, or EGR triggers Er.35", () => {
    const res = calculateServoSystem({
      mechanism: "ball_screw",
      controlMode: "pto",
      encoderPpr: 8388608, // 23-bit
      screwLeadMm: 4,
      useGearbox: true,
      gearNumerator: 5,
      gearDenominator: 1,
      desiredStepSize: 0.0005,
      plcPortMaxHz: 100000,
      moveDistance: 50,
      targetSpeed: 400, // 400/4*60*5 = 30,000 RPM!
    });

    expect(res.motorRpm).toBeGreaterThan(5000);
    expect(res.warnings.length).toBeGreaterThanOrEqual(2);
    expect(res.warnings.some((w) => w.level === "error")).toBe(true);
  });

  it("switches automatically to triangular profile for short moves", () => {
    const res = calculateServoSystem({
      mechanism: "ball_screw",
      controlMode: "ethercat",
      encoderPpr: 131072,
      screwLeadMm: 10,
      moveDistance: 5,
      targetSpeed: 500,
      accTimeMs: 200, // needs 500*0.2 = 100mm for full trapezoid
      velocityCurve: "Quintic",
    });

    expect(res.isTriangular).toBe(true);
    expect(res.peakSpeed).toBeLessThan(500);
    expect(res.tConst).toBe(0);
    expect(res.profileData[res.profileData.length - 1].position).toBeCloseTo(
      5,
      1,
    );
  });
});
