import { getCurrentUser, jsonError } from "@/lib/auth";
import User from "@/models/User";

const MAX_BYTES = 300 * 1024; // browser already shrinks photos to ~30 KB; this is a safety cap
const TYPES = ["image/jpeg", "image/png", "image/webp"];

// Upload a new avatar (multipart form field "avatar")
export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);

  const form = await request.formData().catch(() => null);
  const file = form?.get("avatar");
  if (!file || typeof file === "string") return jsonError("No photo received");
  if (!TYPES.includes(file.type)) return jsonError("Photo must be JPG, PNG or WebP");
  if (file.size > MAX_BYTES) return jsonError("Photo is too large");

  user.avatar = {
    data: Buffer.from(await file.arrayBuffer()),
    contentType: file.type,
    updatedAt: new Date(),
  };
  await user.save();
  return Response.json({ user: user.toPublic() });
}

// Remove avatar
export async function DELETE() {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);
  await User.updateOne({ _id: user._id }, { $unset: { avatar: 1 } });
  const fresh = await User.findById(user._id);
  return Response.json({ user: fresh.toPublic() });
}
