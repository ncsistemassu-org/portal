-- Visitor intelligence: consented device/geo context and chat exchanges.
--
-- Privacy-by-design notes:
--   * visitors.id is the first-party cookie id, only created after consent;
--   * the IP is stored both raw (CAPTURE_IP) and hashed, so it can be dropped
--     without losing the ability to count unique addresses;
--   * the MAC address is NOT stored: browsers cannot read it. `device_hash`
--     is a salted hash of consented device signals and is documented as such.
--   * RLS is on; only the service role writes, staff reads with a JWT claim.

create extension if not exists "pgcrypto";

/* ---------------------------------------------------------------- */
/* Visitors                                                         */
/* ---------------------------------------------------------------- */

create table if not exists public.visitors (
  id uuid primary key,
  first_seen timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  visits integer not null default 1,
  ip text check (ip is null or char_length(ip) <= 45),
  ip_hash text,
  country text check (country is null or char_length(country) <= 80),
  region text check (region is null or char_length(region) <= 120),
  city text check (city is null or char_length(city) <= 120),
  latitude double precision check (latitude is null or (latitude between -90 and 90)),
  longitude double precision check (longitude is null or (longitude between -180 and 180)),
  accuracy_m double precision,
  geo_source text check (geo_source is null or geo_source in ('browser', 'ip', 'manual')),
  timezone text,
  locale text,
  language text,
  user_agent text,
  platform text,
  device_type text check (device_type is null or device_type in ('mobile', 'tablet', 'desktop', 'bot', 'unknown')),
  device_hash text,
  screen text,
  pixel_ratio numeric,
  referrer text,
  landing_path text,
  utm jsonb not null default '{}'::jsonb,
  consent jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

comment on table public.visitors is 'Visitantes identificados por cookie de primeira parte, apenas após consentimento. Escrita via Edge Functions (service role).';
comment on column public.visitors.device_hash is 'Hash de sinais do dispositivo consentidos. NÃO é o endereço MAC — o browser não tem acesso a esse dado.';
comment on column public.visitors.ip is 'IP em claro quando CAPTURE_IP=on. Pode ser anonimizado com UPDATE ... SET ip = NULL mantendo ip_hash.';

create index if not exists visitors_last_seen_idx on public.visitors (last_seen desc);
create index if not exists visitors_country_idx on public.visitors (country, last_seen desc);

alter table public.visitors enable row level security;

drop policy if exists "staff can read visitors" on public.visitors;
create policy "staff can read visitors"
  on public.visitors for select
  to authenticated
  using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'staff');

/* ---------------------------------------------------------------- */
/* Visitor events (page views, chat opened, geo granted…)           */
/* ---------------------------------------------------------------- */

create table if not exists public.visitor_events (
  id uuid primary key default gen_random_uuid(),
  visitor_id uuid references public.visitors (id) on delete cascade,
  session_id uuid,
  name text not null check (char_length(name) between 2 and 60),
  path text check (path is null or char_length(path) <= 300),
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

comment on table public.visitor_events is 'Eventos de navegação consentidos (page_view, chat_open, geo_granted, cta_click).';

create index if not exists visitor_events_created_idx on public.visitor_events (created_at desc);
create index if not exists visitor_events_visitor_idx on public.visitor_events (visitor_id, created_at desc);
create index if not exists visitor_events_name_idx on public.visitor_events (name, created_at desc);

alter table public.visitor_events enable row level security;

drop policy if exists "staff can read visitor events" on public.visitor_events;
create policy "staff can read visitor events"
  on public.visitor_events for select
  to authenticated
  using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'staff');

/* ---------------------------------------------------------------- */
/* Chat enrichment: session context + per-exchange storage          */
/* ---------------------------------------------------------------- */

alter table public.chat_sessions
  add column if not exists visitor_id uuid references public.visitors (id) on delete set null,
  add column if not exists page_path text,
  add column if not exists context jsonb not null default '{}'::jsonb,
  add column if not exists ip text,
  add column if not exists device_type text,
  add column if not exists country text,
  add column if not exists city text;

alter table public.chat_messages
  add column if not exists exchange_id uuid,
  add column if not exists latency_ms integer,
  add column if not exists meta jsonb not null default '{}'::jsonb;

create index if not exists chat_messages_exchange_idx on public.chat_messages (exchange_id);
create index if not exists chat_sessions_visitor_idx on public.chat_sessions (visitor_id);

comment on column public.chat_messages.exchange_id is 'Agrupa a pergunta e a resposta do mesmo turno (A, B, C…).';
comment on column public.chat_messages.latency_ms is 'Tempo entre o envio da pergunta e o primeiro token da resposta.';

/* ---------------------------------------------------------------- */
/* Backoffice view: one line per visitor, ready to sort by recency  */
/* ---------------------------------------------------------------- */

create or replace function public.bump_visitor_visit(p_id uuid)
returns void
language sql
as $$
  update public.visitors
     set visits = visits + 1,
         last_seen = now()
   where id = p_id;
$$;

comment on function public.bump_visitor_visit(uuid) is 'Chamada pela Edge Function quando começa uma sessão nova (cookie ncs_sid).';

create or replace view public.visitor_overview as
select
  v.id,
  v.first_seen,
  v.last_seen,
  v.visits,
  v.country,
  v.city,
  v.device_type,
  v.platform,
  v.landing_path,
  v.referrer,
  v.ip,
  v.latitude,
  v.longitude,
  (select count(*) from public.visitor_events e where e.visitor_id = v.id) as events,
  (select count(*) from public.chat_messages m
     join public.chat_sessions s on s.id = m.session_id
    where s.visitor_id = v.id) as chat_messages,
  (select max(m.created_at) from public.chat_messages m
     join public.chat_sessions s on s.id = m.session_id
    where s.visitor_id = v.id) as last_chat_at
from public.visitors v;

comment on view public.visitor_overview is 'Resumo por visitante para o backoffice.';
