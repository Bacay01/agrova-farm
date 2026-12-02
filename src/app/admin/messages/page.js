"use client";

import { useState } from "react";
import { Mail, Phone } from "lucide-react";
import { api } from "@/components/account/AuthProvider";
import { useAdminData } from "@/components/admin/useAdminData";
import { AdminHeader, Badge, Empty, Loading, Tabs } from "@/components/admin/ui";
import Button from "@/components/ui/Button";
import { when } from "@/components/admin/orderStatus";

const TYPE_LABEL = {
  supply: "Supply",
  distribution: "Distribution",
  outgrower: "Outgrower / land",
  investment: "Investment",
  other: "Other",
  order: "About an order",
  bulk: "Bulk buying",
  visit: "Farm visit",
  general: "General",
};

export default function AdminMessages() {
  const [kind, setKind] = useState("all");
  const [status, setStatus] = useState("open");
  const { data, error, reload } = useAdminData(`/api/admin/inquiries?kind=${kind}&status=${status}`);

  return (
    <>
      <AdminHeader title="Messages" subtitle="Partner & investor inquiries and contact-page messages.">
        <div className="flex flex-wrap gap-2">
          <Tabs
            value={kind}
            onChange={setKind}
            options={[
              { value: "all", label: "All" },
              { value: "partner", label: "Partners" },
              { value: "contact", label: "Contact" },
            ]}
          />
          <Tabs
            value={status}
            onChange={setStatus}
            options={[
              { value: "open", label: "Open" },
              { value: "closed", label: "Closed" },
            ]}
          />
        </div>
      </AdminHeader>
      {error && <p className="mb-4 text-sm text-harvest-dark">{error}</p>}
      {!data ? (
        <Loading />
      ) : data.inquiries.length === 0 ? (
        <Empty>Nothing here.</Empty>
      ) : (
        <ul className="space-y-3">
          {data.inquiries.map((m) => (
            <Message key={m.id} m={m} onChange={reload} />
          ))}
        </ul>
      )}
    </>
  );
}

function Message({ m, onChange }) {
  const [error, setError] = useState("");
  async function set(status) {
    setError("");
    try {
      await api(`/api/admin/inquiries/${m.id}`, { method: "PATCH", body: { status } });
      await onChange();
    } catch (e) {
      setError(e.message);
    }
  }
  return (
    <li className="rounded-card bg-white p-5 ring-1 ring-black/5">
      <div className="flex flex-wrap items-center gap-2">
        <p className="font-bold">{m.name}</p>
        {m.organisation && <span className="text-sm text-muted">· {m.organisation}</span>}
        <Badge tone={m.kind === "partner" ? "dark" : "grey"}>{m.kind === "partner" ? "Partner" : "Contact"}</Badge>
        <Badge tone="orange">{TYPE_LABEL[m.type] || m.type}</Badge>
        {m.status === "new" && <Badge tone="green">New</Badge>}
        <span className="ml-auto text-xs text-muted">{when(m.createdAt)}</span>
      </div>
      {m.budget && <p className="mt-1 text-sm text-muted">Amount in mind: {m.budget}</p>}
      <p className="mt-3 whitespace-pre-line text-sm leading-relaxed">{m.message}</p>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {m.email && (
          <a href={`mailto:${m.email}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
            <Mail size={14} /> {m.email}
          </a>
        )}
        {m.phone && (
          <a href={`tel:${m.phone.replace(/\s/g, "")}`} className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest">
            <Phone size={14} /> {m.phone}
          </a>
        )}
        <div className="ml-auto flex gap-2">
          {m.status === "new" && (
            <Button onClick={() => set("in_progress")} size="sm" variant="outline">
              Mark replied
            </Button>
          )}
          {m.status !== "closed" ? (
            <Button onClick={() => set("closed")} size="sm" variant="forest">
              Close
            </Button>
          ) : (
            <Button onClick={() => set("in_progress")} size="sm" variant="outline">
              Reopen
            </Button>
          )}
        </div>
      </div>
      {error && <p className="mt-2 text-xs text-harvest-dark">{error}</p>}
    </li>
  );
}
