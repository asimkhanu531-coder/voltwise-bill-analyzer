import mongoose from "mongoose";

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
    role: {
      type: String,
      enum: ["user", "admin"],
      default: "user",
    },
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

export default mongoose.models.User || mongoose.model("User", UserSchema);
