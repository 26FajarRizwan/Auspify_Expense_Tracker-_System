-- =====================================================================
-- FinLedge — Neon Postgres Schema
-- Run this against your Neon database (Neon Console > SQL Editor,
-- or via psql / any Postgres client using your Neon connection string).
-- =====================================================================

create extension if not exists pgcrypto;

-- 1. USERS TABLE (replaces Supabase auth.users — auth is handled by our own FastAPI backend)
create table if not exists public.users (
    id uuid primary key default gen_random_uuid(),
    email text unique not null,
    password_hash text not null,
    full_name text,
    created_at timestamptz default now()
);

-- 2. CATEGORIES TABLE
create table if not exists public.categories (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete cascade not null,
    name text not null,
    color text default '#8b5cf6',
    icon text default 'tag',
    created_at timestamptz default now(),
    unique(user_id, name)
);

-- 3. EXPENSES TABLE
create table if not exists public.expenses (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete cascade not null,
    category_id uuid references public.categories(id) on delete set null,
    title text not null,
    amount numeric(12,2) not null check (amount > 0),
    currency text default 'PKR',
    note text,
    expense_date date not null default current_date,
    payment_method text default 'cash',
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

create index if not exists idx_expenses_user on public.expenses(user_id);
create index if not exists idx_expenses_date on public.expenses(expense_date);
create index if not exists idx_expenses_category on public.expenses(category_id);
create index if not exists idx_categories_user on public.categories(user_id);

-- 3b. MONTHLY BUDGETS TABLE
-- Lets a user set "how much money I have this month" so FinLedge can show
-- remaining balance and profit/loss (budget - spend) for that month.
create table if not exists public.monthly_budgets (
    id uuid primary key default gen_random_uuid(),
    user_id uuid references public.users(id) on delete cascade not null,
    month date not null, -- always stored as the 1st of the month, e.g. 2026-07-01
    amount numeric(12,2) not null check (amount >= 0),
    created_at timestamptz default now(),
    updated_at timestamptz default now(),
    unique(user_id, month)
);

create index if not exists idx_budgets_user on public.monthly_budgets(user_id);

-- 4. AUTO-UPDATE updated_at
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_expenses_updated on public.expenses;
create trigger trg_expenses_updated
before update on public.expenses
for each row execute function public.set_updated_at();

drop trigger if exists trg_budgets_updated on public.monthly_budgets;
create trigger trg_budgets_updated
before update on public.monthly_budgets
for each row execute function public.set_updated_at();

-- 5. DEFAULT CATEGORIES ON SIGNUP
-- Fires automatically whenever a row is inserted into public.users
-- (i.e. whenever someone signs up through POST /api/auth/signup)
create or replace function public.create_default_categories()
returns trigger as $$
begin
  insert into public.categories (user_id, name, color, icon) values
    (new.id, 'Food & Dining', '#f97316', 'utensils'),
    (new.id, 'Transport', '#3b82f6', 'car'),
    (new.id, 'Shopping', '#a855f7', 'shopping-bag'),
    (new.id, 'Bills & Utilities', '#ef4444', 'file-text'),
    (new.id, 'Health', '#22c55e', 'heart-pulse'),
    (new.id, 'Entertainment', '#06b6d4', 'film'),
    (new.id, 'Education', '#eab308', 'book-open'),
    (new.id, 'Other', '#64748b', 'more-horizontal');
  return new;
end;
$$ language plpgsql;

drop trigger if exists trg_create_default_categories on public.users;
create trigger trg_create_default_categories
after insert on public.users
for each row execute function public.create_default_categories();

-- 6. HELPFUL VIEW — Monthly Summary
create or replace view public.monthly_summary as
select
    user_id,
    date_trunc('month', expense_date)::date as month,
    category_id,
    count(*) as transaction_count,
    sum(amount) as total_amount
from public.expenses
group by user_id, date_trunc('month', expense_date), category_id;

-- NOTE: Neon has no Row Level Security / auth.uid() like Supabase, so all
-- per-user filtering (WHERE user_id = ...) is enforced inside the FastAPI
-- backend using the user id decoded from the JWT — every query in
-- backend/routers/*.py explicitly filters by the authenticated user's id.
