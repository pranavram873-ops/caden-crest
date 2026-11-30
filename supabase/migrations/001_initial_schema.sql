-- STITCHFLOW Database Schema & RLS Policies
-- All monetary amounts stored as numeric (fixed precision) or integer paise to avoid float inaccuracies.

create table if not exists public.profiles (
  id uuid references auth.users(id) on delete cascade primary key,
  username text unique not null,
  full_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.customers (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  name text not null,
  email text,
  phone text,
  address text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.styles (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  style_no text not null,
  style_name text not null,
  customer_id uuid references public.customers(id) on delete set null,
  order_qty integer not null default 0,
  image_url text,
  colours text,
  sizes text,
  status text not null default 'Cutting',
  order_value numeric(12,2) not null default 0.00,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.production_stages (
  id uuid default gen_random_uuid() primary key,
  style_id uuid references public.styles(id) on delete cascade not null,
  stage_name text not null,
  status text not null default 'Pending',
  rate_per_piece numeric(10,2) not null default 0.00,
  quantity_done integer not null default 0,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.expenses (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  category text not null,
  amount numeric(12,2) not null default 0.00,
  description text,
  date date not null default current_date,
  style_id uuid references public.styles(id) on delete set null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.payments (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  customer_id uuid references public.customers(id) on delete cascade not null,
  amount numeric(12,2) not null default 0.00,
  date date not null default current_date,
  reference text,
  payment_mode text default 'Bank Transfer',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

create table if not exists public.dispatches (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users(id) on delete cascade not null,
  style_id uuid references public.styles(id) on delete cascade not null,
  customer_id uuid references public.customers(id) on delete set null,
  quantity integer not null default 0,
  dispatch_date date not null default current_date,
  tracking_ref text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.customers enable row level security;
alter table public.styles enable row level security;
alter table public.production_stages enable row level security;
alter table public.expenses enable row level security;
alter table public.payments enable row level security;
alter table public.dispatches enable row level security;

-- Policies
create policy "Users can view own profile" on public.profiles for select using (auth.uid() = id);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

create policy "Users can manage their own customers" on public.customers
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage their own styles" on public.styles
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage production stages of their styles" on public.production_stages
  for all using (
    exists (
      select 1 from public.styles
      where styles.id = production_stages.style_id
      and styles.user_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.styles
      where styles.id = production_stages.style_id
      and styles.user_id = auth.uid()
    )
  );

create policy "Users can manage their own expenses" on public.expenses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage their own payments" on public.payments
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Users can manage their own dispatches" on public.dispatches
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
