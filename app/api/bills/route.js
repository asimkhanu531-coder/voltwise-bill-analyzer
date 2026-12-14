import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Bill from "@/models/Bill";
import Meter from "@/models/Meter";
import User from "@/models/User";
import { getCurrentUser } from "@/lib/auth";
import { AnalyzeBillInputSchema } from "@/lib/validators";
import { calculateSlabInfo, calculateMidMonthProjection } from "@/lib/tariff";
import {
  extractBillFromImage,
  extractBillFromText,
  generateApplianceAdvice,
} from "@/lib/ai";

const DAILY_AI_LIMIT = 20;

export async function GET(req) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const page = Math.max(1, parseInt(searchParams.get("page") || "1", 10));
    const limit = Math.min(25, Math.max(1, parseInt(searchParams.get("limit") || "10", 10)));
    const meterId = searchParams.get("meterId");
    const riskLevel = searchParams.get("riskLevel");
    const search = (searchParams.get("search") || "").trim();

    const query = { userId: session.id };
    if (meterId && mongoose.Types.ObjectId.isValid(meterId)) {
      query.meterId = meterId;
    }
    if (riskLevel && ["low", "medium", "high", "critical"].includes(riskLevel)) {
      query["slabInfo.riskLevel"] = riskLevel;
    }
    if (search) {
      query.$or = [
        { billingMonth: { $regex: search, $options: "i" } },
        { tariffCategory: { $regex: search, $options: "i" } },
        { "slabInfo.slabLabel": { $regex: search, $options: "i" } },
      ];
    }

    const [bills, total] = await Promise.all([
      Bill.find(query)
        .populate("meterId", "label meterType provider")
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit)
        .lean(),
      Bill.countDocuments(query),
    ]);

    return NextResponse.json({
      bills,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    console.error("GET /api/bills error:", err);
    return NextResponse.json(
      { error: "Failed to load bill history" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  // Step 2A: Auth check
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  try {
    // Step 2B: Validate request body
    const body = await req.json();
    const parsed = AnalyzeBillInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid bill input" },
        { status: 400 }
      );
    }

    const {
      meterId,
      inputMode,
      imageDataUrl,
      rawText,
      manualUnits,
      manualAmount,
      billingMonth,
      previousReading,
      currentReading,
      daysElapsed,
    } = parsed.data;

    if (!mongoose.Types.ObjectId.isValid(meterId)) {
      return NextResponse.json({ error: "Invalid meter selected" }, { status: 400 });
    }

    await connectDB();

    // Step 2C: Verify meter ownership & daily AI quota
    const [meter, user] = await Promise.all([
      Meter.findOne({ _id: meterId, userId: session.id }).lean(),
      User.findById(session.id).select("-passwordHash").lean(),
    ]);

    if (!meter) {
      return NextResponse.json({ error: "Meter not found" }, { status: 404 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const usedToday = await Bill.countDocuments({
      userId: session.id,
      createdAt: { $gte: today },
    });

    if (usedToday >= DAILY_AI_LIMIT) {
      return NextResponse.json(
        { error: "Daily AI analysis limit (20/day) reached. Please try again tomorrow." },
        { status: 429 }
      );
    }

    // Step 3: Prepare context — fetch last 3 bills for this meter
    const recentHistory = await Bill.find({
      userId: session.id,
      meterId: meter._id,
    })
      .sort({ createdAt: -1 })
      .limit(3)
      .select("billingMonth unitsConsumed totalAmount")
      .lean();

    // Step 4A & 4B: AI Extraction (or Mid-Month Projection) + Deterministic Slab Calculation
    const previousUnits =
      recentHistory.length > 0 ? recentHistory[0].unitsConsumed : null;

    let extracted;
    let slabInfo;
    let midMonthReading = null;

    if (inputMode === "meter_reading") {
      midMonthReading = calculateMidMonthProjection({
        previousReading,
        currentReading,
        daysElapsed,
      });
      slabInfo = calculateSlabInfo(
        midMonthReading.projectedMonthlyUnits,
        meter.meterType,
        previousUnits,
        meter.provider
      );
      const currentMonth = new Date().toISOString().slice(0, 7);
      extracted = {
        unitsConsumed: midMonthReading.projectedMonthlyUnits,
        totalAmount: slabInfo.estimatedMonthlyBill,
        billingMonth:
          billingMonth && billingMonth.trim()
            ? billingMonth.trim()
            : `${currentMonth} (Mid-Month Projection)`,
        dueDate: "",
        fixedCharges: 0,
        taxesAndSurcharges: 0,
        tariffCategory:
          meter.meterType === "commercial" ? "Commercial" : "Residential",
        confidence: 1,
        extractionNotes: `Mid-month projection: ${midMonthReading.unitsUsedSoFar} kWh used in ${midMonthReading.daysElapsed} days (${midMonthReading.dailyAverage} kWh/day). Projected 30-day total: ${midMonthReading.projectedMonthlyUnits} kWh.`,
      };
    } else {
      if (inputMode === "image") {
        extracted = await extractBillFromImage(imageDataUrl);
      } else if (rawText && rawText.trim().length >= 5) {
        extracted = await extractBillFromText(rawText);
      } else {
        extracted = {
          unitsConsumed: manualUnits || 0,
          totalAmount: manualAmount || 0,
          billingMonth:
            billingMonth || new Date().toISOString().slice(0, 7),
          dueDate: "",
          fixedCharges: 0,
          taxesAndSurcharges: 0,
          tariffCategory:
            meter.meterType === "commercial" ? "Commercial" : "Residential",
          confidence: 1,
          extractionNotes: "Entered manually by user.",
        };
      }

      if (typeof manualUnits === "number" && manualUnits > 0 && inputMode === "text") {
        extracted.unitsConsumed = manualUnits;
      }
      if (typeof manualAmount === "number" && manualAmount > 0 && inputMode === "text") {
        extracted.totalAmount = manualAmount;
      }
      if (billingMonth && billingMonth.trim()) {
        extracted.billingMonth = billingMonth.trim();
      }

      slabInfo = calculateSlabInfo(
        extracted.unitsConsumed,
        meter.meterType,
        previousUnits,
        meter.provider
      );
    }

    // Step 4C & 5: AI Step 2 (History-aware Appliance & Slab Advisor) + Zod Verification
    const aiAdvice = await generateApplianceAdvice({
      extracted,
      slabInfo,
      meter: {
        ...meter,
        appliances:
          meter.appliances?.length > 0
            ? meter.appliances
            : user?.appliances || [],
      },
      history: recentHistory,
      preferredLanguage: user?.preferredLanguage || "en",
      monthlyUnitTarget: user?.monthlyUnitTarget || 200,
      midMonthReading,
    });

    // Step 6: Store in MongoDB
    const saved = await Bill.create({
      userId: session.id,
      meterId: meter._id,
      inputMode,
      imageThumbnail:
        inputMode === "image" &&
        imageDataUrl &&
        imageDataUrl.length <= 250_000
          ? imageDataUrl
          : "",
      billingMonth: extracted.billingMonth,
      dueDate: extracted.dueDate,
      unitsConsumed: extracted.unitsConsumed,
      totalAmount: extracted.totalAmount,
      fixedCharges: extracted.fixedCharges,
      taxesAndSurcharges: extracted.taxesAndSurcharges,
      tariffCategory: extracted.tariffCategory,
      extractionConfidence: extracted.confidence,
      extractionNotes: extracted.extractionNotes,
      slabInfo,
      ...(midMonthReading ? { midMonthReading } : {}),
      aiAdvice,
      modelVersion: process.env.AI_MODEL || "gemini-3.5-flash-lite",
    });

    // Step 7: Present
    return NextResponse.json({ bill: saved }, { status: 201 });
  } catch (err) {
    console.error("POST /api/bills error:", err);
    return NextResponse.json(
      {
        error:
          "AI bill analysis failed. Please check your photo clarity or try again in a moment.",
      },
      { status: 502 }
    );
  }
}
