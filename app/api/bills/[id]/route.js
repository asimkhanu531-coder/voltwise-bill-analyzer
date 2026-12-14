import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Bill from "@/models/Bill";
import Meter from "@/models/Meter";
import { getCurrentUser } from "@/lib/auth";
import { BillUpdateSchema } from "@/lib/validators";
import { calculateSlabInfo } from "@/lib/tariff";

export async function GET(_req, { params }) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Bill not found" }, { status: 404 });
  }

  await connectDB();
  const bill = await Bill.findOne({ _id: id, userId: session.id })
    .populate("meterId", "label meterType provider")
    .lean();

  if (!bill) {
    return NextResponse.json({ error: "Bill not found" }, { status: 404 });
  }

  return NextResponse.json({ bill });
}

export async function PATCH(req, { params }) {
  const session = await getCurrentUser();
  if (!session) {
    return NextResponse.json({ error: "Please log in" }, { status: 401 });
  }

  const { id } = await params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return NextResponse.json({ error: "Bill not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const parsed = BillUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid update data" },
        { status: 400 }
      );
    }

    await connectDB();
    const existing = await Bill.findOne({ _id: id, userId: session.id });
    if (!existing) {
      return NextResponse.json({ error: "Bill not found" }, { status: 404 });
    }

    const updates = { ...parsed.data };
    if (typeof parsed.data.unitsConsumed === "number") {
      const meter = await Meter.findById(existing.meterId).lean();
      updates.slabInfo = calculateSlabInfo(
        parsed.data.unitsConsumed,
        meter?.meterType || "residential",
        null,
        meter?.provider || "LESCO"
      );
    }

    const updated = await Bill.findOneAndUpdate(
      { _id: id, userId: session.id },
      { $set: updates },
      { new: true }
    )
      .populate("meterId", "label meterType provider")
      .lean();

    return NextResponse.json({ bill: updated });
  } catch (err) {
    console.error("PATCH /api/bills/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update bill" },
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
    return NextResponse.json({ error: "Bill not found" }, { status: 404 });
  }

  await connectDB();
  const deleted = await Bill.findOneAndDelete({
    _id: id,
    userId: session.id,
  });

  if (!deleted) {
    return NextResponse.json({ error: "Bill not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
