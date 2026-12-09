-- Contact form submissions and chat transcripts.
-- Writes happen only from the Edge Functions (service role), so RLS stays on
-- with no anonymous policies: the anon key cannot read or insert directly.

create extension if not exists "pgcrypto";

/* ---------------------------------------------------------------- */
/* Contact form                                                     */
/* ---------------------------------------------------------------- */

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 2 and 120),
  email text not null check (char_length(email) <= 200),
  phone text check (phone is null or char_length(phone) <= 20),
  company text check (company is null or char_length(company) <= 120),
  message text not null check (char_length(message) between 10 and 2000),
  source text not null default 'website' check (char_length(source) <= 40),
  locale text,
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
  ip_hash text,
  user_agent text,
  created_at timestamptz not null default now()
);

comment on table public.contact_messages is 'Pedidos enviados pelo formulário do site. Escrita apenas via Edge Function (service role).';

create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);
create index if not exists contact_messages_status_idx on public.contact_messages (status, created_at desc);

alter table public.contact_messages enable row level security;

-- Staff can read from the dashboard/table editor when their JWT carries
-- app_metadata.role = 'staff'. Nobody can insert/update from the client.
drop policy if exists "staff can read contact messages" on public.contact_messages;
create policy "staff can read contact messages"
  on public.contact_messages for select
  to authenticated
  using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'staff');

drop policy if exists "staff can update contact messages" on public.contact_messages;
create policy "staff can update contact messages"
  on public.contact_messages for update
  to authenticated
  using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'staff')
  with check (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'staff');

/* ---------------------------------------------------------------- */
/* Chat transcripts                                                 */
/* ---------------------------------------------------------------- */

create table if not exists public.chat_sessions (
  id uuid primary key default gen_random_uuid(),
  ip_hash text,
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create table if not exists public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.chat_sessions (id) on delete cascade,
  role text not null check (role in ('user', 'assistant')),
  content text not null check (char_length(content) between 1 and 8000),
  created_at timestamptz not null default now()
);

comment on table public.chat_messages is 'Transcrições do assistente virtual. Escrita apenas via Edge Function (service role).';

create index if not exists chat_messages_session_idx on public.chat_messages (session_id, created_at);
create index if not exists chat_messages_created_at_idx on public.chat_messages (created_at desc);

alter table public.chat_sessions enable row level security;
alter table public.chat_messages enable row level security;

drop policy if exists "staff can read chat sessions" on public.chat_sessions;
create policy "staff can read chat sessions"
  on public.chat_sessions for select
  to authenticated
  using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'staff');

drop policy if exists "staff can read chat messages" on public.chat_messages;
create policy "staff can read chat messages"
  on public.chat_messages for select
  to authenticated
  using (coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'staff');

/* ---------------------------------------------------------------- */
/* Housekeeping                                                     */
/* ---------------------------------------------------------------- */

-- Keep last_seen_at fresh for the analytics view.
create or replace function public.touch_chat_session()
returns trigger
language plpgsql
as $$
begin
  update public.chat_sessions set last_seen_at = now() where id = new.session_id;
  return new;
end;
$$;

drop trigger if exists chat_messages_touch_session on public.chat_messages;
create trigger chat_messages_touch_session
  after insert on public.chat_messages
  for each row execute function public.touch_chat_session();
