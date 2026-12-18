import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";
import { connectDB } from "@/lib/db";
import { requireAdminUser } from "@/lib/auth";
import User from "@/models/User";
import Meter from "@/models/Meter";
import Bill from "@/models/Bill";

const RolePatchSchema = z.object({
  role: z.enum(["user", "admin"]),
});

export async function PATCH(req, { params }) {
  try {
    const auth = await requireAdminUser();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (id === auth.user.id) {
      return NextResponse.json(
        { error: "You cannot modify your own admin role" },
        { status: 400 }
      );
    }

    const body = await req.json();
    const parsed = RolePatchSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid role" },
        { status: 400 }
      );
    }

    await connectDB();
    const updated = await User.findByIdAndUpdate(
      id,
      { $set: { role: parsed.data.role } },
      { new: true }
    )
      .select("name email role preferredLanguage createdAt")
      .lean();

    if (!updated) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    return NextResponse.json({
      user: {
        id: updated._id.toString(),
        name: updated.name,
        email: updated.email,
        role: updated.role,
      },
    });
  } catch (err) {
    console.error("PATCH /api/admin/users/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update user role" },
      { status: 500 }
    );
  }
}

export async function DELETE(_req, { params }) {
  try {
    const auth = await requireAdminUser();
    if (auth.error) {
      return NextResponse.json({ error: auth.error }, { status: auth.status });
    }

    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    if (id === auth.user.id) {
      return NextResponse.json(
        { error: "You cannot delete your own admin account" },
        { status: 400 }
      );
    }

    await connectDB();
    const deleted = await User.findByIdAndDelete(id);
    if (!deleted) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    await Promise.all([
      Meter.deleteMany({ userId: id }),
      Bill.deleteMany({ userId: id }),
    ]);

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("DELETE /api/admin/users/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to delete user" },
      { status: 500 }
    );
  }
}
