"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Check, ChevronLeft, CircleX, MapPin, Phone } from "lucide-react";
import TrackingMap from "@/components/orders/TrackingMap";
import Button from "@/components/ui/Button";
import { api, useAuth } from "@/components/account/AuthProvider";
import { deliveryConfig } from "@/config/delivery";
import { ORDER_STEPS, minutesLeft, riderProgress, stepIndex } from "@/lib/delivery";
import { naira } from "@/lib/format";

const POLL_MS = 15000;

function time(d) {
  return new Date(d).toLocaleTimeString("en-NG", { hour: "numeric", minute: "2-digit" });
}

export default function OrderTracking() {
  const { code } = useParams();
  const { user, loading: authLoading } = useAuth();
  const [order, setOrder] = useState(null);
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const [cancelling, setCancelling] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await api(`/api/orders/${code}`);
      setOrder(data.order);
      setError("");
    } catch (e) {
      setError(e.message);
    }
  }, [code]);

  // Fetch now, then keep polling while the order is still moving
  useEffect(() => {
    if (authLoading || !user) return;
    let alive = true;
    const tick = () => alive && load();
    const first = setTimeout(tick, 0);
    const poll = setInterval(tick, POLL_MS);
    return () => {
      alive = false;
      clearTimeout(first);
      clearInterval(poll);
    };
  }, [authLoading, user, load]);

  // Smooth clock for the rider dot + countdown between polls
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 2000);
    return () => clearInterval(t);
  }, []);

  async function cancel() {
    setCancelling(true);
    try {
      const data = await api(`/api/orders/${code}`, { method: "PATCH", body: { action: "cancel" } });
      setOrder(data.order);
    } catch (e) {
      setError(e.message);
    } finally {
      setCancelling(false);
    }
  }

  if (!authLoading && !user) {
    return (
      <Centered>
        <h1 className="text-2xl font-extrabold">Sign in to track your order</h1>
        <Button href={`/login?next=/orders/${code}`} className="mt-6">
          Sign in
        </Button>
      </Centered>
    );
  }

  if (error && !order) {
    return (
      <Centered>
        <h1 className="text-2xl font-extrabold">{error}</h1>
        <Button href="/orders" className="mt-6">
          My orders
        </Button>
      </Centered>
    );
  }

  if (!order) {
    return (
      <Centered>
        <span className="mx-auto block h-10 w-10 animate-spin rounded-full border-4 border-forest/20 border-t-forest" />
        <p className="mt-4 text-sm text-muted">Loading your order…</p>
      </Centered>
    );
  }

  const cancelled = order.status === "cancelled";
  const delivered = order.status === "delivered";
  const current = stepIndex(order.status);
  const step = ORDER_STEPS[current];
  const progress = riderProgress(order, now);
  const mins = minutesLeft(order, now);
  const at = (key) => order.history.find((h) => h.status === key)?.at;

  return (
    <main className="flex min-h-[100svh] flex-col bg-white md:flex-row">
      {/* Map */}
      <div className="relative h-[42svh] shrink-0 md:sticky md:top-0 md:h-[100svh] md:flex-1">
        <TrackingMap farm={deliveryConfig.farm} dest={order.address} progress={progress} className="absolute inset-0 z-0" />
        <Link
          href="/orders"
          aria-label="My orders"
          className="absolute left-4 top-4 z-[600] flex h-11 w-11 items-center justify-center rounded-full bg-white shadow-lg"
        >
          <ChevronLeft size={20} />
        </Link>
        {!cancelled && !delivered && (
          <div className="absolute right-4 top-4 z-[600] rounded-full bg-white px-4 py-2 text-xs font-bold text-forest shadow-lg">
            {order.distanceKm} km away
          </div>
        )}
      </div>

      {/* Sheet */}
      <section className="relative z-10 -mt-6 flex-1 space-y-5 rounded-t-[2rem] bg-white px-5 pb-28 pt-3 shadow-[0_-10px_30px_rgba(0,0,0,0.08)] md:mt-0 md:max-w-md md:overflow-y-auto md:rounded-none md:pt-10 md:shadow-none">
        <div className="mx-auto h-1.5 w-10 rounded-full bg-black/10 md:hidden" />

        {/* Status headline */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-muted">Order {order.code}</p>
          {cancelled ? (
            <h1 className="mt-1 flex items-center gap-2 text-2xl font-extrabold text-harvest-dark">
              <CircleX size={24} /> Order cancelled
            </h1>
          ) : delivered ? (
            <h1 className="mt-1 text-2xl font-extrabold text-forest">Delivered. Enjoy!</h1>
          ) : (
            <>
              <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
                {step.label}
                <span className="text-harvest">.</span>
              </h1>
              <p className="text-sm text-muted">{step.hint}</p>
            </>
          )}
        </div>

        {!cancelled && !delivered && (
          <div className="flex items-center justify-between rounded-card bg-forest p-5 text-white">
            <div>
              <p className="text-xs text-white/70">Arriving in about</p>
              <p className="text-3xl font-extrabold">{mins} min</p>
            </div>
            <div className="text-right">
              <p className="text-xs text-white/70">Distance</p>
              <p className="text-lg font-bold">{order.distanceKm} km</p>
            </div>
          </div>
        )}

        {/* Progress bar */}
        {!cancelled && (
          <div className="flex gap-1.5">
            {ORDER_STEPS.slice(1).map((s, i) => (
              <span key={s.key} className={`h-1.5 flex-1 rounded-full ${i + 1 <= current ? "bg-harvest" : "bg-black/10"}`} />
            ))}
          </div>
        )}

        {/* Timeline */}
        <ol className="space-y-0">
          {ORDER_STEPS.map((s, i) => {
            const done = !cancelled && i <= current;
            const active = !cancelled && i === current && !delivered;
            return (
              <li key={s.key} className="relative flex gap-3 pb-4 last:pb-0">
                {i < ORDER_STEPS.length - 1 && (
                  <span className={`absolute left-[11px] top-6 h-[calc(100%-1rem)] w-0.5 ${i < current && !cancelled ? "bg-forest" : "bg-black/10"}`} />
                )}
                <span
                  className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    done ? "bg-forest text-white" : "bg-white ring-2 ring-black/10"
                  } ${active ? "ring-4 ring-forest/20" : ""}`}
                >
                  {done && <Check size={13} strokeWidth={3} />}
                </span>
                <div className="flex flex-1 justify-between gap-3">
                  <p className={`text-sm ${done ? "font-semibold text-ink" : "text-muted"}`}>{s.label}</p>
                  {at(s.key) && <p className="text-xs text-muted">{time(at(s.key))}</p>}
                </div>
              </li>
            );
          })}
        </ol>

        {/* Address + contact */}
        <div className="space-y-3 rounded-card bg-cream p-4">
          <div className="flex items-start gap-3">
            <MapPin size={18} className="mt-0.5 shrink-0 text-harvest" />
            <div>
              <p className="text-sm font-semibold">{order.address.label}</p>
              <p className="text-sm text-muted">{order.address.address}</p>
              {order.address.landmark && <p className="text-xs text-muted">{order.address.landmark}</p>}
            </div>
          </div>
          <p className="text-xs text-muted">
            The rider will call <strong className="text-ink">{order.contact.phone}</strong> when they arrive.
          </p>
          <a
            href={`tel:${deliveryConfig.phone.replace(/\s/g, "")}`}
            className="flex items-center justify-center gap-2 rounded-full bg-white py-3 text-sm font-semibold text-forest ring-1 ring-black/5"
          >
            <Phone size={16} /> Call the farm
          </a>
        </div>

        {/* Summary */}
        <div className="rounded-card p-4 ring-1 ring-black/5">
          <p className="text-sm font-bold">Order summary</p>
          <ul className="mt-2 space-y-1.5 text-sm">
            {order.items.map((it) => (
              <li key={it.slug} className="flex justify-between gap-4">
                <span className="text-muted">
                  {it.qty} × {it.name}
                </span>
                <span>{naira(it.qty * it.price)}</span>
              </li>
            ))}
          </ul>
          <div className="mt-3 space-y-1 border-t border-black/5 pt-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Delivery ({order.distanceKm} km)</span>
              <span>{order.deliveryFee ? naira(order.deliveryFee) : "Free"}</span>
            </div>
            <div className="flex justify-between font-extrabold text-forest">
              <span>Total · {order.payment.method === "transfer" ? "Transfer" : "Cash"} on delivery</span>
              <span>{naira(order.total)}</span>
            </div>
          </div>
        </div>

        {error && <p className="text-sm text-harvest-dark">{error}</p>}

        {["placed", "confirmed"].includes(order.status) && (
          <Button onClick={cancel} loading={cancelling} variant="outline" className="w-full">
            Cancel order
          </Button>
        )}
        {(delivered || cancelled) && (
          <Button href="/shop" className="w-full">
            Order again
          </Button>
        )}
      </section>
    </main>
  );
}

function Centered({ children }) {
  return (
    <main className="mx-auto max-w-md px-4 pt-32 text-center">
      <div className="rounded-card bg-cream p-10">{children}</div>
    </main>
  );
}
