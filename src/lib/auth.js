import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { connectDB } from "@/lib/db";
import User, { isAdminEmail } from "@/models/User";

const COOKIE = "agrova_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

function secret() {
  const s = process.env.JWT_SECRET;
  if (!s || s.length < 32) throw new Error("JWT_SECRET is missing or shorter than 32 characters — add it to .env.local");
  return new TextEncoder().encode(s);
}

export async function createSession(userId) {
  const token = await new SignJWT({ sub: userId.toString() })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(secret());

  const store = await cookies();
  store.set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  const store = await cookies();
  store.delete(COOKIE);
}

// Returns the logged-in user document (or null). Pass select to include hidden fields.
export async function getCurrentUser(select = "") {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    await connectDB();
    return await User.findById(payload.sub).select(select);
  } catch {
    return null;
  }
}

// Returns the user only if they're an admin (see ADMIN_EMAILS)
export async function getAdmin() {
  const user = await getCurrentUser();
  return user && isAdminEmail(user.email) ? user : null;
}

export function jsonError(message, status = 400) {
  return Response.json({ error: message }, { status });
}
