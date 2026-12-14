import mongoose from "mongoose";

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
    provider: { type: String, default: "LESCO / WAPDA", trim: true, maxlength: 60 },
    referenceNumber: { type: String, default: "", trim: true, maxlength: 40 },
    sanctionedLoadKw: { type: Number, default: 2, min: 0.5, max: 100 },
    appliances: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.models.Meter || mongoose.model("Meter", MeterSchema);
