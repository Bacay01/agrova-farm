"use client";

import Link from "next/link";
import { AlertTriangle, CalendarDays, Mail, Receipt, Wallet } from "lucide-react";
import { useAdminData } from "@/components/admin/useAdminData";
import { AdminHeader, Badge, Card, Loading } from "@/components/admin/ui";
import { STATUS_LABEL, STATUS_TONE, when } from "@/components/admin/orderStatus";
import { naira } from "@/lib/format";

export default function AdminOverview() {
  const { data, error } = useAdminData("/api/admin/overview", { refreshMs: 30000 });

  const tiles = data && [
    { label: "Orders today", value: data.todayCount, Icon: Receipt, href: "/admin/orders?filter=all" },
    { label: "Sales today", value: naira(data.todayRevenue), Icon: Wallet, href: "/admin/orders?filter=all" },
    { label: "Orders in progress", value: data.activeOrders, Icon: Receipt, href: "/admin/orders", alert: data.activeOrders > 0 },
    { label: "Visits to confirm", value: data.pendingVisits, Icon: CalendarDays, href: "/admin/visits", alert: data.pendingVisits > 0 },
    { label: "New messages", value: data.newInquiries, Icon: Mail, href: "/admin/messages", alert: data.newInquiries > 0 },
  ];

  return (
    <>
      <AdminHeader title="Overview" subtitle="Today on the farm at a glance. Refreshes every 30 seconds." />
      {error && <p className="mb-4 text-sm text-harvest-dark">{error}</p>}
      {!data ? (
        <Loading />
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
            {tiles.map(({ label, value, Icon, href, alert }) => (
              <Link key={label} href={href} className="rounded-card bg-white p-4 ring-1 ring-black/5 transition hover:ring-forest/30">
                <div className="flex items-center justify-between">
                  <Icon size={18} className="text-forest" />
                  {alert && <span className="h-2.5 w-2.5 rounded-full bg-harvest" />}
                </div>
                <p className="mt-4 text-2xl font-extrabold">{value}</p>
                <p className="text-xs text-muted">{label}</p>
              </Link>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="font-bold">Latest orders</h2>
                <Link href="/admin/orders?filter=all" className="text-sm font-semibold text-forest">
                  See all
                </Link>
              </div>
              {data.recent.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted">No orders yet.</p>
              ) : (
                <ul className="divide-y divide-black/5">
                  {data.recent.map((o) => (
                    <li key={o.code}>
                      <Link href={`/admin/orders?filter=all#${o.code}`} className="flex items-center gap-3 py-3">
                        <div className="min-w-0 flex-1">
                          <p className="text-sm font-semibold">
                            {o.contact.name} <span className="font-normal text-muted">· {o.code}</span>
                          </p>
                          <p className="text-xs text-muted">{when(o.createdAt)}</p>
                        </div>
                        <Badge tone={STATUS_TONE[o.status]}>{STATUS_LABEL[o.status]}</Badge>
                        <span className="w-24 text-right text-sm font-bold">{naira(o.total)}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </Card>

            <Card>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-2 font-bold">
                  <AlertTriangle size={16} className="text-harvest" /> Low stock
                </h2>
                <Link href="/admin/products" className="text-sm font-semibold text-forest">
                  Manage
                </Link>
              </div>
              {data.lowStock.length === 0 ? (
                <p className="py-6 text-center text-sm text-muted">Everything is well stocked.</p>
              ) : (
                <ul className="divide-y divide-black/5">
                  {data.lowStock.map((p) => (
                    <li key={p.slug} className="flex items-center justify-between py-2.5 text-sm">
                      <span>{p.name}</span>
                      <Badge tone={p.stock === 0 ? "grey" : "orange"}>{p.stock === 0 ? "Sold out" : `${p.stock} left`}</Badge>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </div>
      )}
    </>
  );
}
