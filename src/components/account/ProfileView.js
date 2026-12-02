"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronRight, LayoutDashboard, LogOut, MapPin, Pencil, Plus, Receipt, Trash2 } from "lucide-react";
import AvatarPicker from "@/components/account/AvatarPicker";
import { api, useAuth } from "@/components/account/AuthProvider";
import Button from "@/components/ui/Button";
import { mapsLink } from "@/lib/geocode";

export default function ProfileView() {
  const router = useRouter();
  const { user, setUser, loading, logout } = useAuth();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (loading) {
    return <div className="mx-auto mt-10 h-28 w-28 animate-pulse rounded-full bg-cream" />;
  }

  if (!user) {
    return (
      <div className="rounded-card bg-cream p-10 text-center">
        <h1 className="text-2xl font-extrabold">Your profile</h1>
        <p className="mt-2 text-sm text-muted">Sign in to add a profile photo and save your delivery addresses.</p>
        <div className="mt-6 flex justify-center gap-3">
          <Button href="/login?next=/profile">Sign in</Button>
          <Button href="/signup" variant="outline">
            Create account
          </Button>
        </div>
      </div>
    );
  }

  function startEdit() {
    setForm({ name: user.name, phone: user.phone });
    setEditing(true);
  }

  async function save(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api("/api/profile", { method: "PATCH", body: form });
      setUser(data.user);
      setEditing(false);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function makeDefault(id) {
    const data = await api("/api/profile/addresses", { method: "PATCH", body: { id } }).catch((e) => setError(e.message));
    if (data) setUser(data.user);
  }

  async function removeAddress(id) {
    const data = await api(`/api/profile/addresses?id=${id}`, { method: "DELETE" }).catch((e) => setError(e.message));
    if (data) setUser(data.user);
  }

  async function signOut() {
    await logout();
    router.push("/");
  }

  const inputCls = "w-full rounded-2xl bg-white px-4 py-3 text-sm outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-forest";

  return (
    <div className="space-y-6">
      {/* Header card */}
      <section className="rounded-[2rem] bg-cream px-6 pb-6 pt-8 text-center">
        <AvatarPicker />
        {editing ? (
          <form onSubmit={save} className="mx-auto mt-5 max-w-xs space-y-3 text-left">
            <input className={inputCls} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Full name" required />
            <input className={inputCls} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="Phone number" type="tel" />
            <div className="flex gap-2">
              <Button type="submit" loading={busy} variant="forest" className="flex-1">
                Save
              </Button>
              <Button onClick={() => setEditing(false)} variant="outline" className="flex-1">
                Cancel
              </Button>
            </div>
          </form>
        ) : (
          <>
            <h1 className="mt-4 text-2xl font-extrabold tracking-tight">{user.name}</h1>
            <p className="mt-1 text-sm text-muted">{user.email}</p>
            {user.phone && <p className="text-sm text-muted">{user.phone}</p>}
            <button onClick={startEdit} className="mx-auto mt-3 flex items-center gap-1.5 text-sm font-semibold text-forest">
              <Pencil size={14} /> Edit details
            </button>
          </>
        )}
        {error && <p className="mt-3 text-sm text-harvest-dark">{error}</p>}
      </section>

      <Link
        href="/orders"
        className="flex items-center justify-between rounded-card bg-forest px-5 py-4 font-semibold text-white transition hover:bg-forest-dark"
      >
        <span className="flex items-center gap-3">
          <Receipt size={18} /> My orders & deliveries
        </span>
        <ChevronRight size={18} />
      </Link>

      {user.isAdmin && (
        <Link
          href="/admin"
          className="flex items-center justify-between rounded-card bg-harvest px-5 py-4 font-semibold text-white transition hover:bg-harvest-dark"
        >
          <span className="flex items-center gap-3">
            <LayoutDashboard size={18} /> Farm admin dashboard
          </span>
          <ChevronRight size={18} />
        </Link>
      )}

      {/* Addresses */}
      <section>
        <div className="mb-3 flex items-end justify-between">
          <h2 className="text-lg font-bold">Delivery addresses</h2>
          <Link href="/location?return=/profile" className="flex items-center gap-1 text-sm font-semibold text-forest">
            <Plus size={16} /> Add new
          </Link>
        </div>

        {user.addresses.length === 0 ? (
          <Link href="/location?return=/profile" className="flex items-center gap-3 rounded-card bg-forest-light p-5 text-forest">
            <MapPin size={20} />
            <span className="text-sm font-semibold">Set your delivery location on the map</span>
          </Link>
        ) : (
          <ul className="space-y-3">
            {user.addresses.map((a) => (
              <li
                key={a.id}
                className={`rounded-card p-4 ring-1 ${a.isDefault ? "bg-forest-light ring-forest/20" : "bg-white ring-black/5"}`}
              >
                <div className="flex items-start gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {a.label}
                      {a.isDefault && (
                        <span className="ml-2 rounded-full bg-harvest px-2 py-0.5 text-[10px] font-bold uppercase text-white">Default</span>
                      )}
                    </p>
                    <p className="mt-0.5 text-sm text-muted">{a.address}</p>
                    {a.landmark && <p className="text-xs text-muted">{a.landmark}</p>}
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs font-semibold">
                      {!a.isDefault && (
                        <button onClick={() => makeDefault(a.id)} className="text-forest">
                          Use for delivery
                        </button>
                      )}
                      <a href={mapsLink(a.lat, a.lng)} target="_blank" rel="noopener noreferrer" className="text-forest">
                        View on map
                      </a>
                      <button onClick={() => removeAddress(a.id)} className="flex items-center gap-1 text-harvest-dark">
                        <Trash2 size={12} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <Button onClick={signOut} variant="outline" className="w-full">
        <LogOut size={16} /> Sign out
      </Button>
    </div>
  );
}
