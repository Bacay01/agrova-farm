import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { createSession, jsonError } from "@/lib/auth";

export async function POST(request) {
  const { email, password } = await request.json().catch(() => ({}));
  if (!email || !password) return jsonError("Email and password are required");

  await connectDB();
  const user = await User.findOne({ email: email.toLowerCase().trim() }).select("+passwordHash");
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) return jsonError("Wrong email or password", 401);

  await createSession(user._id);
  return Response.json({ user: user.toPublic() });
}
