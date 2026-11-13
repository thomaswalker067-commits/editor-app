"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "./supabase/client";
import type { Approved, Beat, Brand, ReelRequest, Status, Verdict } from "./data";

// Everything the workspace shows comes from Supabase; row level security decides what each user can see.
const BRAND_KEY = "ed-brand";
const MEDIA = "media";

type NewRequest = Pick<ReelRequest, "title" | "brief" | "footage" | "cta" | "formats" | "length" | "deadline">;

interface Store {
  ready: boolean;
  email: string;
  isStudio: boolean;
  brands: Brand[];
  brand: Brand | null;
  requests: ReelRequest[];
  error: string;
  setBrand: (slug: string) => void;
  reload: () => Promise<void>;
  create: (r: NewRequest) => Promise<string | null>;
  setVerdict: (id: string, beatId: string, verdict: Verdict | undefined, note?: string) => Promise<void>;
  submitStoryboard: (id: string) => Promise<void>;
  approve: (id: string) => Promise<void>;
  requestChanges: (id: string, note: string) => Promise<void>;
  setStatus: (id: string, status: Status) => Promise<void>;
  postFinal: (id: string, video: File, poster?: File) => Promise<void>;
  invite: (email: string, brandSlug: string) => Promise<string>;
}

const Ctx = createContext<Store | null>(null);

// Values starting with "/" or "http" are used as-is; anything else is a path in the private media bucket.
const isStoragePath = (v?: string | null): v is string => Boolean(v) && !v!.startsWith("/") && !v!.startsWith("http");

/* eslint-disable @typescript-eslint/no-explicit-any */
function toBrand(row: any, golden: any[]): Brand {
  const p = row.profile ?? {};
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    handle: row.handle,
    approver: row.approver,
    plan: row.plan,
    colours: p.colours ?? [],
    fonts: p.fonts ?? [],
    captions: p.captions ?? "",
    hooks: p.hooks ?? "",
    footage: p.footage ?? "",
    sound: p.sound ?? "",
    rules: p.rules ?? [],
    banned: p.banned ?? [],
    formats: p.formats ?? [],
    profileStatus: row.profile_status,
    golden: golden
      .filter((g) => g.brand_id === row.id)
      .map((g): Approved => ({ date: g.date, title: g.title, words: g.words, set: g.set_note })),
  };
}

function toRequest(row: any, slugById: Map<string, string>, signed: Map<string, string>): ReelRequest {
  const media = (v?: string | null) => (v ? (isStoragePath(v) ? signed.get(v) : v) : undefined);
  const beats: any[] = row.beats ?? [];
  const latest = Math.max(0, ...beats.map((b) => b.round));
  return {
    id: row.id,
    ref: `R-${row.number}`,
    brand: slugById.get(row.brand_id) ?? "",
    title: row.title,
    brief: row.brief,
    footage: row.footage,
    cta: row.cta,
    formats: row.formats ?? [],
    length: row.length,
    deadline: row.deadline,
    status: row.status,
    round: row.round,
    createdAt: row.created_at,
    beats: beats
      .filter((b) => b.round === latest)
      .sort((a, b) => a.position - b.position)
      .map(
        (b): Beat => ({
          id: b.id,
          start: Number(b.start_s),
          end: Number(b.end_s),
          kind: b.kind,
          label: b.label,
          spoken: b.spoken,
          why: b.why,
          thumb: media(b.thumb),
          verdict: b.verdict ?? undefined,
          note: b.note ?? undefined,
        }),
      ),
    final: row.final_src
      ? { src: media(row.final_src) ?? "", poster: media(row.final_poster) ?? "", version: row.final_version ?? "v1" }
      : undefined,
    history: (row.events ?? [])
      .sort((a: any, b: any) => a.id - b.id)
      .map((e: any) => ({ at: e.at, who: e.who, text: e.text })),
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const supabase = useMemo(() => createClient(), []);
  const [ready, setReady] = useState(false);
  const [email, setEmail] = useState("");
  const [isStudio, setIsStudio] = useState(false);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [requests, setRequests] = useState<ReelRequest[]>([]);
  const [brandSlug, setBrandSlug] = useState("");
  const [error, setError] = useState("");

  const reload = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    const [profile, brandRows, goldenRows, requestRows] = await Promise.all([
      supabase.from("profiles").select("email, is_studio").eq("id", auth.user.id).single(),
      supabase.from("brands").select("*").order("created_at"),
      supabase.from("golden").select("*").order("date", { ascending: false }),
      supabase.from("requests").select("*, beats(*), events(*)").order("created_at", { ascending: false }),
    ]);
    const failed = [profile, brandRows, goldenRows, requestRows].find((r) => r.error);
    if (failed?.error) {
      setError(failed.error.message);
      return;
    }

    const paths = new Set<string>();
    for (const r of requestRows.data ?? []) {
      for (const v of [r.final_src, r.final_poster, ...(r.beats ?? []).map((b: { thumb: string | null }) => b.thumb)]) {
        if (isStoragePath(v)) paths.add(v);
      }
    }
    const signed = new Map<string, string>();
    if (paths.size) {
      const { data } = await supabase.storage.from(MEDIA).createSignedUrls([...paths], 60 * 60);
      for (const s of data ?? []) if (s.path && s.signedUrl) signed.set(s.path, s.signedUrl);
    }

    const nextBrands = (brandRows.data ?? []).map((b) => toBrand(b, goldenRows.data ?? []));
    const slugById = new Map(nextBrands.map((b) => [b.id, b.slug]));
    setEmail(profile.data?.email ?? auth.user.email ?? "");
    setIsStudio(Boolean(profile.data?.is_studio));
    setBrands(nextBrands);
    setRequests((requestRows.data ?? []).map((r) => toRequest(r, slugById, signed)));
    setError("");
    setBrandSlug((current) => {
      if (current && nextBrands.some((b) => b.slug === current)) return current;
      let saved = "";
      try {
        saved = localStorage.getItem(BRAND_KEY) ?? "";
      } catch {}
      return nextBrands.find((b) => b.slug === saved)?.slug ?? nextBrands[0]?.slug ?? "";
    });
  }, [supabase]);

  useEffect(() => {
    reload().finally(() => setReady(true));
  }, [reload]);

  const run = useCallback(
    async (p: PromiseLike<{ error: { message: string } | null }>) => {
      const { error } = await p;
      if (error) setError(error.message);
      await reload();
    },
    [reload],
  );

  const store = useMemo<Store>(() => {
    const brand = brands.find((b) => b.slug === brandSlug) ?? null;
    const event = (id: string, text: string) => supabase.from("events").insert({ request_id: id, who: "studio", text });
    return {
      ready,
      email,
      isStudio,
      brands,
      brand,
      requests,
      error,
      reload,
      setBrand: (slug) => {
        setBrandSlug(slug);
        try {
          localStorage.setItem(BRAND_KEY, slug);
        } catch {}
      },
      create: async (r) => {
        if (!brand) return null;
        const { data, error } = await supabase.rpc("create_request", {
          p_brand: brand.id,
          p_title: r.title,
          p_brief: r.brief,
          p_footage: r.footage,
          p_cta: r.cta,
          p_formats: r.formats,
          p_length: r.length,
          p_deadline: r.deadline || null,
        });
        if (error) {
          setError(error.message);
          return null;
        }
        await reload();
        return data as string;
      },
      setVerdict: async (id, beatId, verdict, note) => {
        const beat = requests.find((r) => r.id === id)?.beats.find((b) => b.id === beatId);
        const nextNote = note ?? beat?.note ?? null;
        // Show the mark straight away; the server call confirms it.
        setRequests((rs) =>
          rs.map((r) =>
            r.id === id ? { ...r, beats: r.beats.map((b) => (b.id === beatId ? { ...b, verdict, note: nextNote ?? undefined } : b)) } : r,
          ),
        );
        const { error } = await supabase.rpc("set_verdict", { p_beat: beatId, p_verdict: verdict ?? null, p_note: nextNote });
        if (error) {
          setError(error.message);
          await reload();
        }
      },
      submitStoryboard: (id) => run(supabase.rpc("submit_storyboard", { p_request: id })),
      approve: (id) => run(supabase.rpc("approve_final", { p_request: id })),
      requestChanges: (id, note) => run(supabase.rpc("request_changes", { p_request: id, p_note: note })),
      setStatus: async (id, status) => {
        const { error } = await supabase.from("requests").update({ status }).eq("id", id);
        if (error) return setError(error.message);
        await run(event(id, status === "editing" ? "Editing started." : `Status set to ${status}.`));
      },
      postFinal: async (id, video, poster) => {
        const r = requests.find((x) => x.id === id);
        const b = brands.find((x) => x.slug === r?.brand);
        if (!r || !b) return;
        const version = `v${r.round}`;
        const base = `${b.id}/${r.id}/final-${version}-${Date.now()}`;
        const up = await supabase.storage.from(MEDIA).upload(`${base}.mp4`, video, { contentType: video.type || "video/mp4" });
        if (up.error) return setError(up.error.message);
        let posterPath: string | null = null;
        if (poster) {
          const pp = await supabase.storage.from(MEDIA).upload(`${base}-poster.jpg`, poster, { contentType: poster.type || "image/jpeg" });
          if (pp.error) return setError(pp.error.message);
          posterPath = pp.data.path;
        }
        const { error } = await supabase
          .from("requests")
          .update({ status: "final", final_src: up.data.path, final_poster: posterPath, final_version: version })
          .eq("id", id);
        if (error) return setError(error.message);
        await run(event(id, `Final ${version} posted for approval.`));
      },
      invite: async (rawEmail, brandSlug) => {
        const address = rawEmail.trim().toLowerCase();
        const b = brands.find((x) => x.slug === brandSlug);
        if (!address || !b) return "Pick a brand and an email.";
        // Existing users get access now; new ones get it the first time they sign in.
        const { data: existing } = await supabase.from("profiles").select("id").eq("email", address).maybeSingle();
        const { error } = existing
          ? await supabase.from("brand_members").upsert({ brand_id: b.id, user_id: existing.id })
          : await supabase.from("brand_invites").upsert({ email: address, brand_id: b.id });
        if (error) return error.message;
        return existing
          ? `${address} can now see ${b.name}.`
          : `${address} will see ${b.name} after they sign in at /login.`;
      },
    };
  }, [ready, email, isStudio, brands, brandSlug, requests, error, reload, run, supabase]);

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}

// Pages inside AppShell only render once a brand is selected.
export function useBrand() {
  const { brand } = useStore();
  if (!brand) throw new Error("useBrand before a brand is selected");
  return brand;
}
