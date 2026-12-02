"use client";

import { useState } from "react";
import Button from "@/components/ui/Button";
import Field, { inputCls } from "@/components/forms/Field";
import { api, useAuth } from "@/components/account/AuthProvider";

// Used by both the Investors page (kind="partner") and the Contact page (kind="contact")
export default function InquiryForm({ kind, types, budgets, submitLabel = "Send message", successText }) {
  const { user } = useAuth();
  const [type, setType] = useState(types[0].value);
  const [form, setForm] = useState({ name: null, email: null, phone: null, organisation: "", budget: "", message: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const name = form.name ?? user?.name ?? "";
  const email = form.email ?? user?.email ?? "";
  const phone = form.phone ?? user?.phone ?? "";
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/inquiries", { method: "POST", body: { kind, type, ...form, name, email, phone } });
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (sent) {
    return (
      <div className="rounded-[2rem] bg-forest p-8 text-center text-white">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-harvest">Message received</p>
        <h3 className="mt-2 text-2xl font-extrabold">Thank you, {name.split(" ")[0]}!</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-white/75">{successText}</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-5 rounded-[2rem] bg-cream p-5 sm:p-8">
      <div>
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">{kind === "partner" ? "I'm interested in" : "What's it about?"}</p>
        <div className="flex flex-wrap gap-2">
          {types.map((t) => (
            <button
              type="button"
              key={t.value}
              onClick={() => setType(t.value)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                type === t.value ? "bg-forest text-white" : "bg-white ring-1 ring-black/10 hover:ring-forest/30"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your name">
          <input className={inputCls} value={name} onChange={set("name")} required />
        </Field>
        <Field label={kind === "partner" ? "Company / organisation" : "Company (optional)"}>
          <input className={inputCls} value={form.organisation} onChange={set("organisation")} />
        </Field>
        <Field label="Email">
          <input className={inputCls} type="email" value={email} onChange={set("email")} />
        </Field>
        <Field label="Phone">
          <input className={inputCls} type="tel" value={phone} onChange={set("phone")} />
        </Field>
        {budgets && type === "investment" && (
          <Field label="Rough amount you have in mind">
            <select className={inputCls} value={form.budget} onChange={set("budget")}>
              <option value="">Prefer to discuss</option>
              {budgets.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </Field>
        )}
      </div>

      <Field label="Message">
        <textarea className={`${inputCls} resize-none`} rows={5} value={form.message} onChange={set("message")} required minLength={10} />
      </Field>

      {/* Hidden from people; bots that fill it are ignored */}
      <input type="text" name="website" value={form.website} onChange={set("website")} className="hidden" tabIndex={-1} autoComplete="off" />

      {error && <p className="text-sm text-harvest-dark">{error}</p>}
      <Button type="submit" loading={busy} size="lg" className="w-full">
        {submitLabel}
      </Button>
    </form>
  );
}
