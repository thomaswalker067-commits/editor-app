"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Check, Link2 } from "lucide-react";
import { PageHead } from "@/components/app-shell";
import { Button, Card } from "@/components/ui";
import { useBrand, useStore } from "@/lib/store";

const formatOptions = ["9:16", "1:1", "16:9"];
const lengths = ["Under 15 s", "15–30 s", "30–45 s", "45–60 s", "60–90 s"];

const field = "mt-1.5 w-full rounded-lg border border-line bg-bg px-3 py-2.5 outline-none placeholder:text-faint focus:border-accent";

export default function NewReel() {
  const router = useRouter();
  const { create } = useStore();
  const brand = useBrand();
  const [busy, setBusy] = useState(false);
  const [formats, setFormats] = useState<string[]>(["9:16"]);
  const [form, setForm] = useState({ title: "", brief: "", footage: "", cta: "", length: "30–45 s", deadline: "" });
  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const id = await create({ ...form, formats });
    setBusy(false);
    if (id) router.push(`/app/requests/${id}`);
  }

  return (
    <>
      <PageHead title="New reel" sub={`Cut to the ${brand.name} brand profile.`} />
      <div className="grid gap-8 px-4 py-8 sm:px-8 xl:grid-cols-[1fr_340px]">
        <form onSubmit={submit} className="max-w-2xl space-y-6">
          <label className="block text-sm">
            <span className="text-muted">What&apos;s the reel called?</span>
            <input required value={form.title} onChange={set("title")} placeholder="e.g. Top 5 tools I use every day" className={field} />
          </label>

          <label className="block text-sm">
            <span className="text-muted">Footage link</span>
            <div className="relative">
              <Link2 className="pointer-events-none absolute left-3 top-1/2 mt-[3px] size-4 -translate-y-1/2 text-faint" />
              <input
                required
                value={form.footage}
                onChange={set("footage")}
                placeholder="Google Drive, Dropbox or WeTransfer link"
                className={`${field} pl-9`}
              />
            </div>
            <span className="mt-1.5 block text-xs text-faint">Share the folder with anyone-with-link access. Raw takes are fine; we find the best one.</span>
          </label>

          <label className="block text-sm">
            <span className="text-muted">What&apos;s it about?</span>
            <textarea
              required
              rows={5}
              value={form.brief}
              onChange={set("brief")}
              placeholder="The point of the reel, anything that must be in it, anything to cut, and any numbers or claims (with where they come from)."
              className={field}
            />
          </label>

          <label className="block text-sm">
            <span className="text-muted">Call to action</span>
            <input value={form.cta} onChange={set("cta")} placeholder="e.g. Comment GUIDE for the link" className={field} />
          </label>

          <fieldset className="text-sm">
            <legend className="text-muted">Formats</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {formatOptions.map((f) => {
                const on = formats.includes(f);
                return (
                  <button
                    type="button"
                    key={f}
                    aria-pressed={on}
                    onClick={() => setFormats((x) => (on ? x.filter((y) => y !== f) : [...x, f]))}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 transition ${
                      on ? "border-accent bg-accent-soft text-text" : "border-line text-muted hover:border-line-strong"
                    }`}
                  >
                    {on && <Check className="size-3.5 text-accent" />} {f}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-6 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="text-muted">Length</span>
              <select value={form.length} onChange={set("length")} className={field}>
                {lengths.map((l) => (
                  <option key={l}>{l}</option>
                ))}
              </select>
            </label>
            <label className="block text-sm">
              <span className="text-muted">Needed by</span>
              <input required type="date" value={form.deadline} onChange={set("deadline")} className={field} />
            </label>
          </div>

          <Button type="submit" disabled={!formats.length || busy} className="h-11 px-6">
            {busy ? "Sending…" : "Send to the editor"}
          </Button>
        </form>

        <aside className="space-y-4">
          <Card className="p-5">
            <p className="text-sm font-medium">What happens next</p>
            <ol className="mt-4 space-y-4 text-sm">
              {[
                ["Footage pulled and transcribed", "Every take, word by word."],
                ["Cut to your profile", "Captions, hooks, cards and sound from your rules."],
                ["Storyboard to you", "Mark each beat Keep, Maybe or Drop."],
                ["Final for approval", "Approve it and it joins your golden set."],
              ].map(([t, d], i) => (
                <li key={t} className="flex gap-3">
                  <span className="grid size-6 shrink-0 place-items-center rounded-full border border-line-strong font-mono text-[11px] text-muted">{i + 1}</span>
                  <span>
                    <span className="block">{t}</span>
                    <span className="text-muted">{d}</span>
                  </span>
                </li>
              ))}
            </ol>
          </Card>
          <Card className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">Your profile</p>
              <span className={`text-xs ${brand.profileStatus === "approved" ? "text-ok" : "text-warn"}`}>{brand.profileStatus}</span>
            </div>
            <p className="mt-3 text-sm text-muted">{brand.captions}</p>
            {brand.banned.length > 0 && (
              <p className="mt-3 text-xs text-faint">Never: {brand.banned.join(" · ")}</p>
            )}
          </Card>
        </aside>
      </div>
    </>
  );
}
