"use client";

import { useState } from "react";
import { Phone } from "lucide-react";
import { api } from "@/components/account/AuthProvider";
import { useAdminData } from "@/components/admin/useAdminData";
import { AdminHeader, Badge, Empty, Loading, Tabs } from "@/components/admin/ui";
import Button from "@/components/ui/Button";
import { visitConfig } from "@/config/visits";

const TONE = { pending: "orange", confirmed: "dark", completed: "green", cancelled: "grey" };
const tourName = (key) => visitConfig.tours.find((t) => t.key === key)?.name || key;
const prettyDate = (d) =>
  new Date(`${d}T12:00:00Z`).toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" });

export default function AdminVisits() {
  const [when, setWhen] = useState("upcoming");
  const { data, error, reload } = useAdminData(`/api/admin/visits?when=${when}`);

  // Group bookings by date
  const groups = {};
  for (const v of data?.visits || []) (groups[v.date] ||= []).push(v);

  return (
    <>
      <AdminHeader title="Farm visits" subtitle="Call each visitor to confirm, then mark the visit as confirmed.">
        <Tabs value={when} onChange={setWhen} options={[{ value: "upcoming", label: "Upcoming" }, { value: "past", label: "Past" }]} />
      </AdminHeader>
      {error && <p className="mb-4 text-sm text-harvest-dark">{error}</p>}
      {!data ? (
        <Loading />
      ) : data.visits.length === 0 ? (
        <Empty>No {when} visits.</Empty>
      ) : (
        <div className="space-y-6">
          {Object.entries(groups).map(([date, list]) => (
            <section key={date}>
              <h2 className="mb-2 text-sm font-bold uppercase tracking-wider text-muted">{prettyDate(date)}</h2>
              <ul className="space-y-2">
                {list.map((v) => (
                  <VisitRow key={v.code} v={v} onChange={reload} />
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </>
  );
}

function VisitRow({ v, onChange }) {
  const [error, setError] = useState("");
  async function set(status) {
    setError("");
    try {
      await api(`/api/admin/visits/${v.code}`, { method: "PATCH", body: { status } });
      await onChange();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <li className="flex flex-wrap items-center gap-4 rounded-card bg-white p-4 ring-1 ring-black/5">
      <div className="w-20 shrink-0 text-lg font-extrabold text-forest">{v.slot}</div>
      <div className="min-w-48 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-bold">{v.name}</p>
          <Badge tone={TONE[v.status]}>{v.status}</Badge>
        </div>
        <p className="text-sm text-muted">
          {tourName(v.tour)} · {v.groupSize} {v.groupSize === 1 ? "person" : "people"}
          {v.organisation && ` · ${v.organisation}`}
        </p>
        <a href={`tel:${v.phone.replace(/\s/g, "")}`} className="mt-1 inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
          <Phone size={13} /> {v.phone}
        </a>
        {v.email && <span className="ml-3 text-sm text-muted">{v.email}</span>}
        {v.note && <p className="mt-2 rounded-xl bg-cream p-2 text-xs">{v.note}</p>}
        <p className="mt-1 text-[11px] text-muted">{v.code}</p>
      </div>
      <div className="flex flex-wrap gap-2">
        {v.status === "pending" && (
          <Button onClick={() => set("confirmed")} size="sm" variant="forest">
            Confirm
          </Button>
        )}
        {v.status === "confirmed" && (
          <Button onClick={() => set("completed")} size="sm" variant="forest">
            Mark completed
          </Button>
        )}
        {["pending", "confirmed"].includes(v.status) && (
          <Button onClick={() => set("cancelled")} size="sm" variant="outline">
            Cancel
          </Button>
        )}
      </div>
      {error && <p className="w-full text-xs text-harvest-dark">{error}</p>}
    </li>
  );
}
