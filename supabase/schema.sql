-- Kickly · esquema de base de datos para Supabase.
-- Pégalo entero en Supabase > SQL Editor > New query y pulsa "Run".

-- Perfil de cada usuario (se crea solo al registrarse)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  plan text not null default 'free' check (plan in ('free', 'pro', 'reseller')),
  status text not null default 'inactive',          -- estado de la suscripción en Stripe
  lifetime boolean not null default false,           -- Pro de por vida (miembros de Zero Club)
  stripe_customer_id text unique,
  stripe_subscription_id text,
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);

-- Cada anuncio generado (para contar los usos de cada plan)
create table if not exists public.generations (
  id bigint generated always as identity primary key,
  user_id uuid not null references public.profiles(id) on delete cascade,
  platforms text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists generations_user_date on public.generations (user_id, created_at desc);

-- Historial: qué se generó y si se ha vendido (para el control de ventas)
alter table public.generations add column if not exists title text;
alter table public.generations add column if not exists item jsonb;
alter table public.generations add column if not exists result jsonb;
alter table public.generations add column if not exists sold boolean not null default false;
alter table public.generations add column if not exists sold_price numeric(10,2);
alter table public.generations add column if not exists sold_at timestamptz;
alter table public.generations add column if not exists hidden boolean not null default false;
create index if not exists generations_sold on public.generations (sold_at desc) where sold;

-- Códigos de Zero Club: cada código da Pro de por vida a una sola cuenta
create table if not exists public.club_codes (
  code text primary key,
  used_by uuid references public.profiles(id),
  used_at timestamptz
);

-- Crear el perfil automáticamente cuando alguien se registra
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email) values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Seguridad: cada usuario solo puede LEER lo suyo. Las escrituras las hace el servidor.
alter table public.profiles enable row level security;
alter table public.generations enable row level security;
alter table public.club_codes enable row level security;

drop policy if exists "leer mi perfil" on public.profiles;
create policy "leer mi perfil" on public.profiles for select using (auth.uid() = id);
drop policy if exists "leer mis anuncios" on public.generations;
create policy "leer mis anuncios" on public.generations for select using (auth.uid() = user_id);
-- club_codes: sin políticas = nadie puede leerlos desde el navegador.

-- Para crear códigos de Zero Club (cambia los códigos por los tuyos):
-- insert into public.club_codes (code) values ('ZERO-001-XXXX'), ('ZERO-002-XXXX');
