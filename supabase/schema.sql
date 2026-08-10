-- Schema for the research instrument.
--
-- Run in the Supabase SQL editor. supabase/waitlist.sql is separate and covers
-- the landing page; this file covers the study itself.
--
-- Two things drive the design:
--
--   1. Normalised and source-agnostic. Wearable-derived columns exist but stay
--      NULL in Phase 0, so a later data source only has to fill them in rather
--      than force a migration (CONTEXT.md §6).
--   2. Every participant reads and writes only their own rows. Analysis happens
--      with the service role, never from the browser.

-- ---------------------------------------------------------------------------
-- Participants
-- ---------------------------------------------------------------------------

create table if not exists public.profiles (
	id                 uuid primary key references auth.users on delete cascade,
	display_name       text,
	-- Day 1 of week 1. The baseline week runs without the recommendation
	-- feature; weeks 2-3 run with it. Set at enrolment, never derived from the
	-- first check-in, so a late first entry cannot shift the schedule.
	cohort_start_date  date not null default current_date,
	created_at         timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Daily check-in — two questions, roughly fifteen seconds
-- ---------------------------------------------------------------------------

create table if not exists public.check_ins (
	id                    uuid primary key default gen_random_uuid(),
	user_id               uuid not null references auth.users on delete cascade,

	-- Karolinska Sleepiness Scale, 1-9 (Åkerstedt & Gillberg 1990).
	-- 1 = extremely alert, 9 = very sleepy, fighting sleep.
	kss                   smallint not null check (kss between 1 and 9),
	-- Self-reported sleep quality, 1-5. 1 = very poor, 5 = very good.
	sleep_quality         smallint not null check (sleep_quality between 1 and 5),

	-- Source-agnostic columns, unpopulated in Phase 0. Present so a wearable or
	-- health-data source can fill them later without a schema change.
	sleep_duration_minutes  integer,
	resting_heart_rate      smallint,
	heart_rate_variability  smallint,
	calendar_busy_minutes   integer,
	meeting_count           smallint,

	-- Stored explicitly rather than derived from created_at at analysis time:
	-- participants are all in Croatia but the client clock is what determined
	-- the circadian phase, and Ch 3 has to be able to reproduce the reasoning.
	local_hour            smallint not null check (local_hour between 0 and 23),
	created_at            timestamptz not null default now()
);

create index if not exists check_ins_user_created_idx
	on public.check_ins (user_id, created_at desc);

-- ---------------------------------------------------------------------------
-- Recommendations
-- ---------------------------------------------------------------------------

create table if not exists public.recommendations (
	id            uuid primary key default gen_random_uuid(),
	check_in_id   uuid not null unique references public.check_ins on delete cascade,
	user_id       uuid not null references auth.users on delete cascade,

	task_type     text not null check (task_type in ('deep', 'shallow', 'admin', 'recovery')),
	-- Which rule fired, and which modifiers applied. Ch 3 reports frequencies
	-- from these, so the engine's decision is reconstructable after the fact.
	rule_id       text not null,
	modifiers     text[] not null default '{}',
	phase         text not null check (phase in ('peak', 'trough', 'rebound', 'night')),
	-- The reasons shown to the participant, exactly as displayed.
	reasons       jsonb not null,

	created_at    timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Adherence — the only place behaviour change is observed
-- ---------------------------------------------------------------------------

create table if not exists public.adherence (
	id                 uuid primary key default gen_random_uuid(),
	recommendation_id  uuid not null unique references public.recommendations on delete cascade,
	user_id            uuid not null references auth.users on delete cascade,
	followed           text not null check (followed in ('yes', 'no', 'partly')),
	answered_at        timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- WHO-5 — pre/post outcome measure
-- ---------------------------------------------------------------------------
-- Instrument still pending mentor confirmation (see thesis/mentor-upit-instrumenti.md).
-- Items are stored individually rather than pre-summed so scoring can be
-- corrected later without re-collecting.

create table if not exists public.who5_responses (
	id           uuid primary key default gen_random_uuid(),
	user_id      uuid not null references auth.users on delete cascade,
	phase        text not null check (phase in ('baseline', 'post')),
	item_1       smallint not null check (item_1 between 0 and 5),
	item_2       smallint not null check (item_2 between 0 and 5),
	item_3       smallint not null check (item_3 between 0 and 5),
	item_4       smallint not null check (item_4 between 0 and 5),
	item_5       smallint not null check (item_5 between 0 and 5),
	created_at   timestamptz not null default now(),
	unique (user_id, phase)
);

-- ---------------------------------------------------------------------------
-- Consent — GDPR. Institutional ethics approval is not required, but lawful
-- basis for processing still is.
-- ---------------------------------------------------------------------------

create table if not exists public.consents (
	id             uuid primary key default gen_random_uuid(),
	user_id        uuid not null references auth.users on delete cascade,
	-- Bump whenever the wording changes. Without this there is no way to tell
	-- which participants agreed to which text, and it cannot be backfilled.
	text_version   text not null,
	granted        boolean not null,
	granted_at     timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
-- Every table: a participant touches only their own rows. There is no policy
-- anywhere granting a participant read access to another participant's data,
-- and that absence is the protection. Do not add one.

alter table public.profiles          enable row level security;
alter table public.check_ins         enable row level security;
alter table public.recommendations   enable row level security;
alter table public.adherence         enable row level security;
alter table public.who5_responses    enable row level security;
alter table public.consents          enable row level security;

do $$
declare
	t text;
begin
	foreach t in array array[
		'profiles', 'check_ins', 'recommendations',
		'adherence', 'who5_responses', 'consents'
	] loop
		execute format('drop policy if exists "own rows select" on public.%I', t);
		execute format('drop policy if exists "own rows insert" on public.%I', t);
		execute format('drop policy if exists "own rows update" on public.%I', t);
	end loop;
end $$;

-- profiles keys on id; every other table keys on user_id.
create policy "own rows select" on public.profiles
	for select to authenticated using ((select auth.uid()) = id);
create policy "own rows insert" on public.profiles
	for insert to authenticated with check ((select auth.uid()) = id);
create policy "own rows update" on public.profiles
	for update to authenticated using ((select auth.uid()) = id);

create policy "own rows select" on public.check_ins
	for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows insert" on public.check_ins
	for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "own rows select" on public.recommendations
	for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows insert" on public.recommendations
	for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "own rows select" on public.adherence
	for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows insert" on public.adherence
	for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "own rows select" on public.who5_responses
	for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows insert" on public.who5_responses
	for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "own rows select" on public.consents
	for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows insert" on public.consents
	for insert to authenticated with check ((select auth.uid()) = user_id);

-- No UPDATE or DELETE policies on the measurement tables. Check-ins,
-- recommendations, adherence and WHO-5 responses are a research record; a
-- participant editing yesterday's answer would silently corrupt the data.
-- Withdrawal is handled by deleting the auth user, which cascades everywhere.

-- ---------------------------------------------------------------------------
-- Create a profile row automatically on signup
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
	insert into public.profiles (id) values (new.id);
	return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
	after insert on auth.users
	for each row execute function public.handle_new_user();
