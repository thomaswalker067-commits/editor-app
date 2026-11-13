"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Check, Download, Loader2, MessageSquare, Sparkles, X } from "lucide-react";
import { Empty } from "@/components/app-shell";
import { Button, ButtonLink, Card, Phone, StatusPill } from "@/components/ui";
import { fmtDate, fmtTime, pipeline, statusMeta, type Beat, type ReelRequest, type Verdict } from "@/lib/data";
import { useStore } from "@/lib/store";

export default function RequestPage() {
  const { id } = useParams<{ id: string }>();
  const { requests } = useStore();
  const r = requests.find((x) => x.id === id);

  if (!r) {
    return (
      <div className="px-4 py-16 sm:px-8">
        <Empty title="Reel not found" body="It may have been removed, or the link is wrong." />
      </div>
    );
  }

  return (
    <div className="pb-28">
      <div className="border-b border-line px-4 py-6 sm:px-8">
        <Link href="/app" className="inline-flex items-center gap-1.5 text-sm text-muted hover:text-text">
          <ArrowLeft className="size-4" /> Reels
        </Link>
        <div className="mt-4 flex flex-wrap items-center gap-3">
          <h1 className="font-display text-4xl leading-none tracking-tight sm:text-5xl">{r.title}</h1>
          <StatusPill status={r.status} />
        </div>
        <p className="mt-3 text-sm text-muted">
          {r.ref} · round {r.round} · due {fmtDate(r.deadline)}
        </p>
        <Stepper r={r} />
      </div>

      <div className="grid gap-8 px-4 py-8 sm:px-8 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0">
          {r.status === "storyboard" && <StoryboardReview r={r} />}
          {r.status === "final" && <FinalReview r={r} />}
          {r.status === "delivered" && <Delivered r={r} />}
          {(r.status === "received" || r.status === "editing" || r.status === "changes") && <InProgress r={r} />}
        </div>
        <Sidebar r={r} />
      </div>
    </div>
  );
}

function Stepper({ r }: { r: ReelRequest }) {
  const current = pipeline.indexOf(r.status === "changes" ? "editing" : r.status);
  return (
    <ol className="mt-6 flex gap-1.5 overflow-x-auto">
      {pipeline.map((s, i) => (
        <li key={s} className="min-w-[96px] flex-1">
          <div className={`h-1 rounded-full ${i < current ? "bg-ok" : i === current ? "bg-accent" : "bg-line"}`} />
          <p className={`mt-2 text-xs ${i === current ? "text-text" : "text-faint"}`}>{statusMeta[s].label}</p>
        </li>
      ))}
    </ol>
  );
}

const verdicts: { v: Verdict; label: string; on: string }[] = [
  { v: "keep", label: "Keep", on: "bg-ok text-bg border-ok" },
  { v: "maybe", label: "Maybe", on: "bg-warn text-bg border-warn" },
  { v: "drop", label: "Drop", on: "bg-bad text-bg border-bad" },
];

function StoryboardReview({ r }: { r: ReelRequest }) {
  const { submitStoryboard } = useStore();
  const done = r.beats.filter((b) => b.verdict).length;
  const n = (v: Verdict) => r.beats.filter((b) => b.verdict === v).length;

  if (!r.beats.length) {
    return <Empty title="Storyboard is being uploaded" body="The beats for this round will appear here in a moment." />;
  }

  return (
    <>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-medium">Storyboard · round {r.round}</h2>
          <p className="text-sm text-muted">Mark every beat. Add a note on anything you want changed.</p>
        </div>
        <p className="font-mono text-sm text-muted">
          {done}/{r.beats.length} marked
        </p>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-3">
        {r.beats.map((b, i) => (
          <BeatCard key={b.id} r={r} b={b} i={i} />
        ))}
      </div>

      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-bg/90 backdrop-blur lg:left-[248px]">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-8">
          <div className="flex gap-2 text-xs">
            <span className="rounded-full bg-ok-soft px-2.5 py-1 text-ok">{n("keep")} keep</span>
            <span className="rounded-full bg-warn-soft px-2.5 py-1 text-warn">{n("maybe")} maybe</span>
            <span className="rounded-full bg-bad-soft px-2.5 py-1 text-bad">{n("drop")} drop</span>
          </div>
          <Button disabled={done < r.beats.length} onClick={() => submitStoryboard(r.id)}>
            Send notes to the editor
          </Button>
        </div>
      </div>
    </>
  );
}

function BeatCard({ r, b, i }: { r: ReelRequest; b: Beat; i: number }) {
  const { setVerdict } = useStore();
  const [noteOpen, setNoteOpen] = useState(Boolean(b.note));
  return (
    <Card className="overflow-hidden">
      <div className="flex gap-4 p-4">
        <div className="w-24 shrink-0">
          <Phone src={b.thumb} label={b.label} className="rounded-xl" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[11px] text-faint">
            {String(i + 1).padStart(2, "0")} · {fmtTime(b.start)}–{fmtTime(b.end)} · {b.kind}
          </p>
          <p className="mt-1.5 font-medium">{b.label}</p>
          <p className="mt-1.5 font-display text-lg italic leading-snug text-text/90">&ldquo;{b.spoken}&rdquo;</p>
          <p className="mt-2 text-xs leading-relaxed text-muted">{b.why}</p>
        </div>
      </div>
      <div className="border-t border-line p-3">
        <div className="flex items-center gap-1.5">
          {verdicts.map((x) => (
            <button
              key={x.v}
              aria-pressed={b.verdict === x.v}
              onClick={() => setVerdict(r.id, b.id, b.verdict === x.v ? undefined : x.v)}
              className={`h-8 flex-1 rounded-full border text-xs font-medium transition ${
                b.verdict === x.v ? x.on : "border-line text-muted hover:border-line-strong hover:text-text"
              }`}
            >
              {x.label}
            </button>
          ))}
          <button
            aria-label="Add note"
            onClick={() => setNoteOpen((o) => !o)}
            className={`grid size-8 shrink-0 place-items-center rounded-full border transition ${
              noteOpen || b.note ? "border-accent text-accent" : "border-line text-muted hover:text-text"
            }`}
          >
            <MessageSquare className="size-3.5" />
          </button>
        </div>
        {noteOpen && (
          <textarea
            rows={2}
            defaultValue={b.note}
            onBlur={(e) => setVerdict(r.id, b.id, b.verdict, e.target.value)}
            placeholder="What should change here?"
            className="mt-3 w-full rounded-lg border border-line bg-bg px-3 py-2 text-sm outline-none placeholder:text-faint focus:border-accent"
          />
        )}
      </div>
    </Card>
  );
}

function FinalReview({ r }: { r: ReelRequest }) {
  const { approve, requestChanges } = useStore();
  const [changes, setChanges] = useState(false);
  const [note, setNote] = useState("");
  if (!r.final) return null;
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,360px)_1fr]">
      <video src={r.final.src} poster={r.final.poster} controls playsInline className="mx-auto aspect-[9/16] h-[min(78dvh,640px)] max-w-full rounded-2xl border border-line-strong bg-black lg:mx-0" />
      <div>
        <h2 className="text-lg font-medium">Final cut · {r.final.version}</h2>
        <p className="mt-1 text-sm text-muted">Watch it with sound on, on your phone if you can. Approve it, or say what to change.</p>
        <ul className="mt-6 space-y-2.5 text-sm">
          {["Captions clear of the face on every frame", "Nothing important outside the safe area", "Voice measured at −14 LUFS", "Every number checked against your sources"].map((t) => (
            <li key={t} className="flex items-center gap-2.5">
              <Check className="size-4 text-ok" /> {t}
            </li>
          ))}
        </ul>
        {changes ? (
          <div className="mt-8">
            <textarea
              autoFocus
              rows={4}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="e.g. At 0:12 hold the logo longer. Swap the end card for a follow CTA."
              className="w-full rounded-lg border border-line bg-bg px-3 py-2.5 text-sm outline-none placeholder:text-faint focus:border-accent"
            />
            <div className="mt-3 flex gap-2">
              <Button disabled={!note.trim()} onClick={() => requestChanges(r.id, note.trim())}>
                Send changes
              </Button>
              <Button variant="ghost" onClick={() => setChanges(false)}>
                Cancel
              </Button>
            </div>
          </div>
        ) : (
          <div className="mt-8 flex flex-wrap gap-2">
            <Button className="h-11 px-6" onClick={() => approve(r.id)}>
              <Check className="size-4" /> Approve
            </Button>
            <Button variant="secondary" className="h-11 px-6" onClick={() => setChanges(true)}>
              <X className="size-4" /> Request changes
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

function Delivered({ r }: { r: ReelRequest }) {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,360px)_1fr]">
      {r.final ? (
        <video src={r.final.src} poster={r.final.poster} controls playsInline className="mx-auto aspect-[9/16] h-[min(78dvh,640px)] max-w-full rounded-2xl border border-line-strong bg-black lg:mx-0" />
      ) : (
        <Phone label="Delivered" />
      )}
      <div>
        <h2 className="text-lg font-medium">Approved and delivered</h2>
        <p className="mt-1 text-sm text-muted">This reel is in your golden set. Its choices now shape every new edit.</p>
        <div className="mt-6 flex flex-wrap gap-2">
          {r.final && (
            <a href={r.final.src.includes("/object/sign/") ? `${r.final.src}&download=` : r.final.src} download className="inline-flex h-10 items-center gap-2 rounded-full bg-accent px-4 text-sm font-medium text-bg hover:brightness-110">
              <Download className="size-4" /> Download {r.formats.join(", ")}
            </a>
          )}
          <ButtonLink href="/app/brand" variant="secondary">
            See golden set
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

function InProgress({ r }: { r: ReelRequest }) {
  const m = statusMeta[r.status];
  return (
    <Card className="p-8">
      <div className="flex items-center gap-3">
        {r.status === "received" ? <Sparkles className="size-5 text-accent" /> : <Loader2 className="size-5 animate-spin text-info" />}
        <h2 className="text-lg font-medium">{m.label}</h2>
      </div>
      <p className="mt-2 text-muted">{m.hint} It shows up under Needs you when there&apos;s something to review.</p>
      <div className="mt-8 rounded-xl border border-line bg-bg p-5">
        <p className="text-xs uppercase tracking-wider text-faint">Your brief</p>
        <p className="mt-2 leading-relaxed">{r.brief}</p>
      </div>
    </Card>
  );
}

function Sidebar({ r }: { r: ReelRequest }) {
  const rows: [string, string][] = [
    ["Footage", r.footage],
    ["Call to action", r.cta || "None"],
    ["Formats", r.formats.join(" · ")],
    ["Length", r.length],
    ["Needed by", fmtDate(r.deadline)],
  ];
  const who = { client: "You", ed: "Ed", studio: "Editor" };
  return (
    <aside className="space-y-4">
      <Card className="p-5">
        <p className="text-sm font-medium">Brief</p>
        <dl className="mt-4 space-y-3 text-sm">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs text-faint">{k}</dt>
              <dd className="mt-0.5 break-words">{v}</dd>
            </div>
          ))}
        </dl>
      </Card>
      <Card className="p-5">
        <p className="text-sm font-medium">Activity</p>
        <ol className="mt-4 space-y-4 border-l border-line pl-4 text-sm">
          {[...r.history].reverse().map((h, i) => (
            <li key={i} className="relative">
              <span className={`absolute -left-[21px] top-1.5 size-2 rounded-full ${h.who === "client" ? "bg-text" : "bg-accent"}`} />
              <p>{h.text}</p>
              <p className="mt-0.5 text-xs text-faint">
                {who[h.who]} · {fmtDate(h.at)}
              </p>
            </li>
          ))}
        </ol>
      </Card>
    </aside>
  );
}
