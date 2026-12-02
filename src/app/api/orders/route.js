import { connectDB } from "@/lib/db";
import Order from "@/models/Order";
import { getCurrentUser, jsonError } from "@/lib/auth";
import { revalidateTag } from "next/cache";
import Product from "@/models/Product";
import { ensureSeeded, PRODUCTS_TAG } from "@/lib/products";
import { quoteDelivery } from "@/lib/delivery";
import { applyDemoProgress, newOrderCode } from "@/lib/orders";

// Place an order. Prices and the delivery fee are worked out HERE on the server,
// never trusted from the browser.
export async function POST(request) {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in to place an order", 401);

  const body = await request.json().catch(() => ({}));
  const { items, address, contact, note, paymentMethod } = body;

  // Items — fresh prices from the database
  if (!Array.isArray(items) || items.length === 0) return jsonError("Your cart is empty");
  await ensureSeeded();
  const lines = [];
  for (const it of items) {
    const qty = Math.floor(Number(it.qty));
    const product = await Product.findOne({ slug: String(it.slug), active: true });
    if (!product || !(qty >= 1 && qty <= 100)) return jsonError("Something in your cart is no longer available");
    if (product.trackStock && product.stock < qty) {
      return jsonError(
        product.stock > 0 ? `Only ${product.stock} ${product.name} left — reduce it in your cart` : `${product.name} just sold out`
      );
    }
    lines.push({ slug: product.slug, name: product.name, unit: product.unit, price: product.price, qty, trackStock: product.trackStock });
  }
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);

  // Address
  const lat = Number(address?.lat);
  const lng = Number(address?.lng);
  if (!address?.address?.trim() || !Number.isFinite(lat) || !Number.isFinite(lng)) {
    return jsonError("Set your delivery location on the map");
  }
  const quote = quoteDelivery({ lat, lng }, subtotal);
  if (!quote.ok) return jsonError(quote.reason);

  // Contact
  const name = contact?.name?.trim();
  const phone = contact?.phone?.trim();
  if (!name || !phone) return jsonError("Add your name and phone number");
  if (!/^[+\d][\d\s-]{6,18}$/.test(phone)) return jsonError("Enter a valid phone number");

  await connectDB();

  // Reserve stock. Each update only succeeds if enough is still there (safe when two people order at once).
  const reserved = [];
  for (const l of lines.filter((l) => l.trackStock)) {
    const ok = await Product.updateOne({ slug: l.slug, stock: { $gte: l.qty } }, { $inc: { stock: -l.qty } });
    if (ok.modifiedCount !== 1) {
      for (const r of reserved) await Product.updateOne({ slug: r.slug }, { $inc: { stock: r.qty } });
      return jsonError(`${l.name} just sold out — please update your cart`, 409);
    }
    reserved.push(l);
  }
  revalidateTag(PRODUCTS_TAG, "max");

  const now = new Date();
  const order = await Order.create({
    code: newOrderCode(),
    user: user._id,
    items: lines.map(({ trackStock: _t, ...l }) => l),
    subtotal,
    deliveryFee: quote.fee,
    total: subtotal + quote.fee,
    distanceKm: quote.km,
    rideMinutes: quote.rideMinutes,
    etaMinutes: quote.etaMinutes,
    address: {
      label: address.label?.trim() || "Delivery",
      address: address.address.trim(),
      landmark: address.landmark?.trim() || "",
      lat,
      lng,
    },
    contact: { name, phone },
    note: String(note || "").slice(0, 300),
    payment: { method: paymentMethod === "transfer" ? "transfer" : "cash" },
    status: "placed",
    history: [{ status: "placed", at: now }],
  });

  return Response.json({ order: order.toPublic() }, { status: 201 });
}

// The signed-in user's orders, newest first
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return jsonError("Please sign in", 401);
  await connectDB();
  const orders = await Order.find({ user: user._id }).sort({ createdAt: -1 }).limit(50);
  for (const o of orders) if (applyDemoProgress(o)) await o.save();
  return Response.json({ orders: orders.map((o) => o.toPublic()) });
}
