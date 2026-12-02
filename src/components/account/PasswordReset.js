"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Logo from "@/components/ui/Logo";
import Button from "@/components/ui/Button";
import PasswordInput from "@/components/forms/PasswordInput";
import { api, useAuth } from "@/components/account/AuthProvider";

const inputCls =
  "w-full rounded-2xl bg-white px-4 py-3.5 text-sm outline-none ring-1 ring-black/10 focus:ring-2 focus:ring-forest";

function Shell({ children }) {
  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-cream px-4 pb-24 pt-28">
      <div className="w-full max-w-sm rounded-[2rem] bg-white p-7 shadow-xl">
        <Logo size="sm" />
        {children}
      </div>
    </main>
  );
}

// Step 1: ask for the email
export function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      await api("/api/auth/forgot", { method: "POST", body: { email } });
      setSent(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      {sent ? (
        <>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">
            Check your <span className="text-harvest">email.</span>
          </h1>
          <p className="mt-2 text-sm text-muted">
            If an account exists for <strong className="text-ink">{email}</strong>, we&apos;ve sent a link to reset your password. It
            works for 30 minutes. Check your spam folder too.
          </p>
          <Button href="/login" size="lg" className="mt-6 w-full">
            Back to sign in
          </Button>
        </>
      ) : (
        <form onSubmit={submit}>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight">
            Forgot your <span className="text-harvest">password?</span>
          </h1>
          <p className="mt-1 text-sm text-muted">Enter your email and we&apos;ll send you a link to choose a new one.</p>
          <input
            className={`${inputCls} mt-6`}
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          {error && <p className="mt-3 text-sm text-harvest-dark">{error}</p>}
          <Button type="submit" loading={busy} size="lg" className="mt-6 w-full">
            Send reset link
          </Button>
          <p className="mt-5 text-center text-sm text-muted">
            Remembered it?{" "}
            <Link href="/login" className="font-semibold text-forest hover:underline">
              Sign in
            </Link>
          </p>
        </form>
      )}
    </Shell>
  );
}

const noop = () => () => {};
const readToken = () => new URLSearchParams(window.location.search).get("token") || "";

// Step 2: choose a new password (link from the email)
export function ResetPassword() {
  const router = useRouter();
  const { setUser } = useAuth();
  const token = useSyncExternalStore(noop, readToken, () => null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (password !== confirm) return setError("The two passwords don't match");
    setBusy(true);
    try {
      const data = await api("/api/auth/reset", { method: "POST", body: { token, password } });
      setUser(data.user);
      router.push("/profile");
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  if (token === "") {
    return (
      <Shell>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight">This link isn&apos;t complete</h1>
        <p className="mt-2 text-sm text-muted">Open the link from your email again, or request a new one.</p>
        <Button href="/forgot-password" size="lg" className="mt-6 w-full">
          Request a new link
        </Button>
      </Shell>
    );
  }

  return (
    <Shell>
      <form onSubmit={submit}>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight">
          Choose a new <span className="text-harvest">password.</span>
        </h1>
        <p className="mt-1 text-sm text-muted">At least 8 characters.</p>
        <div className="mt-6 space-y-3">
          <PasswordInput
            className={inputCls}
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
          />
          <PasswordInput
            className={inputCls}
            placeholder="Type it again"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            minLength={8}
            autoComplete="new-password"
          />
        </div>
        {error && (
          <p className="mt-3 text-sm text-harvest-dark">
            {error}{" "}
            {error.includes("expired") && (
              <Link href="/forgot-password" className="font-semibold underline">
                Get a new link
              </Link>
            )}
          </p>
        )}
        <Button type="submit" loading={busy} disabled={!token} size="lg" className="mt-6 w-full">
          Save new password
        </Button>
      </form>
    </Shell>
  );
}
