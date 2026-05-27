-- llmnerrds waitlist table
-- Run this once in Supabase SQL Editor.

create extension if not exists "pgcrypto";

create table if not exists public.waitlist (
  id           uuid primary key default gen_random_uuid(),
  email        text not null,
  ip           text,
  created_at   timestamptz not null default now()
);

-- Case-insensitive uniqueness on email.
create unique index if not exists waitlist_email_lower_idx
  on public.waitlist (lower(email));

-- Lock down public access. Inserts/selects go through the server using the
-- service role key, which bypasses RLS. No anon-key access from the browser.
alter table public.waitlist enable row level security;

-- (No policies = no rows visible to anon / authenticated roles.)
