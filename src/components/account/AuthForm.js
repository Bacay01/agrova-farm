"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { api, useAuth } from "@/components/account/AuthProvider";
import Logo from "@/components/ui/Logo";
import Button from "@/components/ui/Button";
import PasswordInput from "@/components/forms/PasswordInput";

const inputCls =
  "w-full rounded-2xl bg-white px-4 py-3.5 text-sm outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-forest";

export default function AuthForm({ mode }) {
  const isSignup = mode === "signup";
  const router = useRouter();
  const { setUser } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await api(isSignup ? "/api/auth/signup" : "/api/auth/login", { method: "POST", body: form });
      setUser(data.user);
      // Go back to where they came from (e.g. /login?next=/cart), else the profile
      const next = new URLSearchParams(window.location.search).get("next");
      router.push(next?.startsWith("/") ? next : "/profile");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-cream px-4 pb-24 pt-28">
      <form onSubmit={submit} className="w-full max-w-sm rounded-[2rem] bg-white p-7 shadow-xl">
        <Logo size="sm" />
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight">
          {isSignup ? (
            <>
              Create your <span className="text-harvest">account.</span>
            </>
          ) : (
            <>
              Welcome <span className="text-harvest">back.</span>
            </>
          )}
        </h1>
        <p className="mt-1 text-sm text-muted">
          {isSignup ? "Save your delivery addresses and order faster." : "Sign in to your Agrova account."}
        </p>

        <div className="mt-6 space-y-3">
          {isSignup && <input className={inputCls} placeholder="Full name" value={form.name} onChange={set("name")} required />}
          <input className={inputCls} type="email" placeholder="Email" value={form.email} onChange={set("email")} required autoComplete="email" />
          {isSignup && <input className={inputCls} type="tel" placeholder="Phone (optional)" value={form.phone} onChange={set("phone")} autoComplete="tel" />}
          <PasswordInput
            className={inputCls}
            placeholder={isSignup ? "Password (8+ characters)" : "Password"}
            value={form.password}
            onChange={set("password")}
            required
            minLength={isSignup ? 8 : undefined}
            autoComplete={isSignup ? "new-password" : "current-password"}
          />
        </div>

        {!isSignup && (
          <div className="mt-2 text-right">
            <Link href="/forgot-password" className="text-sm font-semibold text-forest hover:underline">
              Forgot password?
            </Link>
          </div>
        )}

        {error && <p className="mt-3 text-sm text-harvest-dark">{error}</p>}

        <Button type="submit" loading={busy} size="lg" className="mt-6 w-full">
          {isSignup ? "Create account" : "Sign in"}
        </Button>

        <p className="mt-5 text-center text-sm text-muted">
          {isSignup ? "Already have an account? " : "New here? "}
          <Link href={isSignup ? "/login" : "/signup"} className="font-semibold text-forest hover:underline">
            {isSignup ? "Sign in" : "Create account"}
          </Link>
        </p>
      </form>
    </main>
  );
}
