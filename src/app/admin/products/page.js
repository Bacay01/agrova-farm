"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { api } from "@/components/account/AuthProvider";
import { useAdminData } from "@/components/admin/useAdminData";
import { AdminHeader, Badge, Card, Loading } from "@/components/admin/ui";
import Button from "@/components/ui/Button";
import Photo from "@/components/ui/Photo";
import { categories } from "@/lib/catalog";

const input = "w-full rounded-xl bg-cream px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-forest";

export default function AdminProducts() {
  const { data, error, reload } = useAdminData("/api/admin/products");
  const [adding, setAdding] = useState(false);

  return (
    <>
      <AdminHeader title="Products" subtitle="Change prices and stock — the shop updates on the next page load.">
        <Button onClick={() => setAdding(!adding)} variant={adding ? "outline" : "harvest"}>
          <Plus size={16} /> {adding ? "Close" : "Add product"}
        </Button>
      </AdminHeader>
      {error && <p className="mb-4 text-sm text-harvest-dark">{error}</p>}
      {adding && (
        <AddProduct
          onDone={async () => {
            setAdding(false);
            await reload();
          }}
        />
      )}
      {!data ? (
        <Loading />
      ) : (
        <div className="space-y-8">
          {categories.map((c) => {
            const list = data.products.filter((p) => p.category === c.slug);
            if (!list.length) return null;
            return (
              <section key={c.slug}>
                <h2 className="mb-3 text-sm font-bold uppercase tracking-wider text-muted">{c.name}</h2>
                <ul className="space-y-2">
                  {list.map((p) => (
                    <ProductRow key={p.slug} product={p} onSaved={reload} />
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

function ProductRow({ product: p, onSaved }) {
  const [draft, setDraft] = useState({ price: String(p.price), stock: String(p.stock), unit: p.unit });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const dirty = draft.price !== String(p.price) || draft.stock !== String(p.stock) || draft.unit !== p.unit;

  async function save(patch) {
    setSaving(true);
    setError("");
    try {
      await api(`/api/admin/products/${p.slug}`, { method: "PATCH", body: patch });
      await onSaved();
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  }

  const soldOut = p.trackStock && p.stock <= 0;

  return (
    <li className={`rounded-card bg-white p-3 ring-1 ring-black/5 ${p.active ? "" : "opacity-60"}`}>
      <div className="flex flex-wrap items-center gap-3">
        <Photo src={p.image} alt={p.name} sizes="56px" className="h-14 w-14 shrink-0 rounded-xl" />
        <div className="min-w-40 flex-1">
          <p className="font-semibold">{p.name}</p>
          <div className="mt-1 flex flex-wrap gap-1.5">
            {!p.active && <Badge>Hidden</Badge>}
            {soldOut && <Badge tone="orange">Sold out</Badge>}
            {p.popular && <Badge tone="green">Best seller</Badge>}
          </div>
        </div>

        <label className="w-28">
          <span className="mb-1 block text-[10px] font-bold uppercase text-muted">Price ₦</span>
          <input className={input} type="number" min={0} value={draft.price} onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
        </label>
        <label className="w-32">
          <span className="mb-1 block text-[10px] font-bold uppercase text-muted">Unit</span>
          <input className={input} value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} />
        </label>
        <label className="w-20">
          <span className="mb-1 block text-[10px] font-bold uppercase text-muted">Stock</span>
          <input
            className={input}
            type={p.trackStock ? "number" : "text"}
            min={0}
            disabled={!p.trackStock}
            value={p.trackStock ? draft.stock : "∞"}
            onChange={(e) => setDraft({ ...draft, stock: e.target.value })}
          />
        </label>

        <div className="flex items-center gap-2">
          {dirty ? (
            <Button onClick={() => save({ price: draft.price, stock: draft.stock, unit: draft.unit })} loading={saving} size="sm" variant="forest">
              Save
            </Button>
          ) : (
            <>
              <Toggle label="In shop" on={p.active} onClick={() => save({ active: !p.active })} />
              <Toggle label="Best seller" on={p.popular} onClick={() => save({ popular: !p.popular })} />
              <Toggle label="Track stock" on={p.trackStock} onClick={() => save({ trackStock: !p.trackStock })} />
            </>
          )}
        </div>
      </div>
      {error && <p className="mt-2 text-xs text-harvest-dark">{error}</p>}
    </li>
  );
}

function Toggle({ label, on, onClick }) {
  return (
    <button onClick={onClick} className="flex flex-col items-center gap-1" title={label}>
      <span className={`flex h-6 w-10 items-center rounded-full p-0.5 transition ${on ? "bg-forest" : "bg-black/15"}`}>
        <span className={`h-5 w-5 rounded-full bg-white shadow transition ${on ? "translate-x-4" : ""}`} />
      </span>
      <span className="text-[9px] font-bold uppercase text-muted">{label}</span>
    </button>
  );
}

function AddProduct({ onDone }) {
  const [form, setForm] = useState({ name: "", category: categories[0].slug, price: "", unit: "", stock: "0" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/admin/products", { method: "POST", body: form });
      await onDone();
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  const slug = form.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

  return (
    <Card className="mb-8">
      <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
        <label className="lg:col-span-2">
          <span className="mb-1 block text-[10px] font-bold uppercase text-muted">Name</span>
          <input className={input} value={form.name} onChange={set("name")} required placeholder="e.g. Smoked turkey" />
        </label>
        <label>
          <span className="mb-1 block text-[10px] font-bold uppercase text-muted">Category</span>
          <select className={input} value={form.category} onChange={set("category")}>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span className="mb-1 block text-[10px] font-bold uppercase text-muted">Price ₦</span>
          <input className={input} type="number" min={0} value={form.price} onChange={set("price")} required />
        </label>
        <label>
          <span className="mb-1 block text-[10px] font-bold uppercase text-muted">Unit</span>
          <input className={input} value={form.unit} onChange={set("unit")} placeholder="per kg" />
        </label>
        <label>
          <span className="mb-1 block text-[10px] font-bold uppercase text-muted">Stock</span>
          <input className={input} type="number" min={0} value={form.stock} onChange={set("stock")} />
        </label>
        <div className="flex items-end sm:col-span-2 lg:col-span-4">
          <p className="text-xs text-muted">
            Photo: save it as <code className="rounded bg-cream px-1">public/images/products/{slug || "product-name"}.jpg</code>
          </p>
        </div>
        <div className="flex items-end sm:col-span-2 lg:col-span-5">
          <Button type="submit" loading={busy} variant="forest">
            Add product
          </Button>
          {error && <p className="ml-3 text-sm text-harvest-dark">{error}</p>}
        </div>
      </form>
    </Card>
  );
}
