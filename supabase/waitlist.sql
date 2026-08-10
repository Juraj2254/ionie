-- Waitlist table for the landing page.
-- Run once in the Supabase SQL editor of the project the MVP will also use.
--
-- The security model here is the whole point. The anon key sits in the page's
-- JavaScript, where anyone can read it. That is fine and expected — what stops
-- the participant list being harvested is that the anon role can INSERT and
-- nothing else. Both table grants and RLS enforce it, independently.

create table if not exists public.waitlist (
	id                   uuid primary key default gen_random_uuid(),
	email                text        not null,
	would_try_october    boolean     not null default false,
	consent              boolean     not null,
	-- Which consent wording this person actually agreed to. Ethics approval is
	-- still open; if the committee requires different text later, this column is
	-- the only way to tell the two groups apart. It cannot be backfilled.
	consent_text_version text        not null,
	source               text,
	created_at           timestamptz not null default now(),

	constraint waitlist_email_format
		check (email ~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$'),
	constraint waitlist_consent_required
		check (consent is true)
);

-- Repeat signups conflict rather than duplicating. The client treats the
-- resulting 409 as success, so nobody is told whether an address is on the list.
create unique index if not exists waitlist_email_unique
	on public.waitlist (lower(email));

alter table public.waitlist enable row level security;

-- Layer 1: table privileges. anon may insert, nothing more.
revoke all on public.waitlist from anon;
grant insert on public.waitlist to anon;

-- Layer 2: row-level security. Insert only, and only with consent recorded.
-- Note the absence of any select/update/delete policy for anon — that absence
-- is what keeps the list private. Do not add one.
drop policy if exists "anon can join the waitlist" on public.waitlist;
create policy "anon can join the waitlist"
	on public.waitlist
	for insert
	to anon
	with check (consent is true);

-- Read the list from the Supabase dashboard, or server-side with the service
-- role key. Never from the browser.
