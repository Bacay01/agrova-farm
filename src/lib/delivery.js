import { deliveryConfig as cfg } from "@/config/delivery";

// Straight-line distance between two GPS points in km
export function distanceKm(a, b) {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(h));
}

// Delivery fee + time for an address. Used by checkout (preview) and the API (the real charge).
export function quoteDelivery(address, subtotal = 0) {
  const km = Math.round(distanceKm(cfg.farm, address) * 10) / 10;
  if (km > cfg.maxKm) return { ok: false, km, reason: `Sorry, we only deliver within ${cfg.maxKm} km of the farm.` };

  const free = cfg.freeOver > 0 && subtotal >= cfg.freeOver;
  const fee = free ? 0 : Math.round((cfg.baseFee + km * cfg.perKm) / 50) * 50; // round to ₦50
  const rideMinutes = Math.max(10, Math.round(km * cfg.minutesPerKm));
  return { ok: true, km, fee, free, rideMinutes, etaMinutes: cfg.packMinutes + rideMinutes };
}

export const ORDER_STEPS = [
  { key: "placed", label: "Order placed", hint: "We've received your order" },
  { key: "confirmed", label: "Confirmed", hint: "The farm has accepted your order" },
  { key: "packed", label: "Packed", hint: "Your items are packed and ready" },
  { key: "on_the_way", label: "On the way", hint: "Your rider is heading to you" },
  { key: "delivered", label: "Delivered", hint: "Enjoy your fresh produce!" },
];

export function stepIndex(status) {
  return ORDER_STEPS.findIndex((s) => s.key === status);
}

// Where the rider is between the farm (0) and the customer (1), while on the way.
export function riderProgress(order, now = Date.now()) {
  if (order.status === "delivered") return 1;
  if (order.status !== "on_the_way") return 0;
  const started = order.history.find((h) => h.status === "on_the_way")?.at;
  if (!started) return 0;
  const p = (now - new Date(started).getTime()) / (order.rideMinutes * 60000);
  return Math.min(0.97, Math.max(0.02, p));
}

export function minutesLeft(order, now = Date.now()) {
  if (order.status === "delivered" || order.status === "cancelled") return 0;
  const placed = new Date(order.createdAt).getTime();
  const due = placed + order.etaMinutes * 60000;
  return Math.max(1, Math.round((due - now) / 60000));
}
