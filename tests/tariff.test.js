import { describe, it, expect } from "vitest";
import {
  calculateSlabInfo,
  calculateMidMonthProjection,
  normalizeProvider,
} from "../lib/tariff.js";

describe("calculateSlabInfo", () => {
  it("flags critical risk when within 25 units of the 200-unit protected jump", () => {
    const info = calculateSlabInfo(192, "residential", 180, "LESCO");
    expect(info.provider).toBe("LESCO");
    expect(info.isProtectedCategory).toBe(true);
    expect(info.unitsToNextSlab).toBe(8);
    expect(info.riskLevel).toBe("critical");
    expect(info.nextSlabJumpPercent).toBeGreaterThan(50);
    expect(info.monthOverMonthChangePct).toBe(7);
    expect(info.estimatedMonthlyBill).toBeGreaterThan(0);
  });

  it("classifies 150 units as low risk protected", () => {
    const info = calculateSlabInfo(150, "residential", null);
    expect(info.isProtectedCategory).toBe(true);
    expect(info.riskLevel).toBe("low");
    expect(info.unitsToNextSlab).toBe(50);
  });

  it("handles commercial meter slabs accurately", () => {
    const info = calculateSlabInfo(350, "commercial", 300, "LESCO");
    expect(info.isProtectedCategory).toBe(false);
    expect(info.ratePerUnit).toBe(54);
    expect(info.unitsToNextSlab).toBe(350);
  });

  it("differentiates regional DISCO rates (LESCO vs K-Electric) and normalizes legacy strings", () => {
    expect(normalizeProvider("LESCO / WAPDA")).toBe("LESCO");
    expect(normalizeProvider("kelectric")).toBe("K-Electric");

    const lesco = calculateSlabInfo(250, "residential", null, "LESCO");
    const ke = calculateSlabInfo(250, "residential", null, "K-Electric");
    expect(ke.provider).toBe("K-Electric");
    expect(ke.ratePerUnit).toBeGreaterThan(lesco.ratePerUnit);
    expect(ke.estimatedMonthlyBill).toBeGreaterThan(lesco.estimatedMonthlyBill);
  });
});

describe("calculateMidMonthProjection", () => {
  it("computes units used, daily burn rate, and 30-day projection", () => {
    const proj = calculateMidMonthProjection({
      previousReading: 1000,
      currentReading: 1110,
      daysElapsed: 15,
    });
    expect(proj.unitsUsedSoFar).toBe(110);
    expect(proj.dailyAverage).toBe(7.3);
    expect(proj.projectedMonthlyUnits).toBe(220);
    expect(proj.daysRemaining).toBe(15);
  });
});
