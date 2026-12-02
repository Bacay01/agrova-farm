"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Button from "@/components/ui/Button";
import Field, { inputCls } from "@/components/forms/Field";
import { api, useAuth } from "@/components/account/AuthProvider";
import { visitConfig } from "@/config/visits";

function ymd(d) {
  return d.toISOString().slice(0, 10);
}

// Next N open days as chips (skips days the farm is closed)
function upcomingDays(count = 14) {
  const days = [];
  const start = new Date(Date.now() + 60 * 60 * 1000); // Nigeria time
  for (let i = visitConfig.bookAheadDays; days.length < count && i <= visitConfig.maxAheadDays; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    if (!visitConfig.closedDays.includes(d.getUTCDay())) days.push(d);
  }
  return days;
}

const noop = () => () => {};

export default function VisitBookingForm() {
  const { user } = useAuth();
  // Dates depend on "today", so they're only worked out in the browser (not at build time)
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const days = useMemo(() => (mounted ? upcomingDays() : []), [mounted]);
  const [tour, setTour] = useState("family");
  const [date, setDate] = useState("");
  const [slot, setSlot] = useState("");
  const [form, setForm] = useState({ groupSize: "2", name: null, phone: null, email: null, organisation: "", note: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(null);

  const t = visitConfig.tours.find((x) => x.key === tour);
  const name = form.name ?? user?.name ?? "";
  const phone = form.phone ?? user?.phone ?? "";
  const email = form.email ?? user?.email ?? "";
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (!date) return setError("Pick a date");
    if (!slot) return setError("Pick a time");
    setBusy(true);
    try {
      const data = await api("/api/visits", {
        method: "POST",
        body: { tour, date, slot, groupSize: form.groupSize, name, phone, email, organisation: form.organisation, note: form.note },
      });
      setDone(data.booking);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (done) {
    const pretty = new Date(`${done.date}T12:00:00Z`).toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" });
    return (
      <div className="rounded-[2rem] bg-forest p-8 text-center text-white">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest">Booking received</p>
        <h3 className="mt-2 text-2xl font-extrabold">Visit requested!</h3>
        <p className="mt-2 text-white/80">
          {done.tour} · {pretty} at {done.slot}
        </p>
        <p className="mt-4 inline-block rounded-full bg-white/10 px-4 py-2 text-sm font-bold tracking-wider">{done.code}</p>
        <p className="mx-auto mt-4 max-w-sm text-sm text-white/70">We&apos;ll call {phone} to confirm. Keep your booking code handy.</p>
        <Button onClick={() => setDone(null)} variant="white" className="mt-6">
          Book another visit
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6 rounded-[2rem] bg-cream p-5 sm:p-8">
      {/* Tour type */}
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Type of visit</p>
        <div className="grid gap-2 sm:grid-cols-3">
          {visitConfig.tours.map((x) => (
            <button
              type="button"
              key={x.key}
              onClick={() => setTour(x.key)}
              className={`rounded-2xl p-4 text-left transition ${tour === x.key ? "bg-forest text-white" : "bg-white ring-1 ring-black/5 hover:ring-forest/30"}`}
            >
              <span className="block text-sm font-bold">{x.name}</span>
              <span className={`mt-0.5 block text-xs ${tour === x.key ? "text-white/70" : "text-muted"}`}>
                {x.duration} · {x.group}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Date */}
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Pick a day</p>
        <div className="no-scrollbar -mx-5 flex min-h-[4.75rem] gap-2 overflow-x-auto px-5 pb-1 sm:-mx-8 sm:px-8">
          {days.map((d) => {
            const v = ymd(d);
            const active = date === v;
            return (
              <button
                type="button"
                key={v}
                onClick={() => setDate(v)}
                className={`flex w-16 shrink-0 flex-col items-center rounded-2xl py-3 transition ${
                  active ? "bg-harvest text-white" : "bg-white ring-1 ring-black/5 hover:ring-harvest/40"
                }`}
              >
                <span className={`text-[10px] font-bold uppercase ${active ? "text-white/80" : "text-muted"}`}>
                  {d.toLocaleDateString("en-NG", { weekday: "short", timeZone: "UTC" })}
                </span>
                <span className="text-xl font-extrabold">{d.getUTCDate()}</span>
                <span className={`text-[10px] ${active ? "text-white/80" : "text-muted"}`}>
                  {d.toLocaleDateString("en-NG", { month: "short", timeZone: "UTC" })}
                </span>
              </button>
            );
          })}
        </div>
        <p className="mt-2 text-xs text-muted">Closed on Sundays. Need a later date? Pick one and mention it in the note.</p>
      </div>

      {/* Time */}
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Pick a time</p>
        <div className="flex flex-wrap gap-2">
          {visitConfig.slots.map((s) => (
            <button
              type="button"
              key={s}
              onClick={() => setSlot(s)}
              className={`rounded-full px-5 py-2.5 text-sm font-semibold transition ${
                slot === s ? "bg-forest text-white" : "bg-white ring-1 ring-black/10 hover:ring-forest/30"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Details */}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Group size" hint={`Up to ${t.maxGroup} for this visit`}>
          <input className={inputCls} type="number" min={1} max={t.maxGroup} value={form.groupSize} onChange={set("groupSize")} required />
        </Field>
        {tour !== "family" && (
          <Field label={tour === "school" ? "School name" : "Business name"}>
            <input className={inputCls} value={form.organisation} onChange={set("organisation")} />
          </Field>
        )}
        <Field label="Your name">
          <input className={inputCls} value={name} onChange={set("name")} required />
        </Field>
        <Field label="Phone">
          <input className={inputCls} type="tel" value={phone} onChange={set("phone")} required />
        </Field>
        <Field label="Email (optional)">
          <input className={inputCls} type="email" value={email} onChange={set("email")} />
        </Field>
      </div>
      <Field label="Anything we should know? (optional)">
        <textarea className={`${inputCls} resize-none`} rows={3} value={form.note} onChange={set("note")} />
      </Field>

      {error && <p className="text-sm text-harvest-dark">{error}</p>}
      <Button type="submit" loading={busy} size="lg" className="w-full">
        Request visit
      </Button>
    </form>
  );
}
