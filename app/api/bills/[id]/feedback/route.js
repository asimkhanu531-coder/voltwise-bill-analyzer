import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Bill from "@/models/Bill";
import { getCurrentUser } from "@/lib/auth";
import { BillFeedbackSchema } from "@/lib/validators";

export async function POST(req, { params }) {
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
    const parsed = BillFeedbackSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid feedback" },
        { status: 400 }
      );
    }

    await connectDB();
    const bill = await Bill.findOneAndUpdate(
      { _id: id, userId: session.id },
      {
        $set: {
          feedback: {
            wasAccurate: parsed.data.wasAccurate,
            comment: parsed.data.comment || "",
            submittedAt: new Date(),
          },
        },
      },
      { new: true }
    ).lean();

    if (!bill) {
      return NextResponse.json({ error: "Bill not found" }, { status: 404 });
    }

    return NextResponse.json({ feedback: bill.feedback });
  } catch (err) {
    console.error("POST /api/bills/[id]/feedback error:", err);
    return NextResponse.json(
      { error: "Failed to save feedback" },
      { status: 500 }
    );
  }
}
