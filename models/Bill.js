import mongoose from "mongoose";

const ApplianceActionSchema = new mongoose.Schema(
  {
    appliance: { type: String, required: true },
    action: { type: String, required: true },
    estimatedUnitsSaved: { type: Number, default: 0 },
    estimatedCostSaved: { type: Number, default: 0 },
  },
  { _id: false }
);

const BillSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    meterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Meter",
      required: true,
    },
    inputMode: {
      type: String,
      enum: ["image", "text", "meter_reading"],
      required: true,
    },
    imageThumbnail: { type: String, default: "" },
    billingMonth: { type: String, required: true, trim: true }, // YYYY-MM or readable month
    dueDate: { type: String, default: "" },
    unitsConsumed: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    fixedCharges: { type: Number, default: 0 },
    taxesAndSurcharges: { type: Number, default: 0 },
    tariffCategory: { type: String, default: "Residential" },
    extractionConfidence: { type: Number, default: 0.9, min: 0, max: 1 },
    extractionNotes: { type: String, default: "" },

    // Deterministic tariff slab calculation
    slabInfo: {
      provider: { type: String, default: "LESCO" },
      slabLabel: { type: String, required: true },
      ratePerUnit: { type: Number, required: true },
      riskLevel: {
        type: String,
        enum: ["low", "medium", "high", "critical"],
        required: true,
      },
      unitsToNextSlab: { type: Number, default: null },
      nextSlabLabel: { type: String, default: null },
      nextSlabJumpPercent: { type: Number, default: 0 },
      isProtectedCategory: { type: Boolean, default: false },
      monthOverMonthChangePct: { type: Number, default: null },
      estimatedMonthlyBill: { type: Number, default: 0 },
    },

    midMonthReading: {
      previousReading: { type: Number, default: null },
      currentReading: { type: Number, default: null },
      daysElapsed: { type: Number, default: null },
      unitsUsedSoFar: { type: Number, default: null },
      dailyAverage: { type: Number, default: null },
      projectedMonthlyUnits: { type: Number, default: null },
    },

    // AI Advisor structured output
    aiAdvice: {
      slabWarning: { type: String, required: true },
      unusualSpikeReasons: { type: [String], default: [] },
      estimatedMonthlySavings: { type: Number, default: 0 },
      appliancePlan: { type: [ApplianceActionSchema], default: [] },
      urduSummary: { type: String, default: "" },
    },

    modelVersion: { type: String, default: "gemini-3.5-flash-lite" },

    // User accuracy feedback loop
    feedback: {
      wasAccurate: { type: Boolean, default: null },
      comment: { type: String, default: "", maxlength: 400 },
      submittedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

BillSchema.index({ userId: 1, createdAt: -1 });
BillSchema.index({ userId: 1, meterId: 1, billingMonth: -1 });

export default mongoose.models.Bill || mongoose.model("Bill", BillSchema);
