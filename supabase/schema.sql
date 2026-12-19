-- Crystal People (Lite) — Supabase Postgres Schema

create table if not exists public.employees (
  id text primary key,
  name text not null,
  role text not null check (role in ('manager', 'employee')),
  title text not null,
  department text not null,
  manager_id text references public.employees(id)
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  employee_id text not null references public.employees(id) on delete cascade,
  manager_id text not null references public.employees(id),
  review_month text not null check (review_month ~ '^\d{4}-\d{2}$'),
  output_quality int not null check (output_quality between 1 and 5),
  attendance int not null check (attendance between 1 and 5),
  teamwork int not null check (teamwork between 1 and 5),
  comment text not null,
  created_at timestamptz not null default now(),
  unique (employee_id, review_month)
);

create index if not exists idx_reviews_employee_month
  on public.reviews (employee_id, review_month desc);

-- Prototype RLS policies (uses simple hardcoded role switcher per assignment brief)
alter table public.employees enable row level security;
alter table public.reviews enable row level security;

drop policy if exists "Allow read employees" on public.employees;
create policy "Allow read employees" on public.employees
  for select using (true);

drop policy if exists "Allow read reviews" on public.reviews;
create policy "Allow read reviews" on public.reviews
  for select using (true);

drop policy if exists "Allow insert reviews" on public.reviews;
create policy "Allow insert reviews" on public.reviews
  for insert with check (true);

drop policy if exists "Allow update reviews" on public.reviews;
create policy "Allow update reviews" on public.reviews
  for update using (true) with check (true);

grant usage on schema public to anon, authenticated;
grant select on public.employees to anon, authenticated;
grant select, insert, update on public.reviews to anon, authenticated;
