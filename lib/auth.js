import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

export const SESSION_COOKIE_NAME = "voltwise_session";

function getSecretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error("AUTH_SECRET must be configured (at least 16 characters).");
  }
  return new TextEncoder().encode(secret);
}

/**
 * Create a signed JWT session token for a user.
 */
export async function signSessionToken(payload) {
  return new SignJWT({
    sub: String(payload.id),
    email: payload.email,
    name: payload.name,
    role: payload.role || "user",
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getSecretKey());
}

/**
 * Verify a JWT token and return normalized user info or null.
 */
export async function verifySessionToken(token) {
  try {
    const { payload } = await jwtVerify(token, getSecretKey());
    if (!payload.sub) return null;
    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role || "user",
    };
  } catch {
    return null;
  }
}

/**
 * Read and verify the current user from the HTTP-only session cookie.
 */
export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

/**
 * Verify the current session belongs to an active database admin user.
 */
export async function requireAdminUser() {
  const session = await getCurrentUser();
  if (!session) return { error: "Please log in", status: 401, user: null };

  await connectDB();
  const dbUser = await User.findById(session.id)
    .select("name email role")
    .lean();

  if (!dbUser || dbUser.role !== "admin") {
    return { error: "Admin access required", status: 403, user: null };
  }

  return {
    error: null,
    status: 200,
    user: {
      id: dbUser._id.toString(),
      name: dbUser.name,
      email: dbUser.email,
      role: dbUser.role,
    },
  };
}

/**
 * Cookie options for setting the session token.
 */
export function getSessionCookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  };
}
