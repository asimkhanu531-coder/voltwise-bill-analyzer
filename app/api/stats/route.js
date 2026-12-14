import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Bill from "@/models/Bill";
import Meter from "@/models/Meter";
import User from "@/models/User";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  try {
    await connectDB();

    const [bills, metersCount, user] = await Promise.all([
      Bill.find({ userId: session.id })
        .populate("meterId", "label meterType")
        .sort({ createdAt: 1 })
        .limit(36)
        .lean(),
      Meter.countDocuments({ userId: session.id }),
      User.findById(session.id).select("monthlyUnitTarget").lean(),
    ]);

    const totalBills = bills.length;
    const totalUnits = bills.reduce((sum, b) => sum + (b.unitsConsumed || 0), 0);
    const totalSpend = bills.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
    const totalPotentialSavings = bills.reduce(
      (sum, b) => sum + (b.aiAdvice?.estimatedMonthlySavings || 0),
      0
    );

    const latestBill = totalBills > 0 ? bills[totalBills - 1] : null;
    const avgUnits = totalBills > 0 ? Math.round(totalUnits / totalBills) : 0;
    const avgAmount = totalBills > 0 ? Math.round(totalSpend / totalBills) : 0;

    const feedbackBills = bills.filter(
      (b) => b.feedback && typeof b.feedback.wasAccurate === "boolean"
    );
    const accurateCount = feedbackBills.filter(
      (b) => b.feedback.wasAccurate
    ).length;

    const chartData = bills.slice(-12).map((b) => ({
      id: b._id.toString(),
      month: b.billingMonth,
      units: b.unitsConsumed,
      amount: b.totalAmount,
      meter: b.meterId?.label || "Meter",
      riskLevel: b.slabInfo?.riskLevel || "low",
    }));

    return NextResponse.json({
      summary: {
        totalBills,
        metersCount,
        avgUnits,
        avgAmount,
        totalPotentialSavings,
        monthlyUnitTarget: user?.monthlyUnitTarget || 200,
        latestBill,
        accuracyRate:
          feedbackBills.length > 0
            ? Math.round((accurateCount / feedbackBills.length) * 100)
            : null,
      },
      chartData,
    });
  } catch (err) {
    console.error("GET /api/stats error:", err);
    return NextResponse.json(
      { error: "Failed to load dashboard stats" },
      { status: 500 }
    );
  }
}
