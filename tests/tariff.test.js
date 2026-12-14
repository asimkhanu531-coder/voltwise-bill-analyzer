import { describe, it, expect } from "vitest";
import { calculateSlabInfo } from "../lib/tariff.js";

describe("calculateSlabInfo", () => {
  it("flags critical risk when within 25 units of the 200-unit protected jump", () => {
    const info = calculateSlabInfo(192, "residential", 180);
    expect(info.isProtectedCategory).toBe(true);
    expect(info.unitsToNextSlab).toBe(8);
    expect(info.riskLevel).toBe("critical");
    expect(info.nextSlabJumpPercent).toBeGreaterThan(50);
    expect(info.monthOverMonthChangePct).toBe(7);
  });

  it("classifies 150 units as low risk protected", () => {
    const info = calculateSlabInfo(150, "residential", null);
    expect(info.isProtectedCategory).toBe(true);
    expect(info.riskLevel).toBe("low");
    expect(info.unitsToNextSlab).toBe(50);
  });

  it("handles commercial meter slabs accurately", () => {
    const info = calculateSlabInfo(350, "commercial", 300);
    expect(info.isProtectedCategory).toBe(false);
    expect(info.ratePerUnit).toBe(54);
    expect(info.unitsToNextSlab).toBe(350);
  });
});
