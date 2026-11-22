-- FR11 usage events (docs/product/onboarding-research-flow.md §6).
--
-- One row per thing a participant did in the app. The row never holds an
-- answer, free text, e-mail or accessibility setting: props are validated by
-- the UsageEventBody union in packages/contracts before they reach this table.
-- The id comes from the client, so a retried batch is stored once.
--
-- Keep event_name in step with USAGE_EVENT_NAMES; apps/backend/src/schema.test.ts
-- fails when they drift. NOT YET APPLIED: run it in the Supabase SQL editor,
-- then re-run the RLS test.

create table if not exists public.usage_events (
	id             uuid primary key,
	user_id        uuid not null references auth.users on delete cascade,
	event_name     text not null check (event_name in (
		'app_open', 'notification_opened', 'onboarding_started',
		'onboarding_step_viewed', 'consent_saved', 'demographics_saved',
		'who5_baseline_saved',
		'onboarding_completed', 'check_in', 'task_entered',
		'recommendation_shown', 'adherence_answered', 'weekly_summary_opened',
		'calendar_connect_started', 'calendar_connected',
		'calendar_connect_failed', 'calendar_disconnected',
		'slot_added_to_calendar', 'slot_calendar_dismissed', 'save_failed'
	)),
	event_version  smallint not null check (event_version >= 1),
	props          jsonb not null default '{}' check (jsonb_typeof(props) = 'object'),
	occurred_at    timestamptz not null,
	received_at    timestamptz not null default now(),
	session_id     uuid not null,
	platform       text not null check (platform in ('web', 'ios', 'android')),
	app_version    text not null check (app_version ~ '^\d+\.\d+\.\d+$')
);

create index if not exists usage_events_user_occurred_idx
	on public.usage_events (user_id, occurred_at);

alter table public.usage_events enable row level security;

drop policy if exists "own rows select" on public.usage_events;
drop policy if exists "own rows insert" on public.usage_events;
create policy "own rows select" on public.usage_events
	for select to authenticated using ((select auth.uid()) = user_id);
create policy "own rows insert" on public.usage_events
	for insert to authenticated with check ((select auth.uid()) = user_id);
-- No UPDATE or DELETE policy: the usage log is part of the research record.
