"use client";

import Link from "next/link";
import { ArrowRight, Plus } from "lucide-react";
import { Empty, PageHead } from "@/components/app-shell";
import { ButtonLink, Phone, StatusPill } from "@/components/ui";
import { fmtDate, pipeline, statusMeta, type ReelRequest } from "@/lib/data";
import { useBrand, useStore } from "@/lib/store";

export default function Dashboard() {
  const { requests } = useStore();
  const brand = useBrand();
  const mine = requests.filter((r) => r.brand === brand.slug);
  const needsYou = mine.filter((r) => r.status === "storyboard" || r.status === "final");
  const counts = pipeline.map((s) => ({ s, n: mine.filter((r) => r.status === s || (s === "editing" && r.status === "changes")).length }));

  return (
    <>
      <PageHead
        title="Reels"
        sub={`${brand.name} · ${needsYou.length ? `${needsYou.length} waiting on you` : "nothing waiting on you"}`}
        action={
          <ButtonLink href="/app/new">
            <Plus className="size-4" /> New reel
          </ButtonLink>
        }
      />

      <div className="space-y-10 px-4 py-8 sm:px-8">
        <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line sm:grid-cols-5">
          {counts.map(({ s, n }) => (
            <div key={s} className="bg-bg p-4">
              <p className="text-xs text-muted">{statusMeta[s].label}</p>
              <p className="mt-2 font-display text-4xl leading-none">{n}</p>
            </div>
          ))}
        </div>

        <section>
          <h2 className="text-sm font-medium uppercase tracking-wider text-faint">Needs you</h2>
          {needsYou.length ? (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {needsYou.map((r) => (
                <NeedsCard key={r.id} r={r} />
              ))}
            </div>
          ) : (
            <div className="mt-4">
              <Empty title="You're all caught up" body="When a storyboard or final is ready for you, it shows up here." />
            </div>
          )}
        </section>

        <section>
          <h2 className="text-sm font-medium uppercase tracking-wider text-faint">All reels</h2>
          {mine.length ? (
            <div className="mt-4 overflow-hidden rounded-2xl border border-line">
              {mine.map((r) => (
                <Link
                  key={r.id}
                  href={`/app/requests/${r.id}`}
                  className="flex items-center gap-4 border-b border-line px-4 py-3.5 transition last:border-b-0 hover:bg-surface"
                >
                  <div className="w-9 shrink-0">
                    <Phone src={r.beats[0]?.thumb} className="rounded-md" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{r.title}</p>
                    <p className="truncate text-sm text-muted">
                      {r.ref} · sent {fmtDate(r.createdAt)} · due {fmtDate(r.deadline)}
                    </p>
                  </div>
                  <StatusPill status={r.status} />
                </Link>
              ))}
            </div>
          ) : (
            <div className="mt-4">
              <Empty title="No reels yet" body="Send your first footage link and the storyboard lands here." />
            </div>
          )}
        </section>
      </div>
    </>
  );
}

function NeedsCard({ r }: { r: ReelRequest }) {
  const thumbs = r.beats.filter((b) => b.thumb).slice(0, 4);
  return (
    <Link href={`/app/requests/${r.id}`} className="group rounded-2xl border border-line bg-surface p-5 transition hover:border-line-strong">
      <div className="flex items-start justify-between gap-3">
        <div>
          <StatusPill status={r.status} />
          <p className="mt-3 text-lg font-medium">{r.title}</p>
          <p className="mt-1 text-sm text-muted">{statusMeta[r.status].hint}</p>
        </div>
        <ArrowRight className="size-5 shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-accent" />
      </div>
      {r.status === "final" && r.final ? (
        <div className="mt-5 w-24">
          <Phone src={r.final.poster} />
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-4 gap-2">
          {(thumbs.length ? thumbs : r.beats.slice(0, 4)).map((b) => (
            <Phone key={b.id} src={b.thumb} label={b.label} className="rounded-lg" />
          ))}
        </div>
      )}
    </Link>
  );
}
