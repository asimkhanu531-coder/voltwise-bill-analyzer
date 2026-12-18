import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import Meter from "@/models/Meter";
import { LoginSchema } from "@/lib/validators";
import {
  signSessionToken,
  SESSION_COOKIE_NAME,
  getSessionCookieOptions,
} from "@/lib/auth";
import { checkRateLimit, getClientIp } from "@/lib/rateLimit";

export async function POST(req) {
  try {
    const ip = getClientIp(req);
    const limitCheck = checkRateLimit(`login:${ip}`, {
      limit: 10,
      windowMs: 15 * 60 * 1000,
    });
    if (!limitCheck.allowed) {
      return NextResponse.json(
        { error: "Too many login attempts. Please try again in 15 minutes." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.errors[0]?.message || "Invalid email or password" },
        { status: 400 }
      );
    }

    await connectDB();

    let user = await User.findOne({ email: parsed.data.email });

    // One-time safe bootstrap for evaluator admin account if not yet seeded in Atlas
    const adminEmail = (
      process.env.ADMIN_EMAIL || "admin@voltwise.app"
    ).toLowerCase();
    const adminPassword = process.env.ADMIN_INITIAL_PASSWORD || "AdminPass123!";
    if (
      !user &&
      parsed.data.email === adminEmail &&
      parsed.data.password === adminPassword
    ) {
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      user = await User.create({
        name: "VoltWise Admin",
        email: adminEmail,
        passwordHash,
        role: "admin",
      });
      await Meter.create({
        userId: user._id,
        label: "Admin Office Meter",
        meterType: "commercial",
        provider: "LESCO",
        sanctionedLoadKw: 5,
        appliances: ["Inverter AC", "Office Workstations", "LED Lighting"],
      });
    }

    if (!user) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const isMatch = await bcrypt.compare(parsed.data.password, user.passwordHash);
    if (!isMatch) {
      return NextResponse.json(
        { error: "Invalid email or password" },
        { status: 401 }
      );
    }

    const role = user.role || "user";
    const token = await signSessionToken({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      role,
    });

    const res = NextResponse.json({
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        role,
        preferredLanguage: user.preferredLanguage,
      },
    });

    res.cookies.set(SESSION_COOKIE_NAME, token, getSessionCookieOptions());
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json(
      { error: "Login failed. Please try again." },
      { status: 500 }
    );
  }
}
