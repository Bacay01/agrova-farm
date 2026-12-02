import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { getAdmin, jsonError } from "@/lib/auth";
import { applyDemoProgress } from "@/lib/orders";

const FILTERS = {
  active: { status: { $in: ["placed", "confirmed", "packed", "on_the_way"] } },
  delivered: { status: "delivered" },
  cancelled: { status: "cancelled" },
  all: {},
};

export async function GET(request) {
  if (!(await getAdmin())) return jsonError("Admins only", 403);
  const filter = new URL(request.url).searchParams.get("filter") || "active";
  await connectDB();
  const orders = await Order.find(FILTERS[filter] || FILTERS.active).sort({ createdAt: -1 }).limit(200);
  for (const o of orders) if (applyDemoProgress(o)) await o.save();
  return Response.json({ orders: orders.map((o) => o.toPublic()) });
}
