"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft, UserPlus } from "lucide-react";
import { Button, Logo, StatusPill } from "@/components/ui";
import { fmtDate, statusMeta, type ReelRequest, type Status } from "@/lib/data";
import { useStore } from "@/lib/store";

const columns: { status: Status[]; title: string }[] = [
  { status: ["received"], title: "New" },
  { status: ["editing", "changes"], title: "On the desk" },
  { status: ["storyboard", "final"], title: "With the client" },
  { status: ["delivered"], title: "Delivered" },
];

const field = "rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none placeholder:text-faint focus:border-accent";

export default function Studio() {
  const { ready, requests, brands, error } = useStore();
  const brandName = (slug: string) => brands.find((b) => b.slug === slug)?.name ?? slug;

  return (
    <div className="min-h-dvh">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-4 py-4 sm:px-8">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Logo />
          </Link>
          <span className="rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">Studio</span>
        </div>
        <Link href="/app" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-text">
          <ArrowLeft className="size-4" /> Client view
        </Link>
      </header>

      {error && <p className="border-b border-bad/30 bg-bad-soft px-4 py-2.5 text-sm text-bad sm:px-8">{error}</p>}

      <div className="px-4 py-8 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="font-display text-5xl leading-none">Studio queue</h1>
            <p className="mt-3 text-muted">
              {ready ? `${requests.length} reels across ${brands.length} brands.` : "Loading…"} Storyboards come in from the kit
              with <code className="font-mono text-xs text-text">npm run portal</code>.
            </p>
          </div>
          <Invite />
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {columns.map((c) => {
            const items = requests.filter((r) => c.status.includes(r.status));
            return (
              <section key={c.title} className="rounded-2xl border border-line bg-surface/50 p-3">
                <div className="flex items-center justify-between px-1 pb-3">
                  <h2 className="text-sm font-medium">{c.title}</h2>
                  <span className="font-mono text-xs text-faint">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map((r) => (
                    <StudioCard key={r.id} r={r} brand={brandName(r.brand)} />
                  ))}
                  {!items.length && <p className="px-1 py-6 text-center text-xs text-faint">Empty</p>}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Invite() {
  const { brands, invite } = useStore();
  const [email, setEmail] = useState("");
  const [slug, setSlug] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={async (e) => {
        e.preventDefault();
        setMsg(await invite(email, slug));
        setEmail("");
      }}
    >
      <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="client@brand.com" className={`${field} w-56`} />
      <select required value={slug} onChange={(e) => setSlug(e.target.value)} className={field}>
        <option value="">Brand…</option>
        {brands.map((b) => (
          <option key={b.slug} value={b.slug}>
            {b.name}
          </option>
        ))}
      </select>
      <Button type="submit" variant="secondary" className="h-9">
        <UserPlus className="size-4" /> Give access
      </Button>
      {msg && <p className="w-full text-xs text-muted">{msg}</p>}
    </form>
  );
}

function StudioCard({ r, brand }: { r: ReelRequest; brand: string }) {
  const { setStatus, postFinal, setBrand } = useStore();
  const [uploading, setUploading] = useState(false);
  const [video, setVideo] = useState<File | null>(null);
  const [poster, setPoster] = useState<File | null>(null);
  const canPostFinal = r.status === "editing" || r.status === "changes";

  return (
    <div className="rounded-xl border border-line bg-bg p-3.5">
      <p className="text-xs text-faint">
        {brand} · {r.ref}
      </p>
      <Link href={`/app/requests/${r.id}`} onClick={() => setBrand(r.brand)} className="mt-1 block font-medium hover:text-accent">
        {r.title}
      </Link>
      <div className="mt-3 flex items-center justify-between gap-2">
        <StatusPill status={r.status} />
        <span className="text-xs text-faint">due {fmtDate(r.deadline)}</span>
      </div>

      {r.status === "received" && (
        <Button variant="secondary" className="mt-3 h-8 w-full text-xs" onClick={() => setStatus(r.id, "editing")}>
          Start editing
        </Button>
      )}

      {canPostFinal && (
        <form
          className="mt-3 space-y-2 border-t border-line pt-3"
          onSubmit={async (e) => {
            e.preventDefault();
            if (!video) return;
            setUploading(true);
            await postFinal(r.id, video, poster ?? undefined);
            setUploading(false);
          }}
        >
          <label className="block text-xs text-muted">
            Final video
            <input type="file" accept="video/mp4,video/quicktime" required onChange={(e) => setVideo(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-xs file:mr-2 file:rounded-full file:border-0 file:bg-surface-2 file:px-3 file:py-1 file:text-text" />
          </label>
          <label className="block text-xs text-muted">
            Poster frame (optional)
            <input type="file" accept="image/jpeg,image/png" onChange={(e) => setPoster(e.target.files?.[0] ?? null)} className="mt-1 block w-full text-xs file:mr-2 file:rounded-full file:border-0 file:bg-surface-2 file:px-3 file:py-1 file:text-text" />
          </label>
          <Button type="submit" variant="secondary" disabled={!video || uploading} className="h-8 w-full text-xs">
            {uploading ? "Uploading…" : `Post final v${r.round}`}
          </Button>
        </form>
      )}

      {!canPostFinal && r.status !== "received" && <p className="mt-3 text-xs text-muted">{statusMeta[r.status].hint}</p>}
    </div>
  );
}
