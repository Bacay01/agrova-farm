import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { getCurrentUser, jsonError } from "@/lib/auth";
import { revalidateTag } from "next/cache";
import { applyDemoProgress, restock } from "@/lib/orders";

// One order, for its owner only
export async function GET(request, { params }) {
  const { code } = await params;
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);

  await connectDB();
  const order = await Order.findOne({ code: String(code).toUpperCase(), user: user._id });
  if (!order) return jsonError("Order not found", 404);

  if (applyDemoProgress(order)) await order.save();
  return Response.json({ order: order.toPublic() });
}

// Cancel — allowed until the rider leaves the farm
export async function PATCH(request, { params }) {
  const { code } = await params;
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);
  const { action } = await request.json().catch(() => ({}));
  if (action !== "cancel") return jsonError("Unknown action");

  await connectDB();
  const order = await Order.findOne({ code: String(code).toUpperCase(), user: user._id });
  if (!order) return jsonError("Order not found", 404);
  applyDemoProgress(order);
  if (!["placed", "confirmed"].includes(order.status)) {
    return jsonError("This order is already packed or on the way — call us to make changes");
  }
  order.status = "cancelled";
  order.history.push({ status: "cancelled", at: new Date() });
  await order.save();
  await restock(order);
  revalidateTag("products", "max");
  return Response.json({ order: order.toPublic() });
}
