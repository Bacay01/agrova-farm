"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Clock, MapPin } from "lucide-react";
import Button from "@/components/ui/Button";
import { useCart } from "@/components/shop/CartProvider";
import { api, useAuth } from "@/components/account/AuthProvider";
import { useDelivery } from "@/components/location/useDelivery";
import { quoteDelivery } from "@/lib/delivery";
import { naira } from "@/lib/format";

const PAYMENT = [
  { value: "cash", label: "Cash on delivery", hint: "Pay the rider when your order arrives" },
  { value: "transfer", label: "Transfer on delivery", hint: "Transfer to the rider's account at your door" },
];

const inputCls =
  "w-full rounded-2xl bg-white px-4 py-3.5 text-sm outline-none ring-1 ring-black/5 focus:ring-2 focus:ring-forest";

export default function CheckoutView() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { lines, total: subtotal, clear } = useCart();
  const delivery = useDelivery();

  const [form, setForm] = useState({ name: null, phone: null, note: "" });
  const [payment, setPayment] = useState("cash");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");
  const [placedCode, setPlacedCode] = useState(null);

  const name = form.name ?? user?.name ?? "";
  const phone = form.phone ?? user?.phone ?? "";

  if (loading) return <div className="h-64 animate-pulse rounded-card bg-cream" />;

  // Order went through — cart is now empty, show this while the tracking page opens
  if (placedCode) {
    return (
      <div className="rounded-card bg-forest p-10 text-center text-white">
        <span className="mx-auto block h-10 w-10 animate-spin rounded-full border-4 border-white/30 border-t-white" />
        <h1 className="mt-5 text-2xl font-extrabold">Order placed!</h1>
        <p className="mt-1 text-sm text-white/70">Opening your delivery tracker…</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="rounded-card bg-cream p-10 text-center">
        <h1 className="text-2xl font-extrabold">Sign in to check out</h1>
        <p className="mt-2 text-sm text-muted">So you can track your delivery and see your orders later.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button href="/login?next=/checkout">Sign in</Button>
          <Button href="/signup" variant="outline">
            Create account
          </Button>
        </div>
      </div>
    );
  }

  if (!lines.length) {
    return (
      <div className="rounded-card bg-cream p-10 text-center">
        <h1 className="text-2xl font-extrabold">Nothing to check out</h1>
        <Button href="/shop" className="mt-6">
          Go to shop
        </Button>
      </div>
    );
  }

  const quote = delivery ? quoteDelivery(delivery, subtotal) : null;
  const grandTotal = subtotal + (quote?.ok ? quote.fee : 0);
  const canPlace = delivery && quote?.ok && name.trim() && phone.trim();

  async function placeOrder() {
    setError("");
    setPlacing(true);
    try {
      const data = await api("/api/orders", {
        method: "POST",
        body: {
          items: lines.map((l) => ({ slug: l.product.slug, qty: l.qty })),
          address: delivery,
          contact: { name, phone },
          note: form.note,
          paymentMethod: payment,
        },
      });
      setPlacedCode(data.order.code);
      clear();
      router.push(`/orders/${data.order.code}`);
    } catch (e) {
      setError(e.message);
      setPlacing(false);
    }
  }

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-extrabold tracking-tight">Checkout</h1>

      {/* Delivery */}
      <section className="space-y-3 rounded-card bg-cream p-5">
        <h2 className="font-bold">Delivery address</h2>
        {delivery ? (
          <div className="flex items-start gap-3 rounded-2xl bg-white p-4 ring-1 ring-black/5">
            <MapPin size={18} className="mt-0.5 shrink-0 text-harvest" />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold">{delivery.label || "Delivery address"}</p>
              <p className="text-sm text-muted">{delivery.address}</p>
              {delivery.landmark && <p className="text-xs text-muted">{delivery.landmark}</p>}
            </div>
            <Link href="/location?return=/checkout" className="shrink-0 text-sm font-semibold text-forest">
              Change
            </Link>
          </div>
        ) : (
          <Link
            href="/location?return=/checkout"
            className="flex items-center gap-3 rounded-2xl bg-forest-light p-4 text-sm font-semibold text-forest ring-1 ring-forest/10"
          >
            <MapPin size={18} /> Set delivery location on the map
          </Link>
        )}
        {quote?.ok && (
          <p className="flex items-start gap-2 text-sm text-forest">
            <Clock size={15} className="mt-0.5 shrink-0" />
            <span>
              Arrives in about <strong>{quote.etaMinutes} min</strong> · {quote.km} km from the farm
            </span>
          </p>
        )}
        {quote && !quote.ok && <p className="text-sm text-harvest-dark">{quote.reason}</p>}
      </section>

      {/* Contact */}
      <section className="space-y-3 rounded-card bg-cream p-5">
        <h2 className="font-bold">Contact for the rider</h2>
        <input className={inputCls} placeholder="Full name" value={name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input
          className={inputCls}
          type="tel"
          placeholder="Phone number"
          value={phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
        />
        <textarea
          className={`${inputCls} resize-none`}
          rows={2}
          placeholder="Note for the farm (optional)"
          value={form.note}
          onChange={(e) => setForm({ ...form, note: e.target.value })}
        />
      </section>

      {/* Payment */}
      <section className="space-y-3">
        <h2 className="font-bold">Payment</h2>
        {PAYMENT.map(({ value, label, hint }) => (
          <button
            key={value}
            onClick={() => setPayment(value)}
            className={`flex w-full items-center gap-3 rounded-card p-4 text-left ring-1 transition ${
              payment === value ? "bg-forest-light ring-2 ring-forest" : "bg-white ring-black/10"
            }`}
          >
            <span className="flex-1">
              <span className="block text-sm font-semibold">{label}</span>
              <span className="block text-xs text-muted">{hint}</span>
            </span>
            <span className={`h-5 w-5 rounded-full border-2 ${payment === value ? "border-[6px] border-forest" : "border-black/20"}`} />
          </button>
        ))}
      </section>

      {/* Summary */}
      <section className="rounded-card bg-white p-5 ring-1 ring-black/5">
        <h2 className="font-bold">Order summary</h2>
        <ul className="mt-3 space-y-2 text-sm">
          {lines.map(({ product, qty }) => (
            <li key={product.slug} className="flex justify-between gap-4">
              <span className="text-muted">
                {qty} × {product.name}
              </span>
              <span className="font-medium">{naira(qty * product.price)}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 space-y-1.5 border-t border-black/5 pt-4 text-sm">
          <div className="flex justify-between">
            <span className="text-muted">Subtotal</span>
            <span>{naira(subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted">Delivery{quote?.ok ? ` (${quote.km} km)` : ""}</span>
            <span>{quote?.ok ? (quote.free ? "Free" : naira(quote.fee)) : "—"}</span>
          </div>
          <div className="flex justify-between pt-2 text-lg font-extrabold text-forest">
            <span>Total</span>
            <span>{naira(grandTotal)}</span>
          </div>
        </div>
      </section>

      {error && <p className="text-sm text-harvest-dark">{error}</p>}

      <Button onClick={placeOrder} loading={placing} disabled={!canPlace} size="lg" className="w-full">
        Place order · {naira(grandTotal)}
      </Button>
    </div>
  );
}
