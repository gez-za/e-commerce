-- ============================================================
-- NGOÀ FOOTWEAR — contact messages (admin-only)
-- ============================================================

create table public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 2 and 80),
  email text check (email is null or email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  phone text,
  message text not null check (char_length(message) between 10 and 1500),
  handled boolean not null default false,
  created_at timestamptz not null default now()
);

create index contact_created_idx on public.contact_messages (created_at desc);

alter table public.contact_messages enable row level security;

-- reads for the admin only; inserts happen through the service role only
create policy "contact_admin_read"
  on public.contact_messages for select
  using (public.is_admin());

create policy "contact_admin_update"
  on public.contact_messages for update
  using (public.is_admin())
  with check (public.is_admin());
