import crypto from "crypto";
import { deliveryConfig as cfg } from "@/config/delivery";
import Product from "@/models/Product";

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O or 1/I mix-ups

export function newCode(prefix = "AGR", length = 8) {
  const bytes = crypto.randomBytes(length);
  let s = "";
  for (const b of bytes) s += ALPHABET[b % ALPHABET.length];
  return `${prefix}-${s}`;
}

export const newOrderCode = () => newCode("AGR", 8);

// DEMO MODE (ORDER_DEMO_MODE=true in .env.local):
// with no admin dashboard yet, orders move through the steps on their own,
// on the same timeline as the ETA the customer was shown. Turn it off once
// the farm updates statuses from an admin page.
export function applyDemoProgress(order, now = Date.now()) {
  if (process.env.ORDER_DEMO_MODE !== "true") return false;
  if (["delivered", "cancelled"].includes(order.status)) return false;

  const placed = new Date(order.createdAt).getTime();
  const min = 60000;
  const timeline = [
    ["confirmed", placed + 1 * min],
    ["packed", placed + Math.round(cfg.packMinutes * 0.6) * min],
    ["on_the_way", placed + cfg.packMinutes * min],
    ["delivered", placed + (cfg.packMinutes + order.rideMinutes) * min],
  ];

  let changed = false;
  for (const [status, at] of timeline) {
    if (now >= at && !order.history.some((h) => h.status === status)) {
      order.history.push({ status, at: new Date(at) });
      order.status = status;
      changed = true;
    }
  }
  return changed;
}

// Put a cancelled order's items back on the shelf
export async function restock(order) {
  for (const it of order.items) {
    await Product.updateOne({ slug: it.slug, trackStock: true }, { $inc: { stock: it.qty } });
  }
}
