export type Status = "received" | "editing" | "storyboard" | "final" | "changes" | "delivered";
export type Verdict = "keep" | "maybe" | "drop";
export type BeatKind = "hook" | "talking" | "list" | "broll" | "card" | "cta";

export interface Beat {
  id: string;
  start: number;
  end: number;
  kind: BeatKind;
  label: string;
  spoken: string;
  why: string;
  thumb?: string;
  verdict?: Verdict;
  note?: string;
}

export interface HistoryItem {
  at: string;
  who: "client" | "ed" | "studio";
  text: string;
}

export interface ReelRequest {
  id: string;
  ref: string;
  brand: string;
  title: string;
  brief: string;
  footage: string;
  cta: string;
  formats: string[];
  length: string;
  deadline: string | null;
  status: Status;
  round: number;
  createdAt: string;
  beats: Beat[];
  final?: { src: string; poster: string; version: string };
  history: HistoryItem[];
}

export interface Approved {
  date: string;
  title: string;
  words: string;
  set: string;
}

export interface Brand {
  id: string;
  slug: string;
  name: string;
  handle: string;
  approver: string;
  plan: string;
  colours: { name: string; hex: string }[];
  fonts: { role: string; name: string }[];
  captions: string;
  hooks: string;
  footage: string;
  sound: string;
  rules: string[];
  banned: string[];
  formats: string[];
  golden: Approved[];
  profileStatus: "approved" | "draft";
}

export const statusMeta: Record<Status, { label: string; tone: "info" | "warn" | "accent" | "ok" | "bad" | "muted"; hint: string }> = {
  received: { label: "Received", tone: "muted", hint: "Footage is in. Editing starts next." },
  editing: { label: "Editing", tone: "info", hint: "Ed is cutting to your rules." },
  storyboard: { label: "Storyboard ready", tone: "accent", hint: "Mark each beat Keep, Maybe or Drop." },
  final: { label: "Final ready", tone: "warn", hint: "Watch the cut and approve it." },
  changes: { label: "Changes requested", tone: "bad", hint: "Your notes are with the editor." },
  delivered: { label: "Delivered", tone: "ok", hint: "Approved and saved to your golden set." },
};

export const pipeline: Status[] = ["received", "editing", "storyboard", "final", "delivered"];

export function fmtTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = Math.floor(s % 60);
  return `${m}:${String(sec).padStart(2, "0")}`;
}

export function fmtDate(iso: string | null) {
  if (!iso) return "no date";
  return new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}
