import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Meter from "@/models/Meter";
import { getCurrentUser } from "@/lib/auth";
import { MeterInputSchema } from "@/lib/validators";

export async function GET() {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  try {
    await connectDB();
    const meters = await Meter.find({ userId: session.id })
      .sort({ createdAt: -1 })
      .lean();
    return NextResponse.json({ meters });
  } catch (err) {
    console.error("GET /api/meters error:", err);
    return NextResponse.json(
      { error: "Failed to load meters" },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = MeterInputSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid meter data" },
        { status: 400 }
      );
    }

    await connectDB();
    const meter = await Meter.create({
      userId: session.id,
      ...parsed.data,
    });

    return NextResponse.json({ meter }, { status: 201 });
  } catch (err) {
    console.error("POST /api/meters error:", err);
    return NextResponse.json(
      { error: "Failed to create meter" },
      { status: 500 }
    );
  }
}
