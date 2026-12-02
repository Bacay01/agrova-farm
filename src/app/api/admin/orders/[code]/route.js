import { revalidateTag } from "next/cache";
import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { getAdmin, jsonError } from "@/lib/auth";
import { restock } from "@/lib/orders";
import { PRODUCTS_TAG } from "@/lib/products";

const FLOW = ["placed", "confirmed", "packed", "on_the_way", "delivered"];

// Update an order: { status } and/or { paid: true }
export async function PATCH(request, { params }) {
  if (!(await getAdmin())) return jsonError("Admins only", 403);
  const { code } = await params;
  const body = await request.json().catch(() => ({}));

  await connectDB();
  const order = await Order.findOne({ code });
  if (!order) return jsonError("Order not found", 404);

  if (body.status) {
    if (order.status === "cancelled" || order.status === "delivered") return jsonError("This order is already closed");
    if (body.status === "cancelled") {
      order.status = "cancelled";
      order.history.push({ status: "cancelled", at: new Date() });
      await restock(order);
      revalidateTag(PRODUCTS_TAG, "max");
    } else {
      const to = FLOW.indexOf(body.status);
      if (to === -1) return jsonError("Unknown status");
      if (to <= FLOW.indexOf(order.status)) return jsonError("The order is already past that step");
      // Fill in any skipped steps so the customer's timeline stays complete
      for (let i = FLOW.indexOf(order.status) + 1; i <= to; i++) {
        order.history.push({ status: FLOW[i], at: new Date() });
      }
      order.status = body.status;
    }
  }

  if (body.paid !== undefined) order.payment.status = body.paid ? "paid" : "unpaid";

  await order.save();
  return Response.json({ order: order.toPublic() });
}
