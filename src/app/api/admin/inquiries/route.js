import { connectDB } from "@/lib/db";
import Inquiry from "@/models/Inquiry";
import { getAdmin, jsonError } from "@/lib/auth";

export async function GET(request) {
  if (!(await getAdmin())) return jsonError("Admins only", 403);
  const params = new URL(request.url).searchParams;
  const kind = params.get("kind");
  const status = params.get("status") || "open";
  const query = {};
  if (kind === "partner" || kind === "contact") query.kind = kind;
  if (status === "open") query.status = { $in: ["new", "in_progress"] };
  else if (status === "closed") query.status = "closed";
  await connectDB();
  const items = await Inquiry.find(query).sort({ createdAt: -1 }).limit(200).lean();
  return Response.json({ inquiries: items.map((i) => ({ ...i, id: i._id.toString(), _id: undefined, __v: undefined })) });
}
