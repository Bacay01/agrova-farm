import crypto from "crypto";
import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { createSession, jsonError } from "@/lib/auth";

// Step 2: set the new password using the emailed token, then sign the person in
export async function POST(request) {
  const { token, password } = await request.json().catch(() => ({}));
  if (!token || typeof token !== "string") return jsonError("This reset link is invalid");
  if (!password || password.length < 8) return jsonError("Password must be at least 8 characters");

  await connectDB();
  const hash = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({ resetTokenHash: hash, resetTokenExpires: { $gt: new Date() } });
  if (!user) return jsonError("This reset link has expired or was already used. Request a new one.", 400);

  user.passwordHash = await bcrypt.hash(password, 12);
  user.resetTokenHash = undefined;
  user.resetTokenExpires = undefined;
  await user.save();

  await createSession(user._id);
  return Response.json({ user: user.toPublic() });
}
