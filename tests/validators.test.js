import { describe, it, expect } from "vitest";
import {
  RegisterSchema,
  AnalyzeBillInputSchema,
  AIExtractionOutputSchema,
  AIAdviceOutputSchema,
} from "../lib/validators.js";

describe("validators", () => {
  it("rejects short passwords on registration", () => {
    const res = RegisterSchema.safeParse({
      name: "Ali",
      email: "ali@example.com",
      password: "123",
    });
    expect(res.success).toBe(false);
  });

  it("rejects non-image data URLs when inputMode is image", () => {
    const res = AnalyzeBillInputSchema.safeParse({
      meterId: "65f000000000000000000001",
      inputMode: "image",
      imageDataUrl: "data:application/pdf;base64,AAAA",
    });
    expect(res.success).toBe(false);
  });

  it("validates structured AI extraction output", () => {
    const res = AIExtractionOutputSchema.safeParse({
      unitsConsumed: 215,
      totalAmount: 11200,
      billingMonth: "2026-08",
      confidence: 0.92,
    });
    expect(res.success).toBe(true);
  });

  it("validates structured AI advice output", () => {
    const res = AIAdviceOutputSchema.safeParse({
      slabWarning: "You crossed into the 201-300 slab.",
      unusualSpikeReasons: ["AC usage increased"],
      estimatedMonthlySavings: 1500,
      appliancePlan: [
        {
          appliance: "Inverter AC",
          action: "Raise setpoint from 22C to 26C",
          estimatedUnitsSaved: 25,
          estimatedCostSaved: 850,
        },
      ],
    });
    expect(res.success).toBe(true);
  });

  it("validates meter_reading inputs and rejects currentReading <= previousReading", () => {
    const valid = AnalyzeBillInputSchema.safeParse({
      meterId: "65f000000000000000000001",
      inputMode: "meter_reading",
      previousReading: 1000,
      currentReading: 1105,
      daysElapsed: 15,
    });
    expect(valid.success).toBe(true);

    const invalid = AnalyzeBillInputSchema.safeParse({
      meterId: "65f000000000000000000001",
      inputMode: "meter_reading",
      previousReading: 1100,
      currentReading: 1050,
      daysElapsed: 15,
    });
    expect(invalid.success).toBe(false);
  });
});
