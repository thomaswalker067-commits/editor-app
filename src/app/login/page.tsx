"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { Mail } from "lucide-react";
import { Button, Logo } from "@/components/ui";
import { site } from "@/lib/site";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  return (
    <div className="relative grid min-h-dvh place-items-center px-4">
      <div className="glow pointer-events-none absolute inset-0" />
      <div className="relative w-full max-w-sm">
        <Link href="/" className="mb-10 block text-center">
          <Logo className="text-4xl" />
        </Link>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}

function LoginForm() {
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(params.get("error") === "link" ? "That link has expired or was already used. Send a new one." : "");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const next = params.get("next") ?? "/app";
    const { error } = await createClient().auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: `${location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    setBusy(false);
    if (error) setError(error.message);
    else setSent(true);
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-6">
      {sent ? (
        <div className="text-center">
          <Mail className="mx-auto size-6 text-accent" />
          <h1 className="mt-4 text-lg font-medium">Check your inbox</h1>
          <p className="mt-2 text-sm text-muted">
            We sent a sign-in link to <span className="text-text">{email}</span>. Open it on this device.
          </p>
          <Button variant="ghost" className="mt-4" onClick={() => setSent(false)}>
            Use a different email
          </Button>
        </div>
      ) : (
        <form onSubmit={submit}>
          <h1 className="text-lg font-medium">Sign in to {site.name}</h1>
          <p className="mt-1 text-sm text-muted">We&apos;ll email you a link. No password.</p>
          <label className="mt-6 block text-sm">
            <span className="text-muted">Work email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@brand.com"
              className="mt-1.5 w-full rounded-lg border border-line bg-bg px-3 py-2.5 outline-none placeholder:text-faint focus:border-accent"
            />
          </label>
          {error && <p className="mt-3 text-sm text-bad">{error}</p>}
          <Button type="submit" disabled={busy} className="mt-5 w-full">
            {busy ? "Sending…" : "Email me a link"}
          </Button>
        </form>
      )}
    </div>
  );
}
