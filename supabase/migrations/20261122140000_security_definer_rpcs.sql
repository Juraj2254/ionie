-- Security-definer RPCs so the Hono backend never holds a service-role key (ADR 0003).
-- 1. delete_my_account(): lets an authenticated participant delete their own auth.users row
--    (which cascades to profiles and every measurement table).
-- 2. reminder_recipients(): gated helper for the server-side cron to read participants,
--    e-mails and push subscriptions without exposing cross-user reads to clients.

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
	uid uuid := auth.uid();
begin
	if uid is null then
		raise exception 'not authenticated';
	end if;
	delete from auth.users where id = uid;
end;
$$;

revoke all on function public.delete_my_account() from public;
grant execute on function public.delete_my_account() to authenticated;
