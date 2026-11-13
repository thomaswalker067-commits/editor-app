"use client";

import { AudioLines, Ban, Captions, Clapperboard, Film, ShieldCheck, Type } from "lucide-react";
import { Empty, PageHead } from "@/components/app-shell";
import { Card, Pill } from "@/components/ui";
import { fmtDate } from "@/lib/data";
import { useBrand } from "@/lib/store";

export default function BrandPage() {
  const brand = useBrand();
  const sections = [
    { icon: Captions, title: "Captions", body: brand.captions },
    { icon: Clapperboard, title: "Hooks", body: brand.hooks },
    { icon: Film, title: "Footage & layout", body: brand.footage },
    { icon: AudioLines, title: "Sound", body: brand.sound },
  ];

  return (
    <>
      <PageHead
        title="Brand profile"
        sub={`${brand.name} · ${brand.handle} · approver ${brand.approver}`}
        action={
          <Pill tone={brand.profileStatus === "approved" ? "ok" : "warn"}>
            {brand.profileStatus === "approved" ? "Approved" : "Draft: confirm with us on your next storyboard"}
          </Pill>
        }
      />
      <div className="grid gap-8 px-4 py-8 sm:px-8 xl:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-5">
              <p className="text-sm font-medium">Colours</p>
              {brand.colours.length ? (
                <div className="mt-4 flex flex-wrap gap-3">
                  {brand.colours.map((c) => (
                    <div key={c.hex} className="w-20">
                      <div className="h-14 rounded-lg border border-line" style={{ background: c.hex }} />
                      <p className="mt-2 text-xs">{c.name}</p>
                      <p className="font-mono text-[11px] text-faint">{c.hex}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted">Not set yet. Send your brand guide or website and we&apos;ll add them.</p>
              )}
            </Card>
            <Card className="p-5">
              <p className="flex items-center gap-2 text-sm font-medium">
                <Type className="size-4 text-faint" /> Type
              </p>
              <dl className="mt-4 space-y-3 text-sm">
                {brand.fonts.map((f) => (
                  <div key={f.role}>
                    <dt className="text-xs text-faint">{f.role}</dt>
                    <dd className="mt-0.5">{f.name}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs text-faint">Formats: {brand.formats.join(" · ")}</p>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {sections.map((s) => (
              <Card key={s.title} className="p-5">
                <p className="flex items-center gap-2 text-sm font-medium">
                  <s.icon className="size-4 text-accent" /> {s.title}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-muted">{s.body}</p>
              </Card>
            ))}
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card className="p-5">
              <p className="flex items-center gap-2 text-sm font-medium">
                <ShieldCheck className="size-4 text-ok" /> Your rules
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {brand.rules.map((r) => (
                  <li key={r} className="flex gap-2.5">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-ok" />
                    {r}
                  </li>
                ))}
              </ul>
            </Card>
            <Card className="p-5">
              <p className="flex items-center gap-2 text-sm font-medium">
                <Ban className="size-4 text-bad" /> Never
              </p>
              <ul className="mt-4 space-y-2.5 text-sm">
                {brand.banned.map((r) => (
                  <li key={r} className="flex gap-2.5">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-bad" />
                    {r}
                  </li>
                ))}
              </ul>
            </Card>
          </div>
        </div>

        <aside>
          <Card className="p-5">
            <p className="text-sm font-medium">Golden set</p>
            <p className="mt-1 text-sm text-muted">Reels you approved. Every new edit is checked against these.</p>
            {brand.golden.length ? (
              <ol className="mt-5 space-y-4">
                {brand.golden.map((g) => (
                  <li key={g.title} className="rounded-xl border border-line bg-bg p-4">
                    <p className="text-xs text-faint">{fmtDate(g.date)}</p>
                    <p className="mt-1 font-medium">{g.title}</p>
                    <p className="mt-1 font-display text-xl italic text-accent">&ldquo;{g.words}&rdquo;</p>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted">{g.set}</p>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="mt-5">
                <Empty title="Nothing approved yet" body="Approve your first final and it lands here." />
              </div>
            )}
          </Card>
        </aside>
      </div>
    </>
  );
}
