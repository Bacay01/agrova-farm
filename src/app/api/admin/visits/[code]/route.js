import { connectDB } from "@/lib/db";
import VisitBooking from "@/models/VisitBooking";
import { getAdmin, jsonError } from "@/lib/auth";

export async function PATCH(request, { params }) {
  if (!(await getAdmin())) return jsonError("Admins only", 403);
  const { code } = await params;
  const { status } = await request.json().catch(() => ({}));
  if (!["pending", "confirmed", "completed", "cancelled"].includes(status)) return jsonError("Unknown status");
  await connectDB();
  const v = await VisitBooking.findOneAndUpdate({ code }, { status }, { returnDocument: "after" }).lean();
  if (!v) return jsonError("Booking not found", 404);
  return Response.json({ ok: true, status: v.status });
}
