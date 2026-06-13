-- =====================================================
-- MAPLY / SUPABASE SCHEMA
-- =====================================================
-- Este arquivo cria tabelas, índices, RLS, triggers e buckets
-- para suportar a integração completa com Supabase.

create extension if not exists "pgcrypto";

-- =====================================================
-- HELPERS
-- =====================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() ->> 'role') = 'service_role', false);
$$;

create or replace function public.profile_role(_uid uuid)
returns text
language sql
stable
as $$
  select role from public.profiles where id = _uid;
$$;

-- =====================================================
-- TABLES
-- =====================================================

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text unique,
  phone text,
  avatar_url text,
  city text,
  state text,
  bio text,
  role text not null default 'cliente' check (role in ('cliente','prestador')),
  is_provider boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  label text not null,
  icon text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.provider_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles(id) on delete cascade,
  business_name text not null,
  category_main text,
  description text,
  location_text text,
  latitude numeric(10, 7),
  longitude numeric(10, 7),
  min_price numeric(10, 2),
  max_price numeric(10, 2),
  average_rating numeric(3,2) not null default 0,
  reviews_count int not null default 0,
  is_online boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  provider_id uuid not null references public.provider_profiles(id) on delete cascade,
  category_id uuid references public.categories(id) on delete set null,
  name text not null,
  description text,
  duration_minutes int,
  price numeric(10, 2),
  price_label text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.appointments (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  provider_id uuid not null references public.provider_profiles(id) on delete cascade,
  service_id uuid references public.services(id) on delete set null,
  scheduled_at timestamptz not null,
  duration_minutes int,
  total_price numeric(10,2),
  status text not null default 'pendente' check (status in ('pendente', 'confirmado', 'cancelado', 'concluido')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_key text not null,
  sender_id uuid not null references public.profiles(id) on delete cascade,
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.quote_requests (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.profiles(id) on delete cascade,
  provider_id uuid not null references public.provider_profiles(id) on delete cascade,
  service_title text not null,
  details text,
  preferred_channel text check (preferred_channel in ('chat','whatsapp')),
  estimated_budget text,
  status text not null default 'pendente' check (status in ('pendente','respondido','cancelado')),
  response_text text,
  response_value numeric(10,2),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  appointment_id uuid references public.appointments(id) on delete set null,
  client_id uuid not null references public.profiles(id) on delete cascade,
  provider_id uuid not null references public.provider_profiles(id) on delete cascade,
  rating int not null check (rating between 1 and 5),
  comment text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  type text not null,
  title text not null,
  body text,
  payload jsonb,
  is_read boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- =====================================================
-- INDEXES
-- =====================================================
create index if not exists idx_profiles_role on public.profiles(role);
create index if not exists idx_provider_profiles_user_id on public.provider_profiles(user_id);
create index if not exists idx_provider_profiles_category on public.provider_profiles(category_main);
create index if not exists idx_services_provider_id on public.services(provider_id);
create index if not exists idx_services_category_id on public.services(category_id);
create index if not exists idx_services_price on public.services(price);
create index if not exists idx_appointments_client_id on public.appointments(client_id);
create index if not exists idx_appointments_provider_id on public.appointments(provider_id);
create index if not exists idx_appointments_status on public.appointments(status);
create index if not exists idx_appointments_scheduled_at on public.appointments(scheduled_at);
create index if not exists idx_messages_conversation_key on public.messages(conversation_key);
create index if not exists idx_messages_sender_id on public.messages(sender_id);
create index if not exists idx_messages_recipient_id on public.messages(recipient_id);
create index if not exists idx_messages_created_at on public.messages(created_at desc);
create index if not exists idx_quote_requests_client_id on public.quote_requests(client_id);
create index if not exists idx_quote_requests_provider_id on public.quote_requests(provider_id);
create index if not exists idx_quote_requests_status on public.quote_requests(status);
create index if not exists idx_reviews_provider_id on public.reviews(provider_id);
create index if not exists idx_notifications_user_id on public.notifications(user_id);
create index if not exists idx_notifications_is_read on public.notifications(is_read);

-- =====================================================
-- TRIGGERS updated_at
-- =====================================================
drop trigger if exists trg_profiles_updated_at on public.profiles;
create trigger trg_profiles_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_categories_updated_at on public.categories;
create trigger trg_categories_updated_at
before update on public.categories
for each row execute function public.set_updated_at();

drop trigger if exists trg_provider_profiles_updated_at on public.provider_profiles;
create trigger trg_provider_profiles_updated_at
before update on public.provider_profiles
for each row execute function public.set_updated_at();

drop trigger if exists trg_services_updated_at on public.services;
create trigger trg_services_updated_at
before update on public.services
for each row execute function public.set_updated_at();

drop trigger if exists trg_appointments_updated_at on public.appointments;
create trigger trg_appointments_updated_at
before update on public.appointments
for each row execute function public.set_updated_at();

drop trigger if exists trg_messages_updated_at on public.messages;
create trigger trg_messages_updated_at
before update on public.messages
for each row execute function public.set_updated_at();

drop trigger if exists trg_quote_requests_updated_at on public.quote_requests;
create trigger trg_quote_requests_updated_at
before update on public.quote_requests
for each row execute function public.set_updated_at();

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
before update on public.reviews
for each row execute function public.set_updated_at();

drop trigger if exists trg_notifications_updated_at on public.notifications;
create trigger trg_notifications_updated_at
before update on public.notifications
for each row execute function public.set_updated_at();

-- =====================================================
-- AUTH TRIGGER -> cria profile automaticamente
-- =====================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, role, is_provider)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'cliente'),
    coalesce((new.raw_user_meta_data->>'is_provider')::boolean, false)
  )
  on conflict (id) do update
  set email = excluded.email,
      full_name = coalesce(excluded.full_name, public.profiles.full_name),
      role = coalesce(excluded.role, public.profiles.role),
      is_provider = coalesce(excluded.is_provider, public.profiles.is_provider);

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- =====================================================
-- RLS
-- =====================================================
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.provider_profiles enable row level security;
alter table public.services enable row level security;
alter table public.appointments enable row level security;
alter table public.messages enable row level security;
alter table public.quote_requests enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;

-- Profiles
create policy if not exists "profiles_select_self_or_admin"
on public.profiles
for select
using (auth.uid() = id or public.is_admin());

create policy if not exists "profiles_update_self"
on public.profiles
for update
using (auth.uid() = id)
with check (auth.uid() = id);

-- Categories (read-only autenticado; escrita admin)
create policy if not exists "categories_select_authenticated"
on public.categories
for select
using (auth.role() = 'authenticated');

create policy if not exists "categories_write_admin"
on public.categories
for all
using (public.is_admin())
with check (public.is_admin());

-- Provider profiles
create policy if not exists "provider_profiles_select_authenticated"
on public.provider_profiles
for select
using (auth.role() = 'authenticated');

create policy if not exists "provider_profiles_insert_owner"
on public.provider_profiles
for insert
with check (auth.uid() = user_id);

create policy if not exists "provider_profiles_update_owner"
on public.provider_profiles
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Services
create policy if not exists "services_select_authenticated"
on public.services
for select
using (auth.role() = 'authenticated');

create policy if not exists "services_insert_provider_owner"
on public.services
for insert
with check (
  exists (
    select 1 from public.provider_profiles pp
    where pp.id = services.provider_id and pp.user_id = auth.uid()
  )
);

create policy if not exists "services_update_provider_owner"
on public.services
for update
using (
  exists (
    select 1 from public.provider_profiles pp
    where pp.id = services.provider_id and pp.user_id = auth.uid()
  )
)
with check (
  exists (
    select 1 from public.provider_profiles pp
    where pp.id = services.provider_id and pp.user_id = auth.uid()
  )
);

-- Appointments
create policy if not exists "appointments_select_participants"
on public.appointments
for select
using (
  auth.uid() = client_id
  or exists (
    select 1 from public.provider_profiles pp
    where pp.id = appointments.provider_id and pp.user_id = auth.uid()
  )
);

create policy if not exists "appointments_insert_client"
on public.appointments
for insert
with check (auth.uid() = client_id);

create policy if not exists "appointments_update_participants"
on public.appointments
for update
using (
  auth.uid() = client_id
  or exists (
    select 1 from public.provider_profiles pp
    where pp.id = appointments.provider_id and pp.user_id = auth.uid()
  )
)
with check (
  auth.uid() = client_id
  or exists (
    select 1 from public.provider_profiles pp
    where pp.id = appointments.provider_id and pp.user_id = auth.uid()
  )
);

-- Messages
create policy if not exists "messages_select_sender_or_recipient"
on public.messages
for select
using (auth.uid() = sender_id or auth.uid() = recipient_id);

create policy if not exists "messages_insert_sender"
on public.messages
for insert
with check (auth.uid() = sender_id);

create policy if not exists "messages_update_sender_or_recipient"
on public.messages
for update
using (auth.uid() = sender_id or auth.uid() = recipient_id)
with check (auth.uid() = sender_id or auth.uid() = recipient_id);

-- Quote requests
create policy if not exists "quote_requests_select_client_or_provider"
on public.quote_requests
for select
using (
  auth.uid() = client_id
  or exists (
    select 1 from public.provider_profiles pp
    where pp.id = quote_requests.provider_id and pp.user_id = auth.uid()
  )
);

create policy if not exists "quote_requests_insert_client"
on public.quote_requests
for insert
with check (auth.uid() = client_id);

create policy if not exists "quote_requests_update_client_or_provider"
on public.quote_requests
for update
using (
  auth.uid() = client_id
  or exists (
    select 1 from public.provider_profiles pp
    where pp.id = quote_requests.provider_id and pp.user_id = auth.uid()
  )
)
with check (
  auth.uid() = client_id
  or exists (
    select 1 from public.provider_profiles pp
    where pp.id = quote_requests.provider_id and pp.user_id = auth.uid()
  )
);

-- Reviews
create policy if not exists "reviews_select_authenticated"
on public.reviews
for select
using (auth.role() = 'authenticated');

create policy if not exists "reviews_insert_client"
on public.reviews
for insert
with check (auth.uid() = client_id);

create policy if not exists "reviews_update_client"
on public.reviews
for update
using (auth.uid() = client_id)
with check (auth.uid() = client_id);

-- Notifications
create policy if not exists "notifications_select_owner"
on public.notifications
for select
using (auth.uid() = user_id);

create policy if not exists "notifications_insert_owner_or_admin"
on public.notifications
for insert
with check (auth.uid() = user_id or public.is_admin());

create policy if not exists "notifications_update_owner"
on public.notifications
for update
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- =====================================================
-- STORAGE BUCKETS + POLICIES
-- =====================================================
insert into storage.buckets (id, name, public)
values
  ('avatars', 'avatars', true),
  ('portfolios', 'portfolios', true),
  ('documents', 'documents', false)
on conflict (id) do nothing;

-- avatars
create policy if not exists "avatars_public_read"
on storage.objects
for select
using (bucket_id = 'avatars');

create policy if not exists "avatars_upload_own"
on storage.objects
for insert
with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy if not exists "avatars_update_own"
on storage.objects
for update
using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

-- portfolios
create policy if not exists "portfolios_public_read"
on storage.objects
for select
using (bucket_id = 'portfolios');

create policy if not exists "portfolios_upload_own"
on storage.objects
for insert
with check (bucket_id = 'portfolios' and auth.uid()::text = (storage.foldername(name))[1]);

create policy if not exists "portfolios_update_own"
on storage.objects
for update
using (bucket_id = 'portfolios' and auth.uid()::text = (storage.foldername(name))[1]);

-- documents (privado)
create policy if not exists "documents_read_own"
on storage.objects
for select
using (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);

create policy if not exists "documents_upload_own"
on storage.objects
for insert
with check (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);

create policy if not exists "documents_update_own"
on storage.objects
for update
using (bucket_id = 'documents' and auth.uid()::text = (storage.foldername(name))[1]);
