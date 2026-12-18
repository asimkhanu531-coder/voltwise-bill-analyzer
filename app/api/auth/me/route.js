import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Bill from "@/models/Bill";
import { getCurrentUser } from "@/lib/auth";
import { ProfileUpdateSchema } from "@/lib/validators";

const DAILY_AI_LIMIT = 20;

export async function GET() {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  try {
    await connectDB();
    const user = await User.findById(session.id).select("-passwordHash").lean();
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const usedToday = await Bill.countDocuments({
      userId: session.id,
      createdAt: { $gte: today },
    });

    return NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role: user.role || "user",
        preferredLanguage: user.preferredLanguage,
        monthlyUnitTarget: user.monthlyUnitTarget,
        appliances: user.appliances,
        createdAt: user.createdAt,
      },
      quota: {
        usedToday,
        dailyLimit: DAILY_AI_LIMIT,
      },
    });
  } catch (err) {
    console.error("GET /api/auth/me error:", err);
    return NextResponse.json(
      { error: "Failed to load profile" },
      { status: 500 }
    );
  }
}

export async function PATCH(req) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = ProfileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid profile data" },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await User.findByIdAndUpdate(
      session.id,
      { $set: parsed.data },
      { new: true, runValidators: true }
    )
      .select("-passwordHash")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        role: updated.role || "user",
        preferredLanguage: updated.preferredLanguage,
        monthlyUnitTarget: updated.monthlyUnitTarget,
        appliances: updated.appliances,
      },
    });
  } catch (err) {
    console.error("PATCH /api/auth/me error:", err);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
