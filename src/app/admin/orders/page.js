"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ChevronDown, MapPin, Phone } from "lucide-react";
import { api } from "@/components/account/AuthProvider";
import { useAdminData } from "@/components/admin/useAdminData";
import { AdminHeader, Badge, Empty, Loading, Tabs } from "@/components/admin/ui";
import { NEXT_STEP, STATUS_LABEL, STATUS_TONE, when } from "@/components/admin/orderStatus";
import Button from "@/components/ui/Button";
import { mapsLink } from "@/lib/geocode";
import { naira } from "@/lib/format";

const FILTERS = [
  { value: "active", label: "In progress" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "all", label: "All" },
];

export default function AdminOrders() {
  const router = useRouter();
  const params = useSearchParams();
  const filter = params.get("filter") || "active";
  const { data, error, reload } = useAdminData(`/api/admin/orders?filter=${filter}`, { refreshMs: 30000 });

  return (
    <>
      <AdminHeader title="Orders" subtitle="Move each order along as it's confirmed, packed and sent out. Customers see every step live.">
        <Tabs value={filter} onChange={(v) => router.replace(`/admin/orders?filter=${v}`)} options={FILTERS} />
      </AdminHeader>
      {error && <p className="mb-4 text-sm text-harvest-dark">{error}</p>}
      {!data ? (
        <Loading />
      ) : data.orders.length === 0 ? (
        <Empty>No orders here.</Empty>
      ) : (
        <ul className="space-y-3">
          {data.orders.map((o) => (
            <OrderRow key={o.code} order={o} onChange={reload} />
          ))}
        </ul>
      )}
    </>
  );
}

function OrderRow({ order: o, onChange }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const next = NEXT_STEP[o.status];
  const closed = o.status === "delivered" || o.status === "cancelled";
  const count = o.items.reduce((n, i) => n + i.qty, 0);

  async function update(body) {
    setError("");
    try {
      await api(`/api/admin/orders/${o.code}`, { method: "PATCH", body });
      await onChange();
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <li id={o.code} className="scroll-mt-24 overflow-hidden rounded-card bg-white ring-1 ring-black/5">
      <button onClick={() => setOpen(!open)} className="flex w-full items-center gap-3 p-4 text-left">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-bold">{o.contact.name}</p>
            <Badge tone={STATUS_TONE[o.status]}>{STATUS_LABEL[o.status]}</Badge>
            {o.payment.status === "paid" && <Badge tone="green">Paid</Badge>}
          </div>
          <p className="mt-0.5 truncate text-xs text-muted">
            {o.code} · {when(o.createdAt)} · {count} item{count === 1 ? "" : "s"} · {o.address.address}
          </p>
        </div>
        <span className="text-right font-extrabold text-forest">{naira(o.total)}</span>
        <ChevronDown size={18} className={`shrink-0 text-muted transition ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="grid gap-5 border-t border-black/5 p-4 md:grid-cols-2">
          <div className="space-y-3 text-sm">
            <ul className="space-y-1.5">
              {o.items.map((i) => (
                <li key={i.slug} className="flex justify-between gap-3">
                  <span className="text-muted">
                    {i.qty} × {i.name} <span className="text-xs">({i.unit})</span>
                  </span>
                  <span>{naira(i.qty * i.price)}</span>
                </li>
              ))}
              <li className="flex justify-between border-t border-black/5 pt-1.5 text-muted">
                <span>Delivery · {o.distanceKm} km</span>
                <span>{o.deliveryFee ? naira(o.deliveryFee) : "Free"}</span>
              </li>
              <li className="flex justify-between font-bold">
                <span>{o.payment.method === "transfer" ? "Transfer" : "Cash"} on delivery</span>
                <span>{naira(o.total)}</span>
              </li>
            </ul>
            {o.note && <p className="rounded-2xl bg-cream p-3 text-xs">Note: {o.note}</p>}
          </div>

          <div className="space-y-3 text-sm">
            <a href={`tel:${o.contact.phone.replace(/\s/g, "")}`} className="flex items-center gap-2 font-semibold text-forest">
              <Phone size={15} /> {o.contact.phone}
            </a>
            <a href={mapsLink(o.address.lat, o.address.lng)} target="_blank" rel="noopener noreferrer" className="flex items-start gap-2 text-forest">
              <MapPin size={15} className="mt-0.5 shrink-0" />
              <span>
                <span className="font-semibold">{o.address.address}</span>
                {o.address.landmark && <span className="block text-xs text-muted">{o.address.landmark}</span>}
                <span className="block text-xs underline">Open in Google Maps</span>
              </span>
            </a>

            {!closed && (
              <div className="flex flex-wrap gap-2 pt-2">
                {next && (
                  <Button onClick={() => update({ status: next.status })} size="sm" variant="forest">
                    {next.label}
                  </Button>
                )}
                {["placed", "confirmed", "packed"].includes(o.status) && (
                  <Button onClick={() => update({ status: "cancelled" })} size="sm" variant="outline">
                    Cancel order
                  </Button>
                )}
              </div>
            )}
            {o.status !== "cancelled" && (
              <Button onClick={() => update({ paid: o.payment.status !== "paid" })} size="sm" variant="outline">
                {o.payment.status === "paid" ? "Mark as unpaid" : "Mark as paid"}
              </Button>
            )}
            {error && <p className="text-xs text-harvest-dark">{error}</p>}
          </div>
        </div>
      )}
    </li>
  );
}
