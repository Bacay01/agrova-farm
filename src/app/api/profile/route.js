import { getCurrentUser, jsonError } from "@/lib/auth";

// Update name / phone
export async function PATCH(request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);

  const { name, phone } = await request.json().catch(() => ({}));
  if (name !== undefined) {
    if (!name.trim()) return jsonError("Name can't be empty");
    user.name = name.trim();
  }
  if (phone !== undefined) user.phone = phone.trim();
  await user.save();
  return Response.json({ user: user.toPublic() });
}
