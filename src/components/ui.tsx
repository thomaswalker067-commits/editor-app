import Link from "next/link";
import { site } from "@/lib/site";
import { statusMeta, type Status } from "@/lib/data";

type Variant = "primary" | "secondary" | "ghost";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-[#0b0b0c] hover:brightness-110",
  secondary: "border border-line-strong bg-surface-2 text-text hover:border-faint",
  ghost: "text-muted hover:text-text",
};

const base =
  "inline-flex items-center justify-center gap-2 rounded-full px-4 h-10 text-sm font-medium transition disabled:opacity-40 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

export function Button({
  variant = "primary",
  className = "",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

export function ButtonLink({
  href,
  variant = "primary",
  className = "",
  children,
}: {
  href: string;
  variant?: Variant;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Link href={href} className={`${base} ${variants[variant]} ${className}`}>
      {children}
    </Link>
  );
}

export function Logo({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-baseline gap-0.5 font-display text-[28px] leading-none tracking-tight ${className}`}>
      {site.name.toLowerCase()}
      <span className="text-accent">.</span>
    </span>
  );
}

const tones = {
  muted: "bg-surface-2 text-muted border-line",
  info: "bg-info-soft text-info border-transparent",
  accent: "bg-accent-soft text-accent border-transparent",
  warn: "bg-warn-soft text-warn border-transparent",
  ok: "bg-ok-soft text-ok border-transparent",
  bad: "bg-bad-soft text-bad border-transparent",
};

export function Pill({ tone = "muted", children }: { tone?: keyof typeof tones; children: React.ReactNode }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>
      {children}
    </span>
  );
}

export function StatusPill({ status }: { status: Status }) {
  const m = statusMeta[status];
  return (
    <Pill tone={m.tone}>
      <span className="size-1.5 rounded-full bg-current" />
      {m.label}
    </Pill>
  );
}

export function Card({ className = "", children }: { className?: string; children: React.ReactNode }) {
  return <div className={`rounded-2xl border border-line bg-surface ${className}`}>{children}</div>;
}

// A 9:16 frame. Without an image it shows a brand-tinted placeholder.
export function Phone({
  src,
  video,
  poster,
  label,
  className = "",
  children,
}: {
  src?: string;
  video?: string;
  poster?: string;
  label?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className={`relative aspect-[9/16] overflow-hidden rounded-[18px] border border-line-strong bg-surface-2 ${className}`}>
      {video ? (
        <video src={video} poster={poster} autoPlay muted loop playsInline className="absolute inset-0 size-full object-cover" />
      ) : src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={label ?? ""} className="absolute inset-0 size-full object-cover" />
      ) : (
        <div className="absolute inset-0 grain bg-gradient-to-b from-surface-2 to-bg">
          <div className="absolute inset-x-0 bottom-[30%] text-center text-[10px] uppercase tracking-[0.2em] text-faint">{label}</div>
        </div>
      )}
      {children}
    </div>
  );
}
