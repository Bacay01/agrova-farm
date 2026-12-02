import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import User from "@/models/User";

// Serves a user's avatar image. The ?v= timestamp in the URL changes on every upload,
// so the browser can cache each version forever.
export async function GET(request, { params }) {
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return new Response("Not found", { status: 404 });

  await connectDB();
  const user = await User.findById(id).select("+avatar.data");
  if (!user?.avatar?.data) return new Response("Not found", { status: 404 });

  return new Response(user.avatar.data, {
    headers: {
      "Content-Type": user.avatar.contentType || "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}
