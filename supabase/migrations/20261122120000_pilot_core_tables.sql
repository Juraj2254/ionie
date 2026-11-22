-- Core pilot tables and columns (FR1, FR3-FR10, docs/product/pilot-study.md).
-- Measurement tables stay insert-only (own-rows select/insert only, no update/delete).

-- 1. WHO-5: track approved Croatian text version.
alter table public.who5_responses
	add column if not exists text_version text not null default 'draft-v1';

-- 2. Recommendations: support deterministic slot rules v1 (morning/afternoon blocks).
alter table public.recommendations
	alter column check_in_id drop not null,
	alter column task_type drop not null,
	alter column phase drop not null,
	alter column reasons drop not null,
	add column if not exists rec_date date,
	add column if not exists slot_window text check (slot_window in ('morning', 'afternoon')),
	add column if not exists slot_block text check (slot_block in ('09:00-12:00', '14:00-17:00')),
	add column if not exists morning_avg numeric(4, 2),
	add column if not exists afternoon_avg numeric(4, 2),
	add column if not exists morning_count smallint,
	add column if not exists afternoon_count smallint,
	add column if not exists explanation text;

create unique index if not exists recommendations_user_rec_date_idx
	on public.recommendations (user_id, rec_date)
	where rec_date is not null;

-- 3. Onboarding demographics (3 controlled items, insert-only).
create table if not exists public.demographic_responses (
	id            uuid primary key default gen_random_uuid(),
	user_id       uuid not null references auth.users on delete cascade,
	item_id       text not null,
	item_code     text not null,
	text_version  text not null,
	answer_value  text not null,
	answered_at   timestamptz not null default now(),
	unique (user_id, item_id)
);

-- 4. FR4: daily most important task (one line or skipped).
create table if not exists public.daily_tasks (
	id          uuid primary key default gen_random_uuid(),
	user_id     uuid not null references auth.users on delete cascade,
	task_date   date not null default current_date,
	title       text,
	skipped     boolean not null default false,
	created_at  timestamptz not null default now(),
	unique (user_id, task_date),
	check (skipped = true or (title is not null and char_length(trim(title)) between 1 and 120))
);

-- 5. Day 17 final feedback (3 acceptance items 1-7 + optional open note, insert-only).
create table if not exists public.final_feedback (
	id          uuid primary key default gen_random_uuid(),
	user_id     uuid not null unique references auth.users on delete cascade,
	usefulness  smallint not null check (usefulness between 1 and 7),
	ease_of_use smallint not null check (ease_of_use between 1 and 7),
	keep_using  smallint not null check (keep_using between 1 and 7),
	open_note   text check (open_note is null or char_length(open_note) <= 1000),
	created_at  timestamptz not null default now()
);

-- 6. FR3/FR9: Web Push subscriptions (user can add or remove their own device).
create table if not exists public.push_subscriptions (
	id          uuid primary key default gen_random_uuid(),
	user_id     uuid not null references auth.users on delete cascade,
	endpoint    text not null,
	p256dh      text not null,
	auth        text not null,
	created_at  timestamptz not null default now(),
	unique (user_id, endpoint)
);

-- Row-level security
alter table public.demographic_responses enable row level security;
alter table public.daily_tasks           enable row level security;
alter table public.final_feedback        enable row level security;
alter table public.push_subscriptions    enable row level security;

drop policy if exists "own rows select" on public.demographic_responses;
drop policy if exists "own rows insert" on public.demographic_responses;
create policy "own rows select" on public.demographic_responses
	for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows insert" on public.demographic_responses
	for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "own rows select" on public.daily_tasks;
drop policy if exists "own rows insert" on public.daily_tasks;
create policy "own rows select" on public.daily_tasks
	for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows insert" on public.daily_tasks
	for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "own rows select" on public.final_feedback;
drop policy if exists "own rows insert" on public.final_feedback;
create policy "own rows select" on public.final_feedback
	for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows insert" on public.final_feedback
	for insert to authenticated with check ((select auth.uid()) = user_id);

drop policy if exists "own rows select" on public.push_subscriptions;
drop policy if exists "own rows insert" on public.push_subscriptions;
drop policy if exists "own rows delete" on public.push_subscriptions;
create policy "own rows select" on public.push_subscriptions
	for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows insert" on public.push_subscriptions
	for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "own rows delete" on public.push_subscriptions
	for delete to authenticated using ((select auth.uid()) = user_id);
