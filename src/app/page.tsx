import Link from "next/link";
import {
  ArrowRight,
  AudioLines,
  BadgeCheck,
  Captions,
  Check,
  FileVideo,
  LayoutGrid,
  MessageSquareText,
  Minus,
  ScanFace,
  ShieldCheck,
  Sparkles,
  Upload,
} from "lucide-react";
import { ButtonLink, Logo, Phone } from "@/components/ui";
import { site } from "@/lib/site";

const nav = [
  { href: "#how", label: "How it works" },
  { href: "#rules", label: "The rules" },
  { href: "#memory", label: "Brand memory" },
  { href: "#pricing", label: "Pricing" },
  { href: "#faq", label: "FAQ" },
];

export default function Home() {
  return (
    <div className="overflow-x-clip">
      <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label={`${site.name} home`}>
            <Logo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-muted md:flex">
            {nav.map((n) => (
              <a key={n.href} href={n.href} className="transition hover:text-text">
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ButtonLink href="/login" variant="ghost" className="hidden sm:inline-flex">
              Sign in
            </ButtonLink>
            <ButtonLink href="/login">Hire {site.name}</ButtonLink>
          </div>
        </div>
      </header>

      <Hero />
      <Marquee />
      <Problem />
      <How />
      <Storyboard />
      <Rules />
      <Memory />
      <Compare />
      <Pricing />
      <Faq />
      <FinalCta />

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-10 text-sm text-faint sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <Logo className="text-text" />
          <p>© 2026 {site.name}. Short-form editing for brands that post every week.</p>
        </div>
      </footer>
    </div>
  );
}

function Hero() {
  return (
    <section className="relative">
      <div className="glow pointer-events-none absolute inset-0" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-14 px-4 pb-20 pt-16 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:pt-24">
        <div>
          <p className="mb-6 inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-xs text-muted">
            <span className="size-1.5 rounded-full bg-accent" />
            Private beta · taking founding brands now
          </p>
          <h1 className="font-display text-[clamp(3rem,7.5vw,6.2rem)] leading-[0.92] tracking-[-0.02em]">
            The editor you <em className="text-accent">always</em> wanted to hire.
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted">
            Send raw footage. {site.name} cuts your reels to your brand&apos;s rules, shows you a storyboard before anything
            renders, and remembers every reel you approve. So the tenth edit needs fewer notes than the first.
          </p>
          <div className="mt-9 flex flex-wrap items-center gap-3">
            <ButtonLink href="/login" className="h-12 px-6 text-base">
              Send your first reel <ArrowRight className="size-4" />
            </ButtonLink>
            <ButtonLink href="#how" variant="secondary" className="h-12 px-6 text-base">
              See how it works
            </ButtonLink>
          </div>
          <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {["Storyboard before every render", "Your rules, written down", "No invented numbers. Ever."].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check className="size-4 text-ok" /> {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative mx-auto w-full max-w-[340px]">
          <Phone video="/demo/hero-loop.mp4" poster="/demo/poster.jpg" className="shadow-[0_40px_120px_-30px_rgba(255,90,31,0.45)]" />
          <div className="absolute -left-6 top-10 hidden w-56 rounded-xl border border-line-strong bg-surface/95 p-3 shadow-2xl backdrop-blur sm:block lg:-left-24">
            <p className="text-[11px] uppercase tracking-wider text-faint">Storyboard · round 1</p>
            <p className="mt-1 text-sm font-medium">8 beats ready to review</p>
            <div className="mt-2.5 flex gap-1.5 text-[11px]">
              <span className="rounded-full bg-ok-soft px-2 py-0.5 text-ok">6 keep</span>
              <span className="rounded-full bg-warn-soft px-2 py-0.5 text-warn">1 maybe</span>
              <span className="rounded-full bg-bad-soft px-2 py-0.5 text-bad">1 drop</span>
            </div>
          </div>
          <div className="absolute -right-4 bottom-5 hidden w-60 rounded-xl border border-line-strong bg-surface/95 p-3 shadow-2xl backdrop-blur sm:block lg:-right-20">
            <p className="flex items-center gap-2 text-sm font-medium">
              <ShieldCheck className="size-4 text-ok" /> Rule checks passed
            </p>
            <p className="mt-1 text-xs text-muted">Captions clear of face · safe area · −14 LUFS · numbers sourced</p>
          </div>
          <p className="mt-4 text-center text-xs text-faint">A real reel cut by {site.name}: &ldquo;Top 5 Claude connectors&rdquo;</p>
        </div>
      </div>
    </section>
  );
}

function Marquee() {
  const items = ["Talking heads", "Ranked lists", "Product demos", "B-roll on the word", "Captions", "Sound mix", "9:16", "1:1", "16:9", "Ad cut-downs", "Podcast clips"];
  const row = [...items, ...items];
  return (
    <div className="border-y border-line bg-surface py-4">
      <div className="flex w-max gap-10 marquee text-sm uppercase tracking-[0.18em] text-faint">
        {row.map((t, i) => (
          <span key={i} className="flex items-center gap-10">
            {t} <span className="text-accent">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function SectionHead({ eyebrow, title, sub }: { eyebrow: string; title: React.ReactNode; sub?: string }) {
  return (
    <div className="max-w-2xl">
      <p className="text-xs uppercase tracking-[0.2em] text-accent">{eyebrow}</p>
      <h2 className="mt-4 font-display text-[clamp(2.3rem,5vw,3.8rem)] leading-[0.98] tracking-[-0.01em]">{title}</h2>
      {sub && <p className="mt-5 text-lg leading-relaxed text-muted">{sub}</p>}
    </div>
  );
}

function Problem() {
  const pains = [
    { title: "Every edit starts from zero", body: "The style you agreed last month lives in someone's head. New editor, new look." },
    { title: "Feedback by WhatsApp thread", body: "Timestamps, voice notes, screenshots. Half of it gets missed." },
    { title: "You see it once it's rendered", body: "By then changes are slow and expensive, so you settle." },
  ];
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <SectionHead eyebrow="The problem" title={<>You&apos;ve hired editors before.</>} sub="Good ones are booked up. The rest need the same notes every week." />
      <div className="mt-12 grid gap-4 md:grid-cols-3">
        {pains.map((p) => (
          <div key={p.title} className="rounded-2xl border border-line bg-surface p-6">
            <Minus className="size-5 text-bad" />
            <h3 className="mt-4 text-lg font-medium">{p.title}</h3>
            <p className="mt-2 text-muted">{p.body}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function How() {
  const steps = [
    { icon: Upload, title: "Send footage", body: "Drop a Drive or Dropbox link, say what the reel is about and the call to action." },
    { icon: Sparkles, title: `${site.name} cuts it`, body: "Transcribed, dead air removed, captions, B-roll and cards built to your brand profile." },
    { icon: LayoutGrid, title: "Review the storyboard", body: "Every beat on one page. Mark Keep, Maybe or Drop and leave a note where it matters." },
    { icon: BadgeCheck, title: "Approve, and it learns", body: "Approved reels join your golden set. Their choices become rules for the next one." },
  ];
  return (
    <section id="how" className="border-t border-line bg-surface/40">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHead eyebrow="How it works" title="Four steps. You only do two of them." />
        <ol className="mt-14 grid gap-px overflow-hidden rounded-2xl border border-line bg-line md:grid-cols-4">
          {steps.map((s, i) => (
            <li key={s.title} className="bg-bg p-6">
              <div className="flex items-center justify-between">
                <s.icon className="size-5 text-accent" />
                <span className="font-mono text-xs text-faint">0{i + 1}</span>
              </div>
              <h3 className="mt-8 text-lg font-medium">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Storyboard() {
  const beats = [
    { t: "0.4", label: "Cold open", v: "keep" },
    { t: "3", label: "Hook label", v: "keep" },
    { t: "12", label: "#1 Higgsfield", v: "keep" },
    { t: "17", label: "Clay site", v: "maybe" },
    { t: "23", label: "Firecrawl site", v: "keep" },
    { t: "36", label: "End card", v: "drop" },
  ] as const;
  const tone = { keep: "bg-ok-soft text-ok", maybe: "bg-warn-soft text-warn", drop: "bg-bad-soft text-bad" };
  return (
    <section className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="grid items-end gap-10 lg:grid-cols-[0.9fr_1.1fr]">
        <SectionHead
          eyebrow="Storyboard review"
          title={<>Fix the edit <em className="text-accent">before</em> it&apos;s an edit.</>}
          sub="Every reel arrives as a storyboard first: each beat, what you say, and why it's there. Changes take minutes instead of a re-render."
        />
        <ul className="grid grid-cols-2 gap-3 text-sm text-muted sm:grid-cols-3">
          {["Beat-by-beat, with your words", "Why each choice was made", "Notes pinned to the moment"].map((t) => (
            <li key={t} className="flex items-start gap-2">
              <Check className="mt-0.5 size-4 shrink-0 text-ok" /> {t}
            </li>
          ))}
        </ul>
      </div>
      <div className="mt-12 grid grid-cols-3 gap-3 sm:grid-cols-6">
        {beats.map((b) => (
          <div key={b.t}>
            <Phone src={`/demo/frames/f-${b.t}.jpg`} label={b.label} />
            <div className="mt-2 flex items-center justify-between gap-2">
              <span className="truncate text-xs text-muted">{b.label}</span>
              <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium capitalize ${tone[b.v]}`}>{b.v}</span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function Rules() {
  const rules = [
    { icon: AudioLines, title: "No dead air", body: "Every join snapped to silence, then the edit is re-transcribed to catch clipped words." },
    { icon: ScanFace, title: "Your face stays clear", body: "Captions and cards are checked frame by frame. They sit behind you or below the chin, never over it." },
    { icon: Captions, title: "Captions that read", body: "No bouncing, no boxes. Your caption style, measured to the pixel and kept in the safe area." },
    { icon: FileVideo, title: "Show the real thing", body: "Name a product and its real logo, site or UI appears on the word. No stock filler." },
    { icon: ShieldCheck, title: "Real receipts only", body: "Every number on screen is checked against a source you gave us. Nothing invented." },
    { icon: MessageSquareText, title: "Voice first", body: "Mixed to −14 LUFS and measured, not guessed. Music only when you hold the licence." },
  ];
  return (
    <section id="rules" className="border-t border-line bg-surface/40">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHead
          eyebrow="The rules"
          title="Rules, not vibes."
          sub="Taste is a set of decisions you can write down and check. Every reel is held to these, plus the ones your brand adds."
        />
        <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {rules.map((r) => (
            <div key={r.title} className="rounded-2xl border border-line bg-bg p-6">
              <r.icon className="size-5 text-accent" />
              <h3 className="mt-5 text-lg font-medium">{r.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">{r.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Memory() {
  return (
    <section id="memory" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        <SectionHead
          eyebrow="Brand memory"
          title="It remembers what you liked."
          sub="Your colours, fonts, caption style, hook style, banned claims and every approved reel live in one brand profile. Say “love this” once and it becomes the baseline."
        />
        <div className="rounded-2xl border border-line bg-surface p-5 font-mono text-[13px] leading-relaxed">
          <div className="mb-4 flex items-center justify-between font-sans">
            <span className="text-sm font-medium">Brand profile · Thomas Walker</span>
            <span className="rounded-full bg-ok-soft px-2 py-0.5 text-xs text-ok">approved</span>
          </div>
          <dl className="space-y-3">
            {[
              ["captions", "one lowercase word · under the chin · never over the mouth"],
              ["hooks", "cold open on first word → label inside 3s"],
              ["sound", "voice first · −14 LUFS · music bed + sparing SFX"],
              ["banned", "invented stats · emojis · graphics over face"],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[84px_1fr] gap-3">
                <dt className="text-faint">{k}</dt>
                <dd className="text-text">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-5 rounded-xl border border-line-strong bg-bg p-4 font-sans">
            <p className="text-xs uppercase tracking-wider text-faint">Golden set · latest</p>
            <p className="mt-1.5 text-sm">Top 5 Claude connectors · v3</p>
            <p className="mt-1 font-display text-2xl italic text-accent">&ldquo;loveeee this&rdquo;</p>
            <p className="mt-1 text-xs text-muted">Set the baseline: tighter pace, hook label, keyword end card.</p>
          </div>
        </div>
      </div>
    </section>
  );
}

function Compare() {
  const rows: [string, string, string, string][] = [
    ["Your style written down", "In their head", "In a brand deck", "Brand profile, updated every round"],
    ["See it before it renders", "Rarely", "Sometimes", "Storyboard on every reel"],
    ["Feedback lives", "WhatsApp", "Email + calls", "On the beat it's about"],
    ["Gets better with each reel", "If they stay", "If the team stays", "Every approval becomes a rule"],
  ];
  return (
    <section className="border-t border-line bg-surface/40">
      <div className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
        <SectionHead eyebrow="Compared" title="Why not just hire someone?" />
        <div className="mt-12 overflow-x-auto rounded-2xl border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="bg-surface text-muted">
              <tr>
                <th className="p-4 font-medium" />
                <th className="p-4 font-medium">Freelancer</th>
                <th className="p-4 font-medium">Agency</th>
                <th className="p-4 font-medium text-text">
                  <Logo className="text-xl" />
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map(([k, a, b, c]) => (
                <tr key={k} className="border-t border-line">
                  <td className="p-4 font-medium">{k}</td>
                  <td className="p-4 text-muted">{a}</td>
                  <td className="p-4 text-muted">{b}</td>
                  <td className="bg-accent-soft/50 p-4 text-text">{c}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}

function Pricing() {
  const included = [
    "Brand profile built from a short intake",
    "Storyboard review on every reel",
    "Revision rounds on every reel",
    "9:16, 1:1 and 16:9 exports",
    "Every approved reel saved to your golden set",
    "A human editor checks every cut before you see it",
  ];
  return (
    <section id="pricing" className="mx-auto max-w-6xl px-4 py-24 sm:px-6">
      <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
        <SectionHead
          eyebrow="Pricing"
          title="Founding brands first."
          sub="We're onboarding a small group of brands by hand while the product is in private beta."
        />
        <div className="rounded-3xl border border-accent/40 bg-surface p-8 shadow-[0_30px_80px_-40px_rgba(255,90,31,0.5)]">
          <div className="flex items-center justify-between">
            <p className="text-lg font-medium">Founding plan</p>
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs text-accent">Limited spots</span>
          </div>
          <p className="mt-4 font-display text-5xl">Monthly reels</p>
          <p className="mt-2 text-sm text-muted">Priced by reels per month, agreed on a short call.</p>
          <ul className="mt-7 space-y-3 text-sm">
            {included.map((t) => (
              <li key={t} className="flex items-start gap-3">
                <Check className="mt-0.5 size-4 shrink-0 text-ok" /> {t}
              </li>
            ))}
          </ul>
          <ButtonLink href="/login" className="mt-8 h-12 w-full text-base">
            Apply for a founding spot <ArrowRight className="size-4" />
          </ButtonLink>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  const qs = [
    { q: "Is it AI or a person?", a: `Both. ${site.name} does the cutting, captions, layout and checks. A human editor reviews every storyboard and final before it reaches you.` },
    { q: "What footage can I send?", a: "Phone or camera talking heads, screen recordings, product shots and existing reels to recut. Send a Drive, Dropbox or WeTransfer link." },
    { q: "Will it look like everyone else's reels?", a: "No. Your brand profile sets the look: your fonts, colours, caption style and the reels you've approved. Nothing from another brand carries over." },
    { q: "What about music?", a: "We use a licensed track you supply, or none. We don't drop in tracks you don't have the rights to." },
    { q: "Who owns the finished reels?", a: "You do. Your footage, your edits, your brand profile." },
  ];
  return (
    <section id="faq" className="border-t border-line bg-surface/40">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-24 sm:px-6 lg:grid-cols-[0.8fr_1.2fr]">
        <SectionHead eyebrow="FAQ" title="Questions, answered." />
        <div className="divide-y divide-line rounded-2xl border border-line bg-bg">
          {qs.map((x) => (
            <details key={x.q} className="group p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-medium">
                {x.q}
                <span className="text-xl leading-none text-faint transition group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-muted">{x.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

function FinalCta() {
  return (
    <section className="relative overflow-hidden">
      <div className="glow pointer-events-none absolute inset-0 rotate-180" />
      <div className="relative mx-auto max-w-4xl px-4 py-28 text-center sm:px-6">
        <h2 className="font-display text-[clamp(2.8rem,7vw,5.5rem)] leading-[0.95]">
          Stop briefing. <em className="text-accent">Start approving.</em>
        </h2>
        <p className="mx-auto mt-6 max-w-xl text-lg text-muted">Start with one reel. You&apos;ll see the storyboard before anything renders.</p>
        <ButtonLink href="/login" className="mt-10 h-12 px-7 text-base">
          Send your first reel <ArrowRight className="size-4" />
        </ButtonLink>
      </div>
    </section>
  );
}
