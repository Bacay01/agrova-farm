import bcrypt from "bcryptjs";
import { connectDB } from "@/lib/db";
import User from "@/models/User";
import { createSession, jsonError } from "@/lib/auth";

export async function POST(request) {
  const { name, email, phone, password } = await request.json().catch(() => ({}));

  if (!name?.trim() || !email?.trim() || !password) return jsonError("Name, email and password are required");
  if (!/^\S+@\S+\.\S+$/.test(email)) return jsonError("Enter a valid email address");
  if (password.length < 8) return jsonError("Password must be at least 8 characters");

  await connectDB();
  const exists = await User.findOne({ email: email.toLowerCase().trim() });
  if (exists) return jsonError("An account with this email already exists", 409);

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    phone: phone?.trim() || "",
    passwordHash: await bcrypt.hash(password, 12),
  });

  await createSession(user._id);
  return Response.json({ user: user.toPublic() }, { status: 201 });
}
