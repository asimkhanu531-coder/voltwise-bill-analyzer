import { z } from "zod";

// Auth schemas
export const RegisterSchema = z.object({
  name: z.string().trim().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100),
});

export const LoginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const ProfileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  preferredLanguage: z.enum(["en", "ur"]).optional(),
  monthlyUnitTarget: z.coerce.number().min(50).max(10000).optional(),
  appliances: z.array(z.string().trim().min(1).max(60)).max(20).optional(),
});

// Meter CRUD schemas
export const MeterInputSchema = z.object({
  label: z.string().trim().min(2, "Meter label is required").max(80),
  meterType: z.enum(["residential", "commercial"]).default("residential"),
  provider: z.string().trim().min(2).max(60).default("LESCO / WAPDA"),
  referenceNumber: z.string().trim().max(40).optional().default(""),
  sanctionedLoadKw: z.coerce.number().min(0.5).max(100).default(2),
  appliances: z.array(z.string().trim().min(1).max(60)).max(20).optional().default([]),
});

// Bill Analysis request schema
export const AnalyzeBillInputSchema = z
  .object({
    meterId: z.string().trim().min(1, "Please select a meter"),
    inputMode: z.enum(["image", "text", "meter_reading"]),
    imageDataUrl: z.string().optional(),
    rawText: z.string().trim().max(4000).optional(),
    manualUnits: z.coerce.number().min(0).max(50000).optional(),
    manualAmount: z.coerce.number().min(0).max(5000000).optional(),
    billingMonth: z.string().trim().max(30).optional(),
    previousReading: z.coerce.number().min(0).max(1000000).optional(),
    currentReading: z.coerce.number().min(0).max(1000000).optional(),
    daysElapsed: z.coerce.number().min(1).max(31).optional().default(15),
  })
  .superRefine((data, ctx) => {
    if (data.inputMode === "image") {
      if (!data.imageDataUrl || !data.imageDataUrl.startsWith("data:image/")) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Please upload a valid JPG, PNG, or WebP bill image.",
          path: ["imageDataUrl"],
        });
      } else if (data.imageDataUrl.length > 2_800_000) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Compressed image is too large (max ~2 MB). Please try a smaller photo.",
          path: ["imageDataUrl"],
        });
      }
    }
    if (data.inputMode === "text") {
      const hasText = Boolean(data.rawText && data.rawText.trim().length >= 5);
      const hasManual = typeof data.manualUnits === "number" && data.manualUnits > 0;
      if (!hasText && !hasManual) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter bill text or your consumed units (kWh).",
          path: ["rawText"],
        });
      }
    }
    if (data.inputMode === "meter_reading") {
      if (typeof data.previousReading !== "number" || Number.isNaN(data.previousReading)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a valid previous meter reading (kWh).",
          path: ["previousReading"],
        });
      }
      if (typeof data.currentReading !== "number" || Number.isNaN(data.currentReading)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Enter a valid current meter reading (kWh).",
          path: ["currentReading"],
        });
      } else if (
        typeof data.previousReading === "number" &&
        data.currentReading <= data.previousReading
      ) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Current meter reading must be greater than previous reading.",
          path: ["currentReading"],
        });
      }
    }
  });

// Bill update / manual correction schema
export const BillUpdateSchema = z.object({
  billingMonth: z.string().trim().min(2).max(30).optional(),
  unitsConsumed: z.coerce.number().min(0).max(50000).optional(),
  totalAmount: z.coerce.number().min(0).max(5000000).optional(),
  dueDate: z.string().trim().max(40).optional(),
});

// User accuracy feedback schema
export const BillFeedbackSchema = z.object({
  wasAccurate: z.boolean(),
  comment: z.string().trim().max(400).optional().default(""),
});

// AI Step 1 Output: Bill Extraction Schema
export const AIExtractionOutputSchema = z.object({
  unitsConsumed: z.coerce.number().min(0).max(100000),
  totalAmount: z.coerce.number().min(0).max(10000000),
  billingMonth: z.string().trim().min(2).max(30),
  dueDate: z.string().trim().max(40).optional().default(""),
  fixedCharges: z.coerce.number().min(0).optional().default(0),
  taxesAndSurcharges: z.coerce.number().min(0).optional().default(0),
  tariffCategory: z.string().trim().max(60).optional().default("Residential"),
  confidence: z.coerce.number().min(0).max(1),
  extractionNotes: z.string().trim().max(300).optional().default(""),
});

// AI Step 2 Output: Appliance & Slab Advisor Schema
export const AIAdviceOutputSchema = z.object({
  slabWarning: z.string().trim().min(5).max(500),
  unusualSpikeReasons: z.array(z.string().trim().min(2).max(200)).max(5).default([]),
  estimatedMonthlySavings: z.coerce.number().min(0).max(500000).default(0),
  appliancePlan: z
    .array(
      z.object({
        appliance: z.string().trim().min(1).max(80),
        action: z.string().trim().min(5).max(250),
        estimatedUnitsSaved: z.coerce.number().min(0).max(5000),
        estimatedCostSaved: z.coerce.number().min(0).max(500000),
      })
    )
    .min(1)
    .max(6),
  urduSummary: z.string().trim().max(600).optional().default(""),
});
