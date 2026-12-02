import mongoose from "mongoose";
import { connectDB } from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import { getAdmin, jsonError } from "@/lib/auth";

export async function PATCH(request, { params }) {
  if (!(await getAdmin())) return jsonError("Admins only", 403);
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) return jsonError("Not found", 404);
  const { status } = await request.json().catch(() => ({}));
  if (!["new", "in_progress", "closed"].includes(status)) return jsonError("Unknown status");
  await connectDB();
  const doc = await Inquiry.findByIdAndUpdate(id, { status }, { returnDocument: "after" }).lean();
  if (!doc) return jsonError("Not found", 404);
  return Response.json({ ok: true, status: doc.status });
}
