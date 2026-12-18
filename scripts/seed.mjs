/**
 * Self-contained seed script for evaluator test account and sample billing history.
 * Usage:
 *   node --env-file=.env.local scripts/seed.mjs
 */
import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const DEMO_EMAIL = "demo@voltwise.app";
const DEMO_PASS = "DemoPass123!";
const ADMIN_EMAIL = "admin@voltwise.app";
const ADMIN_PASS = "AdminPass123!";

const UserSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ["user", "admin"], default: "user" },
    preferredLanguage: {
      type: String,
      enum: ["en", "ur"],
      default: "en",
    },
    monthlyUnitTarget: { type: Number, default: 200, min: 50, max: 10000 },
    appliances: {
      type: [String],
      default: ["1.5 Ton Inverter AC", "Refrigerator", "Water Pump", "Iron"],
    },
  },
  { timestamps: true }
);

const MeterSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    label: { type: String, required: true, trim: true, maxlength: 80 },
    meterType: {
      type: String,
      enum: ["residential", "commercial"],
      default: "residential",
    },
    provider: {
      type: String,
      default: "LESCO / WAPDA",
      trim: true,
      maxlength: 60,
    },
    referenceNumber: { type: String, default: "", trim: true, maxlength: 40 },
    sanctionedLoadKw: { type: Number, default: 2, min: 0.5, max: 100 },
    appliances: { type: [String], default: [] },
  },
  { timestamps: true }
);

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
    inputMode: { type: String, enum: ["image", "text"], required: true },
    imageThumbnail: { type: String, default: "" },
    billingMonth: { type: String, required: true, trim: true },
    dueDate: { type: String, default: "" },
    unitsConsumed: { type: Number, required: true, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    fixedCharges: { type: Number, default: 0 },
    taxesAndSurcharges: { type: Number, default: 0 },
    tariffCategory: { type: String, default: "Residential" },
    extractionConfidence: { type: Number, default: 0.9, min: 0, max: 1 },
    extractionNotes: { type: String, default: "" },
    slabInfo: {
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
    },
    aiAdvice: {
      slabWarning: { type: String, required: true },
      unusualSpikeReasons: { type: [String], default: [] },
      estimatedMonthlySavings: { type: Number, default: 0 },
      appliancePlan: { type: [ApplianceActionSchema], default: [] },
      urduSummary: { type: String, default: "" },
    },
    modelVersion: { type: String, default: "gemini-3.5-flash-lite" },
    feedback: {
      wasAccurate: { type: Boolean, default: null },
      comment: { type: String, default: "", maxlength: 400 },
      submittedAt: { type: Date, default: null },
    },
  },
  { timestamps: true }
);

const User = mongoose.models.User || mongoose.model("User", UserSchema);
const Meter = mongoose.models.Meter || mongoose.model("Meter", MeterSchema);
const Bill = mongoose.models.Bill || mongoose.model("Bill", BillSchema);

const RESIDENTIAL_SLABS = [
  { max: 100, label: "1–100 Units (Protected)", rate: 13.5, isProtected: true },
  { max: 200, label: "101–200 Units (Protected)", rate: 18.5, isProtected: true },
  { max: 300, label: "201–300 Units (Unprotected)", rate: 34.0, isProtected: false },
  { max: 400, label: "301–400 Units", rate: 41.0, isProtected: false },
  { max: 500, label: "401–500 Units", rate: 46.5, isProtected: false },
  { max: 700, label: "501–700 Units", rate: 51.0, isProtected: false },
  { max: Infinity, label: "700+ Units (Peak Tier)", rate: 58.0, isProtected: false },
];

function calculateSlabInfo(unitsConsumed, previousUnits = null) {
  const units = Math.max(0, Number(unitsConsumed) || 0);
  let currentIdx = RESIDENTIAL_SLABS.findIndex((s) => units <= s.max);
  if (currentIdx === -1) currentIdx = RESIDENTIAL_SLABS.length - 1;

  const currentSlab = RESIDENTIAL_SLABS[currentIdx];
  const nextSlab =
    currentIdx < RESIDENTIAL_SLABS.length - 1
      ? RESIDENTIAL_SLABS[currentIdx + 1]
      : null;

  const unitsToNextSlab =
    nextSlab && currentSlab.max !== Infinity
      ? Math.max(0, currentSlab.max - units)
      : null;

  const nextSlabJumpPercent = nextSlab
    ? Math.round(((nextSlab.rate - currentSlab.rate) / currentSlab.rate) * 100)
    : 0;

  let riskLevel = "low";
  if (
    unitsToNextSlab !== null &&
    unitsToNextSlab <= 25 &&
    nextSlabJumpPercent >= 25
  ) {
    riskLevel = "critical";
  } else if (unitsToNextSlab !== null && unitsToNextSlab <= 40) {
    riskLevel = "high";
  } else if (!currentSlab.isProtected && currentIdx >= 3) {
    riskLevel = "high";
  } else if (!currentSlab.isProtected) {
    riskLevel = "medium";
  }

  let monthOverMonthChangePct = null;
  if (typeof previousUnits === "number" && previousUnits > 0) {
    monthOverMonthChangePct = Math.round(
      ((units - previousUnits) / previousUnits) * 100
    );
  }

  return {
    slabLabel: currentSlab.label,
    ratePerUnit: currentSlab.rate,
    riskLevel,
    unitsToNextSlab,
    nextSlabLabel: nextSlab ? nextSlab.label : null,
    nextSlabJumpPercent,
    isProtectedCategory: currentSlab.isProtected,
    monthOverMonthChangePct,
  };
}

async function run() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.error("Error: MONGODB_URI is not set.");
    process.exit(1);
  }

  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");

  let adminUser = await User.findOne({ email: ADMIN_EMAIL });
  if (!adminUser) {
    const adminHash = await bcrypt.hash(ADMIN_PASS, 10);
    adminUser = await User.create({
      name: "VoltWise Admin",
      email: ADMIN_EMAIL,
      passwordHash: adminHash,
      role: "admin",
      preferredLanguage: "en",
      monthlyUnitTarget: 300,
    });
    console.log("Created admin user:", ADMIN_EMAIL);
  } else {
    console.log("Admin user already exists:", ADMIN_EMAIL);
  }

  let user = await User.findOne({ email: DEMO_EMAIL });
  if (!user) {
    const passwordHash = await bcrypt.hash(DEMO_PASS, 10);
    user = await User.create({
      name: "Demo Household",
      email: DEMO_EMAIL,
      passwordHash,
      preferredLanguage: "en",
      monthlyUnitTarget: 200,
      appliances: ["1.5 Ton Inverter AC", "Refrigerator", "Water Pump", "Iron"],
    });
    console.log("Created demo user:", DEMO_EMAIL);
  } else {
    console.log("Demo user already exists:", DEMO_EMAIL);
  }

  let meter = await Meter.findOne({ userId: user._id });
  if (!meter) {
    meter = await Meter.create({
      userId: user._id,
      label: "Home Main Meter",
      meterType: "residential",
      provider: "LESCO / WAPDA",
      sanctionedLoadKw: 2,
      appliances: user.appliances,
    });
  }

  const existingBills = await Bill.countDocuments({ userId: user._id });
  if (existingBills === 0) {
    const samples = [
      { month: "2026-04", units: 168, amount: 4120 },
      { month: "2026-05", units: 189, amount: 5280 },
      { month: "2026-06", units: 245, amount: 11850 },
      { month: "2026-07", units: 312, amount: 17400 },
      { month: "2026-08", units: 194, amount: 5620 },
    ];

    let prev = null;
    for (const s of samples) {
      const slabInfo = calculateSlabInfo(s.units, prev);
      await Bill.create({
        userId: user._id,
        meterId: meter._id,
        inputMode: "text",
        billingMonth: s.month,
        dueDate: `${s.month}-25`,
        unitsConsumed: s.units,
        totalAmount: s.amount,
        tariffCategory: "Residential",
        extractionConfidence: 0.96,
        slabInfo,
        aiAdvice: {
          slabWarning:
            slabInfo.unitsToNextSlab !== null && slabInfo.unitsToNextSlab <= 25
              ? `Alert: Only ${slabInfo.unitsToNextSlab} units away from ${slabInfo.nextSlabLabel} (+${slabInfo.nextSlabJumpPercent}% rate jump).`
              : `Currently in ${slabInfo.slabLabel} at Rs ${slabInfo.ratePerUnit}/kWh.`,
          unusualSpikeReasons:
            prev && s.units > prev
              ? ["Summer cooling load increased AC runtime"]
              : [],
          estimatedMonthlySavings: 1850,
          appliancePlan: [
            {
              appliance: "1.5 Ton Inverter AC",
              action: "Set thermostat to 26°C with sleep timer after 2 hours",
              estimatedUnitsSaved: 24,
              estimatedCostSaved: 820,
            },
            {
              appliance: "Water Pump",
              action: "Run motor once daily off-peak (before 6 PM)",
              estimatedUnitsSaved: 10,
              estimatedCostSaved: 340,
            },
            {
              appliance: "Iron",
              action: "Batch-iron clothes twice a week instead of daily",
              estimatedUnitsSaved: 8,
              estimatedCostSaved: 270,
            },
          ],
          urduSummary: "",
        },
      });
      prev = s.units;
    }
    console.log("Seeded 5 sample bills.");
  }

  await mongoose.disconnect();
  console.log("Done.");
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
