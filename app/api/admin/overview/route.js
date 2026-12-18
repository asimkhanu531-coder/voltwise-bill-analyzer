import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import { requireAdminUser } from "@/lib/auth";
import User from "@/models/User";
import Meter from "@/models/Meter";
import Bill from "@/models/Bill";
import { normalizeProvider } from "@/lib/tariff";

export async function GET() {
  try {
    const auth = await requireAdminUser();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    await connectDB();

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [users, meters, bills, billsToday] = await Promise.all([
      User.find({})
        .select("name email role preferredLanguage createdAt")
        .sort({ createdAt: -1 })
        .limit(50)
        .lean(),
      Meter.find({}).select("provider meterType userId").lean(),
      Bill.find({})
        .populate("userId", "name email")
        .populate("meterId", "label provider")
        .sort({ createdAt: -1 })
        .limit(100)
        .lean(),
      Bill.countDocuments({ createdAt: { $gte: today } }),
    ]);

    const billCountByUser = {};
    let totalUnitsAnalyzed = 0;
    let feedbackCount = 0;
    let accurateCount = 0;

    for (const b of bills) {
      const uid = b.userId?._id?.toString() || String(b.userId || "");
      billCountByUser[uid] = (billCountByUser[uid] || 0) + 1;
      totalUnitsAnalyzed += b.unitsConsumed || 0;
      if (b.feedback && typeof b.feedback.wasAccurate === "boolean") {
        feedbackCount += 1;
        if (b.feedback.wasAccurate) accurateCount += 1;
      }
    }

    const discoCounts = {};
    for (const m of meters) {
      const p = normalizeProvider(m.provider);
      discoCounts[p] = (discoCounts[p] || 0) + 1;
    }

    const discoBreakdown = Object.entries(discoCounts)
      .map(([provider, count]) => ({ provider, count }))
      .sort((a, b) => b.count - a.count);

    return NextResponse.json({
      summary: {
        totalUsers: users.length,
        adminUsers: users.filter((u) => u.role === "admin").length,
        totalMeters: meters.length,
        totalBills: bills.length,
        totalUnitsAnalyzed,
        billsToday,
        feedbackCount,
        accuracyRate:
          feedbackCount > 0
            ? Math.round((accurateCount / feedbackCount) * 100)
            : null,
      },
      discoBreakdown,
      users: users.map((u) => ({
        id: u._id.toString(),
        name: u.name,
        email: u.email,
        role: u.role || "user",
        preferredLanguage: u.preferredLanguage || "en",
        billCount: billCountByUser[u._id.toString()] || 0,
        createdAt: u.createdAt,
      })),
      recentBills: bills.slice(0, 15).map((b) => ({
        id: b._id.toString(),
        userName: b.userId?.name || "Unknown",
        userEmail: b.userId?.email || "",
        meterLabel: b.meterId?.label || "Meter",
        provider: normalizeProvider(b.meterId?.provider),
        billingMonth: b.billingMonth,
        unitsConsumed: b.unitsConsumed,
        totalAmount: b.totalAmount,
        inputMode: b.inputMode,
        riskLevel: b.slabInfo?.riskLevel || "medium",
        wasAccurate: b.feedback?.wasAccurate ?? null,
        createdAt: b.createdAt,
      })),
    });
  } catch (err) {
    console.error("GET /api/admin/overview error:", err);
    return NextResponse.json(
      { error: "Failed to load admin overview" },
      { status: 500 }
    );
  }
}
