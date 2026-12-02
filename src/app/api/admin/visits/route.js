import { connectDB } from "@/lib/db";
import VisitBooking from "@/models/VisitBooking";
import { getAdmin, jsonError } from "@/lib/auth";
import { lagosDate } from "@/lib/validate";

export async function GET(request) {
  if (!(await getAdmin())) return jsonError("Admins only", 403);
  const when = new URL(request.url).searchParams.get("when") || "upcoming";
  await connectDB();
  const today = lagosDate(0);
  const query = when === "past" ? { date: { $lt: today } } : { date: { $gte: today } };
  const visits = await VisitBooking.find(query)
    .sort(when === "past" ? { date: -1 } : { date: 1, slot: 1 })
    .limit(200)
    .lean();
  return Response.json({
    visits: visits.map((v) => ({ ...v, id: v._id.toString(), _id: undefined, user: undefined, __v: undefined })),
  });
}
