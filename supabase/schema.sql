-- Schema for Supabase project ed-editor (gbbhumdceyimslddsthg), as applied on 13 Nov 2026.
-- Run on a fresh project, then seed.sql.

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text not null,
  is_studio boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.brands (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  handle text not null default '',
  approver text not null default '',
  plan text not null default 'Founding',
  profile jsonb not null default '{}'::jsonb,
  profile_status text not null default 'draft' check (profile_status in ('draft','approved')),
  created_at timestamptz not null default now()
);

create table public.brand_members (
  brand_id uuid not null references public.brands on delete cascade,
  user_id uuid not null references auth.users on delete cascade,
  primary key (brand_id, user_id)
);
create index on public.brand_members (user_id);

create table public.brand_invites (
  email text not null,
  brand_id uuid not null references public.brands on delete cascade,
  created_at timestamptz not null default now(),
  primary key (email, brand_id)
);
create index on public.brand_invites (brand_id);

create table public.studio_emails (email text primary key);
alter table public.studio_emails enable row level security;
-- No policies: only the database owner and service role can read or write it.

create table public.requests (
  id uuid primary key default gen_random_uuid(),
  number bigint generated always as identity (start with 1001) unique,
  brand_id uuid not null references public.brands on delete cascade,
  title text not null,
  brief text not null default '',
  footage text not null default '',
  cta text not null default '',
  formats text[] not null default '{9:16}',
  length text not null default '',
  deadline date,
  status text not null default 'received' check (status in ('received','editing','storyboard','final','changes','delivered')),
  round int not null default 1,
  final_src text,
  final_poster text,
  final_version text,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.requests (brand_id);
create index on public.requests (created_by);

create table public.beats (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.requests on delete cascade,
  round int not null default 1,
  position int not null,
  start_s numeric not null default 0,
  end_s numeric not null default 0,
  kind text not null default 'talking' check (kind in ('hook','talking','list','broll','card','cta')),
  label text not null default '',
  spoken text not null default '',
  why text not null default '',
  thumb text,
  verdict text check (verdict in ('keep','maybe','drop')),
  note text,
  unique (request_id, round, position)
);

create table public.events (
  id bigint generated always as identity primary key,
  request_id uuid not null references public.requests on delete cascade,
  at timestamptz not null default now(),
  who text not null check (who in ('client','ed','studio')),
  text text not null
);
create index on public.events (request_id);

create table public.golden (
  id uuid primary key default gen_random_uuid(),
  brand_id uuid not null references public.brands on delete cascade,
  request_id uuid references public.requests on delete set null,
  date date not null default current_date,
  title text not null,
  words text not null default '',
  set_note text not null default '',
  created_at timestamptz not null default now()
);
create index on public.golden (brand_id);
create index on public.golden (request_id);

-- Helpers used by policies. security definer so they can read membership without recursion.
create function public.is_studio() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select is_studio from public.profiles where id = (select auth.uid())), false)
$$;

create function public.is_member(b uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.brand_members where brand_id = b and user_id = (select auth.uid()))
$$;

create function public.can_see_request(r uuid) returns boolean
language sql stable security definer set search_path = '' as $$
  select public.is_studio() or exists (
    select 1 from public.requests q join public.brand_members m on m.brand_id = q.brand_id
    where q.id = r and m.user_id = (select auth.uid())
  )
$$;

-- New sign-ups get a profile (studio if listed), plus any brands they were invited to.
create function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, email, is_studio)
    values (new.id, lower(new.email), exists (select 1 from public.studio_emails where email = lower(new.email)));
  insert into public.brand_members (brand_id, user_id)
    select brand_id, new.id from public.brand_invites where email = lower(new.email)
    on conflict do nothing;
  delete from public.brand_invites where email = lower(new.email);
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create function public.touch_updated_at() returns trigger
language plpgsql set search_path = '' as $$
begin new.updated_at = now(); return new; end $$;

create trigger requests_touch before update on public.requests
  for each row execute function public.touch_updated_at();

-- Row level security
alter table public.profiles enable row level security;
alter table public.brands enable row level security;
alter table public.brand_members enable row level security;
alter table public.brand_invites enable row level security;
alter table public.requests enable row level security;
alter table public.beats enable row level security;
alter table public.events enable row level security;
alter table public.golden enable row level security;

create policy "own profile or studio" on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_studio()));

create policy "members and studio read brands" on public.brands for select to authenticated
  using ((select public.is_studio()) or public.is_member(id));
create policy "studio writes brands" on public.brands for all to authenticated
  using ((select public.is_studio())) with check ((select public.is_studio()));

create policy "own memberships or studio" on public.brand_members for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_studio()));
create policy "studio writes memberships" on public.brand_members for all to authenticated
  using ((select public.is_studio())) with check ((select public.is_studio()));

create policy "studio manages invites" on public.brand_invites for all to authenticated
  using ((select public.is_studio())) with check ((select public.is_studio()));

create policy "members and studio read requests" on public.requests for select to authenticated
  using ((select public.is_studio()) or public.is_member(brand_id));
create policy "studio writes requests" on public.requests for all to authenticated
  using ((select public.is_studio())) with check ((select public.is_studio()));

create policy "members and studio read beats" on public.beats for select to authenticated
  using (public.can_see_request(request_id));
create policy "studio writes beats" on public.beats for all to authenticated
  using ((select public.is_studio())) with check ((select public.is_studio()));

create policy "members and studio read events" on public.events for select to authenticated
  using (public.can_see_request(request_id));
create policy "studio writes events" on public.events for all to authenticated
  using ((select public.is_studio())) with check ((select public.is_studio()));

create policy "members and studio read golden" on public.golden for select to authenticated
  using ((select public.is_studio()) or public.is_member(brand_id));
create policy "studio writes golden" on public.golden for all to authenticated
  using ((select public.is_studio())) with check ((select public.is_studio()));

-- Client actions. Clients change reels only through these, so a status can't be skipped or forged.

create function public.create_request(
  p_brand uuid, p_title text, p_brief text, p_footage text, p_cta text,
  p_formats text[], p_length text, p_deadline date
) returns uuid
language plpgsql security definer set search_path = '' as $$
declare rid uuid;
begin
  if not (public.is_studio() or public.is_member(p_brand)) then
    raise exception 'not a member of this brand';
  end if;
  if coalesce(trim(p_title), '') = '' or coalesce(trim(p_footage), '') = '' then
    raise exception 'title and footage link are required';
  end if;
  insert into public.requests (brand_id, title, brief, footage, cta, formats, length, deadline, created_by)
    values (p_brand, trim(p_title), coalesce(p_brief, ''), trim(p_footage), coalesce(p_cta, ''),
            coalesce(p_formats, '{9:16}'), coalesce(p_length, ''), p_deadline, auth.uid())
    returning id into rid;
  insert into public.events (request_id, who, text) values (rid, 'client', 'Request sent with footage link.');
  return rid;
end $$;

create function public.set_verdict(p_beat uuid, p_verdict text, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare q public.requests;
begin
  select r.* into q from public.requests r join public.beats b on b.request_id = r.id where b.id = p_beat;
  if q.id is null or not public.can_see_request(q.id) then raise exception 'not found'; end if;
  if q.status <> 'storyboard' then raise exception 'storyboard is not open for review'; end if;
  if p_verdict is not null and p_verdict not in ('keep','maybe','drop') then raise exception 'bad verdict'; end if;
  update public.beats set verdict = p_verdict, note = nullif(trim(coalesce(p_note, '')), '') where id = p_beat;
end $$;

create function public.submit_storyboard(p_request uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare q public.requests; k int; m int; d int; open_beats int;
begin
  select * into q from public.requests where id = p_request;
  if q.id is null or not public.can_see_request(q.id) then raise exception 'not found'; end if;
  if q.status <> 'storyboard' then raise exception 'storyboard is not open for review'; end if;
  select count(*) filter (where verdict = 'keep'), count(*) filter (where verdict = 'maybe'),
         count(*) filter (where verdict = 'drop'), count(*) filter (where verdict is null)
    into k, m, d, open_beats
    from public.beats where request_id = p_request
      and round = (select max(round) from public.beats where request_id = p_request);
  if open_beats > 0 then raise exception 'mark every beat first'; end if;
  update public.requests set status = 'editing' where id = p_request;
  insert into public.events (request_id, who, text)
    values (p_request, 'client', format('Storyboard round %s sent back: %s keep, %s maybe, %s drop.', q.round, k, m, d));
end $$;

create function public.approve_final(p_request uuid) returns void
language plpgsql security definer set search_path = '' as $$
declare q public.requests; notes text;
begin
  select * into q from public.requests where id = p_request;
  if q.id is null or not public.can_see_request(q.id) then raise exception 'not found'; end if;
  if q.status <> 'final' then raise exception 'no final waiting for approval'; end if;
  select string_agg(label || ': ' || note, '; ' order by round, position) into notes
    from public.beats where request_id = p_request and note is not null;
  update public.requests set status = 'delivered' where id = p_request;
  insert into public.events (request_id, who, text) values (p_request, 'client', 'Approved. Saved to the golden set.');
  insert into public.golden (brand_id, request_id, title, words, set_note)
    values (q.brand_id, q.id, q.title || ' · ' || coalesce(q.final_version, 'v1'), 'Approved',
            coalesce('Round notes kept as rules: ' || notes, 'Approved as cut.'));
end $$;

create function public.request_changes(p_request uuid, p_note text) returns void
language plpgsql security definer set search_path = '' as $$
declare q public.requests;
begin
  select * into q from public.requests where id = p_request;
  if q.id is null or not public.can_see_request(q.id) then raise exception 'not found'; end if;
  if q.status <> 'final' then raise exception 'no final waiting for approval'; end if;
  if coalesce(trim(p_note), '') = '' then raise exception 'say what to change'; end if;
  update public.requests set status = 'changes', round = round + 1 where id = p_request;
  insert into public.events (request_id, who, text) values (p_request, 'client', 'Changes requested: ' || trim(p_note));
end $$;

revoke execute on function public.create_request, public.set_verdict, public.submit_storyboard,
  public.approve_final, public.request_changes from public, anon;
grant execute on function public.create_request, public.set_verdict, public.submit_storyboard,
  public.approve_final, public.request_changes to authenticated;
revoke execute on function public.is_studio, public.is_member, public.can_see_request from public, anon;
grant execute on function public.is_studio, public.is_member, public.can_see_request to authenticated;
revoke execute on function public.handle_new_user() from authenticated, anon, public;

-- Media: private bucket, one folder per brand id. Clients read their brand's files; studio writes.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values ('media', 'media', false,
  524288000, array['video/mp4','video/quicktime','image/jpeg','image/png','image/webp']);  -- 500 MB; needs Pro and the project-wide limit raised

create policy "media read" on storage.objects for select to authenticated
  using (bucket_id = 'media' and ((select public.is_studio()) or public.is_member(((storage.foldername(name))[1])::uuid)));
create policy "media studio insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and (select public.is_studio()));
create policy "media studio update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and (select public.is_studio()));
create policy "media studio delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and (select public.is_studio()));
