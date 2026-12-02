"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import Button from "@/components/ui/Button";
import { api, useAuth } from "@/components/account/AuthProvider";
import { ORDER_STEPS } from "@/lib/delivery";
import { naira } from "@/lib/format";

const chip = {
  delivered: "bg-forest-light text-forest",
  cancelled: "bg-black/5 text-muted",
  default: "bg-harvest-light text-harvest-dark",
};

export default function OrdersList() {
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (loading || !user) return;
    let alive = true;
    api("/api/orders")
      .then((d) => alive && setOrders(d.orders))
      .catch((e) => alive && setError(e.message));
    return () => {
      alive = false;
    };
  }, [loading, user]);

  if (!loading && !user) {
    return (
      <div className="rounded-card bg-cream p-10 text-center">
        <h1 className="text-2xl font-extrabold">Your orders</h1>
        <p className="mt-2 text-sm text-muted">Sign in to see and track your orders.</p>
        <Button href="/login?next=/orders" className="mt-6">
          Sign in
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold tracking-tight">Your orders</h1>
      {error && <p className="text-sm text-harvest-dark">{error}</p>}
      {!orders && !error && <div className="h-40 animate-pulse rounded-card bg-cream" />}

      {orders?.length === 0 && (
        <div className="rounded-card bg-cream p-10 text-center">
          <p className="font-semibold">No orders yet</p>
          <Button href="/shop" className="mt-5">
            Start shopping
          </Button>
        </div>
      )}

      <ul className="space-y-3">
        {orders?.map((o) => {
          const label = o.status === "cancelled" ? "Cancelled" : ORDER_STEPS.find((s) => s.key === o.status)?.label;
          const count = o.items.reduce((n, i) => n + i.qty, 0);
          return (
            <li key={o.code}>
              <Link href={`/orders/${o.code}`} className="flex items-center gap-4 rounded-card bg-white p-4 ring-1 ring-black/5 transition hover:ring-forest/30">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-bold">{o.code}</p>
                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${chip[o.status] || chip.default}`}>
                      {label}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-sm text-muted">
                    {count} item{count === 1 ? "" : "s"} · {o.items.map((i) => i.name).join(", ")}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    {new Date(o.createdAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-extrabold text-forest">{naira(o.total)}</p>
                  <ChevronRight size={18} className="ml-auto mt-1 text-muted" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
