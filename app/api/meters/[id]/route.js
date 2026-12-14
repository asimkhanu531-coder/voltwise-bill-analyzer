import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Meter from "@/models/Meter";
import Bill from "@/models/Bill";
import { getCurrentUser } from "@/lib/auth";
import { MeterInputSchema } from "@/lib/validators";

export async function GET(_req, { params }) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Meter not found" }, { status: 404 });
  }

  await connectDB();
  const meter = await Meter.findOne({ _id: id, userId: session.id }).lean();
  if (!meter) {
    return NextResponse.json({ error: "Meter not found" }, { status: 404 });
  }

  return NextResponse.json({ meter });
}

export async function PATCH(req, { params }) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Meter not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = MeterInputSchema.partial().safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid meter data" },
        { status: 400 }
      );
    }

    await connectDB();
    const meter = await Meter.findOneAndUpdate(
      { _id: id, userId: session.id },
      { $set: parsed.data },
      { new: true }
    ).lean();

    if (!meter) {
      return NextResponse.json({ error: "Meter not found" }, { status: 404 });
    }

    return NextResponse.json({ meter });
  } catch (err) {
    console.error("PATCH /api/meters/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update meter" },
      { status: 500 }
    );
  }
}

export async function DELETE(_req, { params }) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Meter not found" }, { status: 404 });
  }

  await connectDB();
  const deleted = await Meter.findOneAndDelete({
    _id: id,
    userId: session.id,
  });

  if (!deleted) {
    return NextResponse.json({ error: "Meter not found" }, { status: 404 });
  }

  await Bill.deleteMany({ meterId: id, userId: session.id });
  return NextResponse.json({ ok: true });
}
