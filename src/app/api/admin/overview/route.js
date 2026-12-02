import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import VisitBooking from "@/models/VisitBooking";
import Inquiry from "@/models/Inquiry";
import Product from "@/models/Product";
import { getAdmin, jsonError } from "@/lib/auth";
import { ensureSeeded } from "@/lib/products";

export async function GET() {
  if (!(await getAdmin())) return jsonError("Admins only", 403);
  await connectDB();
  await ensureSeeded();

  // Start of today in Nigeria (UTC+1)
  const now = new Date();
  const lagos = new Date(now.getTime() + 3600000);
  const startOfDay = new Date(Date.UTC(lagos.getUTCFullYear(), lagos.getUTCMonth(), lagos.getUTCDate()) - 3600000);

  const [todayOrders, activeOrders, pendingVisits, newInquiries, lowStock, recent] = await Promise.all([
    Order.find({ createdAt: { $gte: startOfDay }, status: { $ne: "cancelled" } }).select("total"),
    Order.countDocuments({ status: { $in: ["placed", "confirmed", "packed", "on_the_way"] } }),
    VisitBooking.countDocuments({ status: "pending" }),
    Inquiry.countDocuments({ status: "new" }),
    Product.find({ trackStock: true, active: true, stock: { $lte: 5 } }).sort({ stock: 1 }).limit(10),
    Order.find().sort({ createdAt: -1 }).limit(6),
  ]);

  return Response.json({
    todayCount: todayOrders.length,
    todayRevenue: todayOrders.reduce((s, o) => s + (o.total || 0), 0),
    activeOrders,
    pendingVisits,
    newInquiries,
    lowStock: lowStock.map((p) => p.toPublic()),
    recent: recent.map((o) => o.toPublic()),
  });
}
