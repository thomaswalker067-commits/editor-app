"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clapperboard, LayoutDashboard, LogOut, Palette, Plus, Settings2 } from "lucide-react";
import { Logo } from "@/components/ui";
import { useStore } from "@/lib/store";

const links = [
  { href: "/app", label: "Reels", icon: LayoutDashboard, exact: true },
  { href: "/app/new", label: "New reel", icon: Plus },
  { href: "/app/brand", label: "Brand profile", icon: Palette },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const { ready, brand, brands, setBrand, requests, isStudio, email, error } = useStore();
  const waiting = requests.filter((r) => r.brand === brand?.slug && (r.status === "storyboard" || r.status === "final")).length;
  const active = (href: string, exact?: boolean) => (exact ? path === href : path.startsWith(href));

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="sticky top-0 z-30 border-b border-line bg-bg/90 backdrop-blur lg:h-dvh lg:border-b-0 lg:border-r">
        <div className="flex h-14 items-center justify-between px-4 lg:h-16 lg:px-5">
          <Link href="/">
            <Logo />
          </Link>
          {isStudio && (
            <Link href="/admin" className="text-xs text-muted hover:text-text lg:hidden">
              Studio
            </Link>
          )}
        </div>

        <nav className="flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:px-3 lg:pb-0">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`flex shrink-0 items-center gap-3 rounded-lg px-3 py-2 text-sm transition ${
                active(l.href, l.exact) ? "bg-surface-2 text-text" : "text-muted hover:bg-surface hover:text-text"
              }`}
            >
              <l.icon className="size-4" />
              {l.label}
              {l.href === "/app" && waiting > 0 && (
                <span className="ml-auto rounded-full bg-accent px-1.5 text-[11px] font-semibold text-bg">{waiting}</span>
              )}
            </Link>
          ))}
        </nav>

        <div className="hidden lg:absolute lg:inset-x-0 lg:bottom-0 lg:block lg:space-y-3 lg:border-t lg:border-line lg:p-4">
          {brands.length > 1 && (
          <label className="block">
            <span className="text-[11px] uppercase tracking-wider text-faint">Brand</span>
            <select
              value={brand?.slug ?? ""}
              onChange={(e) => setBrand(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-line bg-surface px-2.5 py-2 text-sm outline-none focus:border-accent"
            >
              {brands.map((b) => (
                <option key={b.slug} value={b.slug}>
                  {b.name}
                </option>
              ))}
            </select>
          </label>
          )}
          {isStudio && (
            <Link href="/admin" className="flex items-center gap-2 rounded-lg px-1 py-1 text-sm text-muted hover:text-text">
              <Settings2 className="size-4" /> Studio view
            </Link>
          )}
          <form action="/auth/signout" method="post" className="flex items-center justify-between gap-2">
            <span className="truncate text-xs text-faint">{email}</span>
            <button className="flex items-center gap-1.5 text-xs text-muted hover:text-text" aria-label="Sign out">
              <LogOut className="size-3.5" />
            </button>
          </form>
        </div>
      </aside>

      <main className="min-w-0">
        {error && <p className="border-b border-bad/30 bg-bad-soft px-4 py-2.5 text-sm text-bad sm:px-8">{error}</p>}
        {!ready ? (
          <div className="px-4 py-16 text-sm text-muted sm:px-8">Loading your workspace…</div>
        ) : brand ? (
          children
        ) : (
          <div className="px-4 py-16 sm:px-8">
            <Empty title="Your workspace is being set up" body="We'll add your brand profile after your intake call. You'll get an email when it's ready." />
          </div>
        )}
      </main>
    </div>
  );
}

export function PageHead({ title, sub, action }: { title: string; sub?: string; action?: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line px-4 py-6 sm:px-8 lg:py-8">
      <div>
        <h1 className="font-display text-4xl leading-none tracking-tight sm:text-5xl">{title}</h1>
        {sub && <p className="mt-3 text-muted">{sub}</p>}
      </div>
      {action}
    </div>
  );
}

export function Empty({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-line px-6 py-14 text-center">
      <Clapperboard className="size-6 text-faint" />
      <p className="mt-4 font-medium">{title}</p>
      <p className="mt-1 max-w-sm text-sm text-muted">{body}</p>
    </div>
  );
}
